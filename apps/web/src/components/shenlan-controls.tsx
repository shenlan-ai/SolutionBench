import {
  SlBadge,
  SlCheckbox,
  SlInput,
  SlSheet,
  SlTabs,
  SlTextarea,
  type SlBadgeProps,
  type SlCheckboxProps,
  type SlSheetProps,
  type SlTabItem,
  useSlFieldContext
} from "@shenlan/ui";
import {
  Children,
  Fragment,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes
} from "react";

import { cn } from "@/lib/utils";
import { restoreFocusAfterOverlay } from "../focusReturn";
import { useFieldLabel } from "../ui";

type SheetFocusTarget = {
  element: HTMLElement | null;
  label: string | null;
};

let pendingSheetReturnFocus: SheetFocusTarget | null = null;
let deferredSheetReturnFocus: SheetFocusTarget | null = null;

function isVisibleFocusTarget(element: HTMLElement | null): element is HTMLElement {
  return Boolean(
    element?.isConnected &&
      element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
  );
}

function resolveSheetReturnFocus(target: SheetFocusTarget | null, allowPageFallback = true) {
  const element = target?.element ?? null;
  if (isVisibleFocusTarget(element)) return element;
  const label = target?.label ?? null;
  if (label) {
    const remounted = Array.from(
      document.querySelectorAll<HTMLElement>("[aria-label]")
    ).find(
      candidate =>
        candidate.getAttribute("aria-label") === label && isVisibleFocusTarget(candidate)
    );
    if (remounted) return remounted;
  }
  if (!allowPageFallback) return null;
  const heading = document.querySelector<HTMLElement>("main h1[data-page-heading]");
  if (heading && !heading.hasAttribute("tabindex")) heading.tabIndex = -1;
  return heading;
}

export function rememberSheetReturnFocus(element: HTMLElement | null) {
  const target = {
    element,
    label: element?.getAttribute("aria-label") ?? null
  };
  pendingSheetReturnFocus = target;
  deferredSheetReturnFocus = target;
}

export function restoreDeferredSheetFocus() {
  let frame = 0;
  let attempts = 0;
  const restore = () => {
    const target = deferredSheetReturnFocus;
    if (!target || document.querySelector('[role="dialog"]')) return;
    const element = target.element?.isConnected
      ? target.element
      : target.label
        ? Array.from(document.querySelectorAll<HTMLElement>("button[aria-label]"))
            .find(candidate => candidate.getAttribute("aria-label") === target.label)
        : null;
    if (element) {
      element.focus({ preventScroll: true });
      deferredSheetReturnFocus = null;
      return;
    }
    attempts += 1;
    if (attempts < 3) frame = window.requestAnimationFrame(restore);
    else deferredSheetReturnFocus = null;
  };
  frame = window.requestAnimationFrame(restore);
  return () => window.cancelAnimationFrame(frame);
}

function syncDataAttribute(node: HTMLElement, name: string, value: unknown) {
  if (value === undefined || value === null || value === "") {
    node.removeAttribute(name);
    return;
  }
  node.setAttribute(name, String(value));
}

type CompatInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "children" | "size" | "onChange" | "onInput"
> & {
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  label?: string;
  "data-editor-error"?: string;
  "data-required-message"?: string;
};

