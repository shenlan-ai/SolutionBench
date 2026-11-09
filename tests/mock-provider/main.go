package main

import (
	"bytes"
	"encoding/base64"
	"encoding/binary"
	"encoding/json"
	"fmt"
	"log/slog"
	"math"
	"net/http"
	"os"
	"strings"
	"time"
)

func main() {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	address := os.Getenv("MOCK_PROVIDER_ADDR")
	if address == "" {
		address = "127.0.0.1:8000"
	}
	server := &http.Server{
		Addr:              address,
		Handler:           routes(),
		ReadHeaderTimeout: 5 * time.Second,
	}
	logger.Info("mock provider listening", "address", address)
	if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
		logger.Error("mock provider stopped", "error", err)
		os.Exit(1)
	}
}

func routes() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("/healthz", func(writer http.ResponseWriter, _ *http.Request) {
		writeJSON(writer, http.StatusOK, map[string]any{"status": "ok"})
	})
	mux.HandleFunc("/v1/chat/completions", func(writer http.ResponseWriter, request *http.Request) {
		var body struct {
			Messages []struct {
				Role    string `json:"role"`
				Content string `json:"content"`
			} `json:"messages"`
		}
		if err := json.NewDecoder(request.Body).Decode(&body); err != nil {
			writeJSON(writer, http.StatusBadRequest, map[string]any{"error": err.Error()})
			return
		}
		text := ""
		if len(body.Messages) > 1 {
			text = body.Messages[len(body.Messages)-1].Content
		}
		label := classify(text)
		content, _ := json.Marshal(map[string]string{"label": label})
		writeJSON(writer, http.StatusOK, map[string]any{
			"id": "mock-completion",
			"choices": []map[string]any{{
				"index":         0,
				"message":       map[string]string{"role": "assistant", "content": string(content)},
				"finish_reason": "stop",
			}},
			"usage": map[string]int{
				"prompt_tokens":     10,
				"completion_tokens": 4,
				"total_tokens":      14,
			},
		})
	})
	mux.HandleFunc("/classify", func(writer http.ResponseWriter, request *http.Request) {
		var body struct {
			Text string `json:"text"`
		}
		if err := json.NewDecoder(request.Body).Decode(&body); err != nil {
			writeJSON(writer, http.StatusBadRequest, map[string]any{"error": err.Error()})
			return
		}
		writeJSON(writer, http.StatusOK, map[string]any{
			"label":      classify(body.Text),
			"model":      "mock-classifier",
			"request_id": "mock-request",
		})
	})
	mux.HandleFunc("/ocr", func(writer http.ResponseWriter, request *http.Request) {
		var body struct {
			ImageURL string `json:"image_url"`
		}
		if err := json.NewDecoder(request.Body).Decode(&body); err != nil {
			writeJSON(writer, http.StatusBadRequest, map[string]any{"error": err.Error()})
			return
		}
		text := "mock OCR text"
		switch {
		case strings.Contains(body.ImageURL, "receipt-1"):
			text = "金额 128.00 元"
		case strings.Contains(body.ImageURL, "invoice-2"):
			text = "Invoice Total 42.00"
		}
		writeJSON(writer, http.StatusOK, map[string]any{"text": text})
	})
	mux.HandleFunc("/asr", func(writer http.ResponseWriter, request *http.Request) {
		var body struct {
			AudioURL string `json:"audio_url"`
		}
		if err := json.NewDecoder(request.Body).Decode(&body); err != nil {
			writeJSON(writer, http.StatusBadRequest, map[string]any{"error": err.Error()})
			return
		}
		text := "mock transcription"
		switch {
		case strings.Contains(body.AudioURL, "call-1"):
			text = "请查询账户余额"
		case strings.Contains(body.AudioURL, "call-2"):
			text = "Book a meeting tomorrow"
		}
		writeJSON(writer, http.StatusOK, map[string]any{"text": text})
	})
	mux.HandleFunc("/tts", func(writer http.ResponseWriter, request *http.Request) {
		var body struct {
			Text string `json:"text"`
		}
		if err := json.NewDecoder(request.Body).Decode(&body); err != nil {
			writeJSON(writer, http.StatusBadRequest, map[string]any{"error": err.Error()})
			return
		}
		audio := sineWAV(1.0, 16000)
		writeJSON(writer, http.StatusOK, map[string]any{
			"audio_base64":     base64.StdEncoding.EncodeToString(audio),
			"duration_seconds": 1.0,
			"sample_rate":      16000,
			"mime_type":        "audio/wav",
			"transcript":       body.Text,
		})
	})
	return mux
}

func sineWAV(durationSeconds float64, sampleRate int) []byte {
	sampleCount := int(durationSeconds * float64(sampleRate))
	pcm := make([]byte, sampleCount*2)
	for index := 0; index < sampleCount; index++ {
		sample := int16(math.Sin(2*math.Pi*440*float64(index)/float64(sampleRate)) * 6000)
		binary.LittleEndian.PutUint16(pcm[index*2:], uint16(sample)) //nolint:gosec // PCM samples intentionally wrap to unsigned 16-bit.
	}
	var buffer bytes.Buffer
	buffer.WriteString("RIFF")
	_ = binary.Write(&buffer, binary.LittleEndian, uint32(36+len(pcm))) //nolint:gosec // WAV sizes are bounded by fixture duration.
	buffer.WriteString("WAVEfmt ")
	_ = binary.Write(&buffer, binary.LittleEndian, uint32(16))
	_ = binary.Write(&buffer, binary.LittleEndian, uint16(1))
	_ = binary.Write(&buffer, binary.LittleEndian, uint16(1))
	_ = binary.Write(&buffer, binary.LittleEndian, uint32(sampleRate))   //nolint:gosec // WAV sample rates are positive fixture constants.
	_ = binary.Write(&buffer, binary.LittleEndian, uint32(sampleRate*2)) //nolint:gosec // WAV byte rate is a positive fixture value.
	_ = binary.Write(&buffer, binary.LittleEndian, uint16(2))
	_ = binary.Write(&buffer, binary.LittleEndian, uint16(16))
	buffer.WriteString("data")
	_ = binary.Write(&buffer, binary.LittleEndian, uint32(len(pcm))) //nolint:gosec // WAV payload is bounded by fixture duration.
	buffer.Write(pcm)
	return buffer.Bytes()
}

func classify(text string) string {
	lower := strings.ToLower(text)
	for _, word := range []string{"excellent", "great", "love", "good"} {
		if strings.Contains(lower, word) {
			return "positive"
		}
	}
	return "negative"
}

func writeJSON(writer http.ResponseWriter, status int, value any) {
	writer.Header().Set("Content-Type", "application/json")
	writer.WriteHeader(status)
	if err := json.NewEncoder(writer).Encode(value); err != nil {
		_, _ = fmt.Fprintln(writer, `{"error":"encode response"}`)
	}
}
