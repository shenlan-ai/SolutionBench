import { SlIconButton, SlTooltip } from "@shenlan/ui";
import { CircleHelp } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { t } from "../i18n";

export function HelpTooltip({ label, children }: { label: string; children: ReactNode }) {
  const accessibleLabel = t("帮助：{name}", { name: label });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef(false);
  const pinnedRef = useRef(false);
  const suppressHoverRef = useRef(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const button = triggerRef.current;
    const triggerRoot = button?.closest<HTMLElement>('[data-slot="icon-button"]');
    const tooltipTrigger = triggerRoot?.parentElement;
    if (!tooltipTrigger) return;
    tooltipTrigger.tabIndex = -1;
    tooltipTrigger.dataset.helpTooltipTrigger = "true";

    let openTimer = 0;
    let closeTimer = 0;
    const openOnHover = () => {
      window.clearTimeout(closeTimer);
      if (suppressHoverRef.current) return;
      if (openTimer) return;
      openTimer = window.setTimeout(() => {
        openTimer = 0;
        if (!suppressHoverRef.current) {
          openRef.current = true;
          setOpen(true);
        }
      }, 150);
    };
    const closeOnHoverLeave = () => {
      window.clearTimeout(openTimer);
      openTimer = 0;
      suppressHoverRef.current = false;
      if (pinnedRef.current) return;
      closeTimer = window.setTimeout(() => {
        openRef.current = false;
        setOpen(false);
      }, 80);
    };
    const keepOpenOnFocus = () => {
      if (suppressHoverRef.current) return;
      window.clearTimeout(closeTimer);
      openRef.current = true;
      setOpen(true);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !openRef.current) return;
      event.preventDefault();
      event.stopPropagation();
      suppressHoverRef.current = true;
      pinnedRef.current = false;
      openRef.current = false;
      setOpen(false);
    };

    button?.addEventListener("pointerenter", openOnHover);
    button?.addEventListener("pointerleave", closeOnHoverLeave);
    button?.addEventListener("focus", keepOpenOnFocus);
    window.addEventListener("keydown", closeOnEscape, true);
    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(closeTimer);
      button?.removeEventListener("pointerenter", openOnHover);
      button?.removeEventListener("pointerleave", closeOnHoverLeave);
      button?.removeEventListener("focus", keepOpenOnFocus);
      window.removeEventListener("keydown", closeOnEscape, true);
    };
  }, []);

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
        if (nextOpen) {
          if (suppressHoverRef.current) return;
          openRef.current = true;
          setOpen(true);
          return;
        }
        if (pinnedRef.current) return;
        openRef.current = false;
        setOpen(false);
      }}
      content={<span className="help-tooltip-content">{children}</span>}
      placement="top"
    >
      <SlIconButton
        ref={triggerRef}
        label={accessibleLabel}
        size="sm"
        className="help-tooltip-trigger"
        onPress={() => {
          if (pinnedRef.current && openRef.current) {
            pinnedRef.current = false;
            suppressHoverRef.current = true;
            openRef.current = false;
            setOpen(false);
            return;
          }
          suppressHoverRef.current = false;
          pinnedRef.current = true;
          openRef.current = true;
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
