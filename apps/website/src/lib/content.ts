/**
 * Build-time content layer.
 *
 * The website is static: these helpers run during `astro build` and fetch
 * published content from the API (the admin CMS). When the API is unreachable
 * or has no content yet, each loader falls back to the curated placeholder data
 * in `src/data/*` - so the site always renders, and switches to real content the
 * moment it exists (rebuild on publish keeps the static output fresh).
 */
import { Marked } from "marked";
import { readingTimeMinutes } from "@strophic/utils";
import { type Product, products as fallbackProducts } from "../data/products";
import { type Project, projects as fallbackProjects } from "../data/projects";
import { type Service, services as fallbackServices } from "../data/services";
import { type Testimonial, testimonials as fallbackTestimonials } from "../data/testimonials";
import { site } from "../config/site";

const API_URL = (import.meta.env.PUBLIC_API_URL ?? "http://localhost:8787").replace(/\/+$/, "");

/** Fetch a public list endpoint. Returns null on any failure (caller falls back). */
async function fetchItems<T>(path: string): Promise<T[] | null> {
  try {
    const res = await fetch(`${API_URL}${path}`);
    if (!res.ok) return null;
    const json = (await res.json()) as { ok?: boolean; data?: { items?: T[] } } | null;
    if (!json?.ok || !json.data?.items) return null;
    return json.data.items;
  } catch {
    return null;
  }
}

/** True when the API returned a non-empty list; otherwise we fall back. */
function useApi<T>(items: T[] | null): items is T[] {
  return Array.isArray(items) && items.length > 0;
}

// CMS bodies often open with "# Title", but every page already renders its own <h1>.
const markdown = new Marked({
  walkTokens(token) {
    if (token.type === "heading" && token.depth === 1) token.depth = 2;
  },
});

const renderMarkdown = (md: string): string => markdown.parse(md, { async: false });

// ── Homepage sections (admin-controlled block overrides) ──

export interface HomepageSectionRecord {
  key: string;
  title: string | null;
  subtitle: string | null;
  enabled: boolean;
  order: number;
  config: Record<string, unknown>;
}

/**
 * Fetch the homepage section overrides, keyed by section key. Returns an empty
 * map when the API is unreachable or has no records - callers then fall back to
 * their built-in defaults, so the homepage always renders.
 */
export async function getHomepageSections(): Promise<Map<string, HomepageSectionRecord>> {
  const items = await fetchItems<HomepageSectionRecord>("/api/v1/homepage");
  const map = new Map<string, HomepageSectionRecord>();
  if (items) for (const item of items) map.set(item.key, item);
  return map;
}

/** Read a non-empty string property off a section's free-form config. */
export function configString(
  section: HomepageSectionRecord | undefined,
  name: string,
): string | undefined {
  const value = section?.config?.[name];
  return typeof value === "string" && value.trim() ? value : undefined;
}

// ── Site settings (admin Settings → public groups) ──

type SettingsGroups = Record<string, Record<string, unknown>>;
let settingsCache: Promise<SettingsGroups> | undefined;

async function fetchSettings(): Promise<SettingsGroups> {
  try {
    const res = await fetch(`${API_URL}/api/v1/settings/public`);
    if (!res.ok) return {};
    const json = (await res.json()) as { ok?: boolean; data?: { settings?: SettingsGroups } } | null;
    return json?.ok && json.data?.settings ? json.data.settings : {};
  } catch {
    return {};
  }
}

/** Public settings groups, fetched once per build. Empty object on failure. */
export function getSiteSettings(): Promise<SettingsGroups> {
  settingsCache ??= fetchSettings();
  return settingsCache;
}

/**
 * Social links for the site: CMS Settings (admin → Social) override the built-in
 * `site.social` defaults; blank values are ignored so a cleared field keeps the
 * default rather than rendering an empty link.
 */
export async function getSocialLinks(): Promise<Record<string, string>> {
  const groups = await getSiteSettings();
  const cms = groups.social ?? {};
  const merged: Record<string, string> = { ...site.social };
  for (const [key, value] of Object.entries(cms)) {
    if (typeof value === "string" && value.trim()) merged[key] = value.trim();
  }
  return merged;
}

// ── Extended views (superset of the placeholder shapes) ──

export type ProjectView = Project & { content?: string | null; coverImage?: string | null };
export type ProductView = Product & { content?: string | null };

export interface FaqView {
  question: string;
  answer: string;
}

export interface TeamMemberView {
  name: string;
  role: string;
  bio: string | null;
  avatarUrl: string | null;
  links: Record<string, string>;
}

// ── API DTOs (only the fields we read) ──

interface ProjectDTO {
  slug: string;
  title: string;
  summary: string;
  category: string;
  tags: string[];
  year: string;
  accentFrom: string;
  accentTo: string;
  results: string[];
  coverImage: string | null;
  logoImage: string | null;
  url: string | null;
  content: string | null;
  featured: boolean;
}

interface ProductDTO {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  status: Product["status"];
  url: string | null;
  logoImage: string | null;
  coverImage: string | null;
  pricing: string;
  features: string[];
  accentFrom: string;
  accentTo: string;
  content: string | null;
  featured: boolean;
}

