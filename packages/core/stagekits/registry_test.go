package stagekits

import "testing"

func TestBuiltInStageKits(t *testing.T) {
	t.Parallel()
	expected := []string{
		"question-answering",
		"routing",
		"structured-generation",
		"summarization",
		"text-classification",
		"text-extraction",
	}
	items := List()
	if len(items) != len(expected) {
		t.Fatalf("List() = %#v", items)
	}
	for index, id := range expected {
		if items[index].ID != id {
			t.Fatalf("List()[%d] = %#v", index, items[index])
		}
		kit, err := Get(id)
		if err != nil {
			t.Fatal(err)
		}
		if len(kit.InputSchema) == 0 ||
			len(kit.OutputSchema) == 0 ||
			len(kit.ReferenceSchema) == 0 ||
			len(kit.RequiredMetrics) == 0 ||
			len(kit.FailureClasses) == 0 ||
			len(kit.Rubric.Dimensions) == 0 ||
			kit.Budget.Currency == "" {
			t.Fatalf("kit %s is incomplete: %#v", id, kit)
		}
	}
	if _, err := Get("missing"); err == nil {
		t.Fatal("unknown kit was accepted")
	}
}
