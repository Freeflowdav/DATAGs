import { useEffect } from "react";
import { Link } from "react-router-dom";
import { CompassIcon } from "@phosphor-icons/react";
import { Card } from "@/components/datags/primitives";
import { EmptyState } from "@/components/datags/states";
import { PageContainer } from "@/components/datags/page-container";

/** Any route that doesn't exist. Same empty-state pattern as the rest of the portal. */
export default function NotBuilt() {
  useEffect(() => {
    document.title = "Page not found · Datags";
  }, []);
  return (
    <PageContainer className="pt-16">
      <Card className="mx-auto max-w-[720px]">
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
    </PageContainer>
  );
}
