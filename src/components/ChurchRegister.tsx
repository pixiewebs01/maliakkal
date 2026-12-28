import { ButtonLink } from "@/components/Button";

/** Churches can register for power and water. Shown on the Power and Water pages. */
export function ChurchRegister({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col gap-5 rounded-[2rem] bg-forest p-7 text-paper md:flex-row md:items-center md:justify-between md:p-9 ${className}`}>
      <div>
        <h2 className="display text-3xl text-lime">Power and Water for churches</h2>
        <p className="mt-2 max-w-[60ch] text-paper/80">
          Churches can register on this website to receive renewable power and clean drinking water for their own use.
        </p>
      </div>
      <ButtonLink href="/registration-portal/church" variant="light" className="shrink-0">Register your church</ButtonLink>
    </div>
  );
}
