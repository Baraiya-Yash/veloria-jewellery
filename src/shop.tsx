import {
  createContext,
  useContext,
  useState,
  useRef,
  useLayoutEffect,
  useEffect,
  type ReactNode,
} from "react";
import {
  Heart,
  Search,
  ShoppingBag,
  X,
  Menu,
  Plus,
  Minus,
  Expand,
  ArrowRight,
} from "lucide-react";
import {
  asset,
  pieces,
  initial,
  price,
  identity,
  valid,
  product,
  metals,
  gems,
  tones,
  money,
  care,
  type Piece,
  type Selection,
  type Item,
} from "./catalog";

export function jump(id: string) {
  const target = document.getElementById(id)!;
  target.scrollIntoView({
    behavior:
      matchMedia("(prefers-reduced-motion:reduce)").matches ||
      document.documentElement.classList.contains("frozen")
        ? "instant"
        : "smooth",
  });
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
}
const routes = {
  Collections: "shop",
  "High Jewellery": "eternal",
  "Our Heritage": "campaign",
  Craftsmanship: "craft",
};
type Screen =
  | "Menu"
  | "Search"
  | "Wishlist"
  | "Shopping Bag"
  | "Product"
  | "Quick view"
  | "Checkout"
  | "Confirmation"
  | "Jewellery Care"
  | "Contact";
