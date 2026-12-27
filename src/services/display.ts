// Cài đặt hiển thị cá nhân (lưu trên máy, không nằm trong save cuộc đời):
// cỡ chữ, tương phản, chuyển động, 2D/3D — áp ngay, nhớ qua các lần mở sau.
export type DisplayPrefs = { freshStories?: boolean; font: 100 | 112 | 125; contrast: "standard" | "high"; motion: "auto" | "reduced"; view: "2d" | "3d" };
const KEY = "lifeline-display";
export const DEFAULT_DISPLAY: DisplayPrefs = { font: 100, contrast: "standard", motion: "auto", view: "2d" };

export function loadDisplay(): DisplayPrefs {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<DisplayPrefs>;
    return {
      freshStories: raw.freshStories === true,
      font: raw.font === 112 || raw.font === 125 ? raw.font : 100,
      contrast: raw.contrast === "high" ? "high" : "standard",
      motion: raw.motion === "reduced" ? "reduced" : "auto",
      view: raw.view === "3d" ? "3d" : "2d",
    };
  } catch { return DEFAULT_DISPLAY; }
}

export function applyDisplay(p: DisplayPrefs): void {
  const root = document.documentElement;
  root.style.fontSize = `${(16 * p.font) / 100}px`;
  root.dataset.contrast = p.contrast;
  root.dataset.motion = p.motion;
}

export function saveDisplay(p: DisplayPrefs): void {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* máy chặn lưu: vẫn áp cho phiên này */ }
  applyDisplay(p);
}

export function reducedMotion(): boolean {
  return loadDisplay().motion === "reduced" || matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const JOURNAL_THEME = "lifeline-journal-theme";

export function lightJournal(): boolean {
  try {
    return localStorage.getItem(JOURNAL_THEME) === "light";
  } catch {
    return false;
  }
}

export function saveJournalTheme(light: boolean): void {
  try {
    localStorage.setItem(JOURNAL_THEME, light ? "light" : "dark");
  } catch {
    // The session can still use the selected theme when storage is unavailable.
  }
}
