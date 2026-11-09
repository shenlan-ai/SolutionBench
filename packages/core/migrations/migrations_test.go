package migrations

import (
	"testing"
)

func TestEmbeddedMigrationsArePresent(t *testing.T) {
	t.Parallel()

	entries, err := files.ReadDir(".")
	if err != nil {
		t.Fatal(err)
	}
	var up, down int
	for _, entry := range entries {
		switch {
		case len(entry.Name()) > 7 && entry.Name()[len(entry.Name())-7:] == ".up.sql":
			up++
		case len(entry.Name()) > 9 && entry.Name()[len(entry.Name())-9:] == ".down.sql":
			down++
		}
	}
	if up == 0 || up != down {
		t.Fatalf("embedded migration count: up=%d down=%d", up, down)
	}
}
