import Link from "next/link";

export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden width="26" height="26" viewBox="0 0 26 26" className={`shrink-0 ${className}`}>
      <rect width="26" height="26" rx="6" fill="#1F4FD8" />
      <rect x="6" y="7" width="14" height="2.6" rx="1.3" fill="#fff" />
      <rect x="6" y="11.7" width="9" height="2.6" rx="1.3" fill="#fff" opacity="0.75" />
      <rect x="6" y="16.4" width="11.5" height="2.6" rx="1.3" fill="#fff" opacity="0.5" />
    </svg>
  );
}

export default function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="PeopleSoft AI Studio home">
      <LogoMark />
      <span className={`font-display text-[16px] font-semibold tracking-[-0.01em] ${inverted ? "text-white" : "text-ink"}`}>
        PeopleSoft AI Studio
      </span>
    </Link>
  );
}
