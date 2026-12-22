/* ---------- IndexedDB snapshots ---------- */
function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const q = indexedDB.open("mot-doi-diorama", 1);
    q.onupgradeneeded = () => q.result.createObjectStore("life_snapshots", { keyPath: "id" });
    q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
  });
}

export async function saveSnapshot(row: { id: string; turn: number; age: number; event: string; mood: string; blob: Blob }) {
  const db = await idb();
  await new Promise<void>((res, rej) => {
    const tx = db.transaction("life_snapshots", "readwrite");
    tx.objectStore("life_snapshots").put(row);
    tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error);
  });
}

export async function loadSnapshots(): Promise<{ id: string; turn: number; age: number; event: string; mood: string; blob: Blob }[]> {
  const db = await idb();
  return new Promise((res, rej) => {
    const q = db.transaction("life_snapshots").objectStore("life_snapshots").getAll();
    q.onsuccess = () => res((q.result as { turn: number }[]).sort((a, b) => a.turn - b.turn) as never);
    q.onerror = () => rej(q.error);
  });
}
