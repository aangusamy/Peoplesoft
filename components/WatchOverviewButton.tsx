"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PlayCircle } from "lucide-react";
import { trailer } from "@/lib/products";
import { useVideoModal } from "./VideoModal";

/** Kept for components/Overview.tsx, which is no longer on the home page. */
export const PLAY_OVERVIEW = "psai:play-overview";

/** Opens the overview video (the reel) in the pop-up player; the click is the gesture that allows sound. */
export default function WatchOverviewButton({
  className = "btn-secondary h-11 px-5",
  label = "Watch the reel",
}: {
  className?: string;
  label?: string;
}) {
  const open = useVideoModal();
  return (
    <button type="button" className={className} onClick={() => open({ video: trailer })}>
      <PlayCircle className="h-4 w-4" aria-hidden /> {label}
      <span className="font-mono text-[12.5px] opacity-70">{trailer.duration}</span>
    </button>
  );
}

/** Links anywhere on the site can open the reel with /?reel=1 (navbar, footer). */
function ReelFromUrl() {
  const params = useSearchParams();
  const router = useRouter();
  const open = useVideoModal();
  useEffect(() => {
    if (params.get("reel") === null) return;
    open({ video: trailer });
    router.replace("/", { scroll: false });
  }, [params, open, router]);
  return null;
}

export function ReelLink() {
  return (
    <Suspense fallback={null}>
      <ReelFromUrl />
    </Suspense>
  );
}
