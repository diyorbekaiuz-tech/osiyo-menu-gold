import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { defaultCategories, type MenuItem } from "@/data/menu";
import { useHydratedMenu } from "@/lib/menuStore";
import { Search, X, MapPin, Clock, Phone, Instagram, Send } from "lucide-react";


export const Route = createFileRoute("/")({
  component: MenuPage,
  head: () => ({
    links: [
      { rel: "preload", as: "image", href: "/logo.png" },
    ],
  }),
});

const fmt = (n: number) => n.toLocaleString("uz-UZ").replace(/,/g, " ");

function Price({ item }: { item: MenuItem }) {
  if (typeof item.price === "number") {
    return (
      <div className="gold-border inline-flex items-baseline gap-2 rounded-lg px-3 py-1.5 bg-black/40">
        {item.oldPrice && item.oldPrice > item.price && (
          <span className="font-sans text-[11px] text-muted-foreground line-through">{fmt(item.oldPrice)}</span>
        )}
        <span className="font-sans text-sm font-semibold text-primary">{fmt(item.price)}</span>
      </div>
    );
  }
  const prices = item.price;
  const labels = item.sizeLabels ?? (prices.length === 2 ? ["S", "L"] : ["S", "M", "L"]);
  return (
    <div className="gold-border flex w-full items-stretch justify-between gap-1 rounded-lg bg-black/40 px-2 py-1.5">
      {prices.map((p, i) => (
        <div key={i} className="flex min-w-0 flex-1 flex-col items-center leading-tight">
          <span className="text-[9px] uppercase tracking-wider text-muted-foreground">{labels[i]}</span>
          <span className="font-sans text-[11px] font-semibold text-primary whitespace-nowrap sm:text-sm">{fmt(p)}</span>
        </div>
      ))}
    </div>
  );
}

function PriceLarge({ item }: { item: MenuItem }) {
  if (typeof item.price === "number") {
    return (
      <div className="flex items-center justify-center gap-3">
        {item.oldPrice && item.oldPrice > item.price && (
          <span className="font-sans text-base text-muted-foreground line-through">{fmt(item.oldPrice)}</span>
        )}
        <span className="gold-text font-sans text-2xl font-bold">{fmt(item.price)}</span>
      </div>
    );
  }
  const prices = item.price;
  const labels = item.sizeLabels ?? (prices.length === 2 ? ["S", "L"] : ["S", "M", "L"]);
  return (
    <div className="gold-border flex w-full items-stretch justify-between gap-2 rounded-xl bg-black/50 px-3 py-3">
      {prices.map((p, i) => (
        <div key={i} className="flex min-w-0 flex-1 flex-col items-center gap-1 leading-tight">
          <span className="text-xs uppercase tracking-wider text-muted-foreground">{labels[i]}</span>
          <span className="gold-text font-sans text-lg font-bold whitespace-nowrap sm:text-xl">{fmt(p)}</span>
        </div>
      ))}
    </div>
  );
}

function ProductModal({ item, onClose }: { item: MenuItem; onClose: () => void }) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const unavailable = item.available === false;

  useEffect(() => {
    if (imgRef.current && imgRef.current.complete) setLoaded(true);
    document.body.style.overflow = "hidden";
    const onEsc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onEsc);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onEsc);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="gold-border relative w-full max-w-md scale-100 overflow-hidden rounded-3xl bg-card shadow-2xl animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Yopish"
          className="absolute right-3 top-3 z-30 grid h-9 w-9 place-items-center rounded-full bg-black/70 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="relative aspect-square overflow-hidden bg-black/50">
          <div className="pointer-events-none absolute inset-0 z-0 m-auto h-3/4 w-3/4">
            <div className="gold-border h-full w-full overflow-hidden rounded-full bg-black/30 p-1">
              <img
                src="/logo.png"
                alt=""
                aria-hidden
                className="h-full w-full rounded-full object-cover scale-[1.15] opacity-[0.08]"
              />
            </div>
          </div>
          {!loaded && (
            <div
              aria-hidden
              className="absolute inset-0 z-10 animate-pulse"
              style={{
                background:
                  "linear-gradient(110deg, rgba(212,175,55,0.06) 20%, rgba(212,175,55,0.16) 40%, rgba(212,175,55,0.06) 60%)",
                backgroundSize: "200% 100%",
              }}
            />
          )}
          <img
            ref={imgRef}
            src={item.image}
            alt={item.name}
            loading="eager"
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setLoaded(true)}
            className={
              "relative z-10 h-full w-full bg-black/60 object-contain transition-all duration-500 " +
              (loaded ? "opacity-100 blur-0" : "opacity-0 blur-md")
            }
          />
          {unavailable && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <div className="rounded-full border border-primary/40 bg-black/80 px-5 py-1.5 text-sm font-semibold uppercase tracking-wider text-primary">
                Bugun yo'q
              </div>
            </div>
          )}
        </div>
        <div className="px-5 pb-6 pt-4 text-center">
          <h2 className="gold-text mb-3 font-serif text-2xl font-bold sm:text-3xl">{item.name}</h2>
          <PriceLarge item={item} />
        </div>
      </div>
    </div>
  );
}

