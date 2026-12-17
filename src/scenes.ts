import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

export function choreography() {
  const mm = gsap.matchMedia();
  mm.add(
    "(prefers-reduced-motion:no-preference) and (min-height:600px)",
    () => {
      const reel = (trigger: string) =>
        gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        });
      gsap.from(".headline i", {
        scaleX: 0,
        scrollTrigger: {
          trigger: "#eternal",
          start: "top 89%",
          end: "bottom 78%",
          scrub: true,
        },
      });
      gsap.utils.toArray<HTMLElement>(".chapter").forEach((el, i) => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
        tl.fromTo(
          el.querySelector(".stageArt"),
          { clipPath: "polygon(50% 38%,62% 50%,50% 62%,38% 50%)" },
          {
            clipPath: "polygon(50% -55%,155% 50%,50% 155%,-55% 50%)",
            duration: 0.39,
          },
          0,
        )
          .fromTo(
            el.querySelector(".photo"),
            { scale: 1.26 },
            { scale: 1, duration: 0.55 },
            0,
          )
          .from(
            el.querySelector(".caption"),
            { xPercent: i === 1 ? -6 : 6, opacity: 0, duration: 0.28 },
            0.08,
          )
          .to(
            el.querySelector(".stageArt"),
            { yPercent: -8, opacity: 0.3, duration: 0.25 },
            0.75,
          );
      });
      reel(".universe")
        .to(".universe .photo-solitaire", { scale: 3, duration: 0.5 }, 0)
        .fromTo(
          ".universe .photo-facet",
          { clipPath: "circle(0% at 50% 50%)", scale: 1.3 },
          { clipPath: "circle(76% at 50% 50%)", scale: 1, duration: 0.35 },
          0.22,
        )
        .fromTo(
          ".universe .ray",
          { xPercent: -15 },
          { xPercent: 270, duration: 0.45 },
          0.28,
        )
        .from(
          ".universe .verse",
          { opacity: 0, yPercent: 25, duration: 0.23 },
          0.48,
        )
        .to(".universe .photo-facet", { opacity: 0, duration: 0.2 }, 0.8)
        .to(".universe .photo-solitaire", { scale: 1, duration: 0.2 }, 0.8);
      gsap.utils.toArray<HTMLElement>(".process").forEach((el, i) => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top 95%",
            end: "top 28%",
            scrub: true,
          },
        });
        tl.from(el.querySelector(".craftArt"), {
          clipPath: i % 2 ? "inset(0 100% 0 0)" : "inset(100% 0 0 0)",
          duration: 1,
        })
          .from(el.querySelector(".frame"), { scale: 1.24, duration: 1.2 }, 0)
          .from(
            el.querySelector("h3"),
            { letterSpacing: ".06em", opacity: 0, duration: 0.6 },
            0.12,
          );
      });
      reel(".campaign")
        .from(
          ".campaign .photo-portrait",
          { clipPath: "inset(24% 30% 24% 30%)", duration: 0.59 },
          0,
        )
        .from(".campaign img", { scale: 1.25, duration: 1 }, 0)
        .fromTo(".river", { yPercent: 220 }, { yPercent: 0, duration: 0.58 }, 0)
        .from(
          ".campaign .verse",
          { opacity: 0, xPercent: -18, duration: 0.28 },
          0.54,
        );
      reel(".finale")
        .from(".coffer", { opacity: 0, duration: 0.17 }, 0)
        .to(".coffer .ray", { xPercent: 265, duration: 0.28 }, 0.05)
        .from(
          ".coffer .frame:nth-child(2)",
          { opacity: 0, duration: 0.13 },
          0.28,
        )
        .from(
          ".coffer .frame:nth-child(3)",
          { opacity: 0, duration: 0.16 },
          0.47,
        )
        .fromTo(".coffer", { scale: 0.8 }, { scale: 1.09, duration: 0.82 }, 0)
        .to(
          ".coffer i",
          { opacity: 1, duration: 0.13, repeat: 1, yoyo: true },
          0.61,
        )
        .from(".last", { opacity: 0, y: 44, duration: 0.2 }, 0.73);
      gsap.from(".word", {
        clipPath: "inset(0 100% 0 0)",
        scrollTrigger: {
          trigger: ".base",
          start: "top 85%",
          end: "top 40%",
          scrub: true,
        },
      });
    },
  );
  mm.add(
    "(min-width:961px) and (min-height:600px) and (prefers-reduced-motion:no-preference)",
    () => {
      const rooms = gsap.utils.toArray<HTMLElement>(".room");
      const sync = (progress: number) =>
        rooms.forEach(
          (room, i) => (room.inert = i !== Math.round(progress * 3)),
        );
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: ".showroom",
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (t) => sync(t.progress),
          onRefresh: (t) => sync(t.progress),
        },
      });
      tl.to(".track", { xPercent: -75, duration: 3 }, 0).from(
        ".railLine i",
        { scaleX: 0.25, duration: 3 },
        0,
      );
      rooms.forEach((r, i) => {
        if (i)
          tl.from(
            r.querySelector(".plate"),
            { xPercent: -14, scale: 0.84, duration: 0.8 },
            i - 0.9,
          ).from(
            r.querySelectorAll("button"),
            { opacity: 0, y: 22, stagger: 0.07, duration: 0.35 },
            i - 0.55,
          );
      });
      return () => rooms.forEach((r) => (r.inert = false));
    },
  );
  return () => mm.revert();
}
