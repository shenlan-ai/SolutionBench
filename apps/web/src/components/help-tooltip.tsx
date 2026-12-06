import { SlIconButton, SlTooltip } from "@shenlan/ui";
import { CircleHelp } from "lucide-react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode
} from "react";

import { t } from "../i18n";

type PointerPosition = {
  x: number;
  y: number;
};

let pointerTrackerCount = 0;
let lastPointerPosition: PointerPosition | null = null;

function trackPointer(event: PointerEvent) {
  lastPointerPosition = { x: event.clientX, y: event.clientY };
}

function acquirePointerTracking() {
  if (typeof window === "undefined") return () => {};
  pointerTrackerCount += 1;
  if (pointerTrackerCount === 1) {
    window.addEventListener("pointermove", trackPointer, { passive: true });
    window.addEventListener("pointerdown", trackPointer, { passive: true });
  }
  return () => {
    pointerTrackerCount = Math.max(0, pointerTrackerCount - 1);
    if (pointerTrackerCount === 0) {
      window.removeEventListener("pointermove", trackPointer);
      window.removeEventListener("pointerdown", trackPointer);
    }
  };
}

export function HelpTooltip({ label, children }: { label: string; children: ReactNode }) {
  const accessibleLabel = t("帮助：{name}", { name: label });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const pinnedRef = useRef(false);
  const suppressHoverRef = useRef(false);
  const closeTimerRef = useRef(0);
  const [open, setOpen] = useState(false);

  const openOnHover = useCallback((event?: Pick<PointerEvent, "clientX" | "clientY">) => {
    if (event) {
      lastPointerPosition = { x: event.clientX, y: event.clientY };
    }
    window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = 0;
    if (!suppressHoverRef.current) setOpen(true);
  }, []);

  const closeOnHoverLeave = useCallback(() => {
    suppressHoverRef.current = false;
    if (pinnedRef.current) return;
    closeTimerRef.current = window.setTimeout(() => setOpen(false), 80);
  }, []);

  const keepOpenOnFocus = useCallback(() => {
    if (suppressHoverRef.current) return;
    window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = 0;
    setOpen(true);
  }, []);

  useEffect(acquirePointerTracking, []);

  useLayoutEffect(() => {
    const button = triggerRef.current;
    const triggerRoot = button?.closest<HTMLElement>('[data-slot="icon-button"]');
    const tooltipTrigger = triggerRoot?.parentElement;
    if (!tooltipTrigger) return;
    tooltipTrigger.tabIndex = -1;
    tooltipTrigger.dataset.helpTooltipTrigger = "true";

    button?.addEventListener("pointerenter", openOnHover);
    button?.addEventListener("pointerleave", closeOnHoverLeave);

    // Table data can replace a header while the pointer remains over its help
    // trigger. Native pointerenter will not fire again for the replacement, so
    // use the last tracked pointer position until the settled trigger is under it.
    let hoverCheckFrame = 0;
    let hoverChecksRemaining = 120;
    const pointerIsOverButton = () => {
      if (!lastPointerPosition || !button?.isConnected) return false;
      const hit = document.elementFromPoint(lastPointerPosition.x, lastPointerPosition.y);
      return Boolean(hit && (hit === button || button.contains(hit)));
    };
    const recoverPointerHover = () => {
      hoverCheckFrame = 0;
      if (hoverChecksRemaining <= 0) return;
      hoverChecksRemaining -= 1;
      if (pointerIsOverButton()) {
        openOnHover();
      }
      hoverCheckFrame = window.requestAnimationFrame(recoverPointerHover);
    };
    hoverCheckFrame = window.requestAnimationFrame(recoverPointerHover);

    return () => {
      window.clearTimeout(closeTimerRef.current);
      window.cancelAnimationFrame(hoverCheckFrame);
      closeTimerRef.current = 0;
      button?.removeEventListener("pointerenter", openOnHover);
      button?.removeEventListener("pointerleave", closeOnHoverLeave);
      if (triggerRoot?.parentElement === tooltipTrigger) {
        delete tooltipTrigger.dataset.helpTooltipTrigger;
      }
    };
  }, [closeOnHoverLeave, openOnHover]);

  useLayoutEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      event.stopPropagation();
      suppressHoverRef.current = true;
      pinnedRef.current = false;
      setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape, true);
    return () => {
      window.removeEventListener("keydown", closeOnEscape, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    let overlay: HTMLElement | null = null;
    const enableInteractiveOverlay = () => {
      overlay = document.querySelector<HTMLElement>('[data-slot="tooltip-overlay"]');
      const portalRoot = overlay?.parentElement;
      if (!portalRoot) return;
      portalRoot.removeAttribute("inert");
      portalRoot.removeAttribute("aria-hidden");
    };
    const overlayObserver = new MutationObserver(enableInteractiveOverlay);
    overlayObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["inert", "aria-hidden"]
    });
    enableInteractiveOverlay();
    return () => {
      overlayObserver.disconnect();
    };
  }, [open]);

  return (
    <SlTooltip
      open={open}
      onOpenChange={nextOpen => {
        if (nextOpen && suppressHoverRef.current) return;
        if (!nextOpen) pinnedRef.current = false;
        setOpen(nextOpen);
      }}
      content={<span className="help-tooltip-content">{children}</span>}
      placement="top"
    >
      <SlIconButton
        ref={triggerRef}
        label={accessibleLabel}
        size="sm"
        className="help-tooltip-trigger"
        onPointerMove={openOnHover}
        onFocus={keepOpenOnFocus}
        onPress={() => {
          suppressHoverRef.current = false;
          pinnedRef.current = true;
          setOpen(true);
        }}
      >
        <CircleHelp
          size={14}
          strokeWidth={2}
          className="help-tooltip-icon"
          aria-hidden="true"
        />
      </SlIconButton>
    </SlTooltip>
  );
}
