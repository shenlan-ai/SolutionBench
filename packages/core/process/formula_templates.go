package process

import (
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/formula"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

// FormulaTemplates adds revisions without changing any published legacy template.
func FormulaTemplates() []model.EvaluationTemplate {
	calc := func(expression, aggregation, denominator string, bindings map[string]string) *model.MetricCalculation {
		return &model.MetricCalculation{Engine: formula.Engine, Expression: expression, Bindings: bindings, Aggregation: aggregation, Denominator: denominator, Missing: "skip"}
	}
	textBindings := map[string]string{"actual": "output.text", "expected": "answer.text"}
	labelBindings := map[string]string{"actual": "output.label", "expected": "answer.label"}
	metric := func(name, direction string, c *model.MetricCalculation) model.EvaluationMetricDefinition {
		return model.EvaluationMetricDefinition{Name: name, Version: "formula-1", Direction: direction, Scope: "aggregate", Calculation: c}
	}
	ocr := []model.EvaluationMetricDefinition{
		metric("character_accuracy", "higher", calc("max(char_length(normalize(expected)) - char_errors(normalize(expected), normalize(actual)), 0)", "ratio-of-sums", "char_length(normalize(expected))", textBindings)),
		metric("character_error_rate", "lower", calc("char_errors(normalize(expected), normalize(actual))", "ratio-of-sums", "char_length(normalize(expected))", textBindings)),
		metric("word_accuracy", "higher", calc("max(word_length(normalize(expected)) - word_errors(normalize(expected), normalize(actual)), 0)", "ratio-of-sums", "word_length(normalize(expected))", textBindings)),
		metric("word_error_rate", "lower", calc("word_errors(normalize(expected), normalize(actual))", "ratio-of-sums", "word_length(normalize(expected))", textBindings)),
		metric("exact_match", "higher", calc("equal(normalize(expected), normalize(actual))", "rate", "", textBindings)),
	}
	latency := metric("latency_ms_average", "lower", calc("value", "mean", "", map[string]string{"value": "record.latency_ms"}))
	latency.Unit = "ms"
	status := metric("invalid_output_rate", "lower", calc("status != 'succeeded'", "rate", "", map[string]string{"status": "record.status"}))
	status.Calculation.Missing = "error"
	classification := []model.EvaluationMetricDefinition{
		metric("accuracy", "higher", calc("equal(expected, actual)", "rate", "", labelBindings)),
		metric("macro_precision", "higher", calc("actual", "macro-precision", "expected", labelBindings)),
		metric("macro_recall", "higher", calc("actual", "macro-recall", "expected", labelBindings)),
		metric("macro_f1", "higher", calc("actual", "macro-f1", "expected", labelBindings)), status, latency,
	}
	makeTemplate := func(id, name string, metrics []model.EvaluationMetricDefinition, path string) model.EvaluationTemplate {
		policy := model.ReferencePolicyNone
		var required []string
		if path != "" {
			policy = model.ReferencePolicyRequired
			required = []string{path}
		}
		return model.EvaluationTemplate{ID: id, Version: "2", Name: name, Description: "Explicit configurable field formulas and aggregation.", MethodKind: model.EvaluationMethodDeterministic, ReferencePolicy: policy, Source: model.TemplateSourceBuiltin, Metrics: metrics, RequiredRefPaths: required, CreatedAt: time.Unix(0, 0).UTC()}
	}
	general := makeTemplate("field-metrics", "字段公式评测", []model.EvaluationMetricDefinition{latency, status}, "")
	general.Version = "1"
	general.MethodKind = model.EvaluationMethodPerformanceCost
	return []model.EvaluationTemplate{makeTemplate("ocr-evaluation", "OCR 评测", ocr, "reference_output.text"), makeTemplate("asr-evaluation", "ASR 评测", ocr, "reference_output.text"), makeTemplate("classification-evaluation", "分类评测", classification, "reference_output.label"), general}
}
