package httprunner

import "testing"

func TestProviderProtocolConformance(t *testing.T) {
	scenarios := []struct {
		name string
		run  func(*testing.T)
	}{
		{name: "json", run: TestHTTPProviderRendersAndMapsOutput},
		{name: "form", run: TestGenericHTTPFormAndStaticHeaders},
		{name: "multipart", run: TestGenericHTTPMultipartResourceAndBinaryResponse},
		{name: "binary", run: TestGenericHTTPBinaryRequest},
		{name: "rate-limit", run: TestGenericHTTPHonorsRetryAfter},
		{name: "concurrency", run: TestGenericHTTPHonorsMaximumConcurrency},
		{name: "streaming", run: TestGenericHTTPDecodesSSEJSON},
	}
	for _, scenario := range scenarios {
		scenario := scenario
		t.Run(scenario.name, func(t *testing.T) {
			scenario.run(t)
		})
	}
}
