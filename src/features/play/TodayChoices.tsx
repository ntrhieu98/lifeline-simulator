import { useState } from "react";
import { BookOpen, ChevronRight, HeartHandshake, Moon, Stethoscope } from "lucide-react";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { todayChoices } from "@/game/today";
import type { Game } from "@/game/types";

export function TodayChoices({ game, doAction, goTab }: {
  game: Game;
  doAction: (id: string) => void;
  goTab: (tab: string) => void;
}) {
  const [pending, setPending] = useState<string | null>(null);
  const choices = todayChoices(game);
  const study = game.age < 6 ? "Chơi và học ở mầm non" : game.age < 18 ? "Tập trung học ở trường"
    : game.edu >= 4 ? "Học chuyên sâu" : "Học thêm một kỳ";
  const labels = {
    study: [BookOpen, study],
    doctor: [Stethoscope, game.age < 18 ? "Cùng gia đình đi khám" : "Khám sức khỏe"],
    rest: [Moon, "Dành thời gian nghỉ ngơi"],
    family: [HeartHandshake, "Quây quần bên gia đình"],
  } as const;
  return (
    <section className="journal-choices" aria-label="Gợi ý hôm nay">
      <div className="flex items-center justify-between gap-2">
        <h2>Hôm nay</h2>
        <button type="button" onClick={() => goTab("choi")}>Khám phá thêm <ChevronRight size={16} /></button>
      </div>
      {choices.length === 0 && <p>Không còn đủ ngày cho các gợi ý này. Bạn có thể chọn việc ngắn hơn trong Khám phá hoặc tăng tuổi.</p>}
      {choices.map(({ id, days, fee }) => {
        const [Icon, label] = labels[id];
        return (
          <div key={id}>
            <button className="journal-choice" type="button"
              aria-expanded={fee ? pending === id : undefined}
              onClick={() => {
                if (fee) {
                  setPending(pending === id ? null : id);
                  return;
                }
                setPending(null);
                doAction(id);
              }}>
              <Icon size={21} aria-hidden />
              <span className="grow">
                {label}
                <small>{days} ngày · {fee ? moneyFmt(fee, countryOf(game.country)) : "Miễn phí"}</small>
              </span>
              <ChevronRight size={18} aria-hidden />
            </button>
            {fee > 0 && pending === id && (
              <div className="flex flex-wrap justify-end gap-4" role="group" aria-label={label}>
                <button type="button" onClick={() => setPending(null)}>Để sau</button>
                <button type="button" onClick={() => {
                  setPending(null);
                  doAction(id);
                }}>
                  Xác nhận trả {moneyFmt(fee, countryOf(game.country))}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}
