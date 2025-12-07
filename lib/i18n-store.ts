"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export type Language = "es" | "en" | "zh" | "ar"

interface I18nStore {
  language: Language
  setLanguage: (lang: Language) => void
}

export const useI18nStore = create<I18nStore>()(
  persist(
    (set) => ({
      language: "es",
      setLanguage: (lang) => set({ language: lang }),
    }),
    {
      name: "language-storage",
    },
  ),
)
