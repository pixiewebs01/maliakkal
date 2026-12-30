import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Loading, PageTitle } from "@/components/portal/Shell";
import { StatusBadge } from "@/components/portal/StatusBadge";
import { RequestDetail } from "@/components/admin/RequestDetail";
import { getPerson } from "@/lib/server/admin-data";
import { formatDate, formatDateTime, personRoles } from "@/lib/portal";

export const metadata: Metadata = { title: "Registration" };

export default function PersonAdminPage({ params }: PageProps<"/admin/people/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Detail params={params} />
    </Suspense>
  );
}

async function Detail({ params }: { params: PageProps<"/admin/people/[id]">["params"] }) {
  const { id } = await params;
  const p = await getPerson(id);
  if (!p) notFound();
  return (
    <>
      <Link href="/admin/people" className="font-semibold text-forest underline decoration-leaf underline-offset-4">
        All employees & others
      </Link>
      <div className="mt-4">
        <PageTitle title={p.name} intro={`${p.registrationNo} · registered ${formatDateTime(p.createdAt)}`}>
          <StatusBadge kind="request" status={p.status} />
        </PageTitle>
      </div>
      <RequestDetail
        kind="person"
        id={p.id}
        status={p.status}
        adminNote={p.adminNote}
        reviewedAt={p.reviewedAt}
        reviewerName={p.reviewerName}
        name={p.name}
        phone={p.phone}
        email={p.email}
        registrationNo={p.registrationNo}
        rows={[
          ["Registered as", personRoles[p.role]],
          ["Position (designation)", p.designation],
          ["Mobile", p.phone],
          ["Email", p.email ?? "Not given"],
          ["Date of birth", p.dateOfBirth ? formatDate(p.dateOfBirth) : null],
          ["Address", `${p.address}\n${p.district}, ${p.state} ${p.pincode}`],
          ["Profile", p.profile],
          ["Reference 1", p.ref1Name ? [p.ref1Name, p.ref1Relation, p.ref1Phone].filter(Boolean).join("\n") : null],
          ["Reference 2", p.ref2Name ? [p.ref2Name, p.ref2Relation, p.ref2Phone].filter(Boolean).join("\n") : null],
          ["Help with the fee", p.feeHelp ? "Asked for help" : "Not asked"],
          ["Notes", p.notes],
        ]}
        docs={p.role === "employee" ? p.documents : undefined}
      />
    </>
  );
}
