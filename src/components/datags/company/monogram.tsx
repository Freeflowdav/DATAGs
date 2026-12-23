import { cn } from "@/lib/utils";
import { COMPANY_RECORD } from "@/data/kpi-pages";

/**
 * The company's monogram tile, as drawn on the Company page: a near-black square with a violet glow in its lower
 * left and a rose haze in its upper right, and the company's letter in white. Used by the Company page and by the
 * sidebar's account avatar, so both show the same mark.
 */
export function CompanyMonogram({ className, letterClassName }: { className?: string; letterClassName?: string }) {
  return (
    <span aria-hidden className={cn("relative grid place-items-center overflow-hidden bg-[#161616]", className)}>
      <span
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(90%_70%_at_30%_110%,color-mix(in_oklab,var(--color-data)_65%,transparent),transparent_70%),radial-gradient(60%_50%_at_90%_0%,color-mix(in_oklab,var(--color-aura-rose)_35%,transparent),transparent_70%)]"
      />
      <span aria-hidden className={cn("relative font-medium leading-none tracking-[-0.05em] text-white", letterClassName)}>
        {COMPANY_RECORD.monogram}
      </span>
    </span>
  );
}
