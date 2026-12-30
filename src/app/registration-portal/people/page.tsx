import type { Metadata } from "next";
import { SimpleHero } from "@/components/SimpleHero";
import { PersonForm } from "@/components/RegistrationForms";
import { REPLY_DAYS } from "@/lib/portal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Employee, Employer, Director & Group 4S registration",
  description: "Register with Maliakkal Groups as an employee (worker), employer (investor), director or Group 4S (Ex-Military Teams).",
  alternates: { canonical: "/registration-portal/people" },
};

export default function PeoplePage() {
  return (
    <>
      <SimpleHero
        title="Employee, Employer, Director & Group 4S registration"
        intro="Register here as an employee (worker), employer (investor), director or Group 4S (Ex-Military Teams)."
      />

      <section className="container-x grid gap-10 pb-20 md:pb-28 lg:grid-cols-[minmax(0,1.5fr)_minmax(18rem,1fr)] lg:gap-14">
        <PersonForm />
        <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-[1.5rem] border border-line bg-paper-2 p-7">
            <h2 className="font-semibold text-forest">Employees: keep these ready</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-stone">
              <li>CV and biodata</li>
              <li>A document attested by your ward member</li>
              <li>Names and mobile numbers of two references</li>
            </ul>
            <h2 className="mt-5 font-semibold text-forest">What happens next</h2>
            <p className="mt-2 text-stone">
              You get a registration number, and our team contacts you within {REPLY_DAYS} days. Questions? Call or WhatsApp{" "}
              <a href={site.phoneHref} className="font-semibold whitespace-nowrap text-forest underline decoration-leaf underline-offset-4">
                {site.phone}
              </a>
              .
            </p>
          </div>
        </aside>
      </section>
    </>
  );
}
