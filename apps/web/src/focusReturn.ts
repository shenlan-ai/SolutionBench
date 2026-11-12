type FocusReturnOptions = {
  target: HTMLElement | null;
  overlay: () => HTMLElement | null;
  fallback: () => HTMLElement | null;
  waitForRemoval?: boolean;
  stableFrames?: number;
  maxFrames?: number;
  maxOverlayWaitMs?: number;
  guardMs?: number;
};

let focusReturnSequence = 0;

const visible = (element: HTMLElement | null): element is HTMLElement =>
  Boolean(
    element?.isConnected &&
      element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
  );

export function restoreFocusAfterOverlay({
  target: requestedTarget,
  overlay,
  fallback,
  waitForRemoval = false,
  stableFrames = 120,
  maxFrames = 600,
  maxOverlayWaitMs = 20_000,
  guardMs = 30_000
}: FocusReturnOptions) {
  const target =
    requestedTarget?.getAttribute("data-slot") === "table-row"
      ? requestedTarget.querySelector<HTMLElement>(".resource-name-button") ??
        requestedTarget
      : requestedTarget;
  let frame = 0;
  let frames = 0;
  let stable = 0;
  let settled = false;
  let overlayCleared = false;
  let guardTimeout = 0;
  let guardInterval = 0;
  const startedAt = performance.now();
  const targetMarker = `focus-return-${++focusReturnSequence}`;
  target?.setAttribute("data-focus-return-target", targetMarker);

  const cleanup = () => {
    settled = true;
    if (target?.getAttribute("data-focus-return-target") === targetMarker) {
      target.removeAttribute("data-focus-return-target");
    }
    cancelAnimationFrame(frame);
    window.clearTimeout(guardTimeout);
    window.clearInterval(guardInterval);
    window.removeEventListener("focusin", redirectStrayFocus, true);
    window.removeEventListener("focusout", restoreAfterFocusLoss, true);
    window.removeEventListener("pointerdown", cancelOnInteraction, true);
    window.removeEventListener("keydown", cancelOnInteraction, true);
  };

  const cancelOnInteraction = (event: Event) => {
    if (event.isTrusted && overlayCleared) cleanup();
  };

  const destination = () => visible(target) ? target : fallback();

  const focusDestination = () => {
    const next = destination();
    if (!visible(next)) return false;
    if (document.activeElement !== next) {
      next.focus({ preventScroll: true });
    }
    return document.activeElement === next;
  };

  const redirectStrayFocus = (event: FocusEvent) => {
    if (settled || !overlayCleared) return;
    const next = destination();
    if (visible(next) && event.target !== next) {
      next.focus({ preventScroll: true });
    }
  };

  const restoreAfterFocusLoss = (event: FocusEvent) => {
    if (settled || !overlayCleared || event.target !== destination()) return;
    requestAnimationFrame(() => {
      if (!settled && document.activeElement !== destination()) {
        focusDestination();
      }
    });
  };

  const stopPolling = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const restore = () => {
    if (settled) return;
    const currentOverlay = overlay();
    const overlayActive = waitForRemoval
      ? Boolean(currentOverlay?.isConnected)
      : visible(currentOverlay);
    if (overlayActive) {
      stable = 0;
      if (performance.now() - startedAt >= maxOverlayWaitMs) {
        cleanup();
        return;
      }
      frame = requestAnimationFrame(restore);
      return;
    }

    overlayCleared = true;
    if (!guardTimeout) {
      guardTimeout = window.setTimeout(cleanup, guardMs);
      // React Aria can clear or steal focus after its overlay visuals are gone.
      guardInterval = window.setInterval(() => {
        if (!settled) focusDestination();
      }, 50);
    }
    if (focusDestination()) {
      stable += 1;
    } else {
      stable = 0;
    }

    frames += 1;
    if (stable >= stableFrames || frames >= maxFrames) {
      stopPolling();
      return;
    }
    frame = requestAnimationFrame(restore);
  };

  window.addEventListener("focusin", redirectStrayFocus, true);
  window.addEventListener("focusout", restoreAfterFocusLoss, true);
  window.addEventListener("pointerdown", cancelOnInteraction, true);
  window.addEventListener("keydown", cancelOnInteraction, true);
  frame = requestAnimationFrame(restore);

  return cleanup;
}
