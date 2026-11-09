package metrics

import (
	"encoding/binary"
	"fmt"
	"math"
)

type wavAnalysis struct {
	samples         uint64
	peak            float64
	sumSquares      float64
	clippingSamples uint64
	silenceSamples  uint64
	peakDBFS        float64
	rmsDBFS         float64
	integratedLUFS  float64
}

func analyzeInlineWAV(value map[string]any, silenceDBFS, clippingAmplitude float64) (wavAnalysis, error) {
	data, err := inlineAudioBytes(value)
	if err != nil {
		return wavAnalysis{}, err
	}
	return analyzeWAV(data, silenceDBFS, clippingAmplitude)
}

func analyzeWAV(data []byte, silenceDBFS, clippingAmplitude float64) (wavAnalysis, error) {
	if len(data) < 44 || string(data[0:4]) != "RIFF" || string(data[8:12]) != "WAVE" {
		return wavAnalysis{}, fmt.Errorf("unsupported WAV container")
	}

	var (
		formatCode uint16
		channels   uint16
		bits       uint16
		samples    []float64
	)
	for offset := 12; offset+8 <= len(data); {
		chunkID := string(data[offset : offset+4])
		chunkSize := int(binary.LittleEndian.Uint32(data[offset+4 : offset+8]))
		offset += 8
		if chunkSize < 0 || offset+chunkSize > len(data) {
			return wavAnalysis{}, fmt.Errorf("invalid WAV chunk %q", chunkID)
		}
		chunk := data[offset : offset+chunkSize]
		switch chunkID {
		case "fmt ":
			if len(chunk) < 16 {
				return wavAnalysis{}, fmt.Errorf("invalid WAV fmt chunk")
			}
			formatCode = binary.LittleEndian.Uint16(chunk[0:2])
			channels = binary.LittleEndian.Uint16(chunk[2:4])
			bits = binary.LittleEndian.Uint16(chunk[14:16])
			if channels == 0 {
				return wavAnalysis{}, fmt.Errorf("WAV has no channels")
			}
		case "data":
			decoded, err := decodeWAVSamples(chunk, formatCode, bits)
			if err != nil {
				return wavAnalysis{}, err
			}
			samples = append(samples, decoded...)
		}
		offset += chunkSize
		if chunkSize%2 != 0 {
			offset++
		}
	}
	if len(samples) == 0 {
		return wavAnalysis{}, fmt.Errorf("WAV has no samples")
	}

	silenceAmplitude := math.Pow(10, silenceDBFS/20)
	result := wavAnalysis{samples: uint64(len(samples))}
	for _, sample := range samples {
		amplitude := math.Abs(sample)
		result.peak = math.Max(result.peak, amplitude)
		result.sumSquares += sample * sample
		if amplitude >= clippingAmplitude {
			result.clippingSamples++
		}
		if amplitude <= silenceAmplitude {
			result.silenceSamples++
		}
	}
	result.peakDBFS = amplitudeDBFS(result.peak)
	result.rmsDBFS = amplitudeDBFS(math.Sqrt(result.sumSquares / float64(result.samples)))
	result.integratedLUFS = -0.691 + 10*math.Log10(result.sumSquares/float64(result.samples))
	if result.integratedLUFS < -70 {
		result.integratedLUFS = -70
	}
	return result, nil
}

func decodeWAVSamples(data []byte, formatCode, bits uint16) ([]float64, error) {
	switch {
	case formatCode == 1 && bits == 8:
		result := make([]float64, len(data))
		for index, value := range data {
			result[index] = (float64(value) - 128) / 128
		}
		return result, nil
	case formatCode == 1 && bits == 16:
		result := make([]float64, len(data)/2)
		for index := range result {
			value := int16(binary.LittleEndian.Uint16(data[index*2 : index*2+2])) //nolint:gosec // PCM samples intentionally reinterpret two's-complement bits.
			result[index] = float64(value) / 32768
		}
		return result, nil
	case formatCode == 1 && bits == 24:
		result := make([]float64, len(data)/3)
		for index := range result {
			start := index * 3
			value := int32(data[start]) | int32(data[start+1])<<8 | int32(data[start+2])<<16
			if value&0x800000 != 0 {
				value |= ^0xffffff
			}
			result[index] = float64(value) / 8388608
		}
		return result, nil
	case formatCode == 1 && bits == 32:
		result := make([]float64, len(data)/4)
		for index := range result {
			value := int32(binary.LittleEndian.Uint32(data[index*4 : index*4+4])) //nolint:gosec // PCM samples intentionally reinterpret two's-complement bits.
			result[index] = float64(value) / 2147483648
		}
		return result, nil
	case formatCode == 3 && bits == 32:
		result := make([]float64, len(data)/4)
		for index := range result {
			result[index] = float64(math.Float32frombits(binary.LittleEndian.Uint32(data[index*4 : index*4+4])))
		}
		return result, nil
	default:
		return nil, fmt.Errorf("unsupported PCM WAV format code=%d bits=%d", formatCode, bits)
	}
}

func amplitudeDBFS(amplitude float64) float64 {
	if amplitude <= 0 {
		return -120
	}
	value := 20 * math.Log10(amplitude)
	if value < -120 {
		return -120
	}
	return value
}
