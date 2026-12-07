import { HelpTooltip } from "./help-tooltip";
import {
  Label as HeroLabel,
  ListBox,
  SearchField,
  Select
} from "@heroui/react";
import { Upload } from "lucide-react";
import { useRef, type ReactNode } from "react";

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
  const emptyOption = options.find((option) => option.value === "");
  const effectivePlaceholder =
    placeholder ??
    (typeof emptyOption?.label === "string" ? emptyOption.label : undefined);

  return (
    <Select
      aria-label={ariaLabel}
      className={cn("library-select", className)}
      variant="secondary"
      isDisabled={disabled}
      isInvalid={isInvalid}
      placeholder={effectivePlaceholder}
      selectedKey={value || null}
      onSelectionChange={(key) => onChange(key === null ? "" : String(key))}
    >
      <Select.Trigger aria-describedby={describedBy}>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox className="library-select-list" aria-label={ariaLabel}>
          {options.map((option) => (
            <ListBox.Item
              key={option.value}
              id={option.value}
              textValue={
                option.textValue ??
                (typeof option.label === "string" ? option.label : option.value)
              }
              isDisabled={option.disabled}
            >
              <HeroLabel>{option.label}</HeroLabel>
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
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
  return (
    <SearchField
      aria-label={ariaLabel}
      className={cn("library-search-field", className)}
      variant="secondary"
      value={value}
      onChange={onChange}
      onSubmit={onSubmit}
    >
      <SearchField.Group>
        <SearchField.SearchIcon />
        <SearchField.Input aria-label={ariaLabel} placeholder={placeholder} />
        <SearchField.ClearButton
          aria-label={t("清除搜索")}
        />
      </SearchField.Group>
    </SearchField>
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