export const Input = forwardRef<HTMLInputElement, CompatInputProps>(function Input(
  {
    value,
    defaultValue,
    onChange,
    label,
    placeholder,
    type,
    required,
    disabled,
    readOnly,
    autoFocus,
    name,
    id,
    inputMode,
    min,
    max,
    step,
    className,
    "aria-label": ariaLabel,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    "data-editor-error": dataEditorError,
    "data-required-message": dataRequiredMessage,
    onKeyDown,
    onBlur,
    onFocus,
    ...props
  },
  forwardedRef
) {
  const inputRef = useRef<HTMLInputElement>(null);
  const fieldLabel = useFieldLabel();
  const field = useSlFieldContext();
  const invalid = ariaInvalid === true || ariaInvalid === "true";
  useImperativeHandle(forwardedRef, () => inputRef.current as HTMLInputElement);
  const accessibleLabel =
    ariaLabel ||
    label ||
    fieldLabel ||
    placeholder ||
    (typeof props.title === "string" ? props.title : undefined) ||
    "Input";

  useEffect(() => {
    const node = inputRef.current;
    if (!node) return;
    node.setAttribute("aria-label", accessibleLabel);
    if (field?.labelId) node.setAttribute("aria-labelledby", field.labelId);
    else node.removeAttribute("aria-labelledby");
    node.required = Boolean(required);
    if (inputMode) node.inputMode = inputMode;
    if (min !== undefined) node.min = String(min);
    if (max !== undefined) node.max = String(max);
    if (step !== undefined) node.step = String(step);
    if (props.spellCheck !== undefined) {
      node.spellcheck = props.spellCheck === true || props.spellCheck === "true";
    }
    syncDataAttribute(node, "data-editor-error", dataEditorError);
    syncDataAttribute(node, "data-required-message", dataRequiredMessage);
    if (invalid) node.setAttribute("aria-invalid", "true");
    else node.removeAttribute("aria-invalid");
  }, [
    accessibleLabel,
    dataEditorError,
    dataRequiredMessage,
    field?.labelId,
    inputMode,
    invalid,
    max,
    min,
    props.spellCheck,
    required,
    step
  ]);

  return (
    <SlInput
      ref={node => {
        inputRef.current = node;
      }}
      label={accessibleLabel}
      {...(value !== undefined ? { value: String(value) } : {})}
      {...(defaultValue !== undefined ? { defaultValue: String(defaultValue) } : {})}
      {...(placeholder !== undefined ? { placeholder } : {})}
      {...(type !== undefined ? { type: normalizeInputType(type) } : {})}
      required={Boolean(required || field?.required)}
      disabled={Boolean(disabled || field?.disabled)}
      readOnly={Boolean(readOnly)}
      invalid={Boolean(invalid || field?.invalid)}
      autoFocus={autoFocus}
      {...(name !== undefined ? { name } : {})}
      inputId={field?.controlId ?? id}
      {...((ariaDescribedBy || field?.descriptionId || field?.errorId)
        ? {
            "aria-describedby": [ariaDescribedBy, field?.descriptionId, field?.errorId]
              .filter(Boolean)
              .join(" ")
          }
        : {})}
      onValueChange={next => {
        const target =
          inputRef.current ??
          ({
            value: next,
            setCustomValidity: () => undefined
          } as unknown as HTMLInputElement);
        target.value = next;
        onChange?.({
          target,
          currentTarget: target,
          nativeEvent: {},
          bubbles: false,
          cancelable: false,
          defaultPrevented: false,
          eventPhase: 0,
          isTrusted: true,
          preventDefault: () => undefined,
          isDefaultPrevented: () => false,
          stopPropagation: () => undefined,
          isPropagationStopped: () => false,
          persist: () => undefined,
          timeStamp: Date.now(),
          type: "change"
        } as ChangeEvent<HTMLInputElement>);
      }}
      onKeyDown={onKeyDown}
      onBlur={onBlur ? () => onBlur(toFocusEvent<HTMLInputElement>(inputRef.current)) : undefined}
      onFocus={onFocus ? () => onFocus(toFocusEvent<HTMLInputElement>(inputRef.current)) : undefined}
      className={cn("sl-compat-field", invalid && "sl-compat-invalid", className)}
    />
  );
});

type CompatTextareaProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "children" | "onChange" | "rows" | "wrap"
> & {
  onChange?: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  rows?: number;
  wrap?: "hard" | "soft" | "off";
  "data-editor-error"?: string;
};

