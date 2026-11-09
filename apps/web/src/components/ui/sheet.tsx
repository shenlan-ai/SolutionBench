"use client";

import { Description, Drawer, useOverlayState } from "@heroui/react";
import { XIcon } from "lucide-react";
import { Children, Fragment, isValidElement, useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n";
import { HelpTooltip } from "../help-tooltip";

export function Sheet({
  open,
  onOpenChange,
  children
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
}) {
  const state = useOverlayState({ isOpen: open, onOpenChange });
  return <Drawer state={state}>{children}</Drawer>;
}

export function SheetTrigger({
  children,
  className,
  ...props
}: React.ComponentProps<typeof Drawer.Trigger>) {
  return (
    <Drawer.Trigger className={className} {...props}>
      {children}
    </Drawer.Trigger>
  );
}

export function SheetClose({
  children,
  className,
  ...props
}: React.ComponentProps<typeof Drawer.CloseTrigger>) {
  return (
    <Drawer.CloseTrigger className={className} {...props}>
      {children}
    </Drawer.CloseTrigger>
  );
}

export function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  closeDisabled = false,
  editing = false
}: {
  className?: string;
  children: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  showCloseButton?: boolean;
  closeDisabled?: boolean;
  editing?: boolean;
}) {
  const { t } = useI18n();
  const editorDrawer = editing || (className?.split(/\s+/).includes("workbench-sheet") ?? false);
  const topbar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => topbar.current?.querySelector<HTMLButtonElement>(".drawer-close")?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [editorDrawer, editing]);
  const content = flattenFragments(children);
  const header = content.find((child) => isValidElement(child) && child.type === SheetHeader);
  const body = content.filter((child) => child !== header);
  return (
    <Drawer.Backdrop isDismissable={!closeDisabled} isKeyboardDismissDisabled={closeDisabled}>
      <Drawer.Content placement={side} className={cn(className, editorDrawer && "editor-drawer")}>
        <Drawer.Dialog>
          {showCloseButton ? (
            <div ref={topbar} className={cn("drawer-topbar", header && "drawer-topbar-with-header", editorDrawer && "editor-drawer-topbar")}>
              {header}
              <Drawer.CloseTrigger
                autoFocus
                className="drawer-close"
                aria-label={t("关闭")}
                isDisabled={closeDisabled}
              >
                <XIcon size={18} />
              </Drawer.CloseTrigger>
            </div>
          ) : null}
          <Drawer.Body className={cn("drawer-content-body", editorDrawer && "editor-drawer-body")}>
            {showCloseButton ? body : content}
          </Drawer.Body>
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
}

function flattenFragments(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flattenFragments(child.props.children)
      : [child]
  );
}

export function SheetHeader({
  className,
  ...props
}: React.ComponentProps<typeof Drawer.Header>) {
  return <Drawer.Header className={cn("drawer-header", className)} {...props} />;
}

export function SheetFooter({
  className,
  ...props
}: React.ComponentProps<typeof Drawer.Footer>) {
  return <Drawer.Footer className={cn("drawer-footer", className)} {...props} />;
}

export function SheetTitle({
  className,
  help,
  ...props
}: React.ComponentProps<typeof Drawer.Heading> & { help?: string }) {
  const { t } = useI18n();
  const heading = <Drawer.Heading className={cn("drawer-title", className)} {...props} />;
  return help ? <><div className="help-heading drawer-title-row">{heading}<HelpTooltip label={typeof props.children === "string" ? props.children : t("说明")}>{help}</HelpTooltip></div><Description className="sr-only">{help}</Description></> : heading;
}

export function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof Description>) {
  return <Description className={cn("drawer-description", className)} {...props} />;
}
