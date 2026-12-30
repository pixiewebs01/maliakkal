import type { Metadata } from "next";
import { SimpleHero } from "@/components/SimpleHero";
import { AgriWaterForm } from "@/components/RegistrationForms";
import { REPLY_DAYS } from "@/lib/portal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Water for agriculture",
  description: "Farmers and FPO (Farmer Producer Organisations) can ask Maliakkal Groups for water for agriculture.",
  alternates: { canonical: "/registration-portal/agricultural-water" },
};

export default function AgriculturalWaterPage() {
  return (
    <>
      <SimpleHero
        title="Water for agriculture"
        intro="For farmers and FPO (Farmer Producer Organisations) who need water for agriculture. Tell us how much you need and where."
      />

      <section className="container-x grid gap-10 pb-20 md:pb-28 lg:grid-cols-[minmax(0,1.5fr)_minmax(18rem,1fr)] lg:gap-14">
        <AgriWaterForm />
        <aside className="lg:sticky lg:top-28 lg:self-start">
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
