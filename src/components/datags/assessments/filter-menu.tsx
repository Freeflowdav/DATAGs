/*
  One filter as a dropdown: the button always names the filter and what it's set to, so nobody has to open it to
  read it. Each option says how many results it would leave, given the other filters.
*/
import { CaretDownIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface FilterOption {
  id: string;
  name: string;
  /** One short line under the name, when the name needs explaining. */
  hint?: string;
  count: number;
}

/** The first option is the one that filters nothing. */
export function FilterMenu({ label, value, options, onChange }: { label: string; value: string; options: FilterOption[]; onChange: (id: string) => void }) {
  const picked = options.find((o) => o.id === value) ?? options[0]!;
  const on = picked !== options[0];
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        className={cn(
          "group inline-flex h-10 min-w-0 max-w-full items-center gap-2 rounded-[10px] border pl-3 pr-2.5 text-sm transition-colors duration-150",
          on ? "border-action bg-action-50" : "border-line-2 bg-surface hover:border-ink/30 data-popup-open:border-ink/30",
        )}
      >
        <span className={cn("shrink-0", on ? "text-action" : "text-ink-2")}>
          {label}
        </span>
        <span className={cn("truncate font-medium", on ? "text-action" : "text-ink")}>{picked.name}</span>
        <CaretDownIcon aria-hidden className={cn("size-4 shrink-0 transition-transform duration-150 group-data-popup-open:rotate-180", on ? "text-action" : "text-ink-3")} />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-72 max-w-[calc(100vw-32px)] rounded-xl bg-raise p-1 text-ink shadow-float ring-line">
        <DropdownMenuRadioGroup aria-label={label} value={picked.id} onValueChange={(id: string) => onChange(id)}>
          {options.map((o) => (
            <DropdownMenuRadioItem
              key={o.id}
              value={o.id}
              closeOnClick
              className="min-h-10 cursor-pointer items-start gap-3 rounded-lg py-2.5 pl-3 pr-9 leading-5 focus:bg-ink/[0.05] focus:text-ink focus:**:text-inherit"
            >
              <span className="min-w-0 flex-1">
                <span className={cn("block", o === picked && "font-medium")}>{o.name}</span>
                {o.hint ? <span className="mt-0.5 block text-xs leading-4 text-ink-2">{o.hint}</span> : null}
              </span>
              <span className="tabular shrink-0 text-ink-2">
                {o.count}
                <span className="sr-only"> {o.count === 1 ? "run" : "runs"}</span>
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
