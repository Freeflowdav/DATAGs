/*
  Split accordion (from registry.watermelon.sh, adapted for DATAGS).
  Changes from the registry version:
  - items take any ReactNode for the row and the panel, not just strings
  - rows sit flat on the parent card, separated by hairlines; the open row
    splits away onto its own panel (the registry's split + radius motion, kept)
  - proper disclosure semantics: aria-expanded / aria-controls / region
*/
import { useId, useState, type ReactNode } from "react";
import { motion, MotionConfig, useReducedMotion, type Transition } from "motion/react";
import { ChevronDown } from "lucide-react";
import useMeasure from "react-use-measure";
import { cn } from "@/lib/utils";

export interface SplitAccordionItem {
  id: string;
  /** Row content shown when closed. Must not contain interactive elements when the row opens. */
  header: ReactNode;
  /** Panel content. Omit for rows that can't open. */
  content?: ReactNode;
  /** Trailing element for rows without content (e.g. a link). */
  trailing?: ReactNode;
  muted?: boolean;
  label: string;
}

const springTransition: Transition = { type: "spring", stiffness: 520, damping: 46, mass: 1 };

function Item({
  item,
  index,
  openIndex,
  onToggle,
}: {
  item: SplitAccordionItem;
  index: number;
  openIndex: number;
  onToggle: (id: string) => void;
}) {
  const [ref, bounds] = useMeasure();
  const panelId = useId();
  const reduce = useReducedMotion();
  const isOpen = index === openIndex;
  const nextIsOpen = index + 1 === openIndex;
  const openable = Boolean(item.content);

  return (
    <motion.li layout={!reduce} className="list-none">
      <motion.div
        animate={{
          borderRadius: isOpen ? 18 : 0,
          marginTop: isOpen ? 8 : 0,
          marginBottom: isOpen ? 8 : 0,
          backgroundColor: isOpen ? "rgb(241 241 237)" : "rgb(241 241 237 / 0)",
        }}
        className={cn(
          "overflow-hidden",
          // hairline between closed rows; none around the open panel
          !isOpen && !nextIsOpen && "border-b border-line",
        )}
      >
        {openable ? (
          <button
            type="button"
            onClick={() => onToggle(item.id)}
            aria-expanded={isOpen}
            aria-controls={panelId}
            className="group flex w-full cursor-pointer items-center gap-4 rounded-[inherit] px-3 py-4 text-left outline-offset-[-3px] transition-colors hover:bg-[rgb(241_241_237/0.6)] sm:px-4"
          >
            <span className="min-w-0 flex-1">{item.header}</span>
            <motion.span
              animate={{ rotate: isOpen ? 180 : 0 }}
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-full border transition-colors",
                isOpen ? "border-[#161616] bg-[#161616] text-white" : "border-line-2 bg-white text-ink",
              )}
            >
              <ChevronDown className="size-4" aria-hidden />
            </motion.span>
          </button>
        ) : (
          <div className={cn("flex w-full items-center gap-4 px-3 py-4 sm:px-4", item.muted && "text-ink-3")}>
            <div className="min-w-0 flex-1">{item.header}</div>
            {item.trailing}
          </div>
        )}

        {openable ? (
          <motion.div
            id={panelId}
            role="region"
            aria-label={`${item.label} details`}
            initial={false}
            animate={{ height: isOpen ? bounds.height : 0, opacity: isOpen ? 1 : 0 }}
            className="overflow-hidden"
            inert={!isOpen}
          >
            <div ref={ref}>{item.content}</div>
          </motion.div>
        ) : null}
      </motion.div>
    </motion.li>
  );
}

export function SplitAccordion({
  items,
  defaultOpenId = null,
  className,
}: {
  items: SplitAccordionItem[];
  defaultOpenId?: string | null;
  className?: string;
}) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId);
  const openIndex = items.findIndex((i) => i.id === openId);
  return (
    <MotionConfig transition={springTransition}>
      <ul className={cn("flex flex-col", className)}>
        {items.map((item, index) => (
          <Item
            key={item.id}
            item={item}
            index={index}
            openIndex={openIndex}
            onToggle={(id) => setOpenId((cur) => (cur === id ? null : id))}
          />
        ))}
      </ul>
    </MotionConfig>
  );
}

export default SplitAccordion;
