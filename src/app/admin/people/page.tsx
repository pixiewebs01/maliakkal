import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Loading, PageTitle } from "@/components/portal/Shell";
import { StatusBadge } from "@/components/portal/StatusBadge";
import { Table, td } from "@/components/admin/Table";
import { FilterBar, FilterButtons, FilterSearch, FilterSelect } from "@/components/admin/Filters";
import { listPeople, type RequestFilters } from "@/lib/server/admin-data";
import { personRoles, formatDate, requestStatuses } from "@/lib/portal";

export const metadata: Metadata = { title: "Employees & others" };

export default function PeopleAdminPage({ searchParams }: PageProps<"/admin/people">) {
  return (
    <>
      <PageTitle title="Employees & others" intro="Employees, employers (investors), directors and Group 4S who registered." />
      <Suspense fallback={<Loading />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

async function Results({ searchParams }: { searchParams: PageProps<"/admin/people">["searchParams"] }) {
  const sp = await searchParams;
  const f: RequestFilters = { q: one(sp.q), status: one(sp.status), category: one(sp.category) };
  const rows = await listPeople(f);
  return (
    <>
      <FilterBar>
        <FilterSearch placeholder="Name, phone, position, district, PIN code or registration number" defaultValue={f.q} />
        <FilterSelect name="status" label="Status" any="Any status" options={Object.entries(requestStatuses).map(([k, v]) => [k, v.label])} defaultValue={f.status} />
        <FilterSelect name="category" label="Registered as" any="Everyone" options={Object.entries(personRoles)} defaultValue={f.category} />
        <FilterButtons clearHref="/admin/people" className="sm:col-span-2 xl:col-span-2" />
      </FilterBar>
      <p className="mb-4 text-stone">
        {rows.length} registration{rows.length === 1 ? "" : "s"}
      </p>
      {rows.length ? (
        <Table caption="Employee, employer, director and Group 4S registrations" head={["Name", "Registered as", "Mobile", "Place", "Registered", "Status"]} minWidth="46rem">
          {rows.map((r) => (
            <tr key={r.id}>
              <td className={td}>
                <Link href={`/admin/people/${r.id}`} className="font-semibold text-forest underline decoration-leaf underline-offset-4">
                  {r.name}
                </Link>
                <span className="block text-sm text-stone">{r.registrationNo}</span>
              </td>
              <td className={`${td} text-sm`}>
                {personRoles[r.role]}
                {r.designation ? <span className="block text-stone">{r.designation}</span> : null}
              </td>
              <td className={`${td} text-sm`}>{r.phone}</td>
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
        <p className="text-stone">No registrations match.</p>
      )}
    </>
  );
}
