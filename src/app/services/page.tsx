import type { Metadata } from "next";
import Link from "next/link";
import { ActCard } from "@/components/ActCard";
import { PageHero, SectionLabel } from "@/components/SectionLabel";
import { acts } from "@/lib/content";
import { getContent } from "@/lib/content-db";

const steps = [
  {
    title: "Tell us the room",
    body: "Date, venue, guest count, and the feeling you want. A few details are enough to start.",
  },
  {
    title: "We send the right act",
    body: "A clear recommendation, a set plan, and a quote. No guessing, no pressure.",
  },
  {
    title: "50% secures the date",
    body: "Sign the agreement, pay the deposit, and we handle the rest through the event.",
  },
];

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  return {
    title: content["seo.services.title"] || "Live Bands & DJs",
    description: content["seo.services.description"] || "Book a DJ, soloist, duo, trio, quartet, quintet, DJ plus live combo, or the full Vermont Avenue Allstars for your event in Los Angeles.",
    alternates: { canonical: "/services" },
  };
}

export default async function ServicesPage() {
  const content = await getContent();
  const djTitle = content["services.dj.title"] || "DJ Sets";
  const djDesc = content["services.dj.description"] || "Curated sets for weddings, corporate events, and private parties. Genre-flexible, crowd-reading, seamless mixing.";
  const djPricing = content["services.dj.pricing"] ? JSON.parse(content["services.dj.pricing"]) : { starting: 800, hourly: 150, deposit: 50 };
  const bandTitle = content["services.band.title"] || "Full Band";
  const bandDesc = content["services.band.description"] || "High-energy live band for weddings, festivals, and venues. 4-6 pieces. Custom setlists, professional sound.";
  const bandPricing = content["services.band.pricing"] ? JSON.parse(content["services.band.pricing"]) : { starting: 2500, hourly: 300, deposit: 50 };
  const soloTitle = content["services.solo.title"] || "Solo / Acoustic";
  const soloDesc = content["services.solo.description"] || "Intimate solo or duo sets for ceremonies, cocktail hours, and small venues. Guitar + vocals, flexible repertoire.";
  const soloPricing = content["services.solo.pricing"] ? JSON.parse(content["services.solo.pricing"]) : { starting: 500, hourly: 125, deposit: 50 };

  return (
    <>
      <PageHero
        eyebrow="Live Bands & DJs"
        title={
          <>
            Book the
            <br />
            <span className="serif text-[var(--color-sage)]">room.</span>
          </>
        }
        intro="Eight ways to put live music in your event. From a single voice to the full Vermont Avenue Allstars."
      />

      <section className="section">
        <div className="wrap">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {acts.map((act) => (
              <ActCard key={act.slug} act={act} />
            ))}
          </div>
        </div>
      </section>

      <section className="section border-y border-[var(--line)] bg-[var(--color-paper)]">
        <div className="wrap">
          <SectionLabel>Pricing</SectionLabel>
          <h2 className="h2 mt-5">Transparent starting rates.</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: djTitle, desc: djDesc, pricing: djPricing, slug: "dj" },
              { title: bandTitle, desc: bandDesc, pricing: bandPricing, slug: "full-band" },
              { title: soloTitle, desc: soloDesc, pricing: soloPricing, slug: "solo" },
            ].map((svc) => (
              <Link
                key={svc.slug}
                href={"/services/" + svc.slug}
                className="card flex flex-col border border-[var(--line)] bg-bone p-6 hover:border-forest hover:bg-ink hover:text-white transition-colors"
              >
                <span className="text-[0.6rem] font-semibold uppercase tracking-[0.24em] card-muted">{svc.title}</span>
                <h3 className="h3 mt-2">{svc.title}</h3>
                <p className="mt-2 text-sm card-muted">{svc.desc}</p>
                <div className="mt-4 space-y-2 text-sm card-muted">
                  <p>Starting: <span className="font-semibold text-bone">${svc.pricing.starting.toLocaleString()}</span></p>
                  <p>Hourly after: <span className="font-semibold text-bone">${svc.pricing.hourly.toLocaleString()}/hr</span></p>
                  <p>Deposit: <span className="font-semibold text-bone">{svc.pricing.deposit}%</span></p>
                </div>
                <span className="mt-auto pt-4 text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-[var(--color-forest)]">
                  View details →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-tight border-y border-[var(--line)] bg-[var(--color-paper)]">
        <div className="wrap">
          <SectionLabel>How it works</SectionLabel>
          <h2 className="h2 mt-5">Simple from the first message.</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step.title} className="border-t border-[var(--line)] pt-5">
                <span className="text-[0.62rem] uppercase tracking-[0.24em] text-forest">
                  0{index + 1}
                </span>
                <h3 className="h3 mt-3">{step.title}</h3>
                <p className="mt-3 text-sm text-[rgba(11,11,11,0.66)]">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap flex flex-col items-start justify-between gap-8 border border-[var(--line)] bg-[var(--color-paper)] p-8 md:flex-row md:items-center md:p-12">
          <div>
            <SectionLabel>Bookings</SectionLabel>
            <h2 className="h2 mt-4">
              Not sure
              <br />
              <span className="serif text-forest">which act?</span>
            </h2>
          </div>
          <div className="flex flex-col gap-3">
            <p className="max-w-sm text-sm text-[rgba(11,11,11,0.66)]">
              Tell us the date and the room. We will recommend the right fit and
              send a quote.
            </p>
            <Link href="/book" className="btn w-fit">
              Start a booking
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
