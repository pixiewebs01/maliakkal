import { ButtonLink } from "@/components/Button";

/** Our offer to FPO. Shown in English and Hindi only, as the client asked, so the page translator leaves it alone. */
export function FpoOffer() {
  return (
    <section aria-label="Our offer to FPO" translate="no" className="notranslate container-x pb-16 md:pb-20">
      <div className="rounded-[2rem] bg-forest p-7 text-paper md:p-10">
        <div className="grid gap-8 md:grid-cols-2 md:gap-12">
          <p className="text-xl leading-relaxed font-semibold">
            We will buy back your products with a <span className="text-lime">50% profit margin over your production cost</span>, paying{" "}
            <span className="text-lime">100% in advance</span>. Register for more details.
          </p>
          <p lang="hi" className="text-xl leading-relaxed font-semibold">
            हम आपके उत्पाद <span className="text-lime">उत्पादन लागत पर 50% लाभ</span> के साथ,{" "}
            <span className="text-lime">100% अग्रिम भुगतान</span> देकर वापस खरीदेंगे। अधिक जानकारी के लिए रजिस्टर करें।
          </p>
        </div>
        <div className="mt-8">
          <ButtonLink href="#register" variant="light">Register / रजिस्टर करें</ButtonLink>
        </div>
      </div>
    </section>
  );
}

/** Power and water go out only through FPO. Shown on the Power, Water and FPO pages. */
export function OnlyThroughFpo({ button = true, className = "" }: { button?: boolean; className?: string }) {
  return (
    <div className={`flex flex-col gap-5 rounded-[2rem] bg-lime/35 p-7 md:flex-row md:items-center md:justify-between md:p-9 ${className}`}>
      <div>
        <h2 className="display text-3xl text-forest">Only through FPO, all India and worldwide</h2>
        <p className="mt-2 max-w-[62ch] text-lg text-forest">
          The electricity (Power) and Water we produce are supplied only through FPO (Farmer Producer Organisations), all over India and
          worldwide.
        </p>
      </div>
      {button ? <ButtonLink href="/fpos#register" className="shrink-0">Register your FPO</ButtonLink> : null}
    </div>
  );
}