export const Textarea = forwardRef<HTMLTextAreaElement, CompatTextareaProps>(
  function Textarea(
    {
      value,
      defaultValue,
      onChange,
      placeholder,
      required,
      disabled,
      readOnly,
      autoFocus,
      name,
      id,
      rows = 4,
      wrap = "soft",
      className,
      "aria-label": ariaLabel,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      "data-editor-error": dataEditorError,
      onKeyDown,
      onBlur,
      onFocus,
      spellCheck,
      ...props
    },
    forwardedRef
  ) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fieldLabel = useFieldLabel();
    const field = useSlFieldContext();
    const invalid = ariaInvalid === true || ariaInvalid === "true";
    useImperativeHandle(forwardedRef, () => textareaRef.current as HTMLTextAreaElement);
    const accessibleLabel =
      ariaLabel ||
      fieldLabel ||
      placeholder ||
      (typeof props.title === "string" ? props.title : undefined) ||
      "Textarea";

    useEffect(() => {
      const node = textareaRef.current;
      if (!node) return;
      node.setAttribute("aria-label", accessibleLabel);
      if (field?.labelId) node.setAttribute("aria-labelledby", field.labelId);
      else node.removeAttribute("aria-labelledby");
      node.required = Boolean(required);
      node.wrap = wrap;
      if (spellCheck !== undefined) {
        node.spellcheck = spellCheck === true || spellCheck === "true";
      }
      syncDataAttribute(node, "data-editor-error", dataEditorError);
      if (autoFocus) node.focus();
      if (invalid) node.setAttribute("aria-invalid", "true");
      else node.removeAttribute("aria-invalid");
    }, [
      accessibleLabel,
      autoFocus,
      dataEditorError,
      field?.labelId,
      invalid,
      required,
      spellCheck,
      wrap
    ]);

    return (
      <SlTextarea
        ref={node => {
          textareaRef.current = node;
        }}
        label={accessibleLabel}
        {...(value !== undefined ? { value: String(value) } : {})}
        {...(defaultValue !== undefined ? { defaultValue: String(defaultValue) } : {})}
        {...(placeholder !== undefined ? { placeholder } : {})}
        rows={rows}
        required={Boolean(required || field?.required)}
        disabled={Boolean(disabled || field?.disabled)}
        readOnly={Boolean(readOnly)}
        invalid={Boolean(invalid || field?.invalid)}
        {...(name !== undefined ? { name } : {})}
        inputId={field?.controlId ?? id}
        {...((ariaDescribedBy || field?.descriptionId || field?.errorId)
          ? {
              "aria-describedby": [ariaDescribedBy, field?.descriptionId, field?.errorId]
                .filter(Boolean)
                .join(" ")
            }
          : {})}
        onValueChange={next => {
          const target =
            textareaRef.current ??
            ({
              value: next,
              setCustomValidity: () => undefined
            } as unknown as HTMLTextAreaElement);
        target.value = next;
          onChange?.({
            target,
            currentTarget: target,
            nativeEvent: {},
            bubbles: false,
            cancelable: false,
            defaultPrevented: false,
            eventPhase: 0,
            isTrusted: true,
            preventDefault: () => undefined,
            isDefaultPrevented: () => false,
            stopPropagation: () => undefined,
            isPropagationStopped: () => false,
            persist: () => undefined,
            timeStamp: Date.now(),
            type: "change"
          } as ChangeEvent<HTMLTextAreaElement>);
        }}
        onKeyDown={onKeyDown}
        onBlur={
          onBlur
            ? () => onBlur(toFocusEvent<HTMLTextAreaElement>(textareaRef.current))
            : undefined
        }
        onFocus={
          onFocus
            ? () => onFocus(toFocusEvent<HTMLTextAreaElement>(textareaRef.current))
            : undefined
        }
        className={cn(
          "sl-compat-field sl-compat-textarea",
          invalid && "sl-compat-invalid",
          className
        )}
      />
    );
  }
);

type BadgeVariant =
  | SlBadgeProps["tone"]
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | undefined;

export function Badge({
  variant,
  className,
  children,
  ...props
}: Omit<SlBadgeProps, "tone"> & { variant?: BadgeVariant }) {
  return (
    <SlBadge
      {...props}
      tone={badgeTone(variant)}
      shape="pill"
      className={cn("compat-badge", className)}
    >
      {children}
    </SlBadge>
  );
}

function badgeTone(variant: BadgeVariant): SlBadgeProps["tone"] {
  if (variant === "destructive") return "danger";
  if (variant === "secondary") return "neutral";
  if (variant === "outline") return "neutral";
  if (variant === "success" || variant === "warning" || variant === "danger") return variant;
  return "neutral";
}

export function Checkbox({
  className,
  children,
  checked,
  defaultChecked,
  disabled,
  onCheckedChange,
  ...props
}: Omit<SlCheckboxProps, "checked" | "defaultChecked" | "onCheckedChange"> & {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}) {
  return (
    <SlCheckbox
      {...props}
      checked={checked}
      defaultChecked={defaultChecked}
      disabled={disabled}
      onCheckedChange={onCheckedChange}
      className={cn("compat-checkbox", className)}
    >
      {children}
    </SlCheckbox>
  );
}

