import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Loading, PageTitle } from "@/components/portal/Shell";
import { StatusBadge } from "@/components/portal/StatusBadge";
import { Table, td } from "@/components/admin/Table";
import { FilterBar, FilterButtons, FilterSearch, FilterSelect } from "@/components/admin/Filters";
import { listAgriWater, type RequestFilters } from "@/lib/server/admin-data";
import { agriWaterApplicants, formatDate, requestStatuses } from "@/lib/portal";

export const metadata: Metadata = { title: "Agricultural water" };

export default function AgriWaterAdminPage({ searchParams }: PageProps<"/admin/agricultural-water">) {
  return (
    <>
      <PageTitle title="Agricultural water" intro="Farmers and FPO who asked for water for agriculture." />
      <Suspense fallback={<Loading />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

async function Results({ searchParams }: { searchParams: PageProps<"/admin/agricultural-water">["searchParams"] }) {
  const sp = await searchParams;
  const f: RequestFilters = { q: one(sp.q), status: one(sp.status), category: one(sp.category) };
  const rows = await listAgriWater(f);
  return (
    <>
      <FilterBar>
        <FilterSearch placeholder="Name, FPO, phone, district, PIN code or registration number" defaultValue={f.q} />
        <FilterSelect name="status" label="Status" any="Any status" options={Object.entries(requestStatuses).map(([k, v]) => [k, v.label])} defaultValue={f.status} />
        <FilterSelect name="category" label="From" any="Farmer or FPO" options={Object.entries(agriWaterApplicants)} defaultValue={f.category} />
        <FilterButtons clearHref="/admin/agricultural-water" className="sm:col-span-2 xl:col-span-2" />
      </FilterBar>
      <p className="mb-4 text-stone">
        {rows.length} request{rows.length === 1 ? "" : "s"}
      </p>
      {rows.length ? (
        <Table caption="Requests for agricultural water" head={["Name", "Contact", "From", "Place", "Sent", "Status"]} minWidth="46rem">
          {rows.map((r) => (
            <tr key={r.id}>
              <td className={td}>
                <Link href={`/admin/agricultural-water/${r.id}`} className="font-semibold text-forest underline decoration-leaf underline-offset-4">
                  {r.fpoName ?? r.contactName}
                </Link>
                <span className="block text-sm text-stone">{r.registrationNo}</span>
              </td>
              <td className={`${td} text-sm`}>
                {r.contactName}
                <span className="block text-stone">{r.phone}</span>
              </td>
              <td className={`${td} text-sm`}>{agriWaterApplicants[r.applicant]}</td>
              <td className={`${td} text-sm`}>
                {r.district}, {r.state}
                <span className="block text-stone">{r.pincode}</span>
              </td>
              <td className={`${td} text-sm`}>{formatDate(r.createdAt)}</td>
              <td className={td}>
                <StatusBadge kind="request" status={r.status} />
              </td>
            </tr>
          ))}
        </Table>
      ) : (
        <p className="text-stone">No requests match.</p>
      )}
    </>
  );
}
