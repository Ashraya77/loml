import { album as a } from "@/lib/content/photographs";
/** All keepsake copy and photographs can be replaced without changing the interactions. */
export type Keepsake = {
  id: string;
  kind: "polaroid" | "note" | "envelope" | "photo" | "contact" | "secret";
  label: string;
  message: string;
  src?: string;
  alt?: string;
  photos?: { src: string; alt: string }[];
  rotation: number;
};

export const scrapbookCopy = {
  eyebrow: "It's always the little things.",
  heading: "What I love about you.",
  hint: "Turn the photos over. Open the notes.",
};

export const keepsakes: Keepsake[] = [
  { id: "laugh", kind: "polaroid", label: "A smile, kept close", message: "The way you laugh.", src: a.grin.src, alt: a.grin.alt, rotation: -8 },
  { id: "ordinary", kind: "note", label: "A folded thought", message: "Doing nothing together.", rotation: 5 },
  { id: "expressions", kind: "polaroid", label: "The little expressions", message: "Your little expressions.", src: a.pout.src, alt: a.pout.alt, rotation: 7 },
  { id: "comfort", kind: "envelope", label: "A small letter", message: "The comfort of being around you.", rotation: -5 },
  { id: "smile", kind: "photo", label: "A photograph to move", message: "The way you make me smile without even trying.", src: a.cheeky.src, alt: a.cheeky.alt, rotation: 6 },
  { id: "contact", kind: "contact", label: "A little contact sheet", message: "Four faces I love.", photos: [
    a.specs,
    a.victory,
    a.hearts,
    a.jacket,
  ], rotation: -4 },
  { id: "understood", kind: "note", label: "Another folded thought", message: "The quiet way you understand me.", rotation: -7 },
  { id: "home", kind: "envelope", label: "A second small letter", message: "How you make every place feel like home.", rotation: 8 },
  { id: "hidden", kind: "secret", label: "A pressed flower", message: "The best parts of every day are the ones with you.", rotation: -3 },
];