export function PersistentTabs({
  items,
  value,
  onValueChange,
  ariaLabel,
  className
}: {
  items: SlTabItem[];
  value: string;
  onValueChange: (value: string) => void;
  ariaLabel: string;
  className?: string;
}) {
  const idPrefix = useId().replaceAll(":", "");
  const [mountedIds, setMountedIds] = useState(() => new Set([value]));
  const tabItems = items.map(item => ({
    ...item,
    label: <span id={`${idPrefix}-${item.id}-tab-label`}>{item.label}</span>,
    content: null
  }));

  useEffect(() => {
    setMountedIds(current => {
      if (current.has(value)) return current;
      const next = new Set(current);
      next.add(value);
      return next;
    });
  }, [value]);

  useEffect(() => {
    for (const item of items) {
      const label = document.getElementById(`${idPrefix}-${item.id}-tab-label`);
      label
        ?.closest<HTMLElement>('[role="tab"]')
        ?.setAttribute("aria-controls", `${idPrefix}-${item.id}-panel`);
    }
  });

  return (
    <>
      <SlTabs
        className={cn("sl-persistent-tabs", className)}
        value={value}
        ariaLabel={ariaLabel}
        onValueChange={onValueChange}
        items={tabItems}
      />
      {items
        .filter(item => mountedIds.has(item.id))
        .map(item => (
          <div
            key={item.id}
            id={`${idPrefix}-${item.id}-panel`}
            role="tabpanel"
            aria-labelledby={`${idPrefix}-${item.id}-tab-label`}
            hidden={value !== item.id}
            data-slot="persistent-tab-panel"
            className="sl-persistent-tab-panel"
          >
            {item.content}
          </div>
        ))}
    </>
  );
}

export function Sheet({
  open = false,
  onOpenChange,
  returnFocus,
  children
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  returnFocus?: HTMLElement | null;
  children: ReactNode;
}) {
  const content = findByType(children, SheetContent);
  const contentProps = (content?.props ?? {}) as SheetContentProps;
  const parts = flatten(contentProps.children);
  const header = parts.find(part => isValidElement(part) && part.type === SheetHeader);
  const footer = parts.find(part => isValidElement(part) && part.type === SheetFooter);
  const headerChildren = flatten(
    isValidElement<{ children?: ReactNode }>(header) ? header.props.children : undefined
  );
  const titleElement = headerChildren.find(
    part => isValidElement(part) && part.type === SheetTitle
  );
  const descriptionElement = headerChildren.find(
    part => isValidElement(part) && part.type === SheetDescription
  );
  const title =
    isValidElement<{ children?: ReactNode }>(titleElement) &&
    typeof titleElement.props.children === "string"
      ? titleElement.props.children
      : "Details";
  const description =
    isValidElement<{ children?: ReactNode }>(descriptionElement)
      ? descriptionElement.props.children
      : undefined;
  const help = isValidElement<{ help?: string }>(titleElement)
    ? titleElement.props.help
    : undefined;
  const body = parts.filter(part => part !== header && part !== footer);
  const closeDisabled = Boolean(contentProps.closeDisabled);
  const editorDrawer =
    Boolean(contentProps.editing) ||
    Boolean(contentProps.className?.split(/\s+/).includes("workbench-sheet"));
  const sheetRef = useRef<HTMLElement>(null);
  const wasOpen = useRef(open);
  const capturedReturnFocus = useRef<SheetFocusTarget | null>(null);
  const capturedForOpen = useRef(false);
  if (open && !capturedForOpen.current) {
    const candidate =
      returnFocus ??
      pendingSheetReturnFocus?.element ??
      (document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null);
    pendingSheetReturnFocus = null;
    capturedReturnFocus.current =
      candidate && candidate !== document.body
        ? {
            element: candidate,
            label: candidate.getAttribute("aria-label")
          }
        : null;
    capturedForOpen.current = true;
  } else if (!open) {
    capturedForOpen.current = false;
  }
  const beginFocusReturn = useCallback(() => {
    const captured = capturedReturnFocus.current;
    const target = returnFocus
      ? {
          element: returnFocus,
          label: returnFocus.getAttribute("aria-label")
        }
      : captured;
    return restoreFocusAfterOverlay({
      target: target?.element ?? null,
      overlay: () => null,
      fallback: () => resolveSheetReturnFocus(target),
      stableFrames: 60,
      maxFrames: 120,
      guardMs: 1000
    });
  }, [returnFocus]);
  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && closeDisabled && open) return;
    if (!nextOpen && open) window.setTimeout(beginFocusReturn, 0);
    onOpenChange?.(nextOpen);
  };

  useEffect(() => {
    if (!open) return;
    sheetRef.current
      ?.querySelector<HTMLElement>('[data-slot="sheet-header"] h2')
      ?.classList.add("drawer-title");
    sheetRef.current
      ?.querySelector<HTMLElement>('[data-slot="sheet-header"] [slot="description"]')
      ?.classList.add("drawer-description");
    const close = sheetRef.current?.querySelector<HTMLButtonElement>(
      '[data-slot="sheet-close"]'
    );
    const closeRoot = close?.closest<HTMLElement>(
      '[data-slot="corner-close-control"]'
    );
    if (!close) return;

    close.disabled = closeDisabled;
    close.toggleAttribute("data-disabled", closeDisabled);
    close.setAttribute("aria-disabled", String(closeDisabled));
    closeRoot?.toggleAttribute("data-disabled", closeDisabled);
  }, [closeDisabled, open]);

  useEffect(() => {
    if (!open) return;

    let frame = 0;
    let userInteracted = false;
    const markInteraction = () => {
      userInteracted = true;
    };
    const focusSafeAction = () => {
      if (userInteracted) return;
      const close = sheetRef.current?.querySelector<HTMLElement>(
        '[data-slot="sheet-close"]:not([disabled])'
      );
      if (close) {
        close.focus({ preventScroll: true });
        return;
      }
      sheetRef.current
        ?.querySelector<HTMLElement>('[data-slot="sheet-actions"] button:not([disabled]), [data-slot="sheet"] button:not([disabled])')
        ?.focus({ preventScroll: true });
    };

    document.addEventListener("pointerdown", markInteraction, true);
    document.addEventListener("keydown", markInteraction, true);
    frame = window.requestAnimationFrame(() => {
      focusSafeAction();
      frame = window.requestAnimationFrame(focusSafeAction);
    });
    return () => {
      document.removeEventListener("pointerdown", markInteraction, true);
      document.removeEventListener("keydown", markInteraction, true);
      window.cancelAnimationFrame(frame);
    };
  }, [open]);

  useEffect(() => {
    if (open || !wasOpen.current) {
      wasOpen.current = open;
      return;
    }

    const cleanup = beginFocusReturn();
    wasOpen.current = false;
    return cleanup;
  }, [beginFocusReturn, open]);

  return (
    <SlSheet
      ref={sheetRef}
      open={open}
      onOpenChange={handleOpenChange}
      title={title}
      {...(description || help ? { description: description ?? help } : {})}
      side={contentProps.side === "left" || contentProps.side === "bottom" ? contentProps.side : "right"}
      closeOnBackdrop={!contentProps.closeDisabled}
      className={cn(
        "compat-sheet",
        editorDrawer && "editor-drawer",
        closeDisabled && "compat-sheet-close-disabled",
        contentProps.className
      )}
      actions={isValidElement<{ children?: ReactNode }>(footer) ? footer.props.children : undefined}
    >
      {body}
    </SlSheet>
  );
}

