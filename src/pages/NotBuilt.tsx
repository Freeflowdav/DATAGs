import { useLocation, Link } from "react-router-dom";
import { Card } from "@/components/datags/primitives";

export default function NotBuilt() {
  const { pathname } = useLocation();
  const name = pathname.split("/").filter(Boolean).pop()?.replace(/-/g, " ") || "This page";
  return (
    <main className="mx-auto w-full max-w-[1104px] px-4 pt-10 sm:px-6 lg:px-0">
      <Card className="p-8">
        <h1 className="text-3xl font-medium capitalize tracking-[-0.03em] text-ink">{name}</h1>
        <p className="mt-2 text-sm text-ink-2">This page isn’t available yet.</p>
        <Link to="/overview" className="mt-4 inline-block text-sm font-medium text-ink underline underline-offset-4">
          Back to Overview →
        </Link>
      </Card>
    </main>
  );
}
