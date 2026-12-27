import type { Life } from "./Apartment";
import { apartmentCommand, layoutDelta, savedItems } from "@/game/apartment/linked";
import { countryOf } from "@/game/lookup";
import { moneyFmt } from "@/game/money";
import { useEffect, useMemo, useState } from "react";
import {
  buildRoom,
  initialItems,
  remaining,
  restoreItems,
  shop,
  nameOf,
  validateRoom,
  isProduct,
  type Item,
  type Product,
} from "@/game/apartment/furniture";
import type { Person } from "@/game/apartment/dailyLife";
import type { Point } from "@/game/apartment/navigation";
import { loadPreviewLayout, savePreviewLayout } from "@/services/localdb";

export function useFurniture(people: Person[], life?: Life) {
  const [items, setItems] = useState(() => (life ? savedItems(life.game) : initialItems()));
  const linked = Boolean(life);
  const format = (amount: number) => (life ? moneyFmt(amount, countryOf(life.game.country)) : amount + " xu");
  const [original] = useState(items);
  const [draft, setDraft] = useState<Item[]>();
  const [selected, select] = useState(0);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const visible = draft ?? items;
  const room = useMemo(() => buildRoom(visible), [visible]);
  const money = life ? life.game.money + layoutDelta(items, visible) : remaining(visible);
  const warning = useMemo(
    () => (draft ? validateRoom(draft, room, people, !linked) : ""),
    [draft, room, people, linked],
  );
  useEffect(() => {
    if (linked) {
      const { floor } = buildRoom(original);
      people.forEach((person) => (person.floor = floor));
      setReady(true);
      return;
    }
    let active = true;
    loadPreviewLayout()
      .then((raw) => {
        if (!active) return;
        const restored = restoreItems(raw);
        if (raw !== undefined && !restored) setMessage("Bố cục lưu không hợp lệ. Đang dùng bố cục mặc định.");
        const loaded = restored ?? initialItems();
        const { floor } = buildRoom(loaded);
        people.forEach((person) => (person.floor = floor));
        setItems(loaded);
      })
      .catch(() => {
        if (active) setMessage("Không đọc được bố cục trên thiết bị.");
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, [people, original, linked]);
  function edit() {
    setDraft(items);
    select(0);
    setMessage("");
  }
  function patch(change: Partial<Item>) {
    if (!draft || saving) return;
    setDraft(draft.map((item, i) => (i === selected ? { ...item, ...change } : item)));
  }
  function pick(owner: number, [x, z]: Point) {
    if (owner >= 0) select(owner);
    else patch({ x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10 });
  }
  async function save() {
    if (!draft || warning || saving) return;
    setSaving(true);
    try {
      if (life) {
        if (!apartmentCommand(life.game, life.update, draft)) {
          setMessage("Giao dịch chưa được ghi nhận. Hãy kiểm tra số dư.");
          return;
        }
      } else await savePreviewLayout(draft);
      people.forEach((person) => (person.floor = room.floor));
      setItems(draft);
      setDraft(undefined);
      setMessage(life ? "Đã cập nhật căn hộ trong cuộc đời." : "Đã lưu bố cục trên thiết bị.");
    } catch {
      setMessage("Chưa lưu được. Hãy kiểm tra dung lượng hoặc quyền lưu trữ.");
    } finally {
      setSaving(false);
    }
  }
  function buy(kind: Product) {
    if (!draft || saving || draft.length >= 48 || money < shop[kind].price) return;
    select(draft.length);
    setDraft([...draft, { kind, x: 5, z: 3.3, turn: 0 }]);
  }
  function remove() {
    if (!draft || saving) return;
    setDraft(draft.filter((_, i) => i !== selected));
    select(0);
  }
  function exit() {
    if (saving) return;
    setDraft(undefined);
    setMessage("");
  }
  return {
    format,
    money,
    linked,
    edit,
    ready,
    draft,
    selected,
    select,
    pick,
    patch,
    buy,
    remove,
    exit,
    save,
    saving,
    room,
    message,
    warning,
  };
}

export function FurniturePanel({ editor }: { editor: ReturnType<typeof useFurniture> }) {
  const { draft, selected, select, patch, buy, save, exit, saving, message, warning, remove } = editor;
  const item = draft?.[selected];
  if (!draft || !item) return null;
  const { money, format, linked } = editor;
  const button = "rounded-lg bg-white/8 px-3 py-2 min-h-11 hover:bg-white/15 disabled:opacity-40";
  return (
    <aside className="max-h-[43dvh] overflow-auto bg-[var(--surface)] p-3 text-sm sm:max-h-none sm:w-72 sm:shrink-0">
      <fieldset disabled={saving} className="grid min-w-0 grid-cols-1 gap-3">
        <div className="flex items-center justify-between">
          <strong>Trang trí</strong>
          <span className="text-[var(--teal)]">
            {format(money)}
            {linked ? " sau khi lưu" : " thử nghiệm"}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            className="flex-1 rounded-lg bg-[var(--accent)] p-2 font-bold text-[var(--on-accent)] disabled:opacity-40"
            disabled={!!warning}
            onClick={save}
          >
            {saving ? "Đang lưu…" : "Lưu bố cục"}
          </button>
          <button className={button} onClick={exit}>
            Hủy
          </button>
        </div>
        <div role="status" className={warning ? "text-[var(--coral)]" : "text-[var(--dim)]"}>
          {warning || message || "Chọn món đồ rồi chạm sàn để đặt."}
        </div>
        <select
          aria-label="Đồ đang chọn"
          className="rounded-lg bg-[var(--surface2)] p-2"
          value={selected}
          onChange={(e) => select(Number(e.target.value))}
        >
          {draft.map((entry, i) => (
            <option value={i} key={i}>
              {i + 1}. {nameOf(entry)}
            </option>
          ))}
        </select>
        <div className="flex flex-wrap items-center justify-between gap-1">
          <button className={button} onClick={() => patch({ turn: (item.turn + 1) % 4 })}>
            Xoay 90°
          </button>
          <span>
            {item.turn * 90}° · {item.x.toFixed(2)} × {item.z.toFixed(2)} m
          </span>
        </div>
        <div className="flex items-center justify-between gap-1">
          {(
            [
              [-1, 0, "←"],
              [0, -1, "↑"],
              [0, 1, "↓"],
              [1, 0, "→"],
            ] as const
          ).map(([x, z, label]) => (
            <button
              key={label}
              className={button}
              onClick={() => patch({ x: item.x + x * 0.1, z: item.z + z * 0.1 })}
            >
              {label}
            </button>
          ))}
          <span>10 cm</span>
        </div>
        {isProduct(item.kind) && (
          <button className={button} onClick={remove}>
            Trả lại · +{format(shop[item.kind].price)}
          </button>
        )}
        <strong className="border-t border-white/10 pt-3">Mua thêm</strong>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(shop) as Product[]).map((kind) => (
            <button
              className={button}
              key={kind}
              disabled={draft.length >= 48 || money < shop[kind].price}
              onClick={() => buy(kind)}
            >
              {shop[kind].name}
              <br />
              <span className="text-xs text-[var(--dim)]">{format(shop[kind].price)}</span>
            </button>
          ))}
        </div>
      </fieldset>
    </aside>
  );
}
