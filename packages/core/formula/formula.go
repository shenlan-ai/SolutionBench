// Package formula evaluates bounded, side effect free metric expressions.
package formula

import (
	"errors"
	"fmt"
	"math"
	"regexp"
	"strconv"
	"strings"

	"github.com/expr-lang/expr"
	"github.com/expr-lang/expr/ast"
	"github.com/expr-lang/expr/vm"
)

const Engine = "metric-formula/v1"
const SingleExpressionEngine = "metric-formula/v2"
const VariableEngine = "metric-formula/v3"

type Variable struct {
	Name        string `json:"name" yaml:"name"`
	Description string `json:"description,omitempty" yaml:"description,omitempty"`
}

type Calculation struct {
	Engine      string            `json:"engine" yaml:"engine"`
	Expression  string            `json:"expression" yaml:"expression"`
	Bindings    map[string]string `json:"bindings,omitempty" yaml:"bindings,omitempty"`
	Variables   []Variable        `json:"variables,omitempty" yaml:"variables,omitempty"`
	Aggregation string            `json:"aggregation,omitempty" yaml:"aggregation,omitempty"`
	Denominator string            `json:"denominator,omitempty" yaml:"denominator,omitempty"`
	Percentile  float64           `json:"percentile,omitempty" yaml:"percentile,omitempty"`
	Missing     string            `json:"missing" yaml:"missing"`
}

var RecordFields = map[string]string{
	"latency_ms": "number", "queue_latency_ms": "number", "total_latency_ms": "number",
	"status": "string", "error_type": "string", "error_message": "string", "timeout": "boolean",
}

var identifier = regexp.MustCompile(`^[a-zA-Z_][a-zA-Z0-9_]*$`)
var segment = regexp.MustCompile(`^[a-zA-Z_][a-zA-Z0-9_-]*$|^[0-9]+$`)

func (c Calculation) Validate() error {
	if c.Engine == VariableEngine && c.Bindings == nil {
		c.Bindings = make(map[string]string, len(c.Variables))
		for _, variable := range c.Variables {
			c.Bindings[variable.Name] = "input." + variable.Name
		}
	}
	_, err := Compile(c)
	return err
}

type Program struct {
	Calculation        Calculation
	value, denominator *vm.Program
	composite          *compositeProgram
}

func Compile(c Calculation) (*Program, error) {
	if c.Engine == VariableEngine {
		if err := validateVariables(c); err != nil {
			return nil, err
		}
		return compileComposite(c)
	}
	if len(c.Variables) != 0 {
		return nil, errors.New("variables require metric-formula/v3")
	}
	if c.Engine == SingleExpressionEngine {
		return compileComposite(c)
	}
	if c.Engine != Engine {
		return nil, fmt.Errorf("unsupported calculation engine %q", c.Engine)
	}
	switch c.Aggregation {
	case "mean", "sum", "count", "rate", "percentile", "ratio-of-sums", "macro-precision", "macro-recall", "macro-f1":
	default:
		return nil, fmt.Errorf("unsupported aggregation %q", c.Aggregation)
	}
	switch c.Missing {
	case "error", "skip", "zero":
	default:
		return nil, errors.New("missing must be error, skip or zero")
	}
	if c.Aggregation == "percentile" && (c.Percentile <= 0 || c.Percentile > 100 || math.IsNaN(c.Percentile)) {
		return nil, errors.New("percentile must be in (0,100]")
	}
	needsDenominator := c.Aggregation == "ratio-of-sums" || strings.HasPrefix(c.Aggregation, "macro-")
	if needsDenominator && strings.TrimSpace(c.Denominator) == "" {
		return nil, errors.New("this aggregation requires a denominator expression (reference label for macro metrics)")
	}
	if !needsDenominator && c.Denominator != "" {
		return nil, errors.New("denominator is only valid for ratio-of-sums or macro metrics")
	}
	if strings.HasPrefix(c.Aggregation, "macro-") && c.Missing == "zero" {
		return nil, errors.New("macro metrics require error or skip for missing labels")
	}
	if len(c.Bindings) > 32 {
		return nil, errors.New("at most 32 field bindings are supported")
	}
	env := map[string]any{}
	for alias, path := range c.Bindings {
		if !identifier.MatchString(alias) || functions[alias] != nil {
			return nil, fmt.Errorf("invalid or reserved field alias %q", alias)
		}
		if err := ValidatePath(path); err != nil {
			return nil, fmt.Errorf("binding %s: %w", alias, err)
		}
		env[alias] = nil
	}
	compile := func(source string) (*vm.Program, error) {
		if len(source) == 0 || len(source) > 4096 {
			return nil, errors.New("expression must contain 1..4096 bytes")
		}
		options := []expr.Option{expr.Env(map[string]any{}), expr.AllowUndefinedVariables(), expr.DisableAllBuiltins(), expr.Optimize(false)}
		for name, fn := range functions {
			options = append(options, expr.Function(name, fn))
		}
		source = rewriteFunctionNames(source, map[string]string{"contains": "sb_contains"})
		program, err := expr.Compile(source, options...)
		if err != nil {
			return nil, err
		}
		guard := &syntaxGuard{aliases: env}
		node := program.Node()
		ast.Walk(&node, guard)
		if guard.err != nil {
			return nil, guard.err
		}
		return program, nil
	}
	value, err := compile(c.Expression)
	if err != nil {
		return nil, err
	}
	var denominator *vm.Program
	if c.Denominator != "" {
		denominator, err = compile(c.Denominator)
		if err != nil {
			return nil, fmt.Errorf("denominator: %w", err)
		}
	}
	return &Program{Calculation: c, value: value, denominator: denominator}, nil
}

