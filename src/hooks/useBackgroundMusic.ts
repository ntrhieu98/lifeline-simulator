import { useEffect } from "react";
import { music } from "@/services/music";

/** Unlocks audio on the first real interaction and plays the menu theme outside a life. */
export function useBackgroundMusic(inMenu: boolean) {
  useEffect(() => { // nhạc chỉ bắt đầu sau tương tác thật đầu tiên
    const f = () => music.unlock();
    window.addEventListener("pointerdown", f); window.addEventListener("keydown", f);
    return () => { window.removeEventListener("pointerdown", f); window.removeEventListener("keydown", f); };
  }, []);
  useEffect(() => { if (inMenu) music.play("menu"); }, [inMenu]);
}
