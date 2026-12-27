/* Save cá nhân, 100% trên máy người chơi (user chốt 22/12/2026):
   IndexedDB cho bản lưu, checkpoint/dòng thời gian và asset pack đã import.
   Không cloud DB/backend cho dữ liệu chơi; export/import file là đường
   chuyển máy và sao lưu. Bản lưu cũ trên server của bản trước được kéo về
   đúng một lần (chỉ đọc) để không ai mất cuộc đời đang chơi dở. */

export interface SaveRow { id: number; title: string; state: string; updated_at: string }
export interface CheckpointRow { id: number; lifeId: string; branch: string; kind: string; label: string; note: string; age: number; year: number; summary: string; state: string; created_at: string }
export interface PackAsset { id?: number; pack: string; author: string; license: string; path: string; kind: string; dataUrl: string; imported_at: string }

let dbp: Promise<IDBDatabase> | null = null;
function db(): Promise<IDBDatabase> {
  dbp ??= new Promise((res, rej) => {
    const r = indexedDB.open("mot-doi-lifeline", 1);
    r.onupgradeneeded = () => {
      const d = r.result;
      if (!d.objectStoreNames.contains("saves")) d.createObjectStore("saves", { keyPath: "id", autoIncrement: true });
      if (!d.objectStoreNames.contains("checkpoints")) {
        const s = d.createObjectStore("checkpoints", { keyPath: "id", autoIncrement: true });
        s.createIndex("lifeId", "lifeId");
      }
      if (!d.objectStoreNames.contains("packs")) d.createObjectStore("packs", { keyPath: "id", autoIncrement: true });
      if (!d.objectStoreNames.contains("meta")) d.createObjectStore("meta", { keyPath: "k" });
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error ?? new Error("IndexedDB không mở được"));
  });
  return dbp;
}
const req = <T,>(r: IDBRequest<T>) => new Promise<T>((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
async function store(name: string, mode: IDBTransactionMode = "readonly") {
  return (await db()).transaction(name, mode).objectStore(name);
}
async function all<T>(name: string): Promise<T[]> { return req((await store(name)).getAll() as IDBRequest<T[]>); }

/** Bản export không có backend: không còn bản lưu server cũ để kéo về.
 * Giữ hàm này (no-op) để các nơi gọi không phải đổi; save nằm trọn
 * trong IndexedDB + file export/import. */
export function migrateLegacyOnce(): Promise<void> {
  return Promise.resolve();
}

export const local = {
  async listSaves(_a?: object): Promise<{ saves: SaveRow[] }> {
    await migrateLegacyOnce();
    const rows = await all<SaveRow>("saves");
    return { saves: rows.sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 24) };
  },
  async saveGame(a: { id: number | null; title: string; state: string }): Promise<{ id: number }> {
    const s = await store("saves", "readwrite");
    const row = { title: a.title, state: a.state, updated_at: new Date().toISOString() };
    if (a.id && await req(s.get(a.id))) { await req(s.put({ id: a.id, ...row })); return { id: a.id }; }
    return { id: Number(await req(s.add(row))) };
  },
  async deleteSave(a: { id: number }) { await req((await store("saves", "readwrite")).delete(a.id)); return { ok: true }; },
  async listCheckpoints(a: { lifeId: string }) {
    const rows = (await all<CheckpointRow>("checkpoints")).filter(r => r.lifeId === a.lifeId)
      .sort((x, y) => y.id - x.id).slice(0, 200);
    return { rows: rows.map(({ state: _s, lifeId: _l, ...r }) => r) };
  },
  async saveCheckpoint(a: Omit<CheckpointRow, "id" | "created_at">): Promise<{ id: number }> {
    const s = await store("checkpoints", "readwrite");
    const id = Number(await req(s.add({ ...a, created_at: new Date().toISOString() })));
    if (a.kind === "auto") {
      const autos = (await all<CheckpointRow>("checkpoints")).filter(r => r.lifeId === a.lifeId && r.kind === "auto").sort((x, y) => x.id - y.id);
      const cs = await store("checkpoints", "readwrite");
      for (const old of autos.slice(0, Math.max(0, autos.length - 40))) await req(cs.delete(old.id));
    }
    return { id };
  },
  async getCheckpoint(a: { id: number }) {
    const row = await req((await store("checkpoints")).get(a.id) as IDBRequest<CheckpointRow | undefined>);
    if (!row) throw new Error("Checkpoint không còn tồn tại");
    return { state: row.state, label: row.label, branch: row.branch };
  },
  async deleteCheckpoint(a: { id: number }) { await req((await store("checkpoints", "readwrite")).delete(a.id)); return { ok: true }; },
  async putPackAssets(rows: PackAsset[]) {
    const s = await store("packs", "readwrite");
    for (const r of rows) await req(s.add(r));
  },
  async listPackAssets(): Promise<PackAsset[]> { return all<PackAsset>("packs"); },
  async deletePack(pack: string) {
    const rows = (await all<PackAsset>("packs")).filter(r => r.pack === pack);
    const s = await store("packs", "readwrite");
    for (const r of rows) if (r.id !== undefined) await req(s.delete(r.id));
  },
  /** Sao lưu toàn bộ: mọi cuộc đời + checkpoint + pack, một file duy nhất. */
  async exportAll() {
    return {
      format: "mot-doi-backup", version: 1, exportedAt: new Date().toISOString(),
      saves: await all<SaveRow>("saves"), checkpoints: await all<CheckpointRow>("checkpoints"), packs: await all<PackAsset>("packs"),
    };
  },
  /** Khôi phục sao lưu: cộng thêm, không xóa dữ liệu hiện có, và bỏ qua bản
      đã có nguyên văn (khôi phục lại cùng một file không nhân đôi cuộc đời).
      Trả số đã thêm/bỏ qua từng loại để UI báo đúng sự thật. */
  async importAll(j: { saves?: SaveRow[]; checkpoints?: CheckpointRow[]; packs?: PackAsset[] }) {
    const out = { saves: 0, checkpoints: 0, packs: 0, skipped: 0 };
    const seenSave = new Set((await all<SaveRow>("saves")).map(r => `${r.title}\n${r.state}`));
    const s = await store("saves", "readwrite");
    for (const r of j.saves ?? []) {
      if (!r.state || !r.title || typeof r.state !== "string") { out.skipped++; continue; }
      const key = `${r.title}\n${r.state}`;
      if (seenSave.has(key)) { out.skipped++; continue; }
      seenSave.add(key);
      await req(s.add({ title: r.title, state: r.state, updated_at: r.updated_at ?? new Date().toISOString() }));
      out.saves++;
    }
    const seenCp = new Set((await all<CheckpointRow>("checkpoints")).map(r => `${r.lifeId}\n${r.label}\n${r.state}`));
    const cs = await store("checkpoints", "readwrite");
    for (const r of j.checkpoints ?? []) {
      if (!r.state || !r.lifeId || typeof r.state !== "string") { out.skipped++; continue; }
      const key = `${r.lifeId}\n${r.label}\n${r.state}`;
      if (seenCp.has(key)) { out.skipped++; continue; }
      seenCp.add(key);
      const { id: _i, ...rest } = r;
      await req(cs.add(rest));
      out.checkpoints++;
    }
    const seenPack = new Set((await all<PackAsset>("packs")).map(r => `${r.pack}\n${r.path}`));
    const ps = await store("packs", "readwrite");
    for (const r of j.packs ?? []) {
      if (!r.dataUrl || typeof r.dataUrl !== "string") { out.skipped++; continue; }
      const key = `${r.pack}\n${r.path}`;
      if (seenPack.has(key)) { out.skipped++; continue; }
      seenPack.add(key);
      const { id: _i, ...rest } = r;
      await req(ps.add(rest));
      out.packs++;
    }
    return out;
  },
};

/** State quá lớn (đời rất dài + ảnh custom) thì tỉa phần không cốt lõi
    trước khi lưu, thay vì lưu thất bại lặng lẽ. */
export function serializeGame(g: unknown): string {
  let s = JSON.stringify(g);
  if (s.length < 1_800_000) return s;
  const c = JSON.parse(s) as Record<string, unknown> & { log?: unknown[]; rels?: { chats?: unknown[] }[]; social?: { chats?: unknown[] } };
  c.log = (c.log ?? []).slice(0, 900);
  for (const r of c.rels ?? []) r.chats = (r.chats ?? []).slice(-30);
  if (c.social) c.social.chats = (c.social.chats ?? []).slice(-60);
  s = JSON.stringify(c);
  return s;
}

const apartmentKey = "preview.apartment.layout.v1";

export async function loadPreviewLayout(): Promise<unknown> {
  const meta = await store("meta");
  const row: { value: unknown } | undefined = await req(meta.get(apartmentKey));
  return row?.value;
}

export async function savePreviewLayout(value: unknown): Promise<void> {
  const meta = await store("meta", "readwrite");
  const transaction = meta.transaction;
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error);
    meta.put({ k: apartmentKey, value });
  });
}