function ItemCard({ item, priority, onClick }: { item: MenuItem; priority?: boolean; onClick?: () => void }) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const unavailable = item.available === false;

  useEffect(() => {
    if (imgRef.current && imgRef.current.complete) {
      setLoaded(true);
    }
  }, []);

  return (
    <article
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onClick?.(); }}
      className={
        "group gold-border relative flex cursor-pointer flex-col overflow-hidden rounded-2xl bg-card p-3 transition-transform hover:-translate-y-0.5 " +
        (unavailable ? "opacity-60 grayscale" : "")
      }
    >
      <div className="relative mb-3 aspect-square overflow-hidden rounded-xl bg-black/50">
        <div className="pointer-events-none absolute inset-0 z-0 m-auto h-3/4 w-3/4">
          <div className="gold-border h-full w-full overflow-hidden rounded-full bg-black/30 p-1">
            <img
              src="/logo.png"
              alt=""
              aria-hidden
              className="h-full w-full rounded-full object-cover scale-[1.15] opacity-[0.08]"
            />
          </div>
        </div>
        {!loaded && (
          <div
            aria-hidden
            className="absolute inset-0 z-10 animate-pulse"
            style={{
              background:
                "linear-gradient(110deg, rgba(212,175,55,0.06) 20%, rgba(212,175,55,0.16) 40%, rgba(212,175,55,0.06) 60%)",
              backgroundSize: "200% 100%",
            }}
          />
        )}
        <img
          ref={imgRef}
          src={item.image}
          alt={item.name}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
          className={
            "relative z-10 h-full w-full bg-black/60 object-contain transition-all duration-500 group-hover:scale-105 " +
            (loaded ? "opacity-100 blur-0 scale-100" : "opacity-0 blur-md scale-105")
          }
        />
        {unavailable && (
          <div className="absolute inset-x-0 top-2 mx-auto w-max rounded-full border border-primary/40 bg-black/80 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
            Bugun yo'q
          </div>
        )}
      </div>
      <h3 className="mb-2 truncate text-center font-serif text-base font-semibold text-foreground sm:text-lg">
        {item.name}
      </h3>
      <div className="mt-auto flex justify-center">
        <Price item={item} />
      </div>
    </article>
  );
}


function SectionHeading({ label, note }: { label: string; note?: string }) {
  return (
    <div className="mb-6 flex flex-col items-center">
      <div className="flex items-center gap-3">
        <span className="h-px w-10 bg-gradient-to-r from-transparent to-primary/60" />
        <div className="gold-border rounded-lg bg-black/50 px-6 py-2">
          <h2 className="gold-text font-serif text-2xl font-bold uppercase tracking-widest sm:text-3xl">
            {label}
          </h2>
        </div>
        <span className="h-px w-10 bg-gradient-to-l from-transparent to-primary/60" />
      </div>
      {note && <p className="mt-2 text-xs uppercase tracking-widest text-muted-foreground">{note}</p>}
    </div>
  );
}

function Logo() {
  return (
    <div className="gold-border relative z-10 h-32 w-32 rounded-full overflow-hidden shadow-2xl transition-transform duration-500 hover:scale-105">
      <img
        src="/logo.png"
        alt="OSIYO logotipi"
        loading="eager"
        decoding="async"
        className="h-full w-full object-cover scale-[1.12]"
      />
    </div>
  );
}

