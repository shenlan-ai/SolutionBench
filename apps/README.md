# Applications

- `api/`: Go Gin Platform API and SSE endpoints.
- `web/`: React and Vite user interface.
- `mcp/`: host-first Go MCP server.

Application packages depend on shared packages. Shared packages must not depend on applications.
