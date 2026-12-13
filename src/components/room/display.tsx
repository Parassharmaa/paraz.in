"use client";
import { FlipHorizontal2, Pause, Play, RotateCcw } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { ExhibitView } from "./editions";
import type { exhibit } from "./exhibit";

export function Display({
  view,
  label,
  children,
}: {
  view: ExhibitView;
  label: string;
  children?: ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    api = useRef<ReturnType<typeof exhibit>>(null);
  const [loaded, setLoaded] = useState(false),
    [ok, setOK] = useState<boolean>(null),
    [paused, setPaused] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const surface = canvas.current;
    let started = false;
    function prepare() {
      if (started || cancelled) return;
      started = true;
      watch.disconnect();
      import("./exhibit")
        .then(({ exhibit }) => {
          if (cancelled) return;
          api.current = exhibit(canvas.current, setOK);
          setLoaded(true);
        })
        .catch(() => setOK(false));
    }
    const watch = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) prepare();
      },
      { rootMargin: "350px" },
    );
    surface.addEventListener("prepare-exhibit", prepare);
    watch.observe(surface);
    return () => {
      surface.removeEventListener("prepare-exhibit", prepare);
      cancelled = true;
      watch.disconnect();
      api.current?.destroy();
      api.current = null;
    };
  }, []);
  useEffect(() => {
    if (loaded) api.current?.show(view);
  }, [view, loaded]);
  return (
    <div className="artifact" data-kind={view.kind} data-ready={ok}>
      {ok !== true && children}
      <canvas ref={canvas} aria-label={label} role="img" />
      {ok && (
        <div className="artifact-tools">
          <button
            type="button"
            title="Turn over"
            aria-label="Turn over"
            onClick={() => api.current.turn()}
          >
            <FlipHorizontal2 />
          </button>
          <button
            type="button"
            aria-label={paused ? "Play animation" : "Pause animation"}
            onClick={() => {
              api.current.pause(!paused);
              setPaused(!paused);
            }}
          >
            {paused ? <Play /> : <Pause />}
          </button>
          <button
            type="button"
            aria-label="Reset object rotation"
            title="Reset rotation"
            onClick={() => api.current.reset()}
          >
            <RotateCcw />
          </button>
        </div>
      )}
    </div>
  );
}
