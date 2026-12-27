export const THEMES = [
    { id: "classic", label: "Классика" },
    { id: "slate", label: "Ночной шифер" },
    { id: "graphite", label: "Графит" },
    { id: "aurora", label: "Лагуна" },
    { id: "amethyst", label: "Аметист" },
] as const;

export type ThemeName = (typeof THEMES)[number]["id"];

const STARTUP_THEME_KEY = "timetracker-startup-theme";

export function readStartupTheme(): ThemeName | null {
    try {
        const value = localStorage.getItem(STARTUP_THEME_KEY);
        return THEMES.find((theme) => theme.id === value)?.id ?? null;
    } catch {
        return null;
    }
}

export function cacheStartupTheme(theme: ThemeName): void {
    try {
        localStorage.setItem(STARTUP_THEME_KEY, theme);
    } catch {
        // The saved settings remain authoritative when local storage is unavailable.
    }
}
