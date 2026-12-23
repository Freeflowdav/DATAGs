/*
  Ask me while it loads (v2): grey shapes where Dot, the greeting, the three cards, the suggestions and the chat box
  will be, so nothing moves when they arrive. The words are only there to give each shape its size, and are hidden
  from screen readers. Keep the spacing in step with AskMePage's greeting and with AskDatags.
*/
import { company } from "@/data/overview";
import { CARD_ROW, SUGGESTIONS } from "./ask-layout";
import { LoadingLabel, Skeleton } from "./states";

/** A grey shape as long as its text, wrapping where the text would. */
function TextShape({ children }: { children: string }) {
  return <span className="animate-pulse select-none rounded-md bg-ink/[0.07] box-decoration-clone text-transparent motion-reduce:animate-none">{children}</span>;
}

const CARDS = [
  { name: "Revenue & Financial Health", ask: "Why did it go up?" },
  { name: "Talent Pool", ask: "Why did it go down?" },
  { name: "Compliance", ask: "What do I need to file?" },
];

export function AskSkeleton({ line }: { /** What the line under the greeting will say. */ line: string }) {
  return (
    <>
      <LoadingLabel>Loading Ask me</LoadingLabel>
      <div aria-hidden className="flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 flex-col pb-5 text-center [@media(min-height:800px)]:pb-7">
          <div className="relative min-h-[64px] flex-1 [container-type:size]">
            <div className="absolute inset-0 grid translate-y-[max(0px,calc(25cqh-16px))] place-items-center">
              <Skeleton className="size-16 rounded-full [@media(min-height:800px)]:size-24" />
            </div>
          </div>
          <p className="mx-auto mt-1.5 max-w-[22ch] text-[28px] font-medium leading-[1.1] tracking-[-0.03em] sm:text-[34px] [@media(min-height:800px)]:sm:text-[40px] [@media(min-height:900px)]:sm:text-[44px]">
            <TextShape>{`Hey ${company.user}`}</TextShape>
          </p>
          <p className="mx-auto mt-4 max-w-[56ch] text-balance text-base font-medium leading-[1.6] sm:text-lg">
            <TextShape>{line}</TextShape>
          </p>
        </div>

        <div className="mx-auto w-full max-w-[760px] shrink-0">
          <ul className={CARD_ROW}>
            {CARDS.map((c) => (
              <li key={c.name} className="flex w-[78%] shrink-0 flex-col overflow-hidden rounded-[16px] bg-surface ring-1 ring-ink/[0.08] sm:w-auto">
                <div className="flex flex-1 flex-col px-5 pb-4 pt-4">
                  <p className="truncate text-[13px] font-medium">
                    <TextShape>{c.name}</TextShape>
                  </p>
                  <Skeleton className="mt-2.5 h-6 w-20" />
                  <p className="mt-2 text-sm leading-[22px]">
                    <TextShape>+35 pts vs FY 2023-24</TextShape>
                  </p>
                </div>
                <div className="flex min-h-11 items-center border-t border-ink/[0.06] px-5 text-[13px] font-medium">
                  <TextShape>{c.ask}</TextShape>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <ul className="-mx-4 flex shrink-0 gap-2 overflow-hidden px-4 pt-5 sm:mx-auto sm:w-full sm:max-w-[760px] sm:flex-wrap sm:justify-center sm:px-0">
          {SUGGESTIONS.map((s) => (
            <li key={s} className="flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-full border border-line-2 bg-surface px-4 text-[13px]">
              <TextShape>{s}</TextShape>
            </li>
          ))}
        </ul>

        <div className="shrink-0 pb-4 pt-4 sm:pb-6">
          <div className="mx-auto flex h-[116px] w-full max-w-[760px] flex-col justify-between rounded-[24px] border border-line-2 bg-surface p-4">
            <Skeleton className="mt-1 h-4 w-44" />
            <div className="flex justify-between">
              <Skeleton className="size-9 rounded-full" />
              <Skeleton className="size-9 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