interface ServiceDTO {
  slug: string;
  icon: string;
  image: string | null;
  title: string;
  summary: string;
  description: string;
  benefits: string[];
  stack: string[];
  workflow: { title: string; description: string }[];
  faqs: { question: string; answer: string }[];
  featured: boolean;
}

interface TestimonialDTO {
  quote: string;
  author: string;
  role: string;
  company: string;
  featured: boolean;
}

interface FaqDTO {
  question: string;
  answer: string;
}

interface TeamMemberDTO {
  name: string;
  role: string;
  bio: string | null;
  avatarUrl: string | null;
  links: Record<string, string>;
}

interface BlogPostDTO {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  coverImage: string | null;
  readingTime: number;
  publishedAt: string | null;
  updatedAt: string;
}

// ── Mappers ──

const mapProject = (d: ProjectDTO): ProjectView => ({
  slug: d.slug,
  title: d.title,
  summary: d.summary,
  category: d.category,
  tags: d.tags,
  year: d.year,
  accent: [d.accentFrom, d.accentTo],
  results: d.results,
  featured: d.featured,
  logoImage: d.logoImage,
  url: d.url,
  content: d.content,
  coverImage: d.coverImage,
});

const mapProduct = (d: ProductDTO): ProductView => ({
  slug: d.slug,
  name: d.name,
  tagline: d.tagline,
  description: d.description,
  status: d.status,
  url: d.url ?? undefined,
  logoImage: d.logoImage,
  coverImage: d.coverImage,
  pricing: d.pricing,
  features: d.features,
  accent: [d.accentFrom, d.accentTo],
  featured: d.featured,
  content: d.content,
});

const mapService = (d: ServiceDTO): Service => ({
  slug: d.slug,
  icon: d.icon,
  image: d.image,
  title: d.title,
  summary: d.summary,
  description: d.description,
  benefits: d.benefits,
  stack: d.stack,
  workflow: d.workflow,
  faqs: d.faqs,
  featured: d.featured,
});

const mapTestimonial = (d: TestimonialDTO): Testimonial => ({
  quote: d.quote,
  author: d.author,
  role: d.role,
  company: d.company,
  featured: d.featured,
});

// ── Loaders (content type → published list, with fallback) ──

export async function getServices(): Promise<Service[]> {
  const items = await fetchItems<ServiceDTO>("/api/v1/services");
  return useApi(items) ? items.map(mapService) : fallbackServices;
}

export async function getProjects(): Promise<ProjectView[]> {
  const items = await fetchItems<ProjectDTO>("/api/v1/projects");
  return useApi(items) ? items.map(mapProject) : fallbackProjects;
}

export async function getProducts(): Promise<ProductView[]> {
  const items = await fetchItems<ProductDTO>("/api/v1/products");
  return useApi(items) ? items.map(mapProduct) : fallbackProducts;
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const items = await fetchItems<TestimonialDTO>("/api/v1/testimonials");
  return useApi(items) ? items.map(mapTestimonial) : fallbackTestimonials;
}

export async function getFaqs(): Promise<FaqView[]> {
  const items = await fetchItems<FaqDTO>("/api/v1/faqs");
  return useApi(items) ? items : [];
}

export async function getTeam(): Promise<TeamMemberView[]> {
  const items = await fetchItems<TeamMemberDTO>("/api/v1/team");
  return useApi(items) ? items : [];
}

export const getFeaturedProjects = async (): Promise<ProjectView[]> =>
  (await getProjects()).filter((p) => p.featured);

export const getFeaturedProducts = async (): Promise<ProductView[]> =>
  (await getProducts()).filter((p) => p.featured);

export const getFeaturedTestimonials = async (): Promise<Testimonial[]> =>
  (await getTestimonials()).filter((t) => t.featured);

export async function getProject(slug: string): Promise<ProjectView | undefined> {
  return (await getProjects()).find((p) => p.slug === slug);
}

export async function getProduct(slug: string): Promise<ProductView | undefined> {
  return (await getProducts()).find((p) => p.slug === slug);
}

export async function getService(slug: string): Promise<Service | undefined> {
  return (await getServices()).find((s) => s.slug === slug);
}

/** Render optional Markdown (e.g. case-study body) to HTML, or null. */
export function renderBody(content: string | null | undefined): string | null {
  return content && content.trim() ? renderMarkdown(content) : null;
}

// ── Blog ──

export interface BlogPostView {
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  coverImage: string | null;
  publishedAt: Date;
  updatedAt: Date;
  readingTime: number;
  html: string;
}

const mapBlogPost = (d: BlogPostDTO): BlogPostView => {
  const published = d.publishedAt ? new Date(d.publishedAt) : new Date(d.updatedAt);
  return {
    slug: d.slug,
    title: d.title,
    description: d.excerpt,
    category: d.category,
    tags: d.tags,
    coverImage: d.coverImage,
    publishedAt: published,
    updatedAt: new Date(d.updatedAt),
    readingTime: d.readingTime || readingTimeMinutes(d.content),
    html: renderMarkdown(d.content),
  };
};

/**
 * Published blog posts from the API, or null when none/unreachable - the blog
 * pages then fall back to the local MDX collection (their original behaviour).
 */
export async function getApiBlogPosts(): Promise<BlogPostView[] | null> {
  const items = await fetchItems<BlogPostDTO>("/api/v1/posts");
  if (!useApi(items)) return null;
  return items
    .map(mapBlogPost)
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
}
