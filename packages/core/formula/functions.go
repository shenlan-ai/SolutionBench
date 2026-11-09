package formula

import (
	"errors"
	"fmt"
	"math"
	"reflect"
	"strings"
	"unicode/utf8"

	"golang.org/x/text/unicode/norm"
)

var functions = map[string]func(...any) (any, error){
	"equal": func(args ...any) (any, error) {
		if len(args) != 2 {
			return nil, errors.New("equal expects two values")
		}
		a, ae := Number(args[0])
		b, be := Number(args[1])
		if ae == nil && be == nil {
			_, ab := args[0].(bool)
			_, bb := args[1].(bool)
			if ab != bb {
				return false, nil
			}
			return a == b, nil
		}
		return reflect.DeepEqual(args[0], args[1]), nil
	},
	"lower": textFunction(strings.ToLower), "trim": textFunction(strings.TrimSpace), "normalize": textFunction(func(s string) string { return norm.NFC.String(strings.Join(strings.Fields(strings.ToLower(s)), " ")) }),
	"char_length": func(args ...any) (any, error) {
		a, _, err := texts(args, 1)
		if err != nil {
			return nil, err
		}
		return utf8.RuneCountInString(a), nil
	},
	"word_length": func(args ...any) (any, error) {
		a, _, err := texts(args, 1)
		if err != nil {
			return nil, err
		}
		return len(strings.Fields(a)), nil
	},
	"char_errors": func(args ...any) (any, error) {
		a, b, err := texts(args, 2)
		if err != nil {
			return nil, err
		}
		return distance([]rune(a), []rune(b))
	},
	"word_errors": func(args ...any) (any, error) {
		a, b, err := texts(args, 2)
		if err != nil {
			return nil, err
		}
		return distance(strings.Fields(a), strings.Fields(b))
	},
	"contains": containsText, "sb_contains": containsText,
	"abs": func(args ...any) (any, error) {
		if len(args) != 1 {
			return nil, errors.New("abs expects one number")
		}
		n, err := Number(args[0])
		return math.Abs(n), err
	},
	"min": numberPair(math.Min), "max": numberPair(math.Max),
}

func containsText(args ...any) (any, error) {
	a, b, err := texts(args, 2)
	if err != nil {
		return nil, err
	}
	return strings.Contains(a, b), nil
}

func texts(args []any, count int) (string, string, error) {
	if len(args) != count {
		return "", "", fmt.Errorf("expected %d text arguments", count)
	}
	values := []string{"", ""}
	for i, arg := range args {
		text, ok := arg.(string)
		if !ok {
			return "", "", errors.New("text function requires strings")
		}
		if len(text) > 65536 {
			return "", "", errors.New("text exceeds 65536 bytes")
		}
		values[i] = text
	}
	return values[0], values[1], nil
}
func textFunction(fn func(string) string) func(...any) (any, error) {
	return func(args ...any) (any, error) {
		a, _, err := texts(args, 1)
		if err != nil {
			return nil, err
		}
		return fn(a), nil
	}
}
func numberPair(fn func(float64, float64) float64) func(...any) (any, error) {
	return func(args ...any) (any, error) {
		if len(args) != 2 {
			return nil, errors.New("expected two numbers")
		}
		a, err := Number(args[0])
		if err != nil {
			return nil, err
		}
		b, err := Number(args[1])
		if err != nil {
			return nil, err
		}
		return fn(a, b), nil
	}
}
func distance[T comparable](a, b []T) (int, error) {
	if int64(len(a))*int64(len(b)) > 4000000 {
		return 0, errors.New("edit distance exceeds 4000000 comparisons")
	}
	previous := make([]int, len(b)+1)
	for j := range previous {
		previous[j] = j
	}
	for i := range a {
		current := make([]int, len(b)+1)
		current[0] = i + 1
		for j := range b {
			cost := 0
			if a[i] != b[j] {
				cost = 1
			}
			current[j+1] = min(current[j]+1, previous[j+1]+1, previous[j]+cost)
		}
		previous = current
	}
	return previous[len(b)], nil
}
