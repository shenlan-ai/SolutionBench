import { useRef, useState, type ReactNode } from "react";
import { CircleHelp } from "lucide-react";
import { t } from "../i18n";
import { Button } from "./animate-ui/components/buttons/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";

export function HelpTooltip({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
  const pinned = useRef(false);
  function close() { pinned.current = false; setOpen(false); }
  return <TooltipProvider delayDuration={150}><Tooltip open={open} onOpenChange={next => {
    if (!pinned.current) setOpen(next);
  }}>
    <TooltipTrigger asChild>
      <Button ref={setTrigger} type="button" variant="ghost" hoverScale={1} tapScale={1} className="help-tooltip-trigger" aria-label={t("帮助：{name}", { name: label })}
        onClick={event => { event.stopPropagation(); pinned.current = !pinned.current; setOpen(pinned.current); }}
        onBlur={close} onKeyDown={event => {
          if (event.key === "Escape" && open) { event.preventDefault(); event.stopPropagation(); close(); }
        }}>
        <CircleHelp size={14} strokeWidth={2} className="help-tooltip-icon size-3.5" aria-hidden="true" />
      </Button>
    </TooltipTrigger>
    <TooltipContent portalContainer={trigger?.closest<HTMLElement>('[role="dialog"]')} collisionBoundary={trigger?.closest<HTMLElement>('[role="dialog"]')} align="start" side="top" sideOffset={6} collisionPadding={16} className="help-tooltip-content"
      onEscapeKeyDown={event => { event.preventDefault(); event.stopPropagation(); close(); }}
      onPointerDownOutside={close}>{children}</TooltipContent>
  </Tooltip></TooltipProvider>;
}