function MenuPage() {
  const { categories, restaurant } = useHydratedMenu();
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState(categories[0]?.id ?? "");
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const chipsContainerRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const isManualScrollRef = useRef(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories
      .map((c) => ({ ...c, items: c.items.filter((i) => i.name.toLowerCase().includes(q)) }))
      .filter((c) => c.items.length > 0);
  }, [query, categories]);

  const priorityIds = useMemo(() => {
    const ids: string[] = [];
    for (const cat of filtered) {
      for (const item of cat.items) {
        ids.push(item.id);
        if (ids.length >= 4) break;
      }
      if (ids.length >= 4) break;
    }
    return new Set(ids);
  }, [filtered]);

  useEffect(() => {
    if (!query.trim()) return;
    if (filtered.length === 0) return;
    const firstId = filtered[0].id;
    const t = setTimeout(() => {
      const el = document.getElementById(firstId);
      if (!el) return;
      setActiveId(firstId);
      const navHeight = navRef.current?.getBoundingClientRect().height ?? 0;
      const y = el.getBoundingClientRect().top + window.scrollY - navHeight - 16;
      isManualScrollRef.current = true;
      window.scrollTo({ top: y, behavior: "smooth" });
      setTimeout(() => { isManualScrollRef.current = false; }, 650);
    }, 250);
    return () => clearTimeout(t);
  }, [query, filtered]);


  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        if (isManualScrollRef.current) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveId(visible.target.id);
      },
      { rootMargin: "-20% 0px -40% 0px", threshold: 0 }
    );
    categories.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [categories]);

  useEffect(() => {
    const chip = chipRefs.current[activeId];
    const container = chipsContainerRef.current;
    if (!chip || !container) return;
    const containerRect = container.getBoundingClientRect();
    const chipRect = chip.getBoundingClientRect();
    const targetLeft =
      chipRect.left -
      containerRect.left +
      container.scrollLeft -
      containerRect.width / 2 +
      chipRect.width / 2;
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, [activeId]);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveId(id);
    const navHeight = navRef.current?.getBoundingClientRect().height ?? 0;
    const offset = navHeight + 16;
    const y = el.getBoundingClientRect().top + window.scrollY - offset;
    isManualScrollRef.current = true;
    window.scrollTo({ top: y, behavior: "smooth" });
    const reset = () => {
      isManualScrollRef.current = false;
    };
    const onScrollEnd = () => {
      reset();
      window.removeEventListener("scrollend", onScrollEnd);
    };
    window.addEventListener("scrollend", onScrollEnd);
    setTimeout(reset, 650);
  };

  return (
    <div className="min-h-screen">
      <header className="relative overflow-hidden px-4 pt-5 pb-5 text-center">
        <div className="pointer-events-none absolute inset-0 opacity-40" style={{
          background: "radial-gradient(circle at 50% 0%, rgba(212,175,55,0.18), transparent 60%)"
        }} />
        <div className="relative mx-auto flex max-w-5xl flex-col items-center gap-1">
          <Logo />
          <h1 className="gold-text font-serif text-4xl font-bold tracking-[0.2em] sm:text-6xl">{restaurant.name}</h1>
          <p className="mt-1 max-w-xs font-serif text-sm italic leading-snug tracking-wide text-muted-foreground sm:max-w-sm sm:text-base">
            {restaurant.slogan}
          </p>
          <div className="mt-1 flex items-center gap-2 text-primary/70">
            <span className="h-px w-10 bg-primary/50" />
            <span className="text-[10px] uppercase tracking-[0.4em]">Menyu</span>
            <span className="h-px w-10 bg-primary/50" />
          </div>
        </div>
      </header>

      <div ref={navRef} className="sticky top-0 z-30 border-y border-primary/20 bg-background/85 backdrop-blur-md">
        <div className="mx-auto max-w-5xl px-3 py-2.5">
          <div className="mb-2 flex items-center gap-2">
            <div className="gold-border relative flex-1 rounded-full bg-black/40">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/70" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Qidirish..."
                className="w-full rounded-full bg-transparent py-2 pl-9 pr-9 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              {query.trim() && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Qidiruvni tozalash"
                  className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-primary/70 transition-colors hover:bg-primary/10 hover:text-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
          <div ref={chipsContainerRef} className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categories.map((c) => {
              const active = c.id === activeId;
              return (
                <button
                  key={c.id}
                  ref={(el) => { chipRefs.current[c.id] = el; }}
                  onClick={() => scrollTo(c.id)}
                  className={
                    "shrink-0 rounded-full px-4 py-1.5 text-xs font-medium uppercase tracking-wider transition-all sm:text-sm " +
                    (active
                      ? "bg-primary text-primary-foreground shadow-[0_0_20px_-4px_rgba(212,175,55,0.55)]"
                      : "gold-border bg-black/40 text-foreground/80 hover:text-primary")
                  }
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-3 pb-16 pt-8 sm:px-5">
        {filtered.length === 0 ? (
          <div className="py-20 text-center">
            <p className="mb-2 text-lg font-medium text-foreground">Natija topilmadi</p>
            <p className="text-sm text-muted-foreground">Boshqa so‘z bilan qidirib ko‘ring.</p>
            <button
              onClick={() => setQuery("")}
              className="mt-4 rounded-full px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              style={{ background: "var(--gradient-gold)" }}
            >
              Qidiruvni tozalash
            </button>
          </div>
        ) : (
          filtered.map((cat) => (
            <section key={cat.id} id={cat.id} className="py-8">
              <SectionHeading label={cat.label} note={cat.note} />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                {cat.items.map((item) => (
                  <ItemCard key={item.id} item={item} priority={priorityIds.has(item.id)} onClick={() => setSelectedItem(item)} />
                ))}
              </div>
            </section>
          ))
        )}
      </main>

      <footer className="border-t border-primary/20 bg-black/50 px-4 py-8">
        <div className="mx-auto max-w-5xl text-center">
          <p className="mx-auto mb-4 max-w-sm font-serif text-sm italic tracking-wide text-muted-foreground">
            {restaurant.slogan}
          </p>
          <div className="mx-auto mb-4 flex items-center justify-center gap-3 text-primary/70">
            <span className="h-px w-12 bg-primary/50" />
            <span className="text-[10px] uppercase tracking-[0.4em]">Menyu</span>
            <span className="h-px w-12 bg-primary/50" />
          </div>
          <div className="grid gap-6 text-sm sm:grid-cols-3 sm:text-left">
            {restaurant.address?.trim() ? (
              restaurant.maps?.trim() ? (
                <a
                  href={restaurant.maps}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start justify-center gap-2 hover:text-primary sm:justify-start"
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{restaurant.address}
                </a>
              ) : (
                <p className="flex items-start justify-center gap-2 sm:justify-start">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{restaurant.address}
                </p>
              )
            ) : <div />}
            <div className="space-y-2">
              {restaurant.hours?.trim() && (
                <p className="flex items-center justify-center gap-2 sm:justify-start">
                  <Clock className="h-4 w-4 shrink-0 text-primary" />{restaurant.hours}
                </p>
              )}
              {restaurant.phone?.trim() && (
                <a href={`tel:${restaurant.phone.replace(/\s/g, "")}`} className="flex items-center justify-center gap-2 hover:text-primary sm:justify-start">
                  <Phone className="h-4 w-4 shrink-0 text-primary" />{restaurant.phone}
                </a>
              )}
            </div>
            {(restaurant.instagram?.trim() || restaurant.telegram?.trim()) ? (
              <div className="flex items-start justify-center gap-3 sm:justify-end">
                {restaurant.instagram?.trim() && (
                  <a href={restaurant.instagram} target="_blank" rel="noreferrer"
                    className="gold-border grid h-10 w-10 place-items-center rounded-full bg-black/50 text-primary hover:bg-primary hover:text-primary-foreground">
                    <Instagram className="h-4 w-4" />
                  </a>
                )}
                {restaurant.telegram?.trim() && (
                  <a href={restaurant.telegram} target="_blank" rel="noreferrer"
                    className="gold-border grid h-10 w-10 place-items-center rounded-full bg-black/50 text-primary hover:bg-primary hover:text-primary-foreground">
                    <Send className="h-4 w-4" />
                  </a>
                )}
              </div>
            ) : <div />}
          </div>
          <p className="mt-6 text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} OSIYO. Barcha huquqlar himoyalangan.
          </p>
        </div>
      </footer>

      {selectedItem && <ProductModal item={selectedItem} onClose={() => setSelectedItem(null)} />}
    </div>
  );
}
