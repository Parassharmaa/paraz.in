"use client";
import {
  ChevronLeft,
  ChevronRight,
  FlipHorizontal2,
  Heart,
  Maximize2,
  Minimize2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ScanSearch,
  SunMoon,
  X,
} from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useTheme } from "../theme-provider";
import {
  type Action,
  exhibits,
  type Item,
  items,
  type Portal,
  portalKeys,
  portals,
} from "./catalog";
import type { Engine, ViewCommand } from "./engine";
import { journey, type Stop } from "./journey";
import { ProjectPicker } from "./project-picker";
import { useTour } from "./tour";

const extra = {
  lamp: "Switch day / night",
  chair: "Spin the chair",
  cat: "Pet the cat",
};
const keys: Record<string, ViewCommand> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowRight: "right",
  ArrowLeft: "left",
  "+": "in",
  "=": "in",
  "-": "out",
  "0": "reset",
  Home: "reset",
};
type Props = { children: ReactNode; details: (item: Item) => ReactNode };
export function Viewer({ children, details }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const api = useRef<Engine>(null);
  const { theme, toggle } = useTheme();
  const [fallback, setFallback] = useState(false);
  const [ready, setReady] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState<Item | null>(null);
  const [pets, setPets] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [pins, setPins] = useState(false);
  const pinLayer = useRef<HTMLDivElement>(null);
  const heart = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLFieldSetElement>(null);
  const expandButton = useRef<HTMLButtonElement>(null);
  const state = useTour();
  const { setFlipped } = state;
  const [stop, setStop] = useState<Stop>("top");
  const tour = useRef<ReturnType<typeof journey>>(null);
  const visit = useCallback((key: Portal) => {
    setExpanded(false);
    setSelected(null);
    setPins(false);
    tour.current?.go(key);
  }, []);
  const choose = useCallback((item: Item) => {
    api.current?.focus(item);
    setSelected(item);
    setPins(false);
  }, []);
  useEffect(() => {
    let cancelled = false;
    tour.current = journey(
      () => api.current,
      (section) => {
        setStop(section);
        setFlipped(false);
        setPins(false);
        setSelected(null);
      },
    );
    function lost() {
      api.current?.dispose();
      api.current = null;
      setExpanded(false);
      setReady(false);
      setFallback(true);
    }
    import("./engine")
      .then(async ({ build, loadRoom }) => {
        if (cancelled) return;
        const surfaces = await loadRoom();
        if (cancelled) return;
        api.current = build(canvas.current, surfaces, {
          painted: () => {
            if (!cancelled) setReady(true);
          },
          lost,
          turn: () => setFlipped((v) => !v),
          playing: setPlaying,
          reset: () => {
            setSelected(null);
            setPins(false);
          },
          project(key, x, y) {
            const node =
              key === "cat"
                ? heart.current
                : pinLayer.current?.querySelector<HTMLElement>(
                    `[data-pin="${key}"]`,
                  );
            if (node) {
              node.style.left = `${x}%`;
              node.style.top = `${y}%`;
              node.hidden = x < 2 || x > 98 || y < 2 || y > 98;
            }
          },
          select(a: Action) {
            if (a in portals) visit(a as Portal);
            else if (a === "lamp") toggle();
            else if (a === "cat") setPets((n) => n + 1);
            else if (a !== "chair") choose(a as Item);
          },
          hover(a, x, y) {
            const label = tip.current;
            if (!label) return;
            label.hidden = !a;
            if (!a) return;
            label.textContent =
              a in extra
                ? extra[a as keyof typeof extra]
                : { ...portals, ...exhibits }[a as Item].title;
            const half = label.offsetWidth / 2 + 4;
            y = Math.max(0, Math.min(y, frame.current.clientHeight - 60));
            label.style.left = `${Math.max(half, Math.min(frame.current.clientWidth - half, x))}px`;
            label.style.top = `${y < 58 ? y + label.offsetHeight + 36 : y - 14}px`;
          },
        });

        setFallback(!api.current);
        tour.current.refresh();
      })
      .catch((error) => {
        console.warn("Using studio illustration", error);
        lost();
      });
    return () => {
      tour.current?.destroy();
      cancelled = true;
      api.current?.dispose();
      api.current = null;
    };
  }, [toggle, choose, visit, setFlipped]);
  useEffect(() => {
    if (ready) api.current?.content(state);
  }, [state, ready]);
  useEffect(() => {
    if (ready) api.current?.theme(theme === "dark");
  }, [theme, ready]);
  useEffect(() => {
    if (ready) api.current?.pins(pins);
  }, [pins, ready]);
  useEffect(() => {
    if (!expanded) {
      tour.current?.refresh();
      return;
    }
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const others = [
      ...document.querySelectorAll<HTMLElement>(
        ".mast, .home > section, .home > footer, .scroll-cue",
      ),
    ];
    for (const el of others) el.inert = true;
    canvas.current.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = original;
      for (const el of others) el.inert = false;
      (
        expandButton.current ??
        frame.current?.querySelector<HTMLButtonElement>(
          ".scene-controls button:last-child",
        )
      )?.focus({ preventScroll: true });
    };
  }, [expanded]);
  function command(c: ViewCommand) {
    api.current?.command(c);
  }
  function keydown(e: KeyboardEvent) {
    if (
      !frame.current?.contains(e.target as Node) ||
      e.defaultPrevented ||
      (e.target as Element).closest("button") ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey
    )
      return;
    if (e.key === "Escape") {
      if (expanded) setExpanded(false);
      else command("reset");
    }
    if (keys[e.key]) {
      e.preventDefault();
      command(keys[e.key]);
    }
  }
  function step(n: number) {
    choose(items[(items.indexOf(selected) + items.length + n) % items.length]);
  }
  return (
    <fieldset
      ref={frame}
      className="studio"
      aria-label="Explore my projects in the studio"
      data-expanded={expanded}
      data-ready={ready}
      onKeyDown={keydown}
    >
      {!ready && !fallback && <div className="room" aria-hidden="true" />}
      {fallback && children}
      {fallback && (
        <div className="view-tools">
          <ProjectPicker
            compact
            value={selected}
            onChoose={setSelected}
            onReset={() => setSelected(null)}
          />
          {selected && details(selected)}
        </div>
      )}
      <canvas
        ref={canvas}
        tabIndex={ready ? 0 : -1}
        aria-label="3D studio. Drag or use arrow keys to rotate, plus and minus to zoom, Shift-drag to pan, zero to reset. Select a project below."
      />
      {!pins && !selected && !expanded && stop === "top" && (
        <div className="destinations">
          {portalKeys.map((key) => (
            <a
              key={key}
              href={`#${key}`}
              className={`destination to-${key}`}
              onClick={(event) => {
                if (!ready || event.metaKey || event.ctrlKey) return;
                event.preventDefault();
                visit(key);
              }}
            >
              <i />
              {portals[key].title}
            </a>
          ))}
        </div>
      )}
      {!fallback && (
        <>
          <div ref={tip} className="object-tip" hidden />
          <div className="pin-layer" ref={pinLayer}>
            <div className="pet-love" ref={heart}>
              {pets > 0 && (
                <Heart aria-hidden="true" key={pets} fill="currentColor" />
              )}
            </div>
            {pins &&
              items.map((key) => (
                <button
                  key={key}
                  data-pin={key}
                  type="button"
                  className="pin"
                  aria-label={exhibits[key].title}
                  title={exhibits[key].title}
                  onClick={() => choose(key)}
                >
                  <Plus size={15} />
                </button>
              ))}
          </div>
          {selected === "computer" && (
            <button
              className="play-screen"
              type="button"
              onClick={() => api.current?.demo()}
            >
              {playing ? (
                <>
                  <Pause size={15} /> Pause demo
                </>
              ) : (
                <>
                  <Play size={15} /> Play on monitor
                </>
              )}
            </button>
          )}
          {selected && (
            <div
              className="focus-bar"
              onClickCapture={(e) => {
                if ((e.target as Element).closest(".detail-link"))
                  api.current?.pause();
              }}
            >
              <button
                type="button"
                aria-label="Previous project"
                onClick={() => step(-1)}
              >
                <ChevronLeft />
              </button>
              <span className="sr-only" aria-live="polite">
                {exhibits[selected].title} selected
              </span>
              {details(selected)}
              <button
                type="button"
                aria-label="Next project"
                onClick={() => step(1)}
              >
                <ChevronRight />
              </button>
              <button
                type="button"
                title="Return to room"
                aria-label="Return to room"
                onClick={() => command("reset")}
              >
                <X />
              </button>
            </div>
          )}
          {stop !== "top" && !expanded && !selected && (
            <div className="scene-controls">
              {portalKeys.includes(stop as Portal) && (
                <button
                  type="button"
                  aria-label="Turn over"
                  title="Turn over"
                  onClick={() => setFlipped((v) => !v)}
                >
                  <FlipHorizontal2 size={17} />
                </button>
              )}
              <button
                type="button"
                title={state.paused ? "Play" : "Pause"}
                aria-label={state.paused ? "Play animation" : "Pause animation"}
                onClick={() => state.setPaused((v) => !v)}
              >
                {state.paused ? <Play size={16} /> : <Pause size={16} />}
              </button>
              <button
                type="button"
                aria-label="Reset view"
                onClick={() => {
                  setFlipped(false);
                  command("reset");
                }}
              >
                <RotateCcw size={16} />
              </button>
              <button
                type="button"
                aria-label="Full screen"
                onClick={() => setExpanded(true)}
              >
                <Maximize2 size={16} />
              </button>
            </div>
          )}
          {(stop === "top" || expanded || selected) && (
            <div className="view-tools" inert={!ready} aria-busy={!ready}>
              <ProjectPicker
                compact
                value={selected}
                onChoose={choose}
                onReset={() => command("reset")}
              />
              <button
                type="button"
                aria-label="Show project locations"
                aria-pressed={pins}
                title="Show project locations"
                onClick={() => {
                  if (!pins) command("reset");
                  setPins(!pins);
                }}
              >
                <ScanSearch />
              </button>
              <button
                type="button"
                aria-label="Zoom out"
                title="Zoom out"
                onClick={() => command("out")}
              >
                <Minus />
              </button>
              <button
                type="button"
                aria-label="Zoom in"
                title="Zoom in"
                onClick={() => command("in")}
              >
                <Plus />
              </button>
              <button
                type="button"
                aria-label="Reset view"
                title="Reset view (0)"
                onClick={() => command("reset")}
              >
                <RotateCcw />
              </button>
              {expanded && (
                <button
                  type="button"
                  aria-label="Change lighting"
                  onClick={toggle}
                >
                  <SunMoon />
                </button>
              )}
              <button
                type="button"
                ref={expandButton}
                aria-label={expanded ? "Exit full screen" : "Full screen"}
                title={expanded ? "Exit full screen" : "Full screen"}
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? <Minimize2 /> : <Maximize2 />}
              </button>
            </div>
          )}
          {expanded && (
            <div className="instructions">
              Drag to orbit · Pinch or scroll to zoom · Shift-drag to pan
            </div>
          )}
        </>
      )}
      <div className="hint" aria-hidden="true">
        {fallback ? "Explore my studio" : "Drag to rotate"}
        <svg
          aria-hidden="true"
          viewBox="0 0 83 53"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 43Q47 53 73 8M55 14L74 6L73 24" />
        </svg>
      </div>
    </fieldset>
  );
}
