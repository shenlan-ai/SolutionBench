import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@fontsource-variable/outfit";
import "@fontsource/ibm-plex-mono/400.css";
import "@shenlan/ui/styles.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import "./styles.css";
import "./theme.css";

const documentElement = document.documentElement;
documentElement.dataset.inputModality ??= "keyboard";

if (documentElement.dataset.inputModalityTracking !== "ready") {
  documentElement.dataset.inputModalityTracking = "ready";
  window.addEventListener(
    "pointerdown",
    () => {
      documentElement.dataset.inputModality = "pointer";
    },
    { capture: true, passive: true }
  );
  window.addEventListener(
    "keydown",
    () => {
      documentElement.dataset.inputModality = "keyboard";
    },
    { capture: true }
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 2000,
      retry: 1
    }
  }
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>
);
