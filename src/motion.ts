import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
gsap.registerPlugin(ScrollTrigger);

export function exhibition(change: (end: boolean) => void) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer:fine)").matches;
  const lenis = reduced ? null : new Lenis({ autoRaf: true, lerp: 0.105 });
  lenis?.on("scroll", ScrollTrigger.update);
  const events = new AbortController();
  const { signal } = events;
  let frozen = false;
  let film: gsap.core.Timeline;
  let idle: gsap.core.Timeline;
  let intro: gsap.core.Timeline;
  const root = document.documentElement;
  const stage = document.querySelector<HTMLElement>(".stage")!;
  const piece = document.querySelector<HTMLElement>(".piece")!;
  const cta = document.querySelector<HTMLElement>(".actions .cta")!;
  const ctx = gsap.context(() => {
    let seen = !!scrollY;
    try {
      seen ||= !!sessionStorage.getItem("veloria");
      sessionStorage.setItem("veloria", "1");
    } catch {}
    intro = gsap.timeline({ defaults: { ease: "power3.out" } });
    if (!seen && !reduced) {
      intro
        .set(".intro", { display: "flex" })
        .from(".intro div", { scaleX: 0, duration: 0.45 })
        .from(
          ".intro img",
          { clipPath: "inset(100% 0 0)", duration: 0.5 },
          0.12,
        )
        .from(".intro span", { opacity: 0, letterSpacing: ".38em" }, 0.24)
        .to(
          ".intro span",
          { backgroundPosition: "0% 50%", duration: 0.72 },
          0.38,
        )
        .to(
          ".intro",
          {
            clipPath: "inset(0% 0% 100% 0%)",
            duration: 0.76,
            ease: "power3.inOut",
          },
          0.94,
        )
        .set(".intro", { display: "none" });
    }
    if (!reduced) {
      const start = seen ? 0 : 1.15;
      intro
        .from(".piece", { opacity: 0, yPercent: -9, duration: 1.25 }, start)
        .from(
          "h1 b",
          { yPercent: 112, duration: 0.95, stagger: 0.12 },
          start + 0.1,
        )
        .from(
          "header, .opening small,.opening p,.actions,footer",
          { opacity: 0, y: 12, stagger: 0.08, duration: 0.68 },
          start + 0.08,
        );
    }
    const skip = () => intro.progress(1);
    for (const name of ["pointerdown", "keydown", "wheel", "touchstart"])
      window.addEventListener(name, skip, {
        signal,
        once: true,
        passive: true,
      });
    idle = gsap
      .timeline({
        repeat: -1,
        yoyo: true,
        paused: reduced,
        defaults: { ease: "sine.inOut" },
      })
      .to(".piece", { y: 7, rotation: 0.45, duration: 5 }, 0)
      .to(".silk", { scale: 1.035, duration: 6 }, 0)
      .to(".shine", { backgroundPosition: "0% 50%", duration: 5 }, 0)
      .fromTo(
        ".piece i",
        { opacity: 0, scale: 0.2 },
        {
          opacity: 0.87,
          scale: 1,
          duration: 0.9,
          yoyo: true,
          repeat: 1,
          stagger: 1.7,
        },
        0.3,
      );
    film = gsap
      .timeline({ paused: true, defaults: { ease: "none" } })
      .to(".opening article", { opacity: 0, duration: 0.32 }, 0)
      .to("h1 span:last-child", { xPercent: 12, duration: 0.38 }, 0)
      .to(
        ".camera",
        {
          scale: 4.3,
          y: () =>
            stage.clientHeight * 0.48 -
            piece.parentElement!.offsetTop -
            piece.offsetHeight * 0.82,
          duration: 0.78,
          ease: "power2.in",
        },
        0,
      )
      .to(".opening", { opacity: 0, duration: 0.26 }, 0.45)
      .fromTo(
        ".detail",
        {
          clipPath: () =>
            innerWidth <= 900
              ? "circle(0% at 50% 44%)"
              : "circle(0% at 73% 50%)",
        },
        {
          clipPath: () =>
            innerWidth <= 900
              ? "circle(115% at 50% 44%)"
              : "circle(115% at 73% 50%)",
          duration: 0.45,
        },
        0.39,
      )
      .fromTo(
        ".detail img",
        { scale: 1.28 },
        { scale: 1, duration: 0.58 },
        0.42,
      )
      .fromTo(
        ".metal",
        { yPercent: 85 },
        { yPercent: -90, duration: 0.55 },
        0.31,
      )
      .fromTo(
        ".detail article",
        { opacity: 0 },
        { opacity: 1, duration: 0.24 },
        0.76,
      )
      .fromTo(".detail h2", { y: 35 }, { y: 0, duration: 0.24 }, 0.76)
      .to(".chapters i", { scaleX: 1, duration: 1 }, 0);
    function render(p: number) {
      const end = p >= 0.6;
      change(end);
      root.classList.toggle("scrolled", p > 0.05);
      root.classList.toggle("zoom", p > 0.15);
      film.progress(reduced || frozen ? Number(end) : p);
      idle.paused(reduced || frozen || end);
    }
    ScrollTrigger.create({
      trigger: "main",
      start: "top top",
      end: "bottom bottom",
      onUpdate: (s) => render(s.progress),
      onRefresh: (s) => {
        film.progress(0).invalidate();
        render(s.progress);
      },
    });
    if (!reduced && fine) {
      const move = (el: string | HTMLElement, key: string) =>
        gsap.quickTo(el, key, { duration: 0.55, ease: "power2.out" });
      const x = move(".piece", "x"),
        bg = move(".silk", "x"),
        light = move(".shine", "--light"),
        cx = move(".cursor", "x"),
        cy = move(".cursor", "y"),
        mx = move(cta, "x"),
        my = move(cta, "y");
      window.addEventListener(
        "pointermove",
        (e) => {
          if (frozen || root.classList.contains("zoom")) return;
          const fraction = e.clientX / innerWidth - 0.5;
          x(fraction * 16);
          bg(-fraction * 10);
          light(fraction * 120 + 36);
          cx(e.clientX);
          cy(e.clientY);
          if (e.target instanceof Node && cta.contains(e.target)) {
            const r = cta.getBoundingClientRect();
            mx((e.clientX - r.left - r.width / 2) * 0.06);
            my((e.clientY - r.top - r.height / 2) * 0.15);
          } else {
            mx(0);
            my(0);
          }
        },
        { signal },
      );
    }
  });
  return {
    go(end: boolean) {
      const top = end
        ? stage.parentElement!.offsetHeight - stage.offsetHeight
        : 0;
      if (lenis)
        lenis.scrollTo(top, {
          duration: 1.65,
          easing: (t) => t * t * (3 - 2 * t),
          immediate: frozen,
        });
      else window.scrollTo(0, top);
    },
    freeze(value: boolean) {
      frozen = value;
      root.classList.toggle("frozen", value);
      intro.progress(1);
      ScrollTrigger.refresh();
    },
    destroy() {
      events.abort();
      lenis?.destroy();
      ctx.revert();
      root.classList.remove("zoom", "scrolled", "frozen");
    },
  };
}
