import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Point = { id: string; kind: "project" | "experience"; year: string; title: string };

const SVGNS = "http://www.w3.org/2000/svg";
/** Share of the oval used by the timeline; the rest is a gap so the loop's start and end don't touch. */
const ARC = 0.9;
/** Length of one walk cycle, relative to the figure's width. */
const STRIDE = 0.9;
/** The right end of the oval (where the line is vertical): past it, the figure walks on the inside. */
const FLIP_AT = 0.5 / ARC;

export function initTimeline() {
   const section = document.getElementById("timeline");
   if (!section) return;
   const points: Point[] = JSON.parse(document.getElementById("timeline-points")!.textContent || "[]");
   const n = points.length;
   const frac = (i: number) => (n <= 1 ? 0 : i / (n - 1));

   const svg = section.querySelector<SVGSVGElement>("[data-oval]")!;
   const track = section.querySelector<SVGPathElement>("[data-track]")!;
   const progress = section.querySelector<SVGPathElement>("[data-progress]")!;
   const marker = section.querySelector<SVGCircleElement>("[data-marker]")!;
   const pointsLayer = section.querySelector<SVGGElement>("[data-points]")!;
   const cards = [...section.querySelectorAll<HTMLElement>("[data-card]")];
   const walker = section.querySelector<HTMLElement>("[data-walker]")!;
   const figures = [...section.querySelectorAll<SVGGElement>(".fig")];
   const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

   /* ---------- Oval geometry ---------- */
   let length = 0;
   let pointEls: SVGGElement[] = [];

   function layout() {
      const w = svg.clientWidth;
      const h = svg.clientHeight;
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 60;
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      const cx = w / 2;
      const cy = header + (h - header) / 2;
      // Leave room for the year labels on narrow screens.
      const rx = w < 640 ? w / 2 - 58 : Math.min(w * 0.45, 640);
      // Leave room above the top arc for the figure walking on the outside.
      const ry = Math.min((h - header) * 0.36, w < 640 ? 400 : 320);

      // Start at the left (9 o'clock) and travel clockwise over the top.
      const samples = 240;
      let d = "";
      for (let k = 0; k <= samples; k++) {
         const t = Math.PI + (k / samples) * Math.PI * 2 * ARC;
         const x = cx + rx * Math.cos(t);
         const y = cy + ry * Math.sin(t);
         d += `${k ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      track.setAttribute("d", d);
      progress.setAttribute("d", d);
      length = track.getTotalLength();
      progress.style.strokeDasharray = `${length}`;

      pointsLayer.replaceChildren();
      pointEls = points.map((p, i) => {
         const pos = track.getPointAtLength(frac(i) * length);
         const g = document.createElementNS(SVGNS, "g");
         g.setAttribute("class", `pt pt--${p.kind}`);
         g.setAttribute("role", "button");
         g.setAttribute("tabindex", "-1");
         g.setAttribute("aria-label", `${p.year} · ${p.title}`);
         const c = document.createElementNS(SVGNS, "circle");
         c.setAttribute("cx", `${pos.x}`);
         c.setAttribute("cy", `${pos.y}`);
         c.setAttribute("r", "6");
         const title = document.createElementNS(SVGNS, "title");
         title.textContent = `${p.year} · ${p.title}`;
         // Year label pushed outwards from the centre of the oval.
         const dx = pos.x - cx;
         const dy = pos.y - cy;
         const dist = Math.hypot(dx, dy) || 1;
         const text = document.createElementNS(SVGNS, "text");
         text.setAttribute("x", `${pos.x + (dx / dist) * 20}`);
         text.setAttribute("y", `${pos.y + (dy / dist) * 20 + 4}`);
         text.setAttribute("text-anchor", Math.abs(dx / dist) < 0.3 ? "middle" : dx > 0 ? "start" : "end");
         text.textContent = p.year;
         g.append(title, c, text);
         g.addEventListener("click", () => goTo(i));
         pointsLayer.append(g);
         return g;
      });
      render(true);
   }

   /* ---------- Walking figures ---------- */
   const walk = gsap.timeline({ paused: true, repeat: -1 });
   figures.forEach((fig) => {
      const legAmp = Number(fig.dataset.legAmp);
      const armAmp = Number(fig.dataset.armAmp);
      const knee = Number(fig.dataset.knee);
      const armRest = Number(fig.dataset.armRest);
      const laptop = fig.dataset.laptop === "1";
      const q = (s: string) => fig.querySelector(s);
      const b = -knee / 2;
      const A = legAmp;
      const swing = knee + A * 1.4;
      const foreRest = laptop ? -78 : -12;

      gsap.set(fig.querySelectorAll(".thigh,.shin,.arm,.fore"), { svgOrigin: "0 0" });
      gsap.set(q(".fore--f"), { rotation: foreRest });
      gsap.set(q(".fore--b"), { rotation: foreRest });

      const kf = (el: Element | null, values: number[]) =>
         walk.to(el, { keyframes: { rotation: values, ease: "sine.inOut" }, duration: 1, ease: "none" }, 0);

      // Phases: 0 → 0.25 → 0.5 → 0.75 → 1
      kf(q(".thigh--f"), [b - A, b, b + A, b, b - A]);
      kf(q(".thigh--b"), [b + A, b, b - A, b, b + A]);
      kf(q(".shin--f"), [knee, knee + 4, knee + 8, swing, knee]);
      kf(q(".shin--b"), [knee + 8, swing, knee, knee + 4, knee + 8]);
      kf(q(".arm--f"), [armRest + armAmp, armRest, armRest - armAmp, armRest, armRest + armAmp]);
      kf(q(".arm--b"), [armRest - armAmp, armRest, armRest + armAmp, armRest, armRest - armAmp]);
      walk.to(q(".fig__body"), { keyframes: { y: [0, -2, 0, -2, 0], ease: "sine.inOut" }, duration: 1, ease: "none" }, 0);
   });
   walk.totalTime(0.25);

   let walkTime = 0.25;
   let facing = 1;
   let stage = 0;
   const evoSvg = section.querySelector<SVGSVGElement>(".evolution__svg");

   function setStage(next: number) {
      if (next === stage) return;
      gsap.to(figures[stage], { opacity: 0, duration: 0.35, overwrite: true });
      gsap.fromTo(figures[next], { opacity: 0 }, { opacity: 1, duration: 0.45, overwrite: true });
      stage = next;
   }

   function stepWalk(delta: number) {
      if (!delta) return;
      const dir = delta > 0 ? 1 : -1;
      if (dir !== facing && evoSvg) {
         facing = dir;
         gsap.to(evoSvg, { scaleX: dir, duration: 0.25, transformOrigin: "50% 50%" });
      }
      // One walk cycle per stride actually travelled along the oval.
      walkTime += (Math.abs(delta) * length) / (walker.offsetWidth * STRIDE || 60);
      if (reduceMotion) return;
      gsap.to(walk, { totalTime: walkTime, duration: 0.35, ease: "power1.out", overwrite: true });
   }

   /* ---------- Figure on the line ---------- */
   // side 1 = standing on the outside of the oval, -1 = on the inside (mirrored across the line).
   const pose = { side: 1 };
   let sideTarget = 1;

   function placeWalker(p: number) {
      if (!length) return;
      const at = p * length;
      const pos = track.getPointAtLength(at);
      const a = track.getPointAtLength(Math.max(0, at - 1));
      const b = track.getPointAtLength(Math.min(length, at + 1));
      const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      const w = walker.offsetWidth;
      const h = (w * 220) / 160;
      const footY = (h * 212) / 220;
      walker.style.transformOrigin = `${w / 2}px ${footY}px`;
      walker.style.transform =
         `translate(${pos.x - w / 2}px, ${pos.y - footY - 2}px) rotate(${angle}deg) scaleY(${pose.side})`;
   }

   function updateSide(p: number) {
      const target = p < FLIP_AT ? 1 : -1;
      if (target === sideTarget) return;
      sideTarget = target;
      // Swing over the line to the other side.
      gsap.to(pose, {
         side: target,
         duration: reduceMotion ? 0 : 0.6,
         ease: "power2.inOut",
         overwrite: true,
         onUpdate: () => placeWalker(state.p),
      });
   }

   /* ---------- Progress / active point ---------- */
   const state = { p: 0 };
   let lastP = 0;
   let active = -1;

   function render(force = false) {
      const p = state.p;
      if (length) {
         const pos = track.getPointAtLength(p * length);
         marker.setAttribute("cx", `${pos.x}`);
         marker.setAttribute("cy", `${pos.y}`);
         progress.style.strokeDashoffset = `${length * (1 - p)}`;
      }
      updateSide(p);
      placeWalker(p);
      stepWalk(p - lastP);
      lastP = p;

      const idx = Math.round(p * (n - 1));
      if (idx !== active || force) {
         cards.forEach((c, i) => {
            const on = i === idx;
            if (on && c.hidden) {
               c.hidden = false;
               gsap.fromTo(c, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" });
            } else if (!on && !c.hidden) {
               c.hidden = true;
               gsap.killTweensOf(c);
               gsap.set(c, { autoAlpha: 0 });
            }
         });
         pointEls.forEach((g, i) => {
            g.classList.toggle("is-active", i === idx);
            g.querySelector("circle")?.setAttribute("r", i === idx ? "8" : "6");
         });
         active = idx;
      }
      setStage(Math.min(figures.length - 1, Math.floor(p * figures.length)));
   }

   const st = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
         gsap.to(state, { p: self.progress, duration: 0.6, ease: "power2.out", overwrite: true, onUpdate: () => render() });
      },
   });

   /* ---------- Navigation: arrow keys and clicking points ---------- */
   function goTo(i: number) {
      const target = Math.max(0, Math.min(n - 1, i));
      const y = st.start + frac(target) * (st.end - st.start);
      window.scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
   }
   const current = () => Math.round(st.progress * (n - 1));

   window.addEventListener("keydown", (e) => {
      if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, dialog[open]")) return;
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "ArrowRight") {
         e.preventDefault();
         goTo(current() + 1);
      } else if (e.key === "ArrowLeft") {
         e.preventDefault();
         goTo(current() - 1);
      }
   });

   let resizeTimer = 0;
   window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
         layout();
         ScrollTrigger.refresh();
      }, 150);
   });

   state.p = st.progress;
   lastP = state.p;
   sideTarget = pose.side = state.p < FLIP_AT ? 1 : -1;
   layout();
}
