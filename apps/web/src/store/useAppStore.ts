import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ReadingMode = "quick" | "detailed" | "original";
export type FontSize = "small" | "medium" | "large";
export type LanguageCode = "en" | "hi" | "mr";

interface AppState {
  theme: "light" | "dark";
  fontSize: FontSize;
  language: LanguageCode;
  readingMode: ReadingMode;
  toggleTheme: () => void;
  setTheme: (theme: "light" | "dark") => void;
  setFontSize: (size: FontSize) => void;
  setLanguage: (lang: LanguageCode) => void;
  setReadingMode: (mode: ReadingMode) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: "light",
      fontSize: "medium",
      language: "en",
      readingMode: "quick",
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === "light" ? "dark" : "light" })),
      setTheme: (theme) => set({ theme }),
      setFontSize: (fontSize) => set({ fontSize }),
      setLanguage: (language) => set({ language }),
      setReadingMode: (readingMode) => set({ readingMode }),
    }),
    {
      name: "newssphere-ui-prefs",
    }
  )
);
