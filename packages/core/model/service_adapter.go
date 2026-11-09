package model

import (
	"encoding/json"
	"errors"
	"net"
	"strings"
)

func validateServiceAdapter(manifest SolutionManifest) error {
	if manifest.Config["execution_mode"] != "service-adapter" {
		return nil
	}
	// Published templates contain unresolved parameter placeholders.
	if manifest.Config["secrets"] == "{{secrets}}" {
		return nil
	}
	if (manifest.Runtime.Network != "" && manifest.Runtime.Network != "none") || len(manifest.Dependencies) > 0 {
		return errors.New("service-adapter requires isolated networking and preinstalled dependencies")
	}
	for _, host := range manifest.Runtime.AllowNetwork {
		if host == "" || strings.ContainsAny(host, "/:*@?#[] \\") || net.ParseIP(host) != nil {
			return errors.New("service-adapter allow_network requires exact public DNS hostnames")
		}
	}
	if _, ok := manifest.Config["options"].(map[string]any); !ok {
		return errors.New("service-adapter options must be an object")
	}
	references, ok := manifest.Config["secrets"].(map[string]any)
	if !ok {
		return errors.New("service-adapter secrets must be an object of secret:// references")
	}
	for alias, raw := range references {
		reference, ok := raw.(string)
		if !ok || alias == "" || !strings.HasPrefix(reference, "secret://") {
			return errors.New("service-adapter secrets require aliases and secret:// references")
		}
	}
	if value, exists := manifest.Config["max_requests"]; exists {
		encoded, _ := json.Marshal(value)
		var count int
		if json.Unmarshal(encoded, &count) != nil || count < 1 || count > 100 {
			return errors.New("max_requests must be an integer from 1 to 100")
		}
	}
	return nil
}
