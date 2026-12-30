import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Loading, PageTitle } from "@/components/portal/Shell";
import { StatusBadge } from "@/components/portal/StatusBadge";
import { RequestDetail } from "@/components/admin/RequestDetail";
import { getChurch } from "@/lib/server/admin-data";
import { churchNeeds, formatDateTime } from "@/lib/portal";

export const metadata: Metadata = { title: "Church" };

export default function ChurchAdminPage({ params }: PageProps<"/admin/churches/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Detail params={params} />
    </Suspense>
  );
}

async function Detail({ params }: { params: PageProps<"/admin/churches/[id]">["params"] }) {
  const { id } = await params;
  const c = await getChurch(id);
  if (!c) notFound();
  return (
    <>
      <Link href="/admin/churches" className="font-semibold text-forest underline decoration-leaf underline-offset-4">
        All churches
      </Link>
      <div className="mt-4">
        <PageTitle title={c.churchName} intro={`${c.registrationNo} · registered ${formatDateTime(c.createdAt)}`}>
          <StatusBadge kind="request" status={c.status} />
        </PageTitle>
      </div>
      <RequestDetail
        kind="church"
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
          ["Needs", churchNeeds[c.need]],
          ["Name of the Father", c.fatherName],
          ["Bishop House", c.bishopHouse],
          ["Help with the fee", c.feeHelp ? "Asked for help" : "Not asked"],
          ["Contact person", c.contactName],
          ["Mobile", c.phone],
          ["Email", c.email ?? "Not given"],
          ["Address", `${c.address}\n${c.district}, ${c.state} ${c.pincode}`],
          ["Notes from the church", c.notes],
        ]}
      />
    </>
  );
}
