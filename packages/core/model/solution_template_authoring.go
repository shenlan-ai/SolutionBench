package model

import (
	"fmt"
	"math"
)

// ValidateForAuthoring checks new definitions without changing legacy read or resolution rules.
func (template SolutionTemplate) ValidateForAuthoring() error {
	if err := template.Validate(); err != nil {
		return err
	}
	for _, parameter := range template.Parameters {
		numeric := parameter.Type == TemplateParameterInteger || parameter.Type == TemplateParameterNumber
		for _, bound := range []*float64{parameter.Minimum, parameter.Maximum} {
			if bound != nil && (!numeric || math.IsNaN(*bound) || math.IsInf(*bound, 0)) {
				return fmt.Errorf("parameter %q: minimum/maximum require a numeric type and finite values", parameter.Name)
			}
		}
		if parameter.Minimum != nil && parameter.Maximum != nil && *parameter.Minimum > *parameter.Maximum {
			return fmt.Errorf("parameter %q: minimum must not exceed maximum", parameter.Name)
		}
		if parameter.MinItems < 0 || (parameter.MinItems != 0 && parameter.Type != TemplateParameterStringList) {
			return fmt.Errorf("parameter %q: min_items requires a string-list and a non-negative integer", parameter.Name)
		}
		if len(parameter.Options) > 0 && parameter.Type != TemplateParameterString {
			return fmt.Errorf("parameter %q: options require a string type", parameter.Name)
		}
		if parameter.Default != nil {
			if err := validateTemplateParameterValue(parameter, parameter.Default); err != nil {
				return fmt.Errorf("parameter %q default: %w", parameter.Name, err)
			}
			if numeric {
				value, err := numberValue(parameter.Default)
				if err != nil || math.IsNaN(value) || math.IsInf(value, 0) {
					return fmt.Errorf("parameter %q default must be a finite number", parameter.Name)
				}
			}
		}
	}
	return nil
}
