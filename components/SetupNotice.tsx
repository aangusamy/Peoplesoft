import { contactReady, isDev } from "@/lib/site";

/**
 * Shown only while running locally (npm run dev) when no contact email or Formspree ID is set in lib/site.ts.
 * Never shown in a production build.
 */
export default function SetupNotice({ className = "" }: { className?: string }) {
  if (contactReady || !isDev) return null;
  return (
    <p role="note" className={`rounded-md border border-dashed border-amber-500 bg-amber-50 px-4 py-3 text-[13.5px] leading-relaxed text-amber-900 ${className}`}>
      <strong className="font-semibold">Setup needed before deployment:</strong> no contact email or Formspree ID is set,
      so demo requests can&apos;t be delivered. Add them in <code className="font-mono text-[12.5px]">lib/site.ts</code>.
      (This note only appears in local development.)
    </p>
  );
}
