package solcommon

import (
	"crypto/sha256"
	"encoding/binary"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"os"
	"strconv"
	"strings"
	"sync"
	"time"
)

const (
	snowflakeEpoch        int64 = 1704067200000
	snowflakeNodeBits           = 10
	snowflakeSequenceBits       = 12
	snowflakeNodeMax      int64 = (1 << snowflakeNodeBits) - 1
	snowflakeSequenceMax  int64 = (1 << snowflakeSequenceBits) - 1
	snowflakeNodeShift          = snowflakeSequenceBits
	snowflakeTimeShift          = snowflakeNodeBits + snowflakeSequenceBits
)

type snowflakeGenerator struct {
	mu         sync.Mutex
	node       int64
	lastMillis int64
	sequence   int64
}

var defaultSnowflake = &snowflakeGenerator{node: resolveSnowflakeNode()}

func resolveSnowflakeNode() int64 {
	if raw := strings.TrimSpace(os.Getenv("SOLUTIONBENCH_SNOWFLAKE_NODE_ID")); raw != "" {
		if value, err := strconv.ParseInt(raw, 10, 64); err == nil && value >= 0 && value <= snowflakeNodeMax {
			return value
		}
	}
	host, _ := os.Hostname()
	sum := sha256.Sum256([]byte(host + ":" + strconv.Itoa(os.Getpid())))
	return int64(binary.BigEndian.Uint64(sum[:8]) % uint64(snowflakeNodeMax+1))
}

func (generator *snowflakeGenerator) next() int64 {
	generator.mu.Lock()
	defer generator.mu.Unlock()

	now := time.Now().UnixMilli()
	if now < generator.lastMillis {
		now = generator.lastMillis
	}
	if now == generator.lastMillis {
		generator.sequence = (generator.sequence + 1) & snowflakeSequenceMax
		if generator.sequence == 0 {
			generator.lastMillis++
			now = generator.lastMillis
		}
	} else {
		generator.sequence = 0
	}
	generator.lastMillis = now
	return ((now - snowflakeEpoch) << snowflakeTimeShift) | (generator.node << snowflakeNodeShift) | generator.sequence
}

func newSnowflakeID() string {
	return strconv.FormatInt(defaultSnowflake.next(), 10)
}

func NewID(prefix string) string {
	if prefix == "" {
		prefix = "id"
	}
	return strings.TrimSuffix(prefix, "_") + "_" + newSnowflakeID()
}

func NewKebabID(prefix string) string {
	prefix = strings.Trim(strings.TrimSpace(prefix), "-")
	if prefix == "" {
		prefix = "id"
	}
	return prefix + "-" + newSnowflakeID()
}

func DeterministicID(prefix string, parts ...string) string {
	hash := sha256.New()
	for _, part := range parts {
		_, _ = hash.Write([]byte(part))
		_, _ = hash.Write([]byte{0})
	}
	return strings.TrimSuffix(prefix, "_") + "_" + hex.EncodeToString(hash.Sum(nil))[:32]
}

func CorrelationID(value string) string {
	value = strings.TrimSpace(value)
	if value == "" {
		return NewID("corr")
	}
	return value
}

func ParseTime(value string) (time.Time, error) {
	parsed, err := time.Parse(time.RFC3339Nano, value)
	if err != nil {
		return time.Time{}, fmt.Errorf("parse UTC timestamp: %w", err)
	}
	return parsed.UTC(), nil
}

func CanonicalJSON(value any) ([]byte, error) {
	encoded, err := json.Marshal(value)
	if err != nil {
		return nil, fmt.Errorf("marshal canonical JSON: %w", err)
	}
	return encoded, nil
}

func HashJSON(value any) (string, error) {
	encoded, err := CanonicalJSON(value)
	if err != nil {
		return "", err
	}
	sum := sha256.Sum256(encoded)
	return "sha256:" + hex.EncodeToString(sum[:]), nil
}

func HashBytes(value []byte) string {
	sum := sha256.Sum256(value)
	return "sha256:" + hex.EncodeToString(sum[:])
}
