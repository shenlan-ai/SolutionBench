package solcommon

import (
	"strings"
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
