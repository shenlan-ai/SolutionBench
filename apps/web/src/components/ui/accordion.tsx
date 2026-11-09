import * as React from "react"
import { cn } from "@/lib/utils"
import { ChevronDownIcon } from "lucide-react"
import { Accordion as AccordionPrimitive } from "radix-ui"
import { flushSync } from "react-dom"

function Accordion({
  ref,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  const root = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => root.current!)
  React.useEffect(() => {
    const element = root.current
    const reveal = (event: Event) => {
      let item = event.target as HTMLElement | null
      while (item && (item.dataset.slot !== "accordion-item" || item.closest('[data-slot="accordion"]') !== element)) item = item.parentElement
      if (!item || item.dataset.state === "open") return
      const value = item.dataset.disclosureValue!
      flushSync(() => {
        if (props.type === "single") props.onValueChange?.(value)
        else props.onValueChange?.([...new Set([...(props.value ?? []), value])])
      })
    }
    element?.addEventListener("editor:reveal-disclosure", reveal)
    return () => element?.removeEventListener("editor:reveal-disclosure", reveal)
  }, [props])
  return <AccordionPrimitive.Root ref={root} data-slot="accordion" {...props} />
}

function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      data-disclosure-value={props.value}
      className={cn("border-b last:border-b-0", className)}
      {...props}
    />
  )
}

function AccordionTrigger({
  className,
  children,
  headingLevel = 3,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger> & { headingLevel?: 3 | 4 | 5 | 6 }) {
  const Heading = ({ 3: "h3", 4: "h4", 5: "h5", 6: "h6" } as const)[headingLevel];
  return (
    <AccordionPrimitive.Header asChild>
      <Heading data-slot="accordion-header" className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "content-disclosure-trigger flex flex-1 items-center justify-between gap-4 rounded-md text-left disabled:pointer-events-none disabled:opacity-50",
          className
        )}
        {...props}
      >
        <span className="content-disclosure-title">{children}</span>
        <ChevronDownIcon className="content-disclosure-chevron" aria-hidden="true" />
      </AccordionPrimitive.Trigger>
      </Heading>
    </AccordionPrimitive.Header>
  )
}

function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      {...props}
    >
      <div className={cn("pt-0 pb-4", className)}>{children}</div>
    </AccordionPrimitive.Content>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
