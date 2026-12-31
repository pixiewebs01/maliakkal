import Image from "next/image";
import { ButtonLink } from "@/components/Button";

/** What each letter of CHURCH stands for, as the client gave it. */
const letters: [string, string][] = [
  ["C", "Christ Centred"],
  ["H", "Helping One & Others"],
  ["U", "United in Faith & Love"],
  ["R", "Rooted in God's Word"],
  ["C", "Caring for Others"],
  ["H", "Honouring Jesus Christ"],
];

/** The church section on the home page. */
export function ChurchMeaning() {
  return (
    <section id="church" aria-labelledby="church-heading" className="scroll-mt-20 bg-water">
      <div className="container-x grid gap-10 py-20 md:py-28 lg:grid-cols-2 lg:items-center lg:gap-x-16">
        <div>
          <h2 id="church-heading" data-reveal className="display text-[clamp(2.6rem,5.5vw,4.6rem)] text-forest">Church</h2>
          <p data-reveal className="mt-6 max-w-[42ch] text-lg text-forest">
            The Church is our positive organisation for the public, especially people living in poverty.
          </p>
          <div data-reveal className="mt-8">
            <ButtonLink href="/registration-portal/church">Register your church</ButtonLink>
          </div>
        </div>
        <div data-reveal className="relative aspect-[3/2] overflow-hidden rounded-3xl">
          <Image
            src="/images/site/church-building.png"
            alt="A white stone church with a tall clock tower, behind a green lawn and hedges"
            fill
            sizes="(min-width: 1024px) 45vw, 90vw"
            className="object-cover"
          />
        </div>
        <ol data-reveal-stagger className="grid gap-3 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-3" aria-label="What CHURCH stands for">
          {letters.map(([letter, meaning], i) => (
            <li key={i} className="flex items-center gap-4 rounded-2xl bg-paper-2 p-4">
              <span className="display grid h-14 w-14 shrink-0 place-items-center rounded-full bg-forest text-3xl text-lime">{letter}</span>
              <span className="text-xl font-semibold text-forest">{meaning}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
