import type { Metadata } from "next";
import { SimpleHero } from "@/components/SimpleHero";
import { ChurchForm } from "@/components/RegistrationForms";
import { ADVISORY_FEE_NOTE, CHURCH_FEE, REPLY_DAYS } from "@/lib/portal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Church registration for Power and Water",
  description: "Churches can register with Maliakkal Groups to receive renewable power and clean drinking water for their own use.",
  alternates: { canonical: "/registration-portal/church" },
};

export default function ChurchPage() {
  return (
    <>
      <SimpleHero
        title="Church registration for Power and Water"
        intro="Churches can register here to receive renewable power and clean drinking water for their own use. Choose Power, Water, or both."
      />

      <section className="container-x grid gap-10 pb-20 md:pb-28 lg:grid-cols-[minmax(0,1.5fr)_minmax(18rem,1fr)] lg:gap-14">
        <ChurchForm />
        <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-[1.5rem] bg-forest p-7 text-paper">
            <p className="text-paper/75">Registration fee</p>
            <p className="display mt-1 text-5xl text-lime">{CHURCH_FEE}</p>
            <p className="mt-1">{ADVISORY_FEE_NOTE}</p>
            <p className="mt-1 text-sm text-paper/75">If paying is difficult, you can request help in the form.</p>
          </div>
          <div className="rounded-[1.5rem] border border-line bg-paper-2 p-7">
          <h2 className="font-semibold text-forest">What happens next</h2>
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