// FieldBindings returns validated dependencies for both expression versions.
func (p *Program) FieldBindings() map[string]string {
	if p.composite != nil {
		return p.composite.fields
	}
	return p.Calculation.Bindings
}

type syntaxGuard struct {
	aliases map[string]any
	err     error
	nodes   int
}

func (g *syntaxGuard) Visit(node *ast.Node) {
	g.nodes++
	if g.nodes > 256 {
		g.err = errors.New("expression is too complex")
		return
	}
	switch n := (*node).(type) {
	case *ast.IntegerNode, *ast.FloatNode, *ast.StringNode, *ast.BoolNode, *ast.NilNode, *ast.ConditionalNode:
	case *ast.UnaryNode:
		if n.Operator != "!" && n.Operator != "not" && n.Operator != "+" && n.Operator != "-" {
			g.err = errors.New("unsupported unary operator")
		}
	case *ast.BinaryNode:
		switch n.Operator {
		case "+", "-", "*", "/", "%", "==", "!=", "<", "<=", ">", ">=", "&&", "||", "and", "or":
		default:
			g.err = errors.New("unsupported binary operator")
		}
	case *ast.IdentifierNode:
		if _, ok := g.aliases[n.Value]; !ok && functions[n.Value] == nil {
			g.err = fmt.Errorf("unknown alias %q", n.Value)
		}
	case *ast.CallNode:
		callee, ok := n.Callee.(*ast.IdentifierNode)
		if !ok || functions[callee.Value] == nil {
			g.err = errors.New("only documented metric functions can be called")
		}
	default:
		g.err = fmt.Errorf("unsupported expression construct %T", *node)
	}
}

func ValidatePath(path string) error {
	parts := strings.Split(path, ".")
	if len(parts) < 2 || len(parts) > 16 || len(path) > 512 {
		return fmt.Errorf("invalid field path %q", path)
	}
	switch parts[0] {
	case "input", "answer", "output", "params":
	case "record":
		if len(parts) != 2 || RecordFields[parts[1]] == "" {
			return fmt.Errorf("unsupported execution record field %q", path)
		}
	default:
		return fmt.Errorf("unsupported field source %q", parts[0])
	}
	for _, part := range parts[1:] {
		if !segment.MatchString(part) {
			return fmt.Errorf("invalid field path %q", path)
		}
	}
	return nil
}

func Lookup(sources map[string]any, path string) (any, error) {
	var value any = sources
	for _, part := range strings.Split(path, ".") {
		switch typed := value.(type) {
		case map[string]any:
			var ok bool
			value, ok = typed[part]
			if !ok {
				return nil, fmt.Errorf("missing field %s", path)
			}
		case []any:
			index, err := strconv.Atoi(part)
			if err != nil || index < 0 || index >= len(typed) {
				return nil, fmt.Errorf("missing field %s", path)
			}
			value = typed[index]
		default:
			return nil, fmt.Errorf("missing field %s", path)
		}
	}
	if value == nil {
		return nil, fmt.Errorf("null field %s", path)
	}
	return value, nil
}

type Value struct {
	Index       int            `json:"index"`
	Value       any            `json:"value"`
	Denominator any            `json:"denominator,omitempty"`
	Fields      map[string]any `json:"fields"`
}

func (p *Program) Evaluate(sources map[string]any) (Value, error) {
	env := map[string]any{}
	for alias, path := range p.Calculation.Bindings {
		value, err := Lookup(sources, path)
		if err != nil {
			return Value{}, err
		}
		switch v := value.(type) {
		case string:
			if len(v) > 65536 {
				return Value{}, errors.New("field text exceeds 65536 bytes")
			}
		case bool, int, int64, float64, float32:
		default:
			return Value{}, fmt.Errorf("binding %s must select a scalar field", alias)
		}
		env[alias] = value
	}
	value, err := expr.Run(p.value, env)
	if err != nil {
		return Value{}, err
	}
	result := Value{Value: value, Fields: env}
	if p.denominator != nil {
		result.Denominator, err = expr.Run(p.denominator, env)
		if err != nil {
			return Value{}, err
		}
	}
	return result, nil
}

func Number(value any) (float64, error) {
	var number float64
	switch n := value.(type) {
	case bool:
		if n {
			number = 1
		}
	case int:
		number = float64(n)
	case int64:
		number = float64(n)
	case float64:
		number = n
	case float32:
		number = float64(n)
	default:
		return 0, fmt.Errorf("expected number or boolean, got %T", value)
	}
	if math.IsNaN(number) || math.IsInf(number, 0) {
		return 0, errors.New("calculation returned a non-finite number")
	}
	return number, nil
}
