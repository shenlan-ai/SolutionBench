import { useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { editorFieldHasError, validateEditorFields } from "../configurationEditing";
import { formatError, InlineError } from "../ui";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";

export function ContentDisclosure({ title, children, defaultOpen = false, headingLevel = 4, validate = true, actions, className = "", ...props }: Omit<HTMLAttributes<HTMLDivElement>, "title" | "defaultValue" | "dir"> & {
  title: ReactNode; defaultOpen?: boolean; headingLevel?: 3 | 4 | 5 | 6; validate?: boolean; actions?: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen ? "content" : "");
  const [error, setError] = useState("");
  const root = useRef<HTMLDivElement>(null);
  return <Accordion ref={root} type="single" collapsible value={open} className={`content-disclosure ${className}`} {...props} onValueChange={next => {
    try { if (!next && validate) validateEditorFields(root.current); setError(""); setOpen(next); }
    catch (reason) { const message = formatError(reason); setError(editorFieldHasError(root.current, message) ? "" : message); }
  }}>
    <AccordionItem value="content" className="content-disclosure-item">
      <div className="content-disclosure-heading"><AccordionTrigger headingLevel={headingLevel}>{title}</AccordionTrigger>{actions}</div>
      <AccordionContent forceMount className="content-disclosure-body">{children}</AccordionContent>
      {error ? <InlineError>{error}</InlineError> : null}
    </AccordionItem>
  </Accordion>;
}
