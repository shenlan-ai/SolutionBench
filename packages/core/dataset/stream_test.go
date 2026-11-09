package dataset

import (
	"bytes"
	"encoding/json"
	"fmt"
	"runtime"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
)

func TestStreamInferenceMatchesSmallDatasetAndHash(t *testing.T) {
	for _, format := range []string{"csv", "jsonl"} {
		source := "case_id,text,label,slice\n1,hello,positive,en\n2,world,negative,zh\n"
		if format == "jsonl" {
			source = `{"case_id":"1","text":"hello","label":"positive","slice":"en"}` + "\n" + `{"case_id":"2","text":"world","label":"negative","slice":"zh"}`
		}
		options := Options{LabelField: "label"}
		expected, err := Parse(format, []byte(source), options)
		if err != nil {
			t.Fatal(err)
		}
		actual, err := InferReader(format, strings.NewReader(source), options)
		if err != nil {
			t.Fatal(err)
		}
		left, _ := json.Marshal(expected.Schema)
		right, _ := json.Marshal(actual.Schema)
		if !bytes.Equal(left, right) {
			t.Fatalf("schema differs %s %s", left, right)
		}
		hash, _ := common.HashJSON(expected.Records)
		if hash != actual.ContentHash {
			t.Fatalf("hash %s %s", hash, actual.ContentHash)
		}
	}
}

func TestStreamingRejectsLateDuplicateAndMissingIdentifier(t *testing.T) {
	for _, source := range []string{"case_id,text\na,one\na,two\n", "case_id,text\na,one\n,two\n"} {
		result, err := InferReader("csv", strings.NewReader(source), Options{})
		if err == nil || len(result.Errors) == 0 {
			t.Fatalf("accepted %q", source)
		}
	}
}

func BenchmarkStreamingCases(b *testing.B) {
	for _, count := range []int{10_000, 100_000} {
		b.Run(fmt.Sprint(count), func(b *testing.B) {
			var source strings.Builder
			source.WriteString("case_id,text,label\n")
			for index := 0; index < count; index++ {
				fmt.Fprintf(&source, "%d,%s,positive\n", index, strings.Repeat("x", 512))
			}
			data := source.String()
			runtime.GC()
			var initial runtime.MemStats
			runtime.ReadMemStats(&initial)
			var peak atomic.Uint64
			peak.Store(initial.HeapAlloc)
			stop, stopped := make(chan struct{}), make(chan struct{})
			go func() {
				defer close(stopped)
				ticker := time.NewTicker(time.Millisecond)
				defer ticker.Stop()
				for {
					select {
					case <-stop:
						return
					case <-ticker.C:
						var sample runtime.MemStats
						runtime.ReadMemStats(&sample)
						peak.Store(max(peak.Load(), sample.HeapAlloc))
					}
				}
			}()
			defer func() { close(stop); <-stopped }()
			b.ReportAllocs()
			b.SetBytes(int64(len(data)))
			b.ResetTimer()
			for iteration := 0; iteration < b.N; iteration++ {
				result, err := InferReader("csv", strings.NewReader(data), Options{})
				if err != nil || result.Count != count {
					b.Fatal(err)
				}
			}
			b.StopTimer()
			b.ReportMetric(float64(peak.Load()-initial.HeapAlloc), "peak-heap-B")
		})
	}
}
