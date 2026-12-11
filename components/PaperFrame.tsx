"use client";

import { useEffect, useRef, useState } from "react";

/** Shows a paper's own HTML at full height (same origin, so the frame can be sized to its content). */
export default function PaperFrame({ src, title }: { src: string; title: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(1400);

  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    let obs: ResizeObserver | undefined;
    const fit = () => {
      const doc = frame.contentDocument;
      if (!doc?.body) return;
      setHeight(doc.documentElement.scrollHeight);
      obs?.disconnect();
      obs = new ResizeObserver(() => setHeight(doc.documentElement.scrollHeight));
      obs.observe(doc.body);
    };
    frame.addEventListener("load", fit);
    fit();
    return () => {
      frame.removeEventListener("load", fit);
      obs?.disconnect();
    };
  }, []);

  return <iframe ref={ref} src={src} title={title} style={{ height }} className="block w-full bg-white" />;
}
