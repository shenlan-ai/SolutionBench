import { useId, type HTMLAttributes, type ReactNode } from "react";

export function ContentSection({ title, children, headingLevel = 4, actions, className = "", ...props }: Omit<HTMLAttributes<HTMLElement>, "title"> & {
  title: ReactNode; headingLevel?: 3 | 4 | 5 | 6; actions?: ReactNode;
}) {
  const headingID = useId();
  const Heading = ({ 3: "h3", 4: "h4", 5: "h5", 6: "h6" } as const)[headingLevel];
  return <section className={`content-section ${className}`} aria-labelledby={headingID} {...props}>
    <div className="content-section-heading"><Heading id={headingID}>{title}</Heading>{actions}</div>
    <div className="content-section-body">{children}</div>
  </section>;
}
