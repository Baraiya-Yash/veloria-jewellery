import { useState, useRef, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  ArrowDown,
  ArrowUp,
  Pause,
  Play,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { asset } from "./catalog";
import { Boutique, Navigation, jump } from "./shop";
import { Journey } from "./journey";
import { exhibition } from "./motion";
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource/manrope/latin-400.css";
import "@fontsource/manrope/latin-600.css";
import "lenis/dist/lenis.css";
import "./style.css";

import "./boutique.css";
function Jewel({ explore }: { explore: () => void }) {
  return (
    <div className="camera">
      <button
        className="piece"
        onClick={explore}
        aria-label="Explore the Eternal Necklace"
      >
        <img
          className="block w-full"
          fetchPriority="high"
          src={asset("neck.webp")}
          alt="Gold laurel necklace with marquise diamonds and a double halo pear-shaped pendant"
        />
        <span className="shine" />
        <i />
        <i />
        <i />
      </button>
    </div>
  );
}
function App() {
  const control = useRef<ReturnType<typeof exhibition> | null>(null);
  const [paused, pause] = useState(false);
  const [end, setEnd] = useState(false);
  useLayoutEffect(() => {
    const scene = exhibition(setEnd);
    control.current = scene;
    return scene.destroy;
  }, []);
  const go = (end: boolean) => control.current?.go(end);
  return (
    <>
      <Boutique>
        <Navigation go={go} />
        <main>
          <div className="stage">
            <div className="opening" inert={end}>
              <div className="silk" />
              <Jewel explore={() => go(true)} />
              <article>
                <small className="eyebrow">
                  The Eternal Collection <span>— 01</span>
                </small>
                <h1>
                  <span>
                    <b>Crafted to</b>
                  </span>{" "}
                  <span>
                    <b>
                      Outlive <em>Time.</em>
                    </b>
                  </span>
                </h1>
                <p>
                  Discover a world of extraordinary jewellery, where timeless
                  artistry meets modern elegance.
                </p>
                <div className="actions flex items-center">
                  <button className="cta" onClick={() => jump("eternal")}>
                    Explore the Collection <ArrowRight />
                  </button>
                  <button
                    className="secondary line"
                    onClick={() => jump("craft")}
                  >
                    Discover VELORIA
                  </button>
                </div>
              </article>
            </div>
            <div className="detail" inert={!end}>
              <img
                className="absolute inset-0 w-full h-full object-cover"
                src={asset("macro.webp")}
                fetchPriority="low"
                alt="Close-up of the diamond facets and pavé setting"
              />
              <article>
                <small className="eyebrow">Veloria High Jewellery</small>
                <h2>
                  Elegance
                  <br />
                  <em>Beyond Time.</em>
                </h2>
                <p>
                  Gold traces the curve of a leaf. Diamonds catch the light
                  between its veins.
                </p>
                <button
                  className="secondary line mt-8"
                  onClick={() => go(false)}
                >
                  Return to the necklace
                </button>
              </article>
            </div>
            <svg width="0" height="0" aria-hidden>
              <defs>
                <clipPath id="flow" clipPathUnits="objectBoundingBox">
                  <path d="M0 .35 C.3 1 .65 -.3 1 .38 L1 .68 C.6 .16 .4 1.28 0 .6Z" />
                </clipPath>
              </defs>
            </svg>
            <div className="metal" />
            <footer className="absolute flex justify-between items-center">
              <button
                className="play flex items-center gap-3"
                aria-label={paused ? "Play motion" : "Pause motion"}
                onClick={() => {
                  control.current?.freeze(!paused);
                  pause(!paused);
                }}
              >
                {paused ? <Play /> : <Pause />}
                <span>{paused ? "Play" : "Pause"} motion</span>
              </button>
              <button
                className="scroll flex flex-col items-center gap-2"
                onClick={() => go(!end)}
              >
                {end ? "Back to top" : "Scroll to explore"}
                {end ? <ArrowUp /> : <ArrowDown />}
              </button>
              <div className="chapters flex items-center">
                <span>0{end ? 2 : 1}</span>
                <div>
                  <i />
                </div>
                02
                <button
                  disabled={!end}
                  aria-label="Previous chapter"
                  onClick={() => go(false)}
                >
                  <ChevronLeft />
                </button>
                <button
                  disabled={end}
                  aria-label="Next chapter"
                  onClick={() => go(true)}
                >
                  <ChevronRight />
                </button>
              </div>
            </footer>
          </div>
        </main>
        <Journey paused={paused} />
      </Boutique>
      <div className="cursor" aria-hidden>
        Explore
      </div>
      <div className="intro" aria-hidden>
        <img width="74" src={asset("mark.svg")} alt="" />
        <div />
        <span className="logo">VELORIA</span>
      </div>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
