import { site, about } from "./content";

export type ContentType = "text" | "textarea" | "url" | "image" | "json";

export type ContentField = {
  key: string;
  label: string;
  group: string;
  type: ContentType;
  default: string;
  help?: string;
};

/**
 * The editable fields on the public site.
 *
 * Every key here is rendered through getContent() (DB value, falling back to
 * `default`). To make a new block editable: add it here and read it on the page.
 */
export const CONTENT_FIELDS: ContentField[] = [
  {
    key: "home.hero.eyebrow",
    label: "Hero eyebrow",
    group: "Home",
    type: "text",
    default: "Independent label, Los Angeles",
  },
  {
    key: "home.hero.lede",
    label: "Hero paragraph",
    group: "Home",
    type: "textarea",
    default: `${site.tagline} A record label and live music collective built with our community in Los Angeles.`,
  },
  {
    key: "home.hero.image",
    label: "Hero image",
    group: "Home",
    type: "image",
    default: "/images/vermont-logo.jpg",
    help: "Pick from the media library or paste a path.",
  },
  {
    key: "home.label.intro",
    label: "The label, lead line",
    group: "Home",
    type: "textarea",
    default: about.intro,
  },
  {
    key: "home.label.body",
    label: "The label, paragraph",
    group: "Home",
    type: "textarea",
    default: about.body[0],
  },
  {
    key: "about.intro",
    label: "Intro paragraph",
    group: "About",
    type: "textarea",
    default: about.intro,
  },
  {
    key: "about.body.1",
    label: "Story paragraph 1",
    group: "About",
    type: "textarea",
    default: about.body[0],
  },
  {
    key: "about.body.2",
    label: "Story paragraph 2",
    group: "About",
    type: "textarea",
    default: about.body[1],
  },
  {
    key: "about.founder",
    label: "Founder line",
    group: "About",
    type: "textarea",
    default: about.founder,
  },
  {
    key: "about.story.image",
    label: "Story image",
    group: "About",
    type: "image",
    default: "/images/artist-ryan.jpg",
    help: "Pick from the media library or paste a path.",
  },
  {
    key: "about.mission",
    label: "Mission",
    group: "About",
    type: "textarea",
    default:
      "Fair pay for artists. An inclusive room. Music that sounds like the people who made it. That is the standard we hold ourselves to.",
  },
  /* Services / Acts Pricing */
  {
    key: "services.dj.title",
    label: "DJ Service Title",
    group: "Services",
    type: "text",
    default: "DJ Sets",
  },
  {
    key: "services.dj.description",
    label: "DJ Service Description",
    group: "Services",
    type: "textarea",
    default: "Curated sets for weddings, corporate events, and private parties. Genre-flexible, crowd-reading, seamless mixing.",
  },
  {
    key: "services.dj.pricing",
    label: "DJ Pricing (JSON: {starting, hourly, deposit})",
    group: "Services",
    type: "json",
    default: '{"starting": 800, "hourly": 150, "deposit": 50}',
    help: 'JSON object. Example: {"starting": 800, "hourly": 150, "deposit": 50}',
  },
  {
    key: "services.band.title",
    label: "Full Band Title",
    group: "Services",
    type: "text",
    default: "Full Band",
  },
  {
    key: "services.band.description",
    label: "Full Band Description",
    group: "Services",
    type: "textarea",
    default: "High-energy live band for weddings, festivals, and venues. 4-6 pieces. Custom setlists, professional sound.",
  },
  {
    key: "services.band.pricing",
    label: "Full Band Pricing (JSON: {starting, hourly, deposit})",
    group: "Services",
    type: "json",
    default: '{"starting": 2500, "hourly": 300, "deposit": 50}',
    help: 'JSON object. Example: {"starting": 2500, "hourly": 300, "deposit": 50}',
  },
  {
    key: "services.solo.title",
    label: "Solo/Acoustic Title",
    group: "Services",
    type: "text",
    default: "Solo / Acoustic",
  },
  {
    key: "services.solo.description",
    label: "Solo/Acoustic Description",
    group: "Services",
    type: "textarea",
    default: "Intimate solo or duo sets for ceremonies, cocktail hours, and small venues. Guitar + vocals, flexible repertoire.",
  },
  {
    key: "services.solo.pricing",
    label: "Solo/Acoustic Pricing (JSON: {starting, hourly, deposit})",
    group: "Services",
    type: "json",
    default: '{"starting": 500, "hourly": 125, "deposit": 50}',
    help: 'JSON object. Example: {"starting": 500, "hourly": 125, "deposit": 50}',
  },
  /* Footer Content */
  {
    key: "footer.eyebrow",
    label: "Footer eyebrow",
    group: "Footer",
    type: "text",
    default: "Vermont Avenue Records",
  },
  {
    key: "footer.tagline",
    label: "Footer tagline",
    group: "Footer",
    type: "textarea",
    default: "Independent record label and live music collective. Los Angeles, California.",
  },
  {
    key: "footer.copyright",
    label: "Footer copyright line",
    group: "Footer",
    type: "text",
    default: "© {year} Vermont Avenue Records",
  },
  {
    key: "footer.established",
    label: "Footer established line",
    group: "Footer",
    type: "text",
    default: "Est. Los Angeles, 2024",
  },
  /* SEO Meta */
  {
    key: "seo.home.title",
    label: "Home - SEO Title",
    group: "SEO",
    type: "text",
    default: "Vermont Avenue Records — Independent Label & Live Music Collective, Los Angeles",
  },
  {
    key: "seo.home.description",
    label: "Home - SEO Description",
    group: "SEO",
    type: "textarea",
    default: "Independent record label and live music collective based in Los Angeles. Book DJ sets, full bands, and solo acts. New releases, roster, and events.",
  },
  {
    key: "seo.about.title",
    label: "About - SEO Title",
    group: "SEO",
    type: "text",
    default: "About Vermont Avenue Records — Our Story & Mission",
  },
  {
    key: "seo.about.description",
    label: "About - SEO Description",
    group: "SEO",
    type: "textarea",
    default: "Learn about Vermont Avenue Records: our mission, founder story, and commitment to fair pay for artists and inclusive spaces.",
  },
  {
    key: "seo.releases.title",
    label: "Releases - SEO Title",
    group: "SEO",
    type: "text",
    default: "Releases — Vermont Avenue Records",
  },
  {
    key: "seo.releases.description",
    label: "Releases - SEO Description",
    group: "SEO",
    type: "textarea",
    default: "Browse all Vermont Avenue Records releases: vinyl, digital, and merch. New music from our roster of artists.",
  },
  {
    key: "seo.services.title",
    label: "Services - SEO Title",
    group: "SEO",
    type: "text",
    default: "Book a DJ, Band, or Solo Act — Vermont Avenue Records",
  },
  {
    key: "seo.services.description",
    label: "Services - SEO Description",
    group: "SEO",
    type: "textarea",
    default: "Book live music for your event: DJ sets, full bands, solo/acoustic acts. Transparent pricing, professional musicians, Los Angeles based.",
  },
  /* Releases Page */
  {
    key: "releases.eyebrow",
    label: "Releases page eyebrow",
    group: "Releases",
    type: "text",
    default: "Catalog",
  },
  {
    key: "releases.title",
    label: "Releases page title",
    group: "Releases",
    type: "text",
    default: "Our Releases",
  },
  {
    key: "releases.intro",
    label: "Releases page intro",
    group: "Releases",
    type: "textarea",
    default: "Vinyl, digital, and merch from the Vermont Avenue Records roster.",
  },
];

export const CONTENT_GROUPS: string[] = Array.from(
  new Set(CONTENT_FIELDS.map((field) => field.group))
);

export function fieldDefault(key: string): string {
  return CONTENT_FIELDS.find((field) => field.key === key)?.default ?? "";
}
