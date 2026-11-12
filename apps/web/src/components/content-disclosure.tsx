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
  title: ReactNode;
  defaultOpen?: boolean;
  headingLevel?: 3 | 4 | 5 | 6;
  validate?: boolean;
  actions?: ReactNode;
};

export function ContentDisclosure({
  title,
  children,
  defaultOpen = false,
  headingLevel = 4,
  validate = true,
  actions,
  className = "",
  ...props
}: ContentDisclosureProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [error, setError] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const bodyId = useId();
  const Heading = `h${headingLevel}` as "h3" | "h4" | "h5" | "h6";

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
        <Heading className="content-disclosure-header">
          <SlButton
            variant="ghost"
            size="sm"
            interaction="press"
            aria-controls={bodyId}
            aria-expanded={open}
            onPress={toggle}
            className="content-disclosure-trigger"
            iconEnd={
              <ChevronDown
                aria-hidden="true"
                className="content-disclosure-chevron"
              />
            }
          >
            <span className="content-disclosure-title">{title}</span>
          </SlButton>
        </Heading>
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
