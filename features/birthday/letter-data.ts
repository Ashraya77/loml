import { album as a } from "@/lib/content/photographs";
export const letterContent = {
  eyebrow: "A letter to you",
  salutation: "My love,",
  paragraphs: [
    "I thought it would be easy to pick a favourite photo of us. You’ve just seen how that went.",
    "I’d pick the one by the river. Then I’d see our shadows, or the one of our shoes, and change my mind.",
    "And then there’s Lumbini. I’ll always have a soft spot for that place. It’s where I get to start the story of us.",
    "I love you. And I’m so glad it’s you standing next to me.",
  ],
  signature: "Always yours.",
  finalHint: "But there's still one more thing...",
  finalAction: "One last surprise.",
  finalPending: "The last page is ready to open.",
  photographs: [a.arms, a.close],
} as const;
