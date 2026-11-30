import { HelpTooltip } from "./help-tooltip";
import { SlIconButton, SlInput, SlSelect } from "@shenlan/ui";
import { Search, Upload, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { t } from "@/i18n";
import { cn } from "@/lib/utils";
import { Button } from "../ui";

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
  const [open, setOpen] = useState(false);
  const suppressInitialCloseRef = useRef(false);
  const closeGuardTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open) return;

    const releaseCloseGuard = () => {
      suppressInitialCloseRef.current = false;
    };
    document.addEventListener("pointerdown", releaseCloseGuard, true);
    document.addEventListener("keydown", releaseCloseGuard, true);
    closeGuardTimerRef.current = setTimeout(releaseCloseGuard, 500);

    return () => {
      document.removeEventListener("pointerdown", releaseCloseGuard, true);
      document.removeEventListener("keydown", releaseCloseGuard, true);
      if (closeGuardTimerRef.current) {
        clearTimeout(closeGuardTimerRef.current);
        closeGuardTimerRef.current = null;
      }
    };
  }, [open]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      suppressInitialCloseRef.current = true;
      setOpen(true);
      return;
    }

    // React Aria closes non-modal popovers on scroll. Opening a select inside a
    // scrollable drawer focuses its first option and can scroll that drawer,
    // which would otherwise immediately dismiss the newly opened list.
    if (suppressInitialCloseRef.current) {
      suppressInitialCloseRef.current = false;
      return;
    }

    setOpen(false);
  };

  useEffect(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    trigger.setAttribute("aria-label", ariaLabel);
    if (describedBy) trigger.setAttribute("aria-describedby", describedBy);
    else trigger.removeAttribute("aria-describedby");
  }, [ariaLabel, describedBy]);

  return (
    <SlSelect
      ref={triggerRef}
      className={cn("library-select", className)}
      disabled={disabled}
      invalid={isInvalid}
      aria-label={ariaLabel}
      aria-describedby={describedBy}
      placeholder={placeholder}
      value={value}
      options={options}
      open={open}
      onOpenChange={handleOpenChange}
      onValueChange={nextValue => {
        suppressInitialCloseRef.current = false;
        onChange(nextValue);
      }}
    />
  );
}

export function LibrarySearchField({
  value,
  onChange,
  ariaLabel,
  placeholder,
  onSubmit,
  className
}: {
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  placeholder?: string;
  onSubmit?: (value: string) => void;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.setAttribute("aria-label", ariaLabel);
  }, [ariaLabel]);

  return (
    <SlInput
      ref={inputRef}
      label={ariaLabel}
      className={cn("sl-compat-field", "library-search-field", className)}
      value={value}
      type="search"
      placeholder={placeholder}
      prefix={<Search size={15} aria-hidden="true" />}
      suffix={
        value ? (
          <SlIconButton
            label={t("清除搜索")}
            size="sm"
            className="library-search-clear"
            onPress={() => onChange("")}
          >
            <X size={14} aria-hidden="true" />
          </SlIconButton>
        ) : null
      }
      onValueChange={onChange}
      onKeyDown={event => {
        if (event.key === "Enter") {
          event.preventDefault();
          onSubmit?.(value);
        }
      }}
    />
  );
}

export function FilePicker({
  ariaLabel,
  label,
  hint,
  accept,
  multiple = false,
  selectedNames = [],
  showValue = true,
  onFilesChange
}: {
  ariaLabel: string;
  label?: string;
  hint?: string;
  accept?: string;
  multiple?: boolean;
  selectedNames?: string[];
  showValue?: boolean;
  onFilesChange: (files: File[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="file-picker-field">
      {label ? <div className="help-heading"><span className="file-picker-label">{label}</span>{hint ? <HelpTooltip label={label}>{hint}</HelpTooltip> : null}</div> : null}
      <input
        ref={inputRef}
        className="file-picker-input"
        type="file"
        accept={accept}
        multiple={multiple}
        aria-label={ariaLabel}
        onChange={(event) => {
          onFilesChange(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />
      <div className="file-picker">
        <Button
          type="button"
          variant="quiet"
          onClick={() => inputRef.current?.click()}
        >
          <Upload size={15} />
          {t("选择文件")}
        </Button>
        {!label && hint ? <HelpTooltip label={ariaLabel}>{hint}</HelpTooltip> : null}
        {showValue ? (
          <span
            className={cn(
              "file-picker-value",
              selectedNames.length === 0 && "file-picker-placeholder"
            )}
          >
            {selectedNames.length > 0
              ? selectedNames.join(", ")
              : t("未选择文件")}
          </span>
        ) : null}
      </div>
    </div>
  );
}
