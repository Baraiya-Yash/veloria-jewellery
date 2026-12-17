import { useState, useRef, useLayoutEffect, useEffect } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  categories,
  metals,
  gems,
  tones,
  initial,
  money,
  pieces,
  price,
  type Selection,
  type Piece,
} from "./catalog";
import {
  Photo,
  Frame,
  Configurator,
  useShop,
  Wish,
  jump,
  matches,
} from "./shop";
import { choreography } from "./scenes";

function Exhibition() {
  const { open } = useShop();
  return (
    <>
      <div id="eternal" className="headline">
        <small>01 / The Eternal Collection</small>
        <h2>
          Forever Begins <em>Here.</em>
        </h2>
        <i />
      </div>
      {pieces.slice(0, 3).map((p, i) => (
        <div className={"chapter ch" + i} key={p.id}>
          <div className="stageArt">
            <Photo s={initial(p)} />
          </div>
          <div className="caption">
            <small>Necklace · 0{i + 1} / 03</small>
            <h3>The {p.name}</h3>
            <p>{p.description}</p>
            <p>{[p.metals[0], ...p.stones].join(" · ")}</p>
            <strong>{money(p.price)}</strong>
            <div className="row">
              <button
                className="cta"
                onClick={() => open("Product", initial(p))}
              >
                Explore Product <ArrowRight />
              </button>
              <Wish id={p.id} />
            </div>
            <button
              className="line"
              onClick={() => open("Quick view", initial(p))}
            >
              View Details
            </button>
          </div>
        </div>
      ))}
      <div className="universe reel">
        <div className="still">
          <Frame file="solitaire" alt="Aurora diamond ring" />
          <Frame file="facet" alt="The round diamond in close-up" />
          <div className="ray" />
          <div className="verse">
            <small>02 / The Diamond Universe</small>
            <h2>
              A Thousand Reflections.
              <br />
              <em>One Eternal Light.</em>
            </h2>
            <p>
              We begin with the space beneath a stone. An open setting lets the
              light in from the sides.
            </p>
            <button
              className="line"
              onClick={() => open("Product", initial(pieces[3]))}
            >
              Explore Aurora ↗
            </button>
          </div>
        </div>
      </div>
      <div className="showroom" id="high">
        <div className="rail">
          <div className="track">
            {[1, 2, 3, 0].map((c, i) => (
              <div className={"room room" + c} key={c}>
                <div className="plate">
                  <Photo s={initial(pieces[c * 3])} />
                </div>
                <div>
                  <small>03 / High Jewellery · 0{i + 1}</small>
                  <h2>{categories[c]}</h2>
                  {pieces
                    .filter((p) => p.category === categories[c])
                    .map((p) => (
                      <button
                        className="itemLink"
                        key={p.id}
                        onClick={() => open("Product", initial(p))}
                      >
                        {p.name}
                        <ArrowRight />
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </div>
          <div className="railLine">
            <i />
          </div>
        </div>
      </div>
    </>
  );
}

function Tile({ p, s }: { p: Piece; s: Selection }) {
  const { open } = useShop();
  return (
    <div className="tile" data-key={p.id}>
      <button
        className="tilepic"
        aria-label={"View " + p.name}
        onClick={() => open("Product", s)}
      >
        <Photo s={s} />
        <Photo s={s} view={3} />
      </button>
      <Wish id={p.id} />
      <button className="title" onClick={() => open("Product", s)}>
        {p.name}
      </button>
      <div className="row">
        {money(price(s))}{" "}
        <button className="line" onClick={() => open("Quick view", s)}>
          Quick view
        </button>
      </div>
    </div>
  );
}
const blank = {
  category: "All Jewellery",
  stone: "",
  metal: "",
  query: "",
  min: "",
  max: "",
  sort: "",
};
function Browser() {
  const [f, set] = useState(blank),
    grid = useRef<HTMLDivElement>(null),
    positions = useRef(new Map<string, DOMRect>());
  function update(k: keyof typeof blank, v: string) {
    set({ ...f, [k]: v });
  }
  useLayoutEffect(() => {
    const next = new Map<string, DOMRect>();
    grid.current!.querySelectorAll<HTMLElement>(".tile").forEach((el) => {
      const key = el.dataset.key!,
        a = positions.current.get(key),
        b = new DOMRect(
          el.offsetLeft,
          el.offsetTop,
          el.offsetWidth,
          el.offsetHeight,
        );
      next.set(key, b);
      if (
        a &&
        !matchMedia("(prefers-reduced-motion:reduce)").matches &&
        !document.documentElement.classList.contains("frozen")
      )
        el.animate(
          [
            {
              transform:
                "translate(" +
                (a.left - b.left) +
                "px," +
                (a.top - b.top) +
                "px)",
            },
            { transform: "none" },
          ],
          { duration: 480, easing: "ease-out" },
        );
    });
    positions.current = next;
    ScrollTrigger.refresh();
  }, [f]);
  function selected(p: Piece) {
    const s = initial(p);
    if (p.id === "solitaire") {
      const q = f.query.toLowerCase();
      s.metal =
        f.metal ||
        metals.find((m) => q.includes(m.split(" ")[0].toLowerCase())) ||
        s.metal;
      s.stone =
        f.stone || p.stones.find((g) => q.includes(g.toLowerCase())) || s.stone;
    }
    return s;
  }
  const cost = (p: Piece) => price(selected(p));
  const items = pieces.filter(
    (p) =>
      (f.category === blank.category || p.category === f.category) &&
      (!f.stone ||
        (f.stone === "Gold" ? !p.stones.length : p.stones.includes(f.stone))) &&
      (!f.metal || p.metals.includes(f.metal)) &&
      matches(p, f.query) &&
      cost(p) >= Number(f.min) &&
      (!f.max || cost(p) <= Number(f.max)),
  );
  if (f.sort)
    items.sort((a, b) =>
      f.sort === "name"
        ? a.name.localeCompare(b.name)
        : (cost(a) - cost(b)) * (f.sort === "low" ? 1 : -1),
    );
  return (
    <div id="shop" className="paper pad">
      <small>04 / The boutique</small>
      <h2>All Jewellery</h2>
      <p>Fictional designs · Illustrative starting prices in USD</p>
      <div className="choices">
        {[blank.category, ...categories].map((n) => (
          <button
            key={n}
            aria-pressed={n === f.category}
            onClick={() =>
              set(n === blank.category ? blank : { ...f, category: n })
            }
          >
            {n}
          </button>
        ))}
      </div>
      <div className="choices">
        {[...gems, "Gold"].map((n) => (
          <button
            key={n}
            aria-pressed={n === f.stone}
            onClick={() => update("stone", f.stone === n ? "" : n)}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="filters">
        <input
          aria-label="Search collection"
          placeholder="Search jewellery"
          type="search"
          value={f.query}
          onChange={(e) => update("query", e.target.value)}
        />
        {(["min", "max"] as const).map((k) => (
          <input
            key={k}
            type="number"
            min="0"
            placeholder={k + " $"}
            aria-label={k + " price"}
            value={f[k]}
            onChange={(e) => update(k, e.target.value)}
          />
        ))}
        <select
          aria-label="Metal"
          value={f.metal}
          onChange={(e) => update("metal", e.target.value)}
        >
          <option value="">All metals</option>
          {metals.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <select
          aria-label="Sort"
          value={f.sort}
          onChange={(e) => update("sort", e.target.value)}
        >
          <option value="">Featured</option>
          <option value="low">Price ↑</option>
          <option value="high">Price ↓</option>
          <option value="name">Name</option>
        </select>
      </div>
      <div className="row">
        <span aria-live="polite">
          {items.length ? items.length + " pieces" : "No matching pieces"}
        </span>
        <button className="line" onClick={() => set(blank)}>
          Clear all filters
        </button>
      </div>
      <div className="results" ref={grid}>
        {items.map((p) => (
          <Tile s={selected(p)} p={p} key={p.id} />
        ))}
      </div>
    </div>
  );
}

const stages = [
  [
    "Inspiration",
    "A pencil line marks the curve of a band. A touch of gouache suggests where light might fall.",
  ],
  [
    "Form",
    "The line becomes a circle. We imagine a slender profile, with just enough gold to lead the eye to the stone.",
  ],
  [
    "Stone Selection",
    "A round silhouette echoes the shape of the band. Its facets break that symmetry into small flashes of light.",
  ],
  [
    "Setting",
    "Four points of gold reach up around the stone. Between them, the sides remain open.",
  ],
  [
    "The Final Creation",
    "One continuous curve. One point of light. The Aurora Solitaire.",
  ],
];
function Campaign() {
  const { open } = useShop();
  return (
    <>
      <div id="craft" className="headline">
        <small>06 / A fictional atelier</small>
        <h2>
          Every Detail.
          <br />
          <em>Every Eternity.</em>
        </h2>
      </div>
      <div className="atelier">
        {stages.map(([title, text], i) => (
          <div className="process" key={title}>
            <div className="craftArt">
              {i === 4 ? (
                <Photo s={initial(pieces[3])} />
              ) : (
                <Frame file="craft" cols={2} rows={2} index={i} alt={title} />
              )}
            </div>
            <div>
              <small>Stage 0{i + 1}</small>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </div>
        ))}
      </div>
      <div id="campaign" className="campaign reel">
        <div className="still">
          <Frame
            file="portrait"
            alt="Diamond drops against an emerald silk gown"
          />
          <div className="river" />
          <div className="verse">
            <small>07 / The Veloria campaign</small>
            <h2>
              Worn Like
              <br />
              <em>a Legacy.</em>
            </h2>
          </div>
        </div>
      </div>
      <div className="paper look pad">
        <div className="model">
          <Frame
            file="look"
            alt="Ivory silk with a laurel necklace, diamond drops, emerald ring and leaf bangle"
          />
          {[
            [0, 47, 51],
            [6, 69, 13],
            [4, 83, 46],
            [11, 48, 73],
          ].map(([i, x, y]) => (
            <button
              key={i}
              aria-label={pieces[i].name}
              className="spot"
              style={{ left: x + "%", top: y + "%" }}
              onClick={() => open("Quick view", initial(pieces[i]))}
            >
              <Plus />
            </button>
          ))}
        </div>
        <div>
          <small>Ivory / Evening</small>
          <h2>Shop the Look</h2>
          {[0, 6, 4, 11].map((i) => (
            <button
              key={i}
              className="itemLink"
              onClick={() => open("Quick view", initial(pieces[i]))}
            >
              {pieces[i].name}
              <ArrowRight />
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
const stories = [
  "Triangular facets turn a single point of light into a pattern of white and shadow.",
  "A wide rectangular face gives the green room to deepen.",
  "Crimson against rose gold brings a warmer note to the solitaire.",
  "A midnight blue centre holds its colour against a pale band.",
  "A soft glow travels across each curve as the earrings move.",
];
function Stones() {
  const [g, set] = useState(0),
    { open } = useShop();
  return (
    <div className="stones pad" style={{ backgroundColor: tones[g] }}>
      <div>
        <small>08 / Gemstone gallery</small>
        <div className="choices">
          {gems.map((n, i) => (
            <button key={n} aria-pressed={g === i} onClick={() => set(i)}>
              {n}
            </button>
          ))}
        </div>
        <div key={g} className="story">
          <h2>{gems[g]}</h2>
          <p>{stories[g]}</p>
          {pieces
            .filter((p) => p.stones.includes(gems[g]))
            .map((p) => (
              <button
                className="itemLink"
                key={p.id}
                onClick={() =>
                  open("Product", {
                    ...initial(p),
                    ...(p.id === "solitaire"
                      ? {
                          stone: gems[g],
                          metal: metals[g === 2 ? 1 : g === 3 ? 2 : 0],
                        }
                      : {}),
                  })
                }
              >
                {p.name}
                <ArrowRight />
              </button>
            ))}
        </div>
      </div>
      <div className="gemArt" key={"art" + g}>
        {g ? (
          <Frame file="stones" index={g - 1} cols={2} rows={2} alt={gems[g]} />
        ) : (
          <Frame file="facet" alt="Diamond" />
        )}
      </div>
    </div>
  );
}
function Finale() {
  const [done, set] = useState(false),
    { open } = useShop();
  return (
    <>
      <div className="finale reel">
        <div className="still">
          <div className="coffer">
            {[0, 1, 2].map((i) => (
              <Frame
                key={i}
                file="box"
                index={i}
                cols={3}
                alt={i === 2 ? "Aurora in an open velvet box" : ""}
              />
            ))}
            <div className="ray" />
            <i />
          </div>
          <div className="last">
            <h2>
              Some Things Are
              <br />
              Meant to Last <em>Forever.</em>
            </h2>
            <button className="cta" onClick={() => jump("shop")}>
              Discover Your Eternity <ArrowRight />
            </button>
          </div>
        </div>
      </div>
      <div role="contentinfo" className="base pad">
        <div className="word">VELORIA</div>
        <div className="columns">
          <div>
            <h3>Elegance Beyond Time.</h3>
            <p>
              © {new Date().getFullYear()} WebNexus · Fictional portfolio
              concept. All prices are illustrative. No orders are placed.
            </p>
          </div>
          <div>
            {[
              ["Collections", "shop"],
              ["High Jewellery", "high"],
              ["Craftsmanship", "craft"],
              ["Studio", "studio"],
            ].map(([n, id]) => (
              <button key={n} onClick={() => jump(id)}>
                {n}
              </button>
            ))}
            <button onClick={() => open("Jewellery Care")}>
              Jewellery Care
            </button>
            <button onClick={() => open("Contact")}>Contact</button>
          </div>
          <div>
            <small>Newsletter demo</small>
            {done ? (
              <p>Preview complete. No email was saved.</p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  set(true);
                }}
              >
                <input
                  aria-label="Demo email"
                  type="email"
                  required
                  autoComplete="off"
                  placeholder="name@example.com"
                />
                <button className="line">Preview signup →</button>
              </form>
            )}
            <p>Social previews only · Instagram / Pinterest</p>
          </div>
        </div>
      </div>
    </>
  );
}
export function Journey({ paused }: { paused: boolean }) {
  useLayoutEffect(() => (paused ? undefined : choreography()), [paused]);
  useEffect(() => {
    const ro = new ResizeObserver(() => ScrollTrigger.refresh());
    ro.observe(document.querySelector(".results")!);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="boutique journey">
      <Exhibition />
      <Browser />
      <div id="studio" className="pad">
        <small>05 / Customisation studio</small>
        <h2>
          Make Eternity <em>Yours.</em>
        </h2>
        <Configurator studio selection={initial(pieces[3])} />
      </div>
      <Campaign />
      <Stones />
      <Finale />
    </div>
  );
}
