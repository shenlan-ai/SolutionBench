package solcommon

import (
	"regexp"
	"strconv"
	"strings"
	"sync"
	"testing"
	"time"
)

func TestIDsAreStableAndPrefixed(t *testing.T) {
	t.Parallel()

	id := NewID("run")
	if !strings.HasPrefix(id, "run_") {
		t.Fatalf("NewID() = %q", id)
	}
	if second := NewID("run"); second == id {
		t.Fatalf("NewID() returned a duplicate identifier %q", id)
	}
}

func TestNewKebabIDUsesLowercaseKebabParts(t *testing.T) {
	t.Parallel()

	id := NewKebabID("template")
	if !strings.HasPrefix(id, "template-") {
		t.Fatalf("NewKebabID() = %q", id)
	}
	if strings.ContainsAny(id, "_ \t\r\n") {
		t.Fatalf("NewKebabID() contains a non-kebab separator: %q", id)
	}
	if second := NewKebabID("template"); second == id {
		t.Fatalf("NewKebabID() returned a duplicate identifier %q", id)
	}
}

func TestGeneratedIDsUseSnowflakeSuffixes(t *testing.T) {
	t.Parallel()

	underscored := NewID("run")
	if !regexp.MustCompile(`^run_[0-9]+$`).MatchString(underscored) {
		t.Fatalf("NewID() = %q", underscored)
	}
	if value, err := strconv.ParseInt(strings.TrimPrefix(underscored, "run_"), 10, 64); err != nil || value <= 0 {
		t.Fatalf("NewID() snowflake value = %d, err = %v", value, err)
	}

	kebab := NewKebabID("template")
	if !regexp.MustCompile(`^template-[0-9]+$`).MatchString(kebab) {
		t.Fatalf("NewKebabID() = %q", kebab)
	}
	if value, err := strconv.ParseInt(strings.TrimPrefix(kebab, "template-"), 10, 64); err != nil || value <= 0 {
		t.Fatalf("NewKebabID() snowflake value = %d, err = %v", value, err)
	}
}

func TestSnowflakeIDsIncreaseSequentially(t *testing.T) {
	t.Parallel()

	previous := int64(0)
	for index := 0; index < 1000; index++ {
		id := NewID("run")
		value, err := strconv.ParseInt(strings.TrimPrefix(id, "run_"), 10, 64)
		if err != nil {
			t.Fatalf("parse %q: %v", id, err)
		}
		if value <= previous {
			t.Fatalf("snowflake ID %d did not increase after %d", value, previous)
		}
		previous = value
	}
}

func TestSnowflakeIDsAreUniqueUnderConcurrency(t *testing.T) {
	t.Parallel()

	const count = 5000
	ids := make(chan string, count)
	var waitGroup sync.WaitGroup
	for index := 0; index < count; index++ {
		waitGroup.Add(1)
		go func() {
			defer waitGroup.Done()
			ids <- NewID("run")
		}()
	}
	waitGroup.Wait()
	close(ids)

	seen := make(map[string]struct{}, count)
	for id := range ids {
		if _, exists := seen[id]; exists {
			t.Fatalf("duplicate snowflake ID %q", id)
		}
		seen[id] = struct{}{}
	}
}

func TestHashJSONIgnoresMapOrder(t *testing.T) {
	t.Parallel()

	left, err := HashJSON(map[string]any{"b": 2, "a": 1})
	if err != nil {
		t.Fatal(err)
	}
	right, err := HashJSON(map[string]any{"a": 1, "b": 2})
	if err != nil {
		t.Fatal(err)
	}
	if left != right {
		t.Fatalf("HashJSON() = %q and %q", left, right)
	}
}

func TestParseTimeNormalizesUTC(t *testing.T) {
	t.Parallel()

	parsed, err := ParseTime("2026-09-24T12:00:00+08:00")
	if err != nil {
		t.Fatal(err)
	}
	if parsed.Location() != time.UTC {
		t.Fatalf("ParseTime() location = %v", parsed.Location())
	}
}
