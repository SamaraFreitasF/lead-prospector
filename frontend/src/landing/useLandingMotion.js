import { useEffect } from "react";
import { loadLandingLibs } from "./loadLibs.js";

function splitWords(el) {
  const words = [];
  const frag = document.createDocumentFragment();

  [...el.childNodes].forEach((node) => {
    if (node.nodeType === 3) {
      node.textContent.split(/(\s+)/).forEach((tok) => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) {
          frag.appendChild(document.createTextNode(tok));
          return;
        }
        const w = document.createElement("span");
        w.className = "lp-word";
        w.textContent = tok;
        frag.appendChild(w);
        words.push(w);
      });
    } else {
      frag.appendChild(node.cloneNode(true));
    }
  });

  el.innerHTML = "";
  el.appendChild(frag);
  return words;
}

function animateCounter(el, end, duration = 1.6) {
  const gsap = window.gsap;
  const obj = { val: 0 };
  gsap.to(obj, {
    val: end,
    duration,
    ease: "power2.out",
    onUpdate() {
      el.textContent = Math.round(obj.val).toLocaleString("pt-BR");
    },
  });
}

export function useLandingMotion(rootRef, ready) {
  useEffect(() => {
    if (!ready || !rootRef.current) return undefined;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lenis = null;
    let ctx = null;

    loadLandingLibs()
      .then(() => {
        const gsap = window.gsap;
        const ST = window.ScrollTrigger;
        if (!gsap || !ST || reduce) return;

        gsap.registerPlugin(ST);
        document.documentElement.classList.add("lp-gsap-ready");

        if (window.Lenis) {
          lenis = new window.Lenis({
            duration: 1.15,
            easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
            smoothWheel: true,
          });
          lenis.on("scroll", ST.update);
          gsap.ticker.add((time) => lenis.raf(time * 1000));
          gsap.ticker.lagSmoothing(0);
        }

        const root = rootRef.current;
        ctx = gsap.context(() => {
          const EASE = "power3.out";

          const progress = root.querySelector("#lp-progress");
          if (progress) {
            gsap.fromTo(
              progress,
              { scaleX: 0 },
              {
                scaleX: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: document.body,
                  start: "top top",
                  end: "bottom bottom",
                  scrub: 0.3,
                },
              },
            );
          }

          const heroTl = gsap.timeline({ defaults: { ease: EASE } });
          heroTl
            .from(".lp-hero-kicker", { y: 24, opacity: 0, duration: 0.7 }, 0.1)
            .from(".lp-hero-title .lp-word", { yPercent: 115, opacity: 0, duration: 0.85, stagger: 0.045 }, 0.2)
            .from(".lp-hero-sub", { y: 28, opacity: 0, duration: 0.8 }, 0.45)
            .from(".lp-hero-actions > *", { y: 22, opacity: 0, duration: 0.65, stagger: 0.1 }, 0.55)
            .from(".lp-metric", { y: 30, opacity: 0, duration: 0.7, stagger: 0.08 }, 0.7)
            .from(".lp-scroll-hint", { opacity: 0, y: 16, duration: 0.6 }, 0.95)
            .from(".lp-hero-visual", { x: 60, opacity: 0, duration: 1.1, ease: "power2.out" }, 0.35);

          const hero = root.querySelector(".lp-hero");
          if (hero) {
            gsap.to(".lp-hero-content", {
              y: -80,
              opacity: 0.15,
              ease: "none",
              scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.5 },
            });
            gsap.to(".lp-hero-visual", {
              y: -40,
              scale: 0.94,
              ease: "none",
              scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.5 },
            });
          }

          root.querySelectorAll(".lp-reveal-heading").forEach((h) => {
            const container = h.closest("[data-reveal]") || h.parentElement;
            const label = container?.querySelector(".section-label");
            const words = splitWords(h);
            gsap.set(h, { opacity: 1 });
            gsap.set(words, { yPercent: 110, opacity: 0 });
            const tl = gsap.timeline({
              scrollTrigger: { trigger: container, start: "top 78%" },
            });
            if (label) tl.from(label, { y: 16, opacity: 0, duration: 0.5 }, 0);
            tl.to(words, { yPercent: 0, opacity: 1, duration: 0.75, stagger: 0.035, ease: EASE }, 0.1);
          });

          ST.batch(".lp-feature", {
            start: "top 88%",
            onEnter: (batch) => {
              gsap.fromTo(
                batch,
                { y: 56, opacity: 0, rotateX: 8 },
                { y: 0, opacity: 1, rotateX: 0, duration: 0.9, stagger: 0.1, ease: EASE },
              );
              batch.forEach((el) => el.classList.add("lp-fx-done"));
            },
            once: true,
          });

          ST.batch(".lp-step", {
            start: "top 90%",
            onEnter: (batch) => {
              gsap.fromTo(
                batch,
                { x: -40, opacity: 0 },
                { x: 0, opacity: 1, duration: 0.85, stagger: 0.14, ease: EASE },
              );
            },
            once: true,
          });

          const processFill = root.querySelector(".lp-process-fill");
          if (processFill) {
            gsap.fromTo(
              processFill,
              { scaleX: 0 },
              {
                scaleX: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: root.querySelector(".lp-process"),
                  start: "top 60%",
                  end: "bottom 40%",
                  scrub: 0.6,
                },
              },
            );
          }

          root.querySelectorAll("[data-count]").forEach((el) => {
            const end = Number(el.dataset.count) || 0;
            ST.create({
              trigger: el,
              start: "top 85%",
              once: true,
              onEnter: () => animateCounter(el, end),
            });
          });

          const cta = root.querySelector(".lp-cta-inner");
          if (cta) {
            gsap.fromTo(
              cta,
              { y: 50, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 1,
                ease: EASE,
                scrollTrigger: { trigger: cta, start: "top 82%" },
              },
            );
          }

          root.querySelectorAll('a[href^="#"]').forEach((a) => {
            const id = a.getAttribute("href");
            if (!id || id.length < 2) return;
            a.addEventListener("click", (e) => {
              const target = document.querySelector(id);
              if (!target) return;
              e.preventDefault();
              if (lenis) lenis.scrollTo(target, { offset: -72 });
              else target.scrollIntoView({ behavior: "smooth" });
            });
          });
        }, root);

        const nav = root.querySelector(".lp-nav");
        if (nav) {
          ST.create({
            start: "top -60",
            onUpdate: (self) => nav.classList.toggle("is-scrolled", self.scroll() > 40),
          });
        }
      })
      .catch(() => {});

    return () => {
      ctx?.revert();
      lenis?.destroy();
      document.documentElement.classList.remove("lp-gsap-ready");
    };
  }, [ready, rootRef]);
}
