/**
 * Central site configuration. Edit company details, and links here.
 * In Phase 5 the dynamic parts (projects, posts, products) move to the CMS/API;
 * this file stays the home for static brand/identity values.
 */
export const site = {
  name: "Strophic",
  url: "https://strophic.in",
  tagline: "Composed systems for an AI-native business.",
  description:
    "Strophic is an AI consulting and product studio. We ship AI integration, workflow automation, and custom software - and build our own Micro-SaaS products.",
  email: "hafeez@strophic.in",
  // OG image used as the default social preview (1200×630). Replace with a designed asset.
  ogImage: "/og/default.png",
  social: {
    // TODO: replace with your real handles.
    instagram: "https://www.instagram.com/strophic.in/",
    x: "https://x.com/Strophic_in",
    linkedin: "https://www.linkedin.com/company/strophic",
    github: "https://github.com/Strophic-in",
  },
  // Slim bar above the header. Set to null to hide it.
  // Matches the call to action in the Instagram ads, so change both together. The
  // hash preselects the audit in the contact form.
  announcement: {
    text: "Free 20-min AI audit: see what we can automate",
    label: "Book yours",
    href: "/contact/#ai-audit",
  } as { text: string; label: string; href: string } | null,
  // PostHog Cloud (US). The project key is public by design (it ships to browsers).
  // Cookies are on and there is no consent banner yet; add one when traffic grows.
  // Set `posthogKey` to "" to disable tracking.
  analytics: {
    posthogKey: "phc_zKeVKiZxcVY7EqdFSRWzEk87iLLyN3YdoKDqVWz6iM8N",
    posthogHost: "https://us.i.posthog.com",
    product: "strophic-website",
    // Meta Pixel / dataset ID (public). Empty string disables the pixel.
    metaPixelId: "2014038029556315",
  },
} as const;

export interface NavItem {
  label: string;
  href: string;
}

export const primaryNav: NavItem[] = [
  { label: "Services", href: "/services/" },
  { label: "Problem Review", href: "/problem-review/" },
  { label: "Work", href: "/work/" },
  { label: "Products", href: "/products/" },
  { label: "About", href: "/about/" },
  { label: "Blog", href: "/blog/" },
];

export const footerNav: { title: string; items: NavItem[] }[] = [
  {
    title: "Company",
    items: [
      { label: "About", href: "/about/" },
      { label: "Careers", href: "/careers/" },
      { label: "Contact", href: "/contact/" },
      { label: "Privacy", href: "/privacy/" },
    ],
  },
  {
    title: "Work",
    items: [
      { label: "Case studies", href: "/work/" },
      { label: "Micro-SaaS", href: "/products/" },
      { label: "Services", href: "/services/" },
      { label: "Problem Review", href: "/problem-review/" },
      { label: "Blog", href: "/blog/" },
    ],
  },
];
