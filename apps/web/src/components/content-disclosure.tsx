import { SlButton } from "@shenlan/ui";
import { ChevronDown } from "lucide-react";
import {
  useId,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode
} from "react";
import { flushSync } from "react-dom";

import { editorFieldHasError, validateEditorFields } from "../configurationEditing";
import { formatError, InlineError } from "../ui";

type ContentDisclosureProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "title" | "defaultValue" | "dir"
> & {
  [key: `data-${string}`]: string | number | boolean | undefined;
  title: ReactNode;
  defaultOpen?: boolean;
  headingLevel?: 3 | 4 | 5 | 6;
  validate?: boolean;
  actions?: ReactNode;
  leadingActions?: ReactNode;
  expandLabel?: string;
  collapseLabel?: string;
  triggerMode?: "title" | "icon";
};

export function ContentDisclosure({
  title,
  children,
  defaultOpen = false,
  headingLevel = 4,
  validate = true,
  actions,
  leadingActions,
  expandLabel,
  collapseLabel,
  triggerMode = "title",
  className = "",
  ...props
}: ContentDisclosureProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [error, setError] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const bodyId = useId();
  const Heading = `h${headingLevel}` as "h3" | "h4" | "h5" | "h6";
  const titleContent = <span className="content-disclosure-title">{title}</span>;
  const trigger = (iconOnly: boolean) => (
    <SlButton
      variant="ghost"
      size="sm"
      interaction="press"
      aria-controls={bodyId}
      aria-expanded={open}
      ariaLabel={open ? collapseLabel : expandLabel}
      onPress={toggle}
      className={`content-disclosure-trigger${iconOnly ? " content-disclosure-trigger-icon" : ""}`}
      iconStart={iconOnly ? <ChevronDown aria-hidden="true" className="content-disclosure-chevron" /> : undefined}
      iconEnd={iconOnly ? undefined : <ChevronDown aria-hidden="true" className="content-disclosure-chevron" />}
    >
      {iconOnly ? null : titleContent}
    </SlButton>
  );

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const reveal = () => {
      flushSync(() => setOpen(true));
    };
    node.addEventListener("editor:reveal-disclosure", reveal);
    return () => node.removeEventListener("editor:reveal-disclosure", reveal);
  }, []);

  const toggle = () => {
    try {
      if (open && validate) validateEditorFields(root.current);
      setError("");
      setOpen(current => !current);
    } catch (reason) {
      const message = formatError(reason);
      setError(editorFieldHasError(root.current, message) ? "" : message);
    }
  };

  return (
    <section
      ref={root}
      className={`content-disclosure ${className}`.trim()}
      data-state={open ? "open" : "closed"}
      {...props}
    >
      <div className="content-disclosure-heading">
        {leadingActions}
        <Heading className="content-disclosure-header">
          {triggerMode === "icon" ? titleContent : trigger(false)}
        </Heading>
        {triggerMode === "icon" ? trigger(true) : null}
        {actions}
      </div>
      <div
        id={bodyId}
        className="content-disclosure-body"
        data-state={open ? "open" : "closed"}
        hidden={!open}
      >
        {children}
      </div>
      {error ? <InlineError>{error}</InlineError> : null}
    </section>
  );
}
