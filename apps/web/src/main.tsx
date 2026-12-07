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

const valueEntrySelector = [
  'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]):not([type="file"]):not([type="image"])',
  "textarea",
  "select",
  '[contenteditable]:not([contenteditable="false"])'
].join(",");

// Typing into a pointer-focused value control is not keyboard navigation.
// Only Tab restores the keyboard treatment from inside that control.
function keepsPointerModality(event: KeyboardEvent) {
  if (event.key === "Tab") {
    return false;
  }
  return (
    event.target instanceof Element &&
    event.target.closest(valueEntrySelector) !== null
  );
}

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
    (event) => {
      if (!keepsPointerModality(event)) {
        documentElement.dataset.inputModality = "keyboard";
      }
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
