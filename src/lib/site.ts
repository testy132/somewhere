export const SITE = {
  name: "Kittara",
  tagline: "Loan, investment and tax calculators",
  // Set NEXT_PUBLIC_SITE_URL to the production origin before deploying; canonicals and the sitemap use it.
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://kittara.com").replace(/\/$/, ""),
  // Shown on the Contact page; ad networks require a working contact address before approval.
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
};
