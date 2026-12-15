import { album } from "@/lib/content/photographs";

export const heroPhotographs = [
  { ...album.river, depth: 0, rotation: 0 },
  { ...album.sunshine, depth: 1, rotation: -6 },
  { ...album.handful, depth: .7, rotation: 8 },
] as const;
