import type { Portal } from "./catalog";
import type { Engine } from "./engine";

export const stops = [
  "top",
  "writing",
  "research",
  "experience",
  "projects",
  "about",
  "contact",
] as const;
export type Stop = (typeof stops)[number];

// The document is the timeline. Measure the center of every chapter again
// when a panel opens, fonts load or the available screen size changes.
export function journey(api: () => Engine, onStop: (stop: Stop) => void) {
  const root = document.querySelector<HTMLElement>(".home");
  const header = document.querySelector<HTMLElement>(".mast");
  const sections = stops.map((key) =>
    root.querySelector<HTMLElement>(key === "top" ? ".intro" : `#${key}`),
  );
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  let centers: number[] = [],
    last: Stop,
    frame = 0,
    measure = true;

  function update() {
    frame = 0;
    if (measure) {
      const limit = document.documentElement.scrollHeight - innerHeight;
      centers = sections.map((el, i) => {
        const rect = el.getBoundingClientRect();
        if (!i) return 0;
        if (i === sections.length - 1) return limit;
        const inset = parseFloat(getComputedStyle(el).scrollMarginTop);
        if (inset > 0)
          return Math.max(0, Math.min(limit, rect.top + scrollY - inset));
        const gap = innerHeight - header.offsetHeight;
        return Math.max(
          0,
          Math.min(
            limit,
            rect.top +
              scrollY -
              header.offsetHeight +
              Math.min(0, (rect.height - gap) / 2),
          ),
        );
      });
      measure = false;
    }
    let index = 0;
    while (index < centers.length - 2 && scrollY >= centers[index + 1]) index++;
    const fraction = Math.max(
      0,
      Math.min(
        1,
        (scrollY - centers[index]) /
          Math.max(1, centers[index + 1] - centers[index]),
      ),
    );
    // Hold the view while a long chapter is being read on small screens.
    const space =
      innerHeight -
      Math.max(
        header.offsetHeight,
        parseFloat(getComputedStyle(sections[index]).scrollMarginTop),
      );
    const dwell =
      index === 0
        ? 0
        : Math.max(0, 1 - space / (centers[index + 1] - centers[index]));
    const position = index + Math.max(0, (fraction - dwell) / (1 - dwell)),
      nearest = stops[Math.round(position)];
    const t = Math.min(1, position * 1.6);
    root.style.setProperty(
      "--travel",
      String(reduced.matches ? Math.round(t) : t * t * (3 - 2 * t)),
    );
    if (nearest !== last) {
      last = nearest;
      onStop(nearest);
      root.dataset.stop = nearest;
      for (const a of header.querySelectorAll("nav a")) {
        if (a.getAttribute("href") === `#${nearest}`)
          a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      }
    }
    api()?.travel(reduced.matches ? Math.round(position) : position);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function refresh() {
    measure = true;
    schedule();
  }
  function go(key: Stop, push = true) {
    if (!stops.includes(key)) return;
    if (push && location.hash !== `#${key}`)
      history.pushState(null, "", `#${key}`);
    const i = stops.indexOf(key);
    if (key !== "top") sections[i].focus({ preventScroll: true });
    else if (scrollY < 1) api()?.command("reset");
    window.scrollTo({
      left: 0,
      top: centers[i],
      behavior: reduced.matches ? "instant" : "smooth",
    });
  }
  function click(e: MouseEvent) {
    if (
      e.defaultPrevented ||
      e.button ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      e.shiftKey
    )
      return;
    const anchor = (e.target as Element).closest<HTMLAnchorElement>(
      'a[href^="#"]',
    );
    const key = anchor?.hash.slice(1) as Stop;
    if (!key || !stops.includes(key)) return;
    e.preventDefault();
    go(key);
  }
  const observer = new ResizeObserver(refresh);
  for (const el of [...sections, header]) observer.observe(el);
  window.addEventListener("scroll", schedule, { passive: true, ...options });
  window.addEventListener("resize", refresh, options);
  reduced.addEventListener("change", refresh, options);
  document.addEventListener("click", click, options);
  window.addEventListener("popstate", refresh, options);
  update();
  return {
    go: (key: Portal) => go(key),
    refresh,
    destroy() {
      listeners.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      for (const a of header.querySelectorAll('nav [aria-current="location"]'))
        a.removeAttribute("aria-current");
    },
  };
}
