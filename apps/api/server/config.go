package server

import (
	"log/slog"
	"net"
	"os"
	"strconv"
	"strings"
	"time"
)

type Config struct {
	Address          string
	TrustedNetwork   bool
	UploadLimitBytes int64
	UploadRoot       string
	UploadTTL        time.Duration
	UploadChunkBytes int64
	SSEPollInterval  time.Duration
	SSEHeartbeat     time.Duration
	EnableAudit      bool
	LogLevel         slog.Level
	APIToken         string
}

func LoadConfig() Config {
	return Config{
		Address:          envString("SOLUTIONBENCH_API_ADDR", "127.0.0.1:8080"),
		TrustedNetwork:   envBool("SOLUTIONBENCH_TRUSTED_NETWORK", false),
		UploadLimitBytes: envInt64("SOLUTIONBENCH_UPLOAD_LIMIT_BYTES", 256*1024*1024),
		UploadRoot:       envString("SOLUTIONBENCH_UPLOAD_ROOT", ""),
		UploadTTL:        envDuration("SOLUTIONBENCH_UPLOAD_TTL", 24*time.Hour),
		UploadChunkBytes: envInt64("SOLUTIONBENCH_UPLOAD_CHUNK_BYTES", 8*1024*1024),
		SSEPollInterval:  envDuration("SOLUTIONBENCH_SSE_POLL_INTERVAL", 250*time.Millisecond),
		SSEHeartbeat:     envDuration("SOLUTIONBENCH_SSE_HEARTBEAT", 15*time.Second),
		EnableAudit:      envBool("SOLUTIONBENCH_ENABLE_AUDIT", true),
		LogLevel:         slog.LevelInfo,
		APIToken:         envString("SOLUTIONBENCH_API_TOKEN", ""),
	}
}

func (config Config) IsLoopback() bool {
	host, _, err := net.SplitHostPort(config.Address)
	if err != nil {
		return false
	}
	if host == "localhost" {
		return true
	}
	ip := net.ParseIP(strings.Trim(host, "[]"))
	return ip != nil && ip.IsLoopback()
}

func envString(key, fallback string) string {
	if value := strings.TrimSpace(os.Getenv(key)); value != "" {
		return value
	}
	return fallback
}

func envBool(key string, fallback bool) bool {
	value := strings.TrimSpace(os.Getenv(key))
	if value == "" {
		return fallback
	}
	parsed, err := strconv.ParseBool(value)
	if err != nil {
		return fallback
	}
	return parsed
}

func envInt64(key string, fallback int64) int64 {
	value := strings.TrimSpace(os.Getenv(key))
	if value == "" {
		return fallback
	}
	parsed, err := strconv.ParseInt(value, 10, 64)
	if err != nil || parsed <= 0 {
		return fallback
	}
	return parsed
}

func envDuration(key string, fallback time.Duration) time.Duration {
	value := strings.TrimSpace(os.Getenv(key))
	if value == "" {
		return fallback
	}
	parsed, err := time.ParseDuration(value)
	if err != nil || parsed <= 0 {
		return fallback
	}
	return parsed
}
