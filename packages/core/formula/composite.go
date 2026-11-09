package formula

import (
	"errors"
	"fmt"
	"strconv"
	"strings"

	"github.com/expr-lang/expr/ast"
	"github.com/expr-lang/expr/conf"
	"github.com/expr-lang/expr/parser"
)

type compositeProgram struct {
	fields map[string]string
	terms  []*Program
	result *Program
	direct bool
}

// rewriteFields lexes references without interpreting bracket text inside strings.
func rewriteFields(source string) (string, map[string]string, error) {
	return rewriteReferences(source, func(path string) (string, error) { return path, ValidatePath(path) })
}

func rewriteReferences(source string, resolve func(string) (string, error)) (string, map[string]string, error) {
	source = rewriteFunctionNames(source, map[string]string{"count": "sb_count", "sum": "sb_sum", "contains": "sb_contains"})
	var out strings.Builder
	fields, aliases := map[string]string{}, map[string]string{}
	for i := 0; i < len(source); {
		ch := source[i]
		if ch == '\'' || ch == '"' || ch == '`' {
			start := i
			i++
			for i < len(source) {
				if source[i] == '\\' && ch != '`' {
					i += 2
					continue
				}
				if source[i] == ch {
					i++
					break
				}
				i++
			}
			if i > len(source) || source[i-1] != ch {
				return "", nil, errors.New("unterminated string")
			}
			out.WriteString(source[start:i])
			continue
		}
		if ch != '[' {
			out.WriteByte(ch)
			i++
			continue
		}
		end := strings.IndexByte(source[i:], ']')
		if end < 0 {
			return "", nil, errors.New("field reference requires closing ]")
		}
		path, err := resolve(source[i+1 : i+end])
		if err != nil {
			return "", nil, err
		}
		alias, ok := aliases[path]
		if !ok {
			alias = fmt.Sprintf("field_%d", len(fields))
			aliases[path], fields[alias] = alias, path
		}
		out.WriteString(alias)
		i += end + 1
	}
	if len(fields) > 32 {
		return "", nil, errors.New("at most 32 field references are supported")
	}
	return out.String(), fields, nil
}

// rewriteFunctionNames shields public function calls from parser keywords.
func rewriteFunctionNames(source string, names map[string]string) string {
	var out strings.Builder
	for i := 0; i < len(source); {
		start := i
		ch := source[i]
		switch {
		case ch == '\'' || ch == '"' || ch == '`':
			i++
			for i < len(source) {
				if source[i] == '\\' && ch != '`' {
					i += 2
					continue
				}
				if source[i] == ch {
					i++
					break
				}
				i++
			}
			if i > len(source) {
				i = len(source)
			}
		case isNameByte(ch):
			for i < len(source) && isNameByte(source[i]) {
				i++
			}
			end := i
			for end < len(source) && strings.ContainsRune(" \t\r\n", rune(source[end])) {
				end++
			}
			if replacement := names[source[start:i]]; replacement != "" && end < len(source) && source[end] == '(' {
				out.WriteString(replacement)
				continue
			}
		default:
			i++
		}
		out.WriteString(source[start:i])
	}
	return out.String()
}

func isNameByte(ch byte) bool {
	return ch >= 'a' && ch <= 'z' || ch >= 'A' && ch <= 'Z' || ch >= '0' && ch <= '9' || ch == '_'
}

type aggregateExtractor struct {
	fields map[string]string
	terms  []*Program
	err    error
	nodes  int
}

var aggregateFunctions = map[string]string{
	"mean": "mean", "sb_sum": "sum", "sb_count": "count", "rate": "rate", "percentile": "percentile",
	"ratio_of_sums": "ratio-of-sums", "macro_precision": "macro-precision", "macro_recall": "macro-recall", "macro_f1": "macro-f1",
}

func (v *aggregateExtractor) Visit(node *ast.Node) {
	v.nodes++
	if v.nodes > 256 {
		v.err = errors.New("expression is too complex")
	}
	call, ok := (*node).(*ast.CallNode)
	if !ok || v.err != nil {
		return
	}
	callee, ok := call.Callee.(*ast.IdentifierNode)
	if !ok || aggregateFunctions[callee.Value] == "" {
		return
	}
	c := Calculation{Engine: Engine, Aggregation: aggregateFunctions[callee.Value], Missing: "error", Bindings: v.fields}
	args := call.Arguments
	if c.Aggregation == "count" && len(args) == 0 {
		c.Expression = "1"
	} else {
		arity := 1
		if c.Aggregation == "percentile" || c.Aggregation == "ratio-of-sums" || strings.HasPrefix(c.Aggregation, "macro-") {
			arity = 2
		}
		if len(args) != arity {
			v.err = fmt.Errorf("%s expects %d arguments", callee.Value, arity)
			return
		}
		c.Expression = args[0].String()
		if arity == 2 {
			if c.Aggregation == "percentile" {
				c.Percentile, v.err = strconv.ParseFloat(args[1].String(), 64)
				if v.err != nil {
					v.err = errors.New("percentile requires a constant in (0,100]")
					return
				}
			} else {
				c.Denominator = args[1].String()
			}
		}
	}
	term, err := Compile(c)
	if err != nil {
		v.err = fmt.Errorf("%s: %w (aggregate functions cannot be nested)", callee.Value, err)
		return
	}
	if len(v.terms) >= 16 {
		v.err = errors.New("at most 16 aggregate calls are supported")
		return
	}
	*node = &ast.IdentifierNode{Value: fmt.Sprintf("aggregate_%d", len(v.terms))}
	v.terms = append(v.terms, term)
}

