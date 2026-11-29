import Image from "next/image";
import Link from "next/link";
import { ActCard } from "@/components/ActCard";
import { Marquee } from "@/components/Marquee";
import { ReleaseItem } from "@/components/ReleaseItem";
import { SectionLabel } from "@/components/SectionLabel";
import { getContent } from "@/lib/content-db";
import { acts, releases, roster, gallery, getGalleryImages } from "@/lib/content";

const featuredActs = acts.filter((act) => act.featured);
const featuredReleases = releases.slice(0, 4);
const featuredGallery = getGalleryImages()
  .filter((item) => item.category === "cover" || item.category === "flyer")
  .slice(0, 4);
const stats = [
  ["5", "Roster artists"],
  ["8", "Live configurations"],
  ["2025", "First release"],
];

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const c = await getContent();
  return (
    <>
      <section className="dark relative overflow-hidden">
        <div className="deco-sun" aria-hidden="true" />
        <div className="wrap relative grid min-h-[86vh] items-center gap-14 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div>
            <span className="eyebrow">{c["home.hero.eyebrow"]}</span>
            <h1 className="h1 mt-6">
              <span className="block">VERMONT</span>
              <span className="block text-[var(--color-sage)]">AVENUE</span>
            </h1>
            <div className="mt-5 flex items-baseline gap-4">
              <span className="serif text-3xl text-[var(--color-sage)] md:text-4xl">Records</span>
              <span className="hidden h-px flex-1 bg-[var(--line-invert)] sm:block" />
              <span className="hidden text-[0.62rem] uppercase tracking-[0.28em] text-[rgba(244,241,232,0.5)] sm:block">
                Est. 2024
              </span>
            </div>
            <p className="lede mt-6 max-w-lg">{c["home.hero.lede"]}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/book" className="btn">
                Book the band
              </Link>
              <Link href="/services" className="btn btn-ghost">
                Explore services
              </Link>
            </div>
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-[var(--line-invert)] pt-6">
              {stats.map(([value, label]) => (
                <div key={label}>
                  <dt className="text-[0.6rem] uppercase tracking-[0.2em] text-[rgba(244,241,232,0.5)]">
                    {label}
                  </dt>
                  <dd className="display mt-1 text-2xl text-bone">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div className="duotone relative aspect-square w-full border border-[var(--line-invert)]">
              <Image
                src={c["home.hero.image"]}
                alt="Vermont Avenue Records street sign logo"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-5 left-4 right-4 flex items-center justify-between gap-4 border border-[var(--line-invert)] bg-[rgba(11,11,11,0.92)] px-4 py-3 backdrop-blur">
              <span className="text-[0.58rem] uppercase tracking-[0.22em] text-[rgba(244,241,232,0.55)]">
                Vermont Avenue Records
              </span>
              <span className="text-sm text-bone">Independent label, Los Angeles</span>
            </div>
          </div>
        </div>
      </section>

      <Marquee />

      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionLabel>01 / The label</SectionLabel>
            <h2 className="h2 mt-5">
              Created by musicians,
              <br />
              <span className="serif text-forest">for musicians.</span>
            </h2>
          </div>
          <div className="space-y-5">
            <p className="lede">{c["home.label.intro"]}</p>
            <p className="text-[rgba(11,11,11,0.7)]">{c["home.label.body"]}</p>
            <Link href="/about" className="link-arrow mt-2">
              More about us
            </Link>
          </div>
        </div>
      </section>

      <section className="section-tight border-y border-[var(--line)] bg-[var(--color-paper)]">
        <div className="wrap">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionLabel>02 / Book</SectionLabel>
              <h2 className="h2 mt-5">The right band for the room.</h2>
            </div>
            <Link href="/services" className="link-arrow">
              All services
            </Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredActs.map((act) => (
              <ActCard key={act.slug} act={act} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionLabel>03 / Roster</SectionLabel>
              <h2 className="h2 mt-5">
                The people
                <br />
                <span className="serif text-forest">on the records.</span>
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[rgba(11,11,11,0.62)]">
              A collective of Los Angeles players. Every act on the roster can be
              booked for your event.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-5">
            {roster.map((artist) => (
              <Link
                key={artist.name}
                href={artist.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block"
              >
                <div className="duotone relative aspect-square w-full border border-[var(--line)]">
                  <Image
                    src={artist.image}
                    alt={artist.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                    className="object-cover"
                  />
                </div>
                <h3 className="mt-3 text-sm font-medium">{artist.name}</h3>
                <p className="text-[0.64rem] uppercase tracking-[0.14em] muted">
                  {artist.genre}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-tight border-y border-[var(--line)] bg-[var(--color-paper)]">
        <div className="wrap">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <SectionLabel>04 / Releases</SectionLabel>
              <h2 className="h2 mt-5">
                Fresh from
                <br />
                <span className="serif text-forest">the block.</span>
              </h2>
            </div>
            <Link href="/releases" className="link-arrow">
              All releases
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredReleases.map((release) => (
              <ReleaseItem key={release.url + release.cover} release={release} />
            ))}
          </div>
        </div>
      </section>

      <section className="dark relative overflow-hidden">
        <div className="deco-arc -right-40 top-1/2 h-[34rem] w-[34rem] -translate-y-1/2" aria-hidden="true" />
        <div className="deco-arc -right-24 top-1/2 h-[22rem] w-[22rem] -translate-y-1/2" aria-hidden="true" />
        <div className="wrap relative grid gap-12 py-20 lg:grid-cols-2 lg:py-28">
          <div>
            <SectionLabel>05 / Gallery</SectionLabel>
            <h2 className="h2 mt-5">The archive.</h2>
            <p className="lede mt-5 max-w-lg">Rehearsals, shoots, events, cover art, and videos from the Vermont Avenue collective.</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {featuredGallery.map((item) => (
                <div key={item.id} className="group relative aspect-square overflow-hidden border border-[var(--line)] bg-bone">
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    className="w-full h-full object-cover opacity-85 transition-opacity group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                    <div>
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <p className="text-[0.62rem] uppercase tracking-[0.14em] text-white/70">{item.category}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/gallery" className="btn">
                View full gallery
              </Link>
              <Link href="/watch" className="btn btn-ghost">
                Watch videos
              </Link>
            </div>
          </div>
          <div className="relative">
            <div className="duotone relative aspect-[4/3] w-full border border-[var(--line-invert)]">
              <Image
                src="/images/artist-ryan.jpg"
                alt="Vermont Avenue Records gallery"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <p className="serif mt-4 text-xl text-[var(--color-sage)]">
              Rehearsals, shoots, events, cover art, and videos.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap flex flex-col items-start justify-between gap-8 border border-[var(--line)] bg-[var(--color-paper)] p-8 md:flex-row md:items-center md:p-12">
          <div>
            <SectionLabel>Bookings</SectionLabel>
            <h2 className="h2 mt-4">
              Put a band
              <br />
              <span className="serif text-forest">in the room.</span>
            </h2>
          </div>
          <div className="flex flex-col gap-3">
            <p className="max-w-sm text-sm text-[rgba(11,11,11,0.66)]">
              Tell us the date, the room, and the feeling. We will send the right
              act and a clear quote.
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
