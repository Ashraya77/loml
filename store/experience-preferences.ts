"use client";

import { create } from "zustand";

type ExperiencePreferences = {
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
};

export const useExperiencePreferences = create<ExperiencePreferences>((set) => ({
  soundEnabled: false,
  setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
}));
