/**
 * Contact details shown across the site (contact page, contact section, footer).
 * Leave a value empty ("") to hide it everywhere.
 *
 * ⚠ BEFORE DEPLOYMENT: fill in `email` (and/or `formspreeId`) — until then the contact form cannot deliver
 * messages, and the site shows a "setup needed" note while running locally.
 */
export const site = {
  name: "PeopleSoft AI Studio",
  owner: "Velu Angusamy",
  ownerRole: "Technical Architect, PeopleSoft HCM & AI",
  email: "", // e.g. "hello@yourdomain.com" — receives demo requests
  phone: "", // optional, e.g. "+1 555 010 0000"
  linkedin: "", // optional, full URL
  location: "", // optional, e.g. "City, Country"
  /**
   * Contact form delivery. Create a free form at https://formspree.io, then paste its ID here,
   * e.g. "xyzabcd" from https://formspree.io/f/xyzabcd. Without it, the form opens the visitor's email app
   * addressed to `email`.
   */
  formspreeId: "",
};

/** true once the contact form can actually reach someone */
export const contactReady = Boolean(site.email || site.formspreeId);
export const isDev = process.env.NODE_ENV !== "production";

export const mailto = (subject: string, body = "") =>
  `mailto:${site.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;

export const papersHref = (paper?: string) => `/contact?topic=papers${paper ? `&paper=${paper}` : ""}`;

if (!contactReady && typeof window === "undefined") {
  console.warn("[site] No contact email or Formspree ID set in lib/site.ts: the contact form cannot deliver messages.");
}
