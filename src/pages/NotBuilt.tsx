import { useEffect } from "react";
import { Link } from "react-router-dom";
import { CompassIcon } from "@phosphor-icons/react";
import { Card } from "@/components/datags/primitives";
import { EmptyState } from "@/components/datags/states";

/** Any route that doesn't exist. Same empty-state pattern as the rest of the portal. */
export default function NotBuilt() {
  useEffect(() => {
    document.title = "Page not found · Datags";
  }, []);
  return (
    <main className="mx-auto w-full max-w-[720px] px-4 pt-16 sm:px-6">
      <Card>
        <EmptyState
          icon={<CompassIcon />}
          title="This page doesn’t exist"
          body="The link may be old or mistyped. Your dashboard is one click away."
          action={
            <Link to="/overview" className="inline-flex h-9 items-center rounded-full bg-ink px-4 text-[13px] font-medium text-white hover:bg-black">
              Back to Overview
            </Link>
          }
        />
      </Card>
    </main>
  );
}
