package formula

import (
	"errors"
	"fmt"
	"maps"
	"slices"

	"github.com/expr-lang/expr/ast"
	"github.com/expr-lang/expr/parser"
)

func validateVariables(c Calculation) error {
	if len(c.Variables) > 32 {
		return errors.New("at most 32 variables are supported")
	}
	declared := map[string]bool{}
	for _, variable := range c.Variables {
		if !identifier.MatchString(variable.Name) || len(variable.Name) > 64 || declared[variable.Name] {
			return fmt.Errorf("invalid or duplicate variable %q", variable.Name)
		}
		declared[variable.Name] = true
		path, ok := c.Bindings[variable.Name]
		if !ok {
			return fmt.Errorf("variable %s requires a mapping", variable.Name)
		}
		if err := ValidatePath(path); err != nil {
			return fmt.Errorf("variable %s: %w", variable.Name, err)
		}
	}
	for name := range c.Bindings {
		if !declared[name] {
			return fmt.Errorf("unknown variable mapping %q", name)
		}
	}
	return nil
}

type bracketVisitor struct{ fields map[string]string }

func (v *bracketVisitor) Visit(node *ast.Node) {
	if name, ok := (*node).(*ast.IdentifierNode); ok {
		if _, exists := v.fields[name.Value]; exists {
			name.Value = "[" + name.Value + "]"
		}
		if name.Value == "sb_count" {
			name.Value = "count"
		}
		if name.Value == "sb_sum" {
			name.Value = "sum"
		}
	}
}
func bracketAliases(source string, fields map[string]string) (string, error) {
	tree, err := parser.Parse(source)
	if err != nil {
		return "", err
	}
	ast.Walk(&tree.Node, &bracketVisitor{fields: fields})
	return tree.Node.String(), nil
}

// Bind freezes independent copies of template definitions and plan mappings.
// Legacy field references act as variable keys, keeping old plans reproducible.
func Bind(c Calculation, mappings map[string]string) (Calculation, error) {
	c.Variables = slices.Clone(c.Variables)
	c.Bindings = maps.Clone(c.Bindings)
	if c.Engine == VariableEngine {
		c.Bindings = maps.Clone(mappings)
		_, err := Compile(c)
		return c, err
	}
	program, err := Compile(c)
	if err != nil {
		return c, err
	}
	paths := map[string]bool{}
	for _, path := range program.FieldBindings() {
		paths[path] = true
	}
	for name, path := range mappings {
		if !paths[name] {
			return c, fmt.Errorf("unknown variable mapping %q", name)
		}
		if err := ValidatePath(path); err != nil {
			return c, fmt.Errorf("variable %s: %w", name, err)
		}
	}
	if c.Engine == Engine {
		for alias, path := range c.Bindings {
			if mapped, ok := mappings[path]; ok {
				c.Bindings[alias] = mapped
			}
		}
	} else if len(mappings) > 0 {
		// The existing lexer supplies aliases and skips quoted bracket text.
		source, fields, rewriteErr := rewriteFields(c.Expression)
		if rewriteErr != nil {
			return c, rewriteErr
		}
		for alias, path := range fields {
			c.Variables = append(c.Variables, Variable{Name: alias})
			if mapped, ok := mappings[path]; ok {
				fields[alias] = mapped
			}
		}
		slices.SortFunc(c.Variables, func(a, b Variable) int {
			if a.Name < b.Name {
				return -1
			}
			if a.Name > b.Name {
				return 1
			}
			return 0
		})
		// Use the parser to turn identifiers into variable references without
		// replacing matching text in string literals.
		c.Expression, err = bracketAliases(source, fields)
		if err != nil {
			return c, err
		}
		c.Engine, c.Bindings = VariableEngine, fields
	}
	_, err = Compile(c)
	return c, err
}
