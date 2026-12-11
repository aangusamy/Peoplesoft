/**
 * The tools on the landing globe, in the owner's order. Hover previews are frames from each tool's own video
 * (video-studio/make_tool_frames.py -> /public/images/frames/<id>/NN.jpg).
 */
export type GlobeTool = {
  id: string;
  name: string;
  fullName?: string;
  tagline: string;
  color: string;
  /** product page, when there is one */
  href?: string;
  /** frame numbers to show, from /images/frames/<id>/ */
  frames: number[];
  /** shown on the preview when there are no frames yet */
  pending?: string;
};

const all = (n = 10) => Array.from({ length: n }, (_, i) => i + 1);

export const globeTools: GlobeTool[] = [
  {
    id: "docgen",
    name: "PS Document Generator",
    tagline: "Documentation for any PeopleSoft system, every statement cited back to source.",
    color: "#2BB5A0",
    href: "/products/docgen",
    frames: [2, 3, 4, 5, 6, 7, 8, 9],
  },
  {
    id: "upgrade",
    name: "PS Upgrade Analyzer",
    tagline: "Three-way retrofit analysis for PUM images, tax updates and bundles.",
    color: "#22C3B0",
    href: "/products/upgrade",
    frames: [2, 3, 4, 5, 6, 7, 8, 9],
  },
  {
    id: "pia",
    name: "Pia",
    fullName: "PeopleSoft iNtelligent Assistant",
    tagline: "An agent inside PeopleSoft: give it a runbook and watch it work, on screen.",
    color: "#A78BFA",
    href: "/products/pia",
    frames: [2, 3, 4, 5, 6, 7, 8, 9],
  },
  {
    id: "psiq",
    name: "PSiQ",
    tagline: "An AI pair-programmer beside App Designer.",
    color: "#6E95FF",
    href: "/products/psiq",
    frames: all(),
  },
  {
    id: "pscode",
    name: "PScode",
    tagline: "Build PeopleSoft from anywhere: App Designer in the browser.",
    color: "#4C7DFF",
    href: "/products/pscode",
    frames: all(),
  },
  {
    id: "psx",
    name: "PSX",
    tagline: "A modern layer for PeopleSoft: homepage, navigation and Ctrl+K.",
    color: "#F2A93B",
    href: "/products/psx",
    frames: all(),
  },
  {
    id: "psx-mobile",
    name: "PSX Mobile",
    tagline: "Classic PeopleSoft pages, made for mobile. No Fluid conversion.",
    color: "#F5BE68",
    href: "/products/psx",
    frames: all(9),
  },
  {
    id: "pulse",
    name: "PS Pulse",
    tagline: "When PeopleSoft is slow, get a diagnosis and a prescription.",
    color: "#EF8A5A",
    href: "/products/pulse",
    frames: [1, 3, 4, 5, 6, 7, 8, 9, 10],
  },
  {
    id: "psaccelerate",
    name: "PSAccelerate",
    tagline: "Classic components that feel faster, without changing delivered objects.",
    color: "#E2C15A",
    frames: [],
    pending: "Demo video in production",
  },
];

export const frameSrc = (id: string, n: number) => `/images/frames/${id}/${String(n).padStart(2, "0")}.jpg`;
