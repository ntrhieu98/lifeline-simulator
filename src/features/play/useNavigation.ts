import { useEffect, useState } from "react";

/** Current tab, overlays and keyboard shortcuts of the play screen. */
export function useNavigation() {
  const [tab, setTab] = useState("doi");
  const [optionOpen, setOptionOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [optionQ, setOptionQ] = useState("");
  useEffect(() => { // Esc đóng menu Option
    if (!optionOpen) return;
    const f = (e: KeyboardEvent) => { if (e.key === "Escape") setOptionOpen(false); };
    window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f);
  }, [optionOpen]);
  useEffect(() => { // Palette Ctrl/Cmd+K + phím 1–5 chuyển tab chính (desktop)
    const f = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOptionOpen(true); return; }
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (e.key === "?") { setHelpOpen(h => !h); return; }
      if (e.key === "Escape") { setHelpOpen(false); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tabs = ["doi", "choi", "quanhe", "nghe", "taisan"];
      const i = ["1", "2", "3", "4", "5"].indexOf(e.key);
      if (i >= 0 && !optionOpen) { setTab(tabs[i]!); window.scrollTo({ top: 0 }); }
    };
    window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f);
  }, [optionOpen]);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [placeTarget, setPlaceTarget] = useState<string | null>(null);
  const goTab = (id: string) => {
    setOptionOpen(false);
    if (id === "dienthoai") { setPhoneOpen(true); return; }
    if (id.startsWith("place:")) { setPlaceTarget(id.slice(6)); setTab("choi"); }
    else { if (id === "choi") setPlaceTarget(null); setTab(id); }
    window.scrollTo({ top: 0 });
  };
  return {
    tab, setTab, goTab, placeTarget, optionOpen, setOptionOpen, optionQ, setOptionQ,
    helpOpen, setHelpOpen, phoneOpen, setPhoneOpen,
  };
}