func compileComposite(c Calculation) (*Program, error) {
	if len(c.Expression) == 0 || len(c.Expression) > 4096 {
		return nil, errors.New("expression must contain 1..4096 bytes")
	}
	if (c.Engine != VariableEngine && len(c.Bindings) != 0) || c.Aggregation != "" || c.Denominator != "" || c.Percentile != 0 {
		return nil, errors.New("v2 defines fields and aggregation inside expression; remove bindings, aggregation, denominator and percentile")
	}
	if c.Missing != "skip" && c.Missing != "error" && c.Missing != "zero" {
		return nil, errors.New("missing must be error, skip or zero")
	}
	source, fields, err := rewriteFields(c.Expression)
	if c.Engine == VariableEngine {
		source, fields, err = rewriteReferences(c.Expression, func(name string) (string, error) {
			path, ok := c.Bindings[name]
			if !ok {
				return "", fmt.Errorf("undeclared or unmapped variable %q", name)
			}
			return path, nil
		})
	}
	if err != nil {
		return nil, err
	}
	config := conf.CreateNew()
	config.MaxNodes = 256
	for name := range config.Builtins {
		config.Disabled[name] = true
	}
	var expressionParser parser.Parser
	tree, err := expressionParser.Parse(source, config)
	if err != nil {
		return nil, err
	}
	v := &aggregateExtractor{fields: fields}
	ast.Walk(&tree.Node, v)
	if v.err != nil {
		return nil, v.err
	}
	if len(v.terms) == 0 {
		return nil, errors.New("include an aggregate function, for example mean([record.latency_ms])")
	}
	bindings := map[string]string{}
	for i, term := range v.terms {
		bindings[fmt.Sprintf("aggregate_%d", i)] = fmt.Sprintf("output.aggregate_%d", i)
		if c.Missing == "zero" && strings.HasPrefix(term.Calculation.Aggregation, "macro-") {
			return nil, errors.New("macro metrics require error or skip for missing labels")
		}
	}
	result, err := Compile(Calculation{Engine: Engine, Expression: tree.Node.String(), Bindings: bindings, Aggregation: "sum", Missing: "error"})
	if err != nil {
		return nil, fmt.Errorf("fields must be inside aggregate functions: %w", err)
	}
	direct := len(v.terms) == 1 && tree.Node.String() == "aggregate_0"
	return &Program{Calculation: c, composite: &compositeProgram{fields: fields, terms: v.terms, result: result, direct: direct}}, nil
}

func (p *Program) batchComposite(sources []map[string]any) (Aggregate, error) {
	result := Aggregate{}
	terms := make([]Aggregate, len(p.composite.terms))
	for i, source := range sources {
		values := make([]Value, len(terms))
		var rowError error
		for j, term := range p.composite.terms {
			value, err := term.Evaluate(source)
			if err == nil {
				err = validateValue(term.Calculation, value)
			}
			if err != nil {
				rowError = err
				break
			}
			value.Index = i
			values[j] = value
		}
		if rowError != nil {
			result.ErrorCount++
			message := fmt.Sprintf("sample %d: %v", i+1, rowError)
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
				for j := range values {
					values[j] = Value{Index: i, Value: float64(0), Denominator: float64(0)}
				}
			}
		}
		result.Evaluated++
		for j := range values {
			terms[j].Samples = append(terms[j].Samples, values[j])
		}
	}
	if result.Evaluated == 0 {
		return result, nil
	}
	output := map[string]any{}
	for i, term := range p.composite.terms {
		a, err := term.aggregateSamples(terms[i])
		if err != nil {
			return result, err
		}
		if a.Value == nil {
			result.ErrorCount += a.ErrorCount
			result.Errors = append(result.Errors, a.Errors...)
			return result, nil
		}
		output[fmt.Sprintf("aggregate_%d", i)] = *a.Value
		a.Samples = nil
		result.Components = append(result.Components, a)
	}
	value, err := p.composite.result.Evaluate(map[string]any{"output": output})
	if err == nil {
		var number float64
		number, err = Number(value.Value)
		if err == nil {
			result.Value, result.Numerator, result.Denominator = &number, number, 1
			if p.composite.direct {
				result.Numerator, result.Denominator = result.Components[0].Numerator, result.Components[0].Denominator
			}
		}
	}
	if err != nil {
		result.ErrorCount++
		result.Errors = append(result.Errors, "aggregate: "+err.Error())
		if p.Calculation.Missing == "error" {
			return result, err
		}
	}
	return result, nil
}
