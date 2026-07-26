import { useEffect, useState, useCallback, useSyncExternalStore } from "react";
import { defaultCategories, defaultRestaurant, type Category, type MenuItem } from "@/data/menu";

import { supabase } from "./supabase";

const STORAGE_KEY = "osiyo-menu-v1";
const ROW_ID = 1; // Assuming we use a single row for all settings

type Snapshot = {
  categories: Category[];
  restaurant: typeof defaultRestaurant;
};

const initialSnapshot: Snapshot = {
  categories: defaultCategories,
  restaurant: defaultRestaurant,
};

const listeners = new Set<() => void>();
let current: Snapshot = initialSnapshot;
let hydrated = false;

function emit() {
  listeners.forEach((l) => l());
}

async function persist() {
  // Fire and forget local backup first
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {}

  // Sync to Supabase
  try {
    const { error } = await supabase
      .from('menu_data')
      .upsert({ id: ROW_ID, data: current });
    
    if (error) console.error("Supabase saqlash xatosi:", error);
  } catch (err) {
    console.error("Kutilmagan xato:", err);
  }
}

async function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;

  // Dastlab lokal xotiradan tezkor o'qib olamiz
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Snapshot;
      if (parsed && Array.isArray(parsed.categories) && parsed.restaurant) {
        current = parsed;
        emit();
      }
    }
  } catch {}

  // Keyin Supabase'dan eng so'nggi ma'lumotlarni yuklab olamiz
  try {
    const { data, error } = await supabase
      .from('menu_data')
      .select('data')
      .eq('id', ROW_ID)
      .single();

    if (data?.data) {
      const parsed = data.data as Snapshot;
      if (parsed && Array.isArray(parsed.categories) && parsed.restaurant) {
        current = parsed;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(current)); // Update local cache
        emit();
      }
    }
  } catch (err) {
    console.error("Supabase o'qish xatosi:", err);
  }
}

function subscribe(cb: () => void) {
  hydrate();
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function getSnapshot() {
  return current;
}
function getServerSnapshot() {
  return initialSnapshot;
}

export function useMenu() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

// Ensures the component only reads client value after mount (avoids SSR mismatch when overrides exist)
export function useHydratedMenu(): Snapshot {
  const snap = useMenu();
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  return ready ? snap : initialSnapshot;
}

// ---- mutations ----
function set(next: Snapshot) {
  current = next;
  persist();
  emit();
}

function cloneCats(cats: Category[]): Category[] {
  return cats.map((c) => ({ ...c, items: c.items.map((i) => ({ ...i })) }));
}

const uid = () => Math.random().toString(36).slice(2, 10);

export const menuApi = {
  reset() {
    set(initialSnapshot);
  },
  export(): string {
    return JSON.stringify(current, null, 2);
  },
  import(json: string) {
    const parsed = JSON.parse(json) as Snapshot;
    if (!parsed || !Array.isArray(parsed.categories) || !parsed.restaurant) {
      throw new Error("Noto'g'ri format");
    }
    set(parsed);
  },
  updateRestaurant(patch: Partial<typeof defaultRestaurant>) {
    set({ ...current, restaurant: { ...current.restaurant, ...patch } });
  },

  addCategory(label: string) {
    const cats = cloneCats(current.categories);
    cats.push({
      id: "c-" + uid(),
      label: label.trim() || "Yangi bo'lim",
      items: [],
    });
    set({ ...current, categories: cats });
  },
  updateCategory(id: string, patch: Partial<Pick<Category, "label" | "note">>) {
    const cats = cloneCats(current.categories).map((c) => (c.id === id ? { ...c, ...patch } : c));
    set({ ...current, categories: cats });
  },
  removeCategory(id: string) {
    const cats = cloneCats(current.categories).filter((c) => c.id !== id);
    set({ ...current, categories: cats });
  },
  moveCategory(id: string, dir: -1 | 1) {
    const cats = cloneCats(current.categories);
    const idx = cats.findIndex((c) => c.id === id);
    const j = idx + dir;
    if (idx < 0 || j < 0 || j >= cats.length) return;
    [cats[idx], cats[j]] = [cats[j], cats[idx]];
    set({ ...current, categories: cats });
  },

  addItem(catId: string, item: Omit<MenuItem, "id">) {
    const cats = cloneCats(current.categories).map((c) =>
      c.id === catId ? { ...c, items: [...c.items, { ...item, id: "i-" + uid() }] } : c
    );
    set({ ...current, categories: cats });
  },
  updateItem(catId: string, itemId: string, patch: Partial<MenuItem>) {
    const cats = cloneCats(current.categories).map((c) =>
      c.id === catId
        ? { ...c, items: c.items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)) }
        : c
    );
    set({ ...current, categories: cats });
  },
  removeItem(catId: string, itemId: string) {
    const cats = cloneCats(current.categories).map((c) =>
      c.id === catId ? { ...c, items: c.items.filter((i) => i.id !== itemId) } : c
    );
    set({ ...current, categories: cats });
  },
  restoreItem(catId: string, item: MenuItem, index: number) {
    const cats = cloneCats(current.categories).map((c) => {
      if (c.id !== catId) return c;
      const items = [...c.items];
      const pos = Math.min(Math.max(index, 0), items.length);
      items.splice(pos, 0, item);
      return { ...c, items };
    });
    set({ ...current, categories: cats });
  },
  moveItem(catId: string, itemId: string, dir: -1 | 1) {
    const cats = cloneCats(current.categories).map((c) => {
      if (c.id !== catId) return c;
      const items = [...c.items];
      const idx = items.findIndex((i) => i.id === itemId);
      const j = idx + dir;
      if (idx < 0 || j < 0 || j >= items.length) return c;
      [items[idx], items[j]] = [items[j], items[idx]];
      return { ...c, items };
    });
    set({ ...current, categories: cats });
  },
  moveItemToCategory(fromCat: string, itemId: string, toCat: string) {
    if (fromCat === toCat) return;
    const cats = cloneCats(current.categories);
    const from = cats.find((c) => c.id === fromCat);
    const to = cats.find((c) => c.id === toCat);
    if (!from || !to) return;
    const idx = from.items.findIndex((i) => i.id === itemId);
    if (idx < 0) return;
    const [it] = from.items.splice(idx, 1);
    to.items.push(it);
    set({ ...current, categories: cats });
  },
};

export function useMenuApi() {
  return useCallback(() => menuApi, [])();
}