type View = { screen: Screen; selection?: Selection & { qty?: number } };
function stored<T>(name: string, fallback: T, check: (v: T) => boolean) {
  const [data, set] = useState<T>(() => {
    try {
      const d = JSON.parse(localStorage.getItem(name) || "null");
      if (Array.isArray(d) && check(d as T)) return d as T;
    } catch {}
    return fallback;
  });
  useEffect(() => {
    try {
      localStorage.setItem(name, JSON.stringify(data));
    } catch {}
  }, [data, name]);
  return [data, set] as const;
}
function useStore() {
  const [saved, save] = stored<string[]>("veloria.saved", [], (a) =>
    a.every((id) => !!product(id)),
  );
  const [bag, set] = stored<Item[]>("veloria.bag", [], (a) => a.every(valid));
  const [view, show] = useState<View>();
  function open(screen?: Screen, selection?: Selection & { qty?: number }) {
    show(screen ? { screen, selection } : undefined);
    const hash = screen === "Product" ? "#piece/" + selection!.id : "";
    if (hash || location.hash.startsWith("#piece/"))
      history.replaceState(
        null,
        "",
        location.pathname + location.search + hash,
      );
  }
  function add(s: Item) {
    set((old) =>
      old.some((i) => identity(i) === identity(s))
        ? old.map((i) =>
            identity(i) === identity(s) ? { ...i, qty: i.qty + s.qty } : i,
          )
        : [...old, s],
    );
    open("Shopping Bag");
  }
  function navigate(id: string) {
    open();
    requestAnimationFrame(() => jump(id));
  }
  return { saved, save, bag, set, open, view, add, navigate };
}
const Store = createContext<ReturnType<typeof useStore>>(null!);
export const useShop = () => useContext(Store);
export function Boutique({ children }: { children: ReactNode }) {
  const store = useStore();
  const { open, view } = store;
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    function route() {
      const p = product(location.hash.split("#piece/")[1]);
      if (p) open("Product", initial(p));
    }
    route();
    window.addEventListener("hashchange", route);
    return () => window.removeEventListener("hashchange", route);
  }, []);
  useLayoutEffect(() => {
    const d = ref.current!;
    if (view) {
      if (!d.open) d.showModal();
      d.scrollTop = 0;
      d.querySelector<HTMLElement>(
        view.screen === "Search" ? "input" : ".close",
      )?.focus({ preventScroll: true });
    } else d.close();
  }, [view]);
  return (
    <Store.Provider value={store}>
      {children}
      <dialog
        className={
          "drawer boutique " + (view?.screen === "Product" ? "wide" : "")
        }
        aria-label={view?.screen}
        ref={ref}
        data-lenis-prevent
        onCancel={() => open()}
        onClick={(e) => {
          if (e.target === ref.current) open();
        }}
      >
        {view && (
          <div key={view.screen + view.selection?.id} className="sheet">
            <button className="close" aria-label="Close" onClick={() => open()}>
              <X />
            </button>
            <small>Veloria · Portfolio demonstration</small>
            {view.selection ? (
              <Configurator
                selection={view.selection}
                quick={view.screen === "Quick view"}
              />
            ) : (
              <Panel screen={view.screen} />
            )}
          </div>
        )}
      </dialog>
    </Store.Provider>
  );
}
function Links() {
  const { navigate } = useShop();
  return (
    <>
      {Object.entries(routes).map(([title, id]) => (
        <button key={id} className="line" onClick={() => navigate(id)}>
          {title}
        </button>
      ))}
    </>
  );
}
export function Navigation({ go }: { go: (end: boolean) => void }) {
  const { saved, bag, open } = useShop();
  return (
    <header className="fixed top-0 inset-x-0 flex items-center justify-between">
      <button className="hamb" aria-label="Menu" onClick={() => open("Menu")}>
        <Menu />
      </button>
      <button className="logo" onClick={() => go(false)}>
        VELORIA
      </button>
      <nav className="flex">
        <Links />
      </nav>
      <div className="tools flex">
        {(["Search", "Wishlist", "Shopping Bag"] as const).map((n, i) => {
          const Icon = [Search, Heart, ShoppingBag][i],
            count = [0, saved.length, bag.reduce((a, b) => a + b.qty, 0)][i];
          return (
            <button
              key={n}
              className="relative"
              aria-label={n}
              onClick={() => open(n)}
            >
              <Icon />
              {count > 0 && <sup key={count}>{count}</sup>}
            </button>
          );
        })}
      </div>
    </header>
  );
}
export function Wish({ id }: { id: string }) {
  const { saved, save } = useShop(),
    on = saved.includes(id);
  return (
    <button
      className="wish"
      aria-label={"Save " + product(id).name}
      aria-pressed={on}
      onClick={() => save(on ? saved.filter((n) => n !== id) : [...saved, id])}
    >
      <Heart fill={on ? "currentColor" : "none"} />
    </button>
  );
}
export function Frame({
  file,
  index = 0,
  cols = 1,
  rows = 1,
  alt = "",
  eager = false,
}: {
  file: string;
  index?: number;
  cols?: number;
  rows?: number;
  alt?: string;
  eager?: boolean;
}) {
  return (
    <span className={"frame photo-" + file}>
      <img
        loading={eager ? "eager" : "lazy"}
        alt={alt}
        src={asset(file + ".webp")}
        srcSet={
          cols === 1 &&
          !["neck", "macro", "facet", "portrait", "look"].includes(file)
            ? asset(file + "-640.webp") +
              " 640w, " +
              asset(file + ".webp") +
              " 1254w"
            : undefined
        }
        sizes="(max-width:760px) 94vw, 50vw"
        style={{
          width: cols * 100 + "%",
          height: rows * 100 + "%",
          left: -(index % cols) * 100 + "%",
          top: -Math.floor(index / cols) * 100 + "%",
        }}
      />
    </span>
  );
}
export function Photo({ s, view = 0 }: { s: Selection; view?: number }) {
  const p = product(s.id),
    alt = [s.metal, s.stone, p.name].join(" ");
  const index = ["infinity", "pearl", "hoops", "tennis"].indexOf(s.id);
  const variant =
    s.id === "solitaire" && (s.stone !== "Diamond" || s.metal !== metals[0]);
  return (
    <span className={"photo v" + view + " id-" + s.id}>
      {variant ? (
        <Frame
          file="studio"
          cols={4}
          rows={3}
          index={metals.indexOf(s.metal) * 4 + gems.indexOf(s.stone)}
          alt={alt}
        />
      ) : view === 2 && ["neck", "solitaire"].includes(s.id) ? (
        <Frame file={s.id === "neck" ? "macro" : "facet"} alt={alt} />
      ) : view === 3 ? (
        <Frame
          file={"side" + Math.floor(pieces.indexOf(p) / 4)}
          cols={2}
          rows={2}
          index={pieces.indexOf(p) % 4}
          alt={alt + " · angled study"}
        />
      ) : index >= 0 ? (
        <Frame file="smallpieces" cols={2} rows={2} index={index} alt={alt} />
      ) : (
        <Frame file={s.id} alt={alt} />
      )}
    </span>
  );
}
function Quantity({
  value,
  update,
}: {
  value: number;
  update: (q: number) => void;
}) {
  return (
    <div className="quantity">
      <button
        type="button"
        disabled={value <= 1}
        aria-label="Decrease quantity"
        onClick={() => update(value - 1)}
      >
        <Minus />
      </button>
      {value}
      <button
        type="button"
        aria-label="Increase quantity"
        onClick={() => update(value + 1)}
      >
        <Plus />
      </button>
    </div>
  );
}
function Gallery({ s }: { s: Selection }) {
  const [v, select] = useState(0),
    [zoom, setZoom] = useState(false);
  const full = useRef<HTMLDialogElement>(null);
  const views = ["Front", "Detail", "Close-up"];
  if (s.id !== "solitaire" || (s.metal === metals[0] && s.stone === "Diamond"))
    views.push("Side");
  const controls = (
    <div className="choices">
      {views.map((n, i) => (
        <button
          key={n}
          aria-pressed={v === i}
          onClick={() => {
            select(i);
            setZoom(false);
          }}
        >
          {n}
        </button>
      ))}
    </div>
  );
  return (
    <div className="viewer">
      <button
        className="lens"
        aria-label="Fullscreen image"
        onPointerMove={(e) => {
          const b = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty(
            "--x",
            ((e.clientX - b.x) / b.width) * 100 + "%",
          );
        }}
        onClick={() => full.current!.showModal()}
      >
        <Photo s={s} view={v} />
        <Expand />
      </button>
      {controls}
      <dialog
        ref={full}
        className="enlarge"
        aria-label="Image gallery"
        onCancel={(e) => e.stopPropagation()}
        data-lenis-prevent
      >
        <button
          className="close"
          aria-label="Close gallery"
          onClick={() => full.current!.close()}
        >
          <X />
        </button>
        <button
          className={"zoomView " + (zoom ? "magnified" : "")}
          aria-label={zoom ? "Zoom out" : "Zoom in"}
          onClick={() => setZoom(!zoom)}
          onPointerMove={(e) => {
            const b = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty(
              "--origin",
              [
                ((e.clientX - b.x) / b.width) * 100 + "%",
                ((e.clientY - b.y) / b.height) * 100 + "%",
              ].join(" "),
            );
          }}
        >
          <Photo s={s} view={v} />
        </button>
        {controls}
        <p>Tap image to zoom</p>
      </dialog>
    </div>
  );
}
export function Configurator({
  selection,
  quick = false,
  studio = false,
}: {
  selection: Selection & { qty?: number };
  quick?: boolean;
  studio?: boolean;
}) {
  const [s, choose] = useState(selection),
    [qty, count] = useState(selection.qty ?? 1),
    { add, open } = useShop(),
    p = product(s.id);
  function options(
    label: string,
    k: "stone" | "metal" | "size",
    values: string[],
  ) {
    return (
      <fieldset>
        <legend>
          {label} · {s[k]}
        </legend>
        <div className="choices">
          {values.map((value) => (
            <button
              key={value}
              aria-pressed={value === s[k]}
              onClick={() => choose({ ...s, [k]: value })}
            >
              {value}
            </button>
          ))}
        </div>
      </fieldset>
    );
  }
  return (
    <div className={"config " + (quick ? "compact" : "")}>
      <div
        className="glass"
        style={{ backgroundColor: tones[gems.indexOf(s.stone)] }}
      >
        <Gallery key={s.metal + s.stone} s={s} />
      </div>
      <div>
        <small>{quick ? "Quick view" : p.category} · Illustrative USD</small>
        <h3>{p.name}</h3>
        <p>{p.description}</p>
        {options("Metal", "metal", p.metals)}
        {p.id === "solitaire"
          ? options("Gemstone", "stone", p.stones)
          : s.stone && <p>{s.stone}</p>}
        {!!p.sizes.length && (
          <>
            {options(
              p.category === "Rings" ? "Demo ring size" : "Demo bracelet size",
              "size",
              p.sizes,
            )}
            <details>
              <summary>Size guide</summary>
              <p>
                {p.category === "Rings"
                  ? "Illustrative inside diameters for sizes 5–9, respectively, are 15.7, 16.5, 17.3, 18.1 and 18.9 mm."
                  : "Demo wrist circumferences · S 15 cm · M 17 cm · L 19 cm."}{" "}
                Preview only. Sizes do not change the image.
              </p>
            </details>
          </>
        )}
        <div className="row">
          <Quantity value={qty} update={count} />
          <strong aria-live="polite" key={price(s) * qty}>
            {money(price(s) * qty)}
          </strong>
        </div>
        <div className="row">
          <button className="cta" onClick={() => add({ ...s, qty })}>
            Add to Bag <ShoppingBag />
          </button>
          <Wish id={s.id} />
        </div>
        {quick ? (
          <button
            className="line"
            onClick={() => open("Product", { ...s, qty })}
          >
            View Details
          </button>
        ) : (
          !studio && (
            <>
              <details>
                <summary>Jewellery care</summary>
                <p>{care}</p>
              </details>
              <details>
                <summary>Design notes</summary>
                <p>
                  Fictional design study. The imagery illustrates the concept
                  and may vary between views.
                </p>
              </details>
              <h4>Related jewellery</h4>
              {pieces
                .filter((r) => r.category === p.category && r !== p)
                .map((r) => (
                  <button
                    className="related"
                    key={r.id}
                    onClick={() => open("Product", initial(r))}
                  >
                    {r.name} ↗
                  </button>
                ))}
            </>
          )
        )}
      </div>
    </div>
  );
}
function Panel({ screen }: { screen: Screen }) {
  const { bag, set, saved, open, navigate } = useShop(),
    [query, search] = useState("");
  const list = pieces.filter((p) =>
    screen === "Wishlist" ? saved.includes(p.id) : matches(p, query),
  );
  const checkout = screen === "Checkout";
  const browse = (
    <button className="cta" onClick={() => navigate("shop")}>
      Explore jewellery <ArrowRight />
    </button>
  );
  return (
    <>
      <h2>{screen}</h2>
      {screen === "Menu" && (
        <div className="menu flex flex-col items-start gap-6">
          <Links />
          <button onClick={() => navigate("studio")}>Customisation</button>
          <button onClick={() => open("Wishlist")}>
            Wishlist ({saved.length})
          </button>
        </div>
      )}
      {screen === "Jewellery Care" && <p>{care}</p>}
      {screen === "Contact" && (
        <p>
          VELORIA is a fictional house created for the WebNexus portfolio. There
          is no customer service or appointment booking in this demonstration.
        </p>
      )}
      {screen === "Search" && (
        <input
          type="text"
          inputMode="search"
          aria-label="Search jewellery"
          value={query}
          placeholder="Try emerald or hoops"
          onChange={(e) => search(e.target.value)}
        />
      )}
      {(screen === "Search" || screen === "Wishlist") && (
        <>
          {!list.length && (
            <>
              <p>
                {screen === "Search"
                  ? "No matching pieces. Try another search."
                  : "Your wishlist is empty. Tap a heart to keep a piece here."}
              </p>
              {browse}
            </>
          )}
          {list.map((p) => (
            <div className="entry" key={p.id}>
              <Photo s={initial(p)} />
              <div>
                <button onClick={() => open("Product", initial(p))}>
                  {p.name}
                </button>
                <p>{money(p.price)}</p>
                <button
                  className="line"
                  onClick={() => open("Quick view", initial(p))}
                >
                  {screen === "Search" ? "Quick view" : "Choose & add to bag"}
                </button>
              </div>
              <Wish id={p.id} />
            </div>
          ))}
        </>
      )}
      {(checkout || screen === "Shopping Bag") &&
        (bag.length ? (
          <>
            {bag.map((i) => (
              <div className="entry" key={identity(i)}>
                <Photo s={i} />
                <div>
                  <h4>{product(i.id).name}</h4>
                  <p>
                    {[i.metal, i.stone, i.size && "Size " + i.size]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {checkout ? (
                    "Qty " + i.qty
                  ) : (
                    <Quantity
                      value={i.qty}
                      update={(qty) =>
                        set(bag.map((j) => (i === j ? { ...i, qty } : j)))
                      }
                    />
                  )}
                </div>
                <div>
                  {money(price(i) * i.qty)}
                  {!checkout && (
                    <button
                      className="remove"
                      onClick={() => set(bag.filter((j) => i !== j))}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
            <div className="row">
              Subtotal{" "}
              <strong>
                {money(bag.reduce((a, i) => a + i.qty * price(i), 0))}
              </strong>
            </div>
            {checkout ? (
              <form
                autoComplete="off"
                onSubmit={(e) => {
                  e.preventDefault();
                  set([]);
                  open("Confirmation");
                }}
              >
                <p>Demo shipping · Complimentary</p>
                <p>
                  Use fictional details only. No payment, shipment or real
                  order. Your information stays on this form.
                </p>
                {[
                  "Name",
                  "Email",
                  "Street address",
                  "City",
                  "Postal code",
                  "Country",
                ].map((label) => (
                  <label key={label}>
                    {label}
                    <input
                      required
                      type={label === "Email" ? "email" : "text"}
                      pattern={label === "Email" ? undefined : ".*\\S.*"}
                      autoComplete="off"
                    />
                  </label>
                ))}
                <button className="cta">Confirm demo order</button>
                <button
                  type="button"
                  className="related"
                  onClick={() => open("Shopping Bag")}
                >
                  Back to bag
                </button>
              </form>
            ) : (
              <button className="cta" onClick={() => open("Checkout")}>
                Demo checkout <ArrowRight />
              </button>
            )}
          </>
        ) : (
          <>
            <p>Your bag is empty.</p>
            {browse}
          </>
        ))}
      {screen === "Confirmation" && (
        <>
          <p>
            Demonstration complete. No order has been placed or payment taken.
          </p>
          {browse}
        </>
      )}
    </>
  );
}
export const matches = (p: Piece, q: string) =>
  q
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((w) =>
      [p.name, p.category, ...p.stones, ...p.metals]
        .join(" ")
        .toLowerCase()
        .includes(w),
    );
