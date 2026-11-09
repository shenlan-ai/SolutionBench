package formula

import (
	"errors"
	"fmt"
	"math"
	"sort"
	"strings"
)

type Aggregate struct {
	Value       *float64    `json:"value"`
	Numerator   float64     `json:"numerator"`
	Denominator float64     `json:"denominator"`
	Evaluated   int         `json:"evaluated"`
	Skipped     int         `json:"skipped"`
	ErrorCount  int         `json:"error_count"`
	Errors      []string    `json:"errors,omitempty"`
	Samples     []Value     `json:"samples,omitempty"`
	Components  []Aggregate `json:"components,omitempty"`
}

func (p *Program) Batch(sources []map[string]any) (Aggregate, error) {
	if p.composite != nil {
		return p.batchComposite(sources)
	}
	result := Aggregate{}
	for i, source := range sources {
		value, err := p.Evaluate(source)
		if err == nil {
			err = validateValue(p.Calculation, value)
		}
		if err != nil {
			result.ErrorCount++
			message := fmt.Sprintf("sample %d: %v", i+1, err)
			if len(result.Errors) < 20 {
				result.Errors = append(result.Errors, message)
			}
			switch p.Calculation.Missing {
			case "error":
				return result, errors.New(message)
			case "skip":
				result.Skipped++
				continue
			case "zero":
				value = Value{Value: float64(0), Denominator: float64(0)}
			}
		}
		value.Index = i
		result.Samples = append(result.Samples, value)
	}
	return p.aggregateSamples(result)
}

func (p *Program) aggregateSamples(result Aggregate) (Aggregate, error) {
	result.Evaluated = len(result.Samples)
	if result.Evaluated == 0 {
		return result, nil
	}
	c := p.Calculation
	var number float64
	if strings.HasPrefix(c.Aggregation, "macro-") {
		labels := map[string]bool{}
		tp, fp, fn := map[string]float64{}, map[string]float64{}, map[string]float64{}
		for _, v := range result.Samples {
			predicted := v.Value.(string)
			expected := v.Denominator.(string)
			labels[predicted] = true
			labels[expected] = true
			if predicted == expected {
				tp[expected]++
			} else {
				fp[predicted]++
				fn[expected]++
			}
		}
		keys := make([]string, 0, len(labels))
		for label := range labels {
			keys = append(keys, label)
		}
		sort.Strings(keys)
		for _, label := range keys {
			precision, recall := float64(0), float64(0)
			if d := tp[label] + fp[label]; d > 0 {
				precision = tp[label] / d
			}
			if d := tp[label] + fn[label]; d > 0 {
				recall = tp[label] / d
			}
			switch c.Aggregation {
			case "macro-precision":
				number += precision
			case "macro-recall":
				number += recall
			case "macro-f1":
				if precision+recall > 0 {
					number += 2 * precision * recall / (precision + recall)
				}
			}
		}
		result.Numerator = number
		result.Denominator = float64(len(labels))
		number /= result.Denominator
	} else {
		values := make([]float64, 0, len(result.Samples))
		for _, v := range result.Samples {
			n, _ := Number(v.Value)
			values = append(values, n)
			result.Numerator += n
			if c.Aggregation == "ratio-of-sums" {
				d, _ := Number(v.Denominator)
				result.Denominator += d
			}
		}
		switch c.Aggregation {
		case "mean", "rate":
			result.Denominator = float64(len(values))
			number = result.Numerator / result.Denominator
		case "sum":
			result.Denominator = 1
			number = result.Numerator
		case "count":
			number = float64(len(values))
			result.Numerator = number
			result.Denominator = 1
		case "ratio-of-sums":
			if result.Denominator == 0 {
				result.ErrorCount++
				result.Errors = append(result.Errors, "aggregate denominator is zero")
				return result, nil
			}
			number = result.Numerator / result.Denominator
		case "percentile":
			sort.Float64s(values)
			position := (c.Percentile / 100) * float64(len(values)-1)
			low, high := int(math.Floor(position)), int(math.Ceil(position))
			number = values[low] + (values[high]-values[low])*(position-float64(low))
			result.Numerator = number
			result.Denominator = 1
		}
	}
	if math.IsNaN(number) || math.IsInf(number, 0) {
		return result, errors.New("aggregate is not finite")
	}
	result.Value = &number
	return result, nil
}

func validateValue(c Calculation, v Value) error {
	if strings.HasPrefix(c.Aggregation, "macro-") {
		if _, ok := v.Value.(string); !ok {
			return errors.New("macro prediction must be a string")
		}
		if _, ok := v.Denominator.(string); !ok {
			return errors.New("macro reference must be a string")
		}
		return nil
	}
	n, err := Number(v.Value)
	if err != nil {
		return err
	}
	if c.Aggregation == "rate" && (n < 0 || n > 1) {
		return errors.New("rate expects a value in [0,1]")
	}
	if c.Aggregation == "ratio-of-sums" {
		d, e := Number(v.Denominator)
		if e != nil {
			return e
		}
		if d < 0 {
			return errors.New("ratio denominator must not be negative")
		}
	}
	return nil
}
