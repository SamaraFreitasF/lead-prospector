const LIBS = [
  "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/gsap.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/ScrollTrigger.min.js",
  "https://unpkg.com/lenis@1.1.18/dist/lenis.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js",
];

let loadPromise = null;

function injectScript(src) {
  if (document.querySelector(`script[src="${src}"]`)) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const el = document.createElement("script");
    el.src = src;
    el.async = false;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(el);
  });
}

export function loadLandingLibs() {
  if (loadPromise) return loadPromise;
  loadPromise = LIBS.reduce(
    (chain, src) => chain.then(() => injectScript(src)),
    Promise.resolve(),
  );
  return loadPromise;
}