export function SheetContent(props: SheetContentProps): ReactNode {
  void props;
  return null;
}

export function SheetHeader(props: {
  children?: ReactNode;
  className?: string;
}): ReactNode {
  void props;
  return null;
}

export function SheetTitle(props: {
  children?: ReactNode;
  className?: string;
  help?: string;
}): ReactNode {
  void props;
  return null;
}

export function SheetDescription(props: {
  children?: ReactNode;
  className?: string;
}): ReactNode {
  void props;
  return null;
}

export function SheetFooter(props: {
  children?: ReactNode;
  className?: string;
}): ReactNode {
  void props;
  return null;
}

type SheetContentProps = {
  children?: ReactNode;
  className?: string;
  closeDisabled?: boolean;
  side?: SlSheetProps["side"] | "top";
  showCloseButton?: boolean;
  editing?: boolean;
};

function findByType(
  children: ReactNode,
  type: (...args: never[]) => ReactNode
): React.ReactElement<{ children?: ReactNode; [key: string]: unknown }> | undefined {
  for (const child of flatten(children)) {
    if (!isValidElement(child)) continue;
    if (child.type === type) {
      return child as React.ReactElement<{ children?: ReactNode; [key: string]: unknown }>;
    }
  }
  return undefined;
}

function flatten(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap(child =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flatten(child.props.children)
      : [child]
  );
}

function normalizeInputType(
  type: InputHTMLAttributes<HTMLInputElement>["type"]
): "text" | "number" | "email" | "password" | "search" | "tel" | "url" {
  switch (type) {
    case "number":
      return "number";
    case "email":
      return "email";
    case "password":
      return "password";
    case "search":
      return "search";
    case "tel":
      return "tel";
    case "url":
      return "url";
    default:
      return "text";
  }
}

function toFocusEvent<T extends HTMLElement>(target: T | null): FocusEvent<T> {
  return {
    target: target as T,
    currentTarget: target as T,
    relatedTarget: null,
    nativeEvent: {},
    bubbles: false,
    cancelable: false,
    defaultPrevented: false,
    eventPhase: 0,
    isTrusted: true,
    preventDefault: () => undefined,
    isDefaultPrevented: () => false,
    stopPropagation: () => undefined,
    isPropagationStopped: () => false,
    persist: () => undefined,
    timeStamp: Date.now(),
    type: "focus"
  } as FocusEvent<T>;
}
