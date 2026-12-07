import {
  SlComboBox,
  SlSelect,
  type SlComboBoxProps
} from "@shenlan/ui";
import { useSlFieldContext } from "@shenlan/ui";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

export type LibrarySelectOption = {
  value: string;
  label: ReactNode;
  textValue?: string;
  disabled?: boolean;
};

export function LibrarySelect({
  value,
  onChange,
  options,
  ariaLabel,
  placeholder,
  className,
  disabled = false,
  isInvalid = false,
  describedBy
}: {
  value: string;
  onChange: (value: string) => void;
  options: LibrarySelectOption[];
  ariaLabel: string;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  isInvalid?: boolean;
  describedBy?: string;
}) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef(false);
  const openingGuard = useRef(false);
  const openingGuardFrame = useRef<number | null>(null);
  const scrollCloseGuard = useRef(false);
  const scrollGuardFrame = useRef<number | null>(null);
  const [open, setOpen] = useState(false);
  const field = useSlFieldContext();
  const resolvedDescribedBy =
    describedBy || field?.descriptionId || field?.errorId || undefined;

  const endOpeningGuard = useCallback(() => {
    openingGuard.current = false;
    scrollCloseGuard.current = false;
    if (openingGuardFrame.current !== null) {
      window.cancelAnimationFrame(openingGuardFrame.current);
      openingGuardFrame.current = null;
    }
    if (scrollGuardFrame.current !== null) {
      window.cancelAnimationFrame(scrollGuardFrame.current);
      scrollGuardFrame.current = null;
    }
  }, []);

  const beginOpeningGuard = useCallback(() => {
    openingGuard.current = true;
    if (openingGuardFrame.current !== null) {
      window.cancelAnimationFrame(openingGuardFrame.current);
    }
    openingGuardFrame.current = window.requestAnimationFrame(() => {
      openingGuardFrame.current = window.requestAnimationFrame(() => {
        openingGuardFrame.current = null;
        openingGuard.current = false;
      });
    });
  }, []);

  const extendScrollCloseGuard = useCallback(() => {
    if (!openingGuard.current) return;
    scrollCloseGuard.current = true;
    if (scrollGuardFrame.current !== null) {
      window.cancelAnimationFrame(scrollGuardFrame.current);
    }
    scrollGuardFrame.current = window.requestAnimationFrame(() => {
      scrollGuardFrame.current = window.requestAnimationFrame(() => {
        scrollGuardFrame.current = null;
        scrollCloseGuard.current = false;
      });
    });
  }, []);

  useEffect(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    trigger.setAttribute("aria-label", ariaLabel);
    if (resolvedDescribedBy) trigger.setAttribute("aria-describedby", resolvedDescribedBy);
    else trigger.removeAttribute("aria-describedby");
  }, [ariaLabel, resolvedDescribedBy]);

  useEffect(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const releaseOnCommand = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Tab") endOpeningGuard();
    };
    const releaseOnOutsidePress = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest('[data-slot="select-popover"]')) return;
      endOpeningGuard();
      if (trigger.contains(target)) return;
      if (!openRef.current) return;
      openRef.current = false;
      setOpen(false);
    };
    const closeOnTriggerPress = (event: PointerEvent) => {
      if (!openRef.current) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      endOpeningGuard();
      openRef.current = false;
      setOpen(false);
    };

    trigger.addEventListener("pointerdown", closeOnTriggerPress, true);
    window.addEventListener("scroll", extendScrollCloseGuard, true);
    window.addEventListener("keydown", releaseOnCommand, true);
    window.addEventListener("pointerdown", releaseOnOutsidePress, true);
    return () => {
      trigger.removeEventListener("pointerdown", closeOnTriggerPress, true);
      window.removeEventListener("scroll", extendScrollCloseGuard, true);
      window.removeEventListener("keydown", releaseOnCommand, true);
      window.removeEventListener("pointerdown", releaseOnOutsidePress, true);
      endOpeningGuard();
    };
  }, [endOpeningGuard, extendScrollCloseGuard]);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      // React Aria closes a non-modal popover when focusing its first option
      // scrolls an ancestor. Keep the pointer-open gesture stable through that
      // layout scroll while allowing Escape, outside press and selection to close.
      if (openingGuard.current || scrollCloseGuard.current) return;
      openRef.current = false;
      setOpen(false);
      return;
    }

    if (!openRef.current) {
      openRef.current = true;
      beginOpeningGuard();
    }
    setOpen(true);
  }

  function handleValueChange(nextValue: string) {
    endOpeningGuard();
    openRef.current = false;
    setOpen(false);
    onChange(nextValue);
  }

  return (
    <SlSelect
      ref={triggerRef}
      className={cn("library-select", className)}
      disabled={disabled || Boolean(field?.disabled)}
      invalid={isInvalid || Boolean(field?.invalid)}
      aria-label={ariaLabel}
      aria-describedby={resolvedDescribedBy}
      placeholder={placeholder}
      value={value}
      options={options}
      open={open}
      onOpenChange={handleOpenChange}
      onValueChange={handleValueChange}
    />
  );
}

export function LibraryComboBox({
  label,
  options,
  value,
  onChange,
  describedBy,
  className,
  ...props
}: Omit<SlComboBoxProps, "label" | "options" | "value" | "onValueChange"> & {
  label: string;
  options: SlComboBoxProps["options"];
  value: string;
  onChange: (value: string) => void;
  describedBy?: string;
}) {
  return (
    <SlComboBox
      {...props}
      label={label}
      options={options}
      value={value}
      onValueChange={onChange}
      className={cn("library-combobox", className)}
      {...(describedBy ? { "aria-describedby": describedBy } : {})}
    />
  );
}






