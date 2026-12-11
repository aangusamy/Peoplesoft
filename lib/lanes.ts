import type { LaneId } from "./products";

/** One colour per lifecycle lane, used by the orbit, the product lanes and their labels. */
export const laneColor: Record<LaneId, { hex: string; text: string; label: string }> = {
  build: { hex: "#4C7DFF", text: "text-[#8FB0FF]", label: "Build" },
  understand: { hex: "#2BB5A0", text: "text-[#5FD3C0]", label: "Understand & Upgrade" },
  run: { hex: "#F2A93B", text: "text-[#F5BE68]", label: "Run" },
};
