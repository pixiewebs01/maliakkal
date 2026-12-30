import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Loading, PageTitle } from "@/components/portal/Shell";
import { StatusBadge } from "@/components/portal/StatusBadge";
import { RequestDetail } from "@/components/admin/RequestDetail";
import { getAgriWater } from "@/lib/server/admin-data";
import { agriWaterApplicants, formatDateTime } from "@/lib/portal";

export const metadata: Metadata = { title: "Agricultural water" };

export default function AgriWaterRequestPage({ params }: PageProps<"/admin/agricultural-water/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Detail params={params} />
    </Suspense>
  );
}

async function Detail({ params }: { params: PageProps<"/admin/agricultural-water/[id]">["params"] }) {
  const { id } = await params;
  const c = await getAgriWater(id);
  if (!c) notFound();
  return (
    <>
      <Link href="/admin/agricultural-water" className="font-semibold text-forest underline decoration-leaf underline-offset-4">
        All agricultural water requests
      </Link>
      <div className="mt-4">
        <PageTitle title={c.fpoName ?? c.contactName} intro={`${c.registrationNo} · sent ${formatDateTime(c.createdAt)}`}>
          <StatusBadge kind="request" status={c.status} />
        </PageTitle>
      </div>
      <RequestDetail
        kind="agriwater"
        id={c.id}
        status={c.status}
        adminNote={c.adminNote}
        reviewedAt={c.reviewedAt}
        reviewerName={c.reviewerName}
        name={c.contactName}
        phone={c.phone}
        email={c.email}
        registrationNo={c.registrationNo}
        rows={[
          ["From", agriWaterApplicants[c.applicant]],
          ["FPO", c.fpoName],
          ["Water needed", c.requirement],
          ["Contact person", c.contactName],
          ["Mobile", c.phone],
          ["Email", c.email ?? "Not given"],
          ["Address", `${c.address}\n${c.district}, ${c.state} ${c.pincode}`],
        ]}
      />
    </>
  );
}
