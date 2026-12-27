/**
 * Renders the 1200x630 social previews in `public/og/`. Run by hand after changing a
 * card, then commit the PNGs, so deploys need no browser:
 *
 *   node apps/website/scripts/generate-og.mjs
 *
 * Uses the locally installed Chrome. To add an article card, add an entry here and set
 * `cover: "/og/<file>.png"` in the post's frontmatter.
 */
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

const cards = [
  {
    file: "home",
    eyebrow: "AI consulting & automation",
    title: "Tell us the problem. We ship the system.",
  },
  { file: "services", eyebrow: "Services", title: "AI, automation and custom software that ships" },
  {
    file: "problem-review",
    eyebrow: "Problem Review",
    title: "Build, buy or integrate? Get a clear answer first.",
  },
  { file: "work", eyebrow: "Case studies", title: "AI and automation projects by Strophic" },
  {
    file: "ai-integration",
    eyebrow: "Service",
    title: "AI inside the tools your team already uses",
  },
  {
    file: "workflow-automation",
    eyebrow: "Service",
    title: "Automate the busywork between your tools",
  },
  {
    file: "ai-agents-chatbots",
    eyebrow: "Service",
    title: "AI agents and chatbots that do real work",
  },
  {
    file: "custom-software",
    eyebrow: "Service",
    title: "Software built around how your business works",
  },
  {
    file: "cloud-api-integrations",
    eyebrow: "Service",
    title: "Connect the systems your business runs on",
  },
  { file: "micro-saas", eyebrow: "Service", title: "From product idea to launched SaaS" },
  {
    file: "blog-ai-prototype-to-production",
    eyebrow: "Engineering",
    title: "Why your AI prototype isn't production yet",
  },
  {
    file: "blog-automation-that-respects-exceptions",
    eyebrow: "Automation",
    title: "Automation that respects the exceptions",
  },
];

const font = async (pkg, file) =>
  (await readFile(require.resolve(`@fontsource-variable/${pkg}/files/${file}`))).toString("base64");
const fraunces = await font("fraunces", "fraunces-latin-wght-normal.woff2");
const mono = await font("jetbrains-mono", "jetbrains-mono-latin-wght-normal.woff2");
const theme = await readFile(join(root, "../../packages/config/tailwind/theme.css"), "utf8");
const token = (name) => {
  const value = theme.match(new RegExp(`--color-${name}:\\s*(#[0-9a-f]+)`, "i"))?.[1];
  if (!value) throw new Error(`Missing colour token: ${name}`);
  return value;
};
const logo = (await readFile(join(root, "public/favicon.svg"))).toString("base64");
const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const html = ({ eyebrow, title }) => `<!doctype html><style>
@font-face{font-family:Fraunces;src:url(data:font/woff2;base64,${fraunces});font-weight:100 900}
@font-face{font-family:Mono;src:url(data:font/woff2;base64,${mono});font-weight:100 800}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;padding:72px 80px;display:flex;flex-direction:column;
  background:radial-gradient(ellipse 760px 420px at 50% 0,${token("brand-950")},transparent),${token("ink-950")};
  color:${token("ink-50")};font-family:Fraunces}
.brand{display:flex;align-items:center;gap:18px;font-size:34px;font-weight:600}
.brand img{width:58px;border-radius:13px;box-shadow:0 0 0 1px ${token("ink-700")}}
.main{flex:1;display:flex;flex-direction:column;justify-content:center}
.eyebrow{font:500 21px Mono;letter-spacing:.16em;text-transform:uppercase;color:${token("brand-300")}}
h1{margin-top:22px;font-size:74px;line-height:1.1;font-weight:500;letter-spacing:-.02em;text-wrap:balance}
.site{font:400 22px Mono;color:${token("ink-400")}}
</style><div class="brand"><img src="data:image/svg+xml;base64,${logo}">Strophic</div>
<div class="main"><p class="eyebrow">${escape(eyebrow)}</p><h1>${escape(title)}</h1></div><p class="site">strophic.in</p>`;

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const card of cards) {
    await page.setContent(html(card));
    await page.evaluate("document.fonts.ready.then(() => undefined)");
    await page.screenshot({ path: join(root, `public/og/${card.file}.png`) });
  }
} finally {
  await browser.close();
}
