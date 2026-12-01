import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="PeopleSoft AI Studio home">
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden>
        <rect width="24" height="24" rx="6" fill="#3b82f6" />
        <path d="M9.5 7.5 5.5 12l4 4.5M14.5 7.5l4 4.5-4 4.5" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-[15px] font-semibold tracking-tight">
        PeopleSoft <span className="text-dim">AI Studio</span>
      </span>
    </Link>
  );
}
