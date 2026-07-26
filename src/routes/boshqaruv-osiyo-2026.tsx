import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useHydratedMenu, menuApi } from "@/lib/menuStore";
import type { MenuItem } from "@/data/menu";
import {
  ArrowLeft, ArrowUp, ArrowDown, Trash2, Plus, Save, X, Download,
  Eye, EyeOff, Image as ImageIcon, Pencil, MoveRight,
} from "lucide-react";

export const Route = createFileRoute("/boshqaruv-osiyo-2026")({
  component: AdminPage,
  head: () => ({
    meta: [
      { title: "OSIYO — Admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

const fmt = (n: number) => n.toLocaleString("uz-UZ").replace(/,/g, " ");

function priceToInputs(p: MenuItem["price"]): { mode: "single" | "double" | "triple"; a: string; b: string; c: string } {
  if (typeof p === "number") return { mode: "single", a: String(p), b: "", c: "" };
  if (p.length === 2) return { mode: "double", a: String(p[0]), b: String(p[1]), c: "" };
  return { mode: "triple", a: String(p[0]), b: String(p[1]), c: String(p[2]) };
}

function inputsToPrice(mode: "single" | "double" | "triple", a: string, b: string, c: string): MenuItem["price"] {
  const na = Number(a) || 0;
  const nb = Number(b) || 0;
  const nc = Number(c) || 0;
  if (mode === "single") return na;
  if (mode === "double") return [na, nb];
  return [na, nb, nc];
}

function labelsToInputs(labels?: string[]): { a: string; b: string; c: string } {
  return { a: labels?.[0] ?? "", b: labels?.[1] ?? "", c: labels?.[2] ?? "" };
}

function inputsToLabels(mode: "single" | "double" | "triple", a: string, b: string, c: string): string[] | undefined {
  if (mode === "single") return undefined;
  if (mode === "double") return [a.trim() || "S", b.trim() || "L"];
  return [a.trim() || "S", b.trim() || "M", c.trim() || "L"];
}

function DeleteConfirmModal({
  open,
  name,
  onClose,
  onConfirm,
}: {
  open: boolean;
  name: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="gold-border w-full max-w-sm rounded-2xl bg-card p-5 shadow-2xl">
        <div className="mb-4 flex items-center gap-3 text-red-400">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-red-500/10">
            <Trash2 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-serif text-base font-semibold text-foreground">Mahsulotni o‘chirish</h3>
            <p className="text-xs text-muted-foreground">Bu amalni qaytarib bo‘lmaydi.</p>
          </div>
        </div>
        <p className="mb-5 text-sm text-foreground/90">
          <span className="font-semibold text-primary">“{name}”</span> mahsulotini o‘chirmoqchimisiz?
        </p>
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-md border border-primary/30 px-4 py-2 text-sm font-medium text-foreground/80 hover:bg-primary/10"
          >
            Bekor qilish
          </button>
          <button
            onClick={onConfirm}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500"
          >
            Ha, o‘chirish
          </button>
        </div>
      </div>
    </div>
  );
}

function ItemEditor({
  catId,
  item,
  categoriesList,
  isFirst,
  isLast,
  index,
}: {
  catId: string;
  item: MenuItem;
  categoriesList: { id: string; label: string }[];
  isFirst: boolean;
  isLast: boolean;
  index: number;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(item.name);
  const [image, setImage] = useState(item.image);
  const [oldPrice, setOldPrice] = useState(item.oldPrice ? String(item.oldPrice) : "");
  const init = priceToInputs(item.price);
  const [mode, setMode] = useState<"single" | "double" | "triple">(init.mode);
  const [a, setA] = useState(init.a);
  const [b, setB] = useState(init.b);
  const [c, setC] = useState(init.c);
  const initLabels = labelsToInputs(item.sizeLabels);
  const [labelA, setLabelA] = useState(initLabels.a);
  const [labelB, setLabelB] = useState(initLabels.b);
  const [labelC, setLabelC] = useState(initLabels.c);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const confirmDelete = () => {
    setDeleteOpen(false);
    menuApi.removeItem(catId, item.id);
    toast("Mahsulot o‘chirildi", {
      description: `“${item.name}” 5 soniya ichida qayta tiklanishi mumkin.`,
      duration: 5000,
      action: {
        label: "Bekor qilish",
        onClick: () => menuApi.restoreItem(catId, item, index),
      },
    });
  };

  const save = () => {
    menuApi.updateItem(catId, item.id, {
      name: name.trim() || item.name,
      image: image.trim(),
      price: inputsToPrice(mode, a, b, c),
      oldPrice: oldPrice ? Number(oldPrice) : undefined,
      sizeLabels: inputsToLabels(mode, labelA, labelB, labelC),
    });
    setOpen(false);
  };

  const unavailable = item.available === false;

  return (
    <div className="gold-border rounded-xl bg-black/40 p-2.5">
      <div className="flex items-center gap-2.5">
        <div className={"h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-black/60 " + (unavailable ? "opacity-50 grayscale" : "")}>
          {item.image ? (
            <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
          ) : (
            <div className="grid h-full w-full place-items-center text-primary/40"><ImageIcon className="h-5 w-5" /></div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">{item.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {typeof item.price === "number" ? fmt(item.price) : item.price.map(fmt).join(" / ")} so'm
            {item.oldPrice ? <span className="ml-1 line-through">{fmt(item.oldPrice)}</span> : null}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-1">
          <button
            title="Yuqoriga"
            disabled={isFirst}
            onClick={() => menuApi.moveItem(catId, item.id, -1)}
            className="grid h-7 w-7 place-items-center rounded-md border border-primary/30 text-primary/80 disabled:opacity-30"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            title="Pastga"
            disabled={isLast}
            onClick={() => menuApi.moveItem(catId, item.id, 1)}
            className="grid h-7 w-7 place-items-center rounded-md border border-primary/30 text-primary/80 disabled:opacity-30"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            title={unavailable ? "Mavjud qilish" : "Bugun yo'q deb belgilash"}
            onClick={() => menuApi.updateItem(catId, item.id, { available: unavailable ? true : false })}
            className={
              "grid h-7 w-7 place-items-center rounded-md border " +
              (unavailable ? "border-primary/40 bg-primary/10 text-primary" : "border-primary/30 text-primary/80")
            }
          >
            {unavailable ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </button>
          <button
            title="Tahrirlash"
            onClick={() => setOpen((v) => !v)}
            className="grid h-7 w-7 place-items-center rounded-md border border-primary/30 text-primary/80"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {open && (
        <div className="mt-3 space-y-2 border-t border-primary/20 pt-3">
          <label className="block text-xs">
            <span className="mb-1 block text-muted-foreground">Nomi</span>
            <input value={name} onChange={(e) => setName(e.target.value)} className="input" />
          </label>
          <label className="block text-xs">
            <span className="mb-1 block text-muted-foreground">Rasm silkasi (URL)</span>
            <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..." className="input" />
            {image && (
              <div className="mt-2 h-24 w-24 overflow-hidden rounded-md bg-black/50">
                <img src={image} alt="" className="h-full w-full object-contain" />
              </div>
            )}
          </label>

          <div className="flex gap-2 text-xs">
            {(["single", "double", "triple"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={
                  "rounded-md px-2 py-1 " +
                  (mode === m ? "bg-primary text-primary-foreground" : "border border-primary/30 text-foreground/70")
                }
              >
                {m === "single" ? "1 narx" : m === "double" ? "2 narx" : "3 narx"}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input value={a} onChange={(e) => setA(e.target.value)} placeholder="Narx 1" className="input" inputMode="numeric" />
            {mode !== "single" && <input value={b} onChange={(e) => setB(e.target.value)} placeholder="Narx 2" className="input" inputMode="numeric" />}
            {mode === "triple" && <input value={c} onChange={(e) => setC(e.target.value)} placeholder="Narx 3" className="input" inputMode="numeric" />}
          </div>

          {mode !== "single" && (
            <label className="block text-xs">
              <span className="mb-1 block text-muted-foreground">O'lcham yorliqlari</span>
              <div className="grid grid-cols-3 gap-2">
                <input value={labelA} onChange={(e) => setLabelA(e.target.value)} placeholder="0.5L" className="input" />
                <input value={labelB} onChange={(e) => setLabelB(e.target.value)} placeholder="1L" className="input" />
                {mode === "triple" && <input value={labelC} onChange={(e) => setLabelC(e.target.value)} placeholder="1.5L" className="input" />}
              </div>
            </label>
          )}

          <label className="block text-xs">
            <span className="mb-1 block text-muted-foreground">Eski narx (chegirma uchun, ixtiyoriy)</span>
            <input value={oldPrice} onChange={(e) => setOldPrice(e.target.value)} placeholder="0 = yo'q" className="input" inputMode="numeric" />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground">Ko'chirish:</span>
              <select
                onChange={(e) => {
                  const to = e.target.value;
                  if (to && to !== catId) menuApi.moveItemToCategory(catId, item.id, to);
                }}
                value={catId}
                className="input py-1"
              >
                {categoriesList.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
              <MoveRight className="h-3.5 w-3.5 text-primary/60" />
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setDeleteOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md border border-red-500/40 px-2.5 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" /> O'chirish
              </button>
              <button onClick={save} className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">
                <Save className="h-3.5 w-3.5" /> Saqlash
              </button>
            </div>
          </div>
        </div>
      )}

      <DeleteConfirmModal
        open={deleteOpen}
        name={item.name}
        onClose={() => setDeleteOpen(false)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

function AddItemForm({ catId }: { catId: string }) {
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [price, setPrice] = useState("");
  const [open, setOpen] = useState(false);

  const submit = () => {
    if (!name.trim()) return;
    menuApi.addItem(catId, {
      name: name.trim(),
      image: image.trim(),
      price: Number(price) || 0,
    });
    setName(""); setImage(""); setPrice(""); setOpen(false);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="gold-border flex w-full items-center justify-center gap-2 rounded-xl bg-black/30 py-2 text-sm text-primary/80 hover:bg-primary/10"
      >
        <Plus className="h-4 w-4" /> Mahsulot qo'shish
      </button>
    );
  }
  return (
    <div className="gold-border space-y-2 rounded-xl bg-black/40 p-3">
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nomi" className="input" />
      <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="Rasm silkasi (https://...)" className="input" />
      <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Narx (so'm)" className="input" inputMode="numeric" />
      <div className="flex justify-end gap-2">
        <button onClick={() => setOpen(false)} className="rounded-md border border-primary/30 px-3 py-1.5 text-xs">Bekor</button>
        <button onClick={submit} className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">Qo'shish</button>
      </div>
    </div>
  );
}

function CategoryBlock({
  cat, index, total, allCats,
}: {
  cat: { id: string; label: string; note?: string; items: MenuItem[] };
  index: number;
  total: number;
  allCats: { id: string; label: string }[];
}) {
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState(cat.label);
  const [note, setNote] = useState(cat.note ?? "");

  return (
    <section className="gold-border rounded-2xl bg-card p-3 sm:p-4">
      <header className="mb-3 flex flex-wrap items-center gap-2">
        {editing ? (
          <>
            <input value={label} onChange={(e) => setLabel(e.target.value)} className="input flex-1" />
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Izoh (ixtiyoriy)" className="input flex-1" />
            <button
              onClick={() => { menuApi.updateCategory(cat.id, { label: label.trim() || cat.label, note: note.trim() || undefined }); setEditing(false); }}
              className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
            >Saqlash</button>
            <button onClick={() => setEditing(false)} className="rounded-md border border-primary/30 px-2 py-1.5 text-xs"><X className="h-3.5 w-3.5" /></button>
          </>
        ) : (
          <>
            <div className="flex-1">
              <h3 className="gold-text font-serif text-xl font-bold uppercase tracking-wider">{cat.label}</h3>
              {cat.note && <p className="text-xs text-muted-foreground">{cat.note}</p>}
              <p className="text-[10px] uppercase tracking-widest text-primary/60">{cat.items.length} ta mahsulot</p>
            </div>
            <button
              disabled={index === 0}
              onClick={() => menuApi.moveCategory(cat.id, -1)}
              title="Bo'limni yuqoriga"
              className="grid h-8 w-8 place-items-center rounded-md border border-primary/30 text-primary/80 disabled:opacity-30"
            ><ArrowUp className="h-4 w-4" /></button>
            <button
              disabled={index === total - 1}
              onClick={() => menuApi.moveCategory(cat.id, 1)}
              title="Bo'limni pastga"
              className="grid h-8 w-8 place-items-center rounded-md border border-primary/30 text-primary/80 disabled:opacity-30"
            ><ArrowDown className="h-4 w-4" /></button>
            <button onClick={() => setEditing(true)} className="grid h-8 w-8 place-items-center rounded-md border border-primary/30 text-primary/80"><Pencil className="h-4 w-4" /></button>
          </>
        )}
      </header>

      <div className="space-y-2">
        {cat.items.map((it, i) => (
          <ItemEditor
            key={it.id}
            catId={cat.id}
            item={it}
            categoriesList={allCats}
            isFirst={i === 0}
            isLast={i === cat.items.length - 1}
            index={i}
          />
        ))}
        <AddItemForm catId={cat.id} />
      </div>
    </section>
  );
}

function EditableInput({ value, onSave, className, ...props }: { value: string, onSave: (val: string) => void, className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const [val, setVal] = useState(value);
  useEffect(() => { setVal(value); }, [value]);
  return (
    <input
      {...props}
      className={className}
      value={val}
      onChange={(e) => setVal(e.target.value)}
      onBlur={() => onSave(val)}
    />
  );
}

function AdminPage() {
  const { categories, restaurant } = useHydratedMenu();
  const [msg] = useState<string | null>(null);

  const allCats = categories.map((c) => ({ id: c.id, label: c.label }));

  const onExport = () => {
    const blob = new Blob([menuApi.export()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "osiyo-menu.json"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen">
      <style>{`
        .input {
          width: 100%;
          background: rgba(0,0,0,0.4);
          border: 1px solid rgba(212,175,55,0.3);
          border-radius: 8px;
          padding: 6px 10px;
          color: inherit;
          font-size: 13px;
          outline: none;
        }
        .input:focus { border-color: rgba(212,175,55,0.7); }
      `}</style>

      <header className="sticky top-0 z-40 border-b border-primary/20 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-2 px-3 py-3">
          <Link to="/" className="inline-flex items-center gap-1 text-sm text-primary/80 hover:text-primary">
            <ArrowLeft className="h-4 w-4" /> Menyu
          </Link>
          <h1 className="gold-text ml-2 font-serif text-lg font-bold tracking-widest">ADMIN</h1>
          <div className="ml-auto flex flex-wrap items-center gap-1.5">
            <button onClick={onExport} className="inline-flex items-center gap-1 rounded-md border border-primary/30 px-2.5 py-1.5 text-xs">
              <Download className="h-3.5 w-3.5" /> Eksport
            </button>
          </div>
        </div>
        {msg && <p className="border-t border-primary/20 bg-primary/10 px-3 py-1.5 text-center text-xs text-primary">{msg}</p>}
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-3 py-5">
        <div className="rounded-xl border border-primary/20 bg-black/30 p-3 text-xs text-muted-foreground">
          <p>
            <span className="font-semibold text-primary">Eslatma:</span> o'zgarishlar shu brauzeringizda saqlanadi.
            Boshqa qurilmalarda ko'rinishi uchun backend ulanishi kerak.
            Xavfsizlik uchun ushbu havolani hech kimga bermang.
          </p>
        </div>

        <section className="gold-border rounded-2xl bg-card p-3 sm:p-4">
          <h2 className="mb-3 font-serif text-lg font-semibold text-primary">Restoran ma'lumotlari</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="text-xs"><span className="mb-1 block text-muted-foreground">Nom</span>
              <EditableInput className="input" value={restaurant.name} onSave={(val) => menuApi.updateRestaurant({ name: val })} /></label>
            <label className="text-xs"><span className="mb-1 block text-muted-foreground">Slogan</span>
              <EditableInput className="input" value={restaurant.slogan} onSave={(val) => menuApi.updateRestaurant({ slogan: val })} /></label>
            <label className="text-xs sm:col-span-2"><span className="mb-1 block text-muted-foreground">Manzil</span>
              <EditableInput className="input" value={restaurant.address} onSave={(val) => menuApi.updateRestaurant({ address: val })} /></label>
            <label className="text-xs"><span className="mb-1 block text-muted-foreground">Ish vaqti</span>
              <EditableInput className="input" value={restaurant.hours} onSave={(val) => menuApi.updateRestaurant({ hours: val })} /></label>
            <label className="text-xs"><span className="mb-1 block text-muted-foreground">Telefon</span>
              <EditableInput className="input" value={restaurant.phone} onSave={(val) => menuApi.updateRestaurant({ phone: val })} /></label>
            <label className="text-xs"><span className="mb-1 block text-muted-foreground">Instagram URL</span>
              <EditableInput className="input" value={restaurant.instagram} onSave={(val) => menuApi.updateRestaurant({ instagram: val })} /></label>
            <label className="text-xs"><span className="mb-1 block text-muted-foreground">Telegram URL</span>
              <EditableInput className="input" value={restaurant.telegram} onSave={(val) => menuApi.updateRestaurant({ telegram: val })} /></label>
            <label className="text-xs sm:col-span-2"><span className="mb-1 block text-muted-foreground">Xarita (Google Maps URL)</span>
              <EditableInput className="input" value={restaurant.maps} onSave={(val) => menuApi.updateRestaurant({ maps: val })} /></label>
          </div>
          <p className="mt-2 text-[10px] text-muted-foreground">Maydondan chiqqanda avtomatik saqlanadi.</p>
        </section>

        {categories.map((c, i) => (
          <CategoryBlock key={c.id} cat={c} index={i} total={categories.length} allCats={allCats} />
        ))}

      </main>
    </div>
  );
}
