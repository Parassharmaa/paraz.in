import { atelier, loadRoom } from "./atelier";
import { atmosphere } from "./atmosphere";
import { lighting } from "./light";
import { objects, type Selection } from "./objects";
import { route } from "./path";

export { loadRoom };

import * as T from "three";
import {
  type Action,
  exhibits,
  type Item,
  items,
  type Portal,
  portals,
} from "./catalog";
import type { XYZ } from "./kit";

const anchors: Record<Action, XYZ> = {
  computer: [-2.18, 2.26, 0.34],
  arm: [2.08, 2.27, 0.53],
  audio: [0.25, 1.825, -2.32],
  books: [-0.62, 2.955, -2.42],
  buddy: [-1.47, 1.41, -1.43],
  mempool: [-1.873, 4.122, -2.581],
  phones: [1.51, 1.865, -2.38],
  camera: [1.07, 3.935, -2.3],
  mobile: [2.26, 3.055, -2.36],
  router: [1.24, 2.845, -2.47],
  notes: [2.05, 1.28, 1.7],
  tower: [-2.13, 1.91, -1.49],
  mouse: [-1.39, 1.45, -0.62],
  cat: [-0.59, 0.61, 2.22],
  chair: [-0.47, 1, 0.17],
  writing: [-1.61, 1.4, 0.34],
  research: [0.2, 4.06, -2.43],
  experience: [2.894, 0.641, 1.591],
  lamp: [-2.12, 2.4, -0.74],
};
const rad = Math.PI / 180;
const clamp = T.MathUtils.clamp;
const home = { yaw: 45, pitch: 28, zoom: 1, target: new T.Vector3(0, 2.01, 0) };
export type ViewCommand =
  "reset" | "in" | "out" | "left" | "right" | "up" | "down";
export type Engine = ReturnType<typeof build>;
type Events = {
  painted: () => void;
  turn: () => void;
  select: (a: Action) => void;
  hover: (a: Action | null, x: number, y: number) => void;
  reset: () => void;
  lost: () => void;
  playing: (active: boolean) => void;
  project: (key: Action, x: number, y: number) => void;
};

export function build(
  canvas: HTMLCanvasElement,
  assets: Awaited<ReturnType<typeof loadRoom>>,
  events: Events,
) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!gl) return null;
  // A reused canvas can retain unpack flags from the previous 2D textures.
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new T.Scene();
  const { root, left, back, city, bulb, display, pose } = atelier(assets);
  scene.add(root);
  const studioLight = lighting(root, scene);
  const air = atmosphere(root);
  const sky = new T.HemisphereLight(0xfff6ee, 0xffddbf, 1.69);
  const sun = new T.DirectionalLight(0xffeed4, 2.1);
  sun.position.set(-7, 5.7, 1.5);
  sun.shadow.radius = 4.5;
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -5,
    right: 5,
    top: 5,
    bottom: -5,
    near: 0.5,
    far: 22,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.bias = -0.00035;
  sun.shadow.normalBias = 0.016;
  const rim = new T.DirectionalLight(0xfff5dc, 1.25);
  rim.position.set(3, 6, 5);
  const shelf = new T.PointLight(0xff8e31, 0, 4);
  shelf.position.set(0.55, 2.92, -1.34);
  const strip = new T.PointLight(0xffb04b, 0, 2.8);
  strip.position.set(0.13, 2.05, -1.76);
  const fill = new T.PointLight(0xffd268, 0, 3);
  fill.position.set(-1.48, 1.98, 1.58);
  const bounce = new T.PointLight(0xff8b38, 0, 5);
  bounce.position.set(1, 3.2, 1.95);
  scene.add(sky, sun, rim, shelf, bounce, strip, fill);
  const camera = new T.PerspectiveCamera(16, 1, 0.03, 110);
  const track = route(anchors);
  const collection = objects(scene, request);
  let cursor = 0,
    scrollTarget = 0,
    manual = false,
    selection: Selection;
  let idleClock = 0;
  let currentDistance = 64,
    goalDistance = 64,
    frameScale = 1;
  const field = canvas.closest("fieldset");
  const expanded = () => field.dataset.expanded === "true";
  const ray = new T.Raycaster();
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const view = { ...home, target: home.target.clone() };
  const dest = { ...home, target: home.target.clone() };
  let dirty = true,
    frame = 0,
    last = 0,
    disposed = false;
  let painted = false,
    night = 0,
    targetNight = 0;
  let idleTimer: number,
    inView = true;
  let start = -Infinity,
    animation: Action | null = null;
  const progress = { arm: 0, chair: 0, cat: 0 };
  const point = new T.Vector3();
  // Stream the local demo to the monitor on request. Keep the code texture for idle mode.
  const code = display.map;
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  let clip: T.VideoTexture | undefined;
  function pause(clear = false) {
    video.pause();
    if (clear) {
      display.map = code;
      request();
    }
    events.playing(false);
  }
  function demo() {
    if (!video.paused) {
      pause();
      return;
    }
    if (!clip) {
      video.src = "/images/kumoba-demo.mp4";
      clip = new T.VideoTexture(video);
      clip.colorSpace = T.SRGBColorSpace;
      video.onended = () => pause(true);
    }
    video
      .play()
      .then(() => {
        if (disposed || video.paused) return;
        display.map = clip;
        events.playing(true);
        request();
      })
      .catch(() => {
        if (!disposed && !video.paused) pause(true);
      });
  }
  const labels: Action[] = [...items, "cat"];
  let showPins = false;
  function pins(show: boolean) {
    showPins = show;
    request();
  }
  function draw(time: number) {
    window.clearTimeout(idleTimer);
    frame = 0;
    const factor = reduced.matches
      ? 1
      : 1 - Math.exp(-Math.min(65, Math.max(time - last, 0)) / 74);
    if (!selection?.paused) idleClock += Math.min(110, time - last);
    last = time;
    let moving = false;
    if (!manual) {
      cursor = T.MathUtils.lerp(cursor, scrollTarget, factor);
      if (Math.abs(cursor - scrollTarget) < 0.0004) cursor = scrollTarget;
      else moving = true;
      const pose = track.sample(cursor);
      orient(pose.yaw);
      dest.pitch = pose.pitch;
      dest.zoom = pose.zoom;
      goalDistance = pose.distance;
      dest.target.copy(pose.target);
    }
    currentDistance = T.MathUtils.lerp(currentDistance, goalDistance, factor);
    if (Math.abs(currentDistance - goalDistance) > 0.001) moving = true;
    for (const key of ["yaw", "pitch", "zoom"] as const) {
      const delta = dest[key] - view[key];
      if (Math.abs(delta) < 0.001) view[key] = dest[key];
      else {
        view[key] += delta * factor;
        moving = true;
      }
    }
    view.target.lerp(dest.target, factor);
    if (view.target.distanceToSquared(dest.target) > 0.000001) moving = true;
    const yaw = view.yaw * rad,
      pitch = view.pitch * rad;
    camera.position
      .set(
        Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        Math.cos(yaw) * Math.cos(pitch),
      )
      .multiplyScalar(currentDistance)
      .add(view.target);
    camera.lookAt(view.target);
    const span = 9.28 / view.zoom;
    camera.fov =
      (2 * Math.atan((span * frameScale) / (2 * currentDistance))) / rad;
    camera.updateProjectionMatrix();
    // Cut away the wall nearest the viewer on the far side of the room.
    const showLeft = Math.sin(yaw) > -0.035,
      showBack = Math.cos(yaw) > -0.035;
    if (showLeft !== left.visible || showBack !== back.visible) dirty = true;
    left.visible = showLeft;
    back.visible = showBack;
    if (animation && !selection?.paused) {
      const elapsed = Math.min(
        1,
        (idleClock - start) / (animation === "arm" ? 3480 : 1200),
      );
      if (animation === "arm" || animation === "cat" || animation === "chair")
        progress[animation] = elapsed;
      if (elapsed === 1) animation = null;
      dirty = true;
    }
    if (Math.abs(night - targetNight) > 0.001) {
      night = T.MathUtils.lerp(night, targetNight, factor * 0.55);
      if (reduced.matches || Math.abs(night - targetNight) < 0.002)
        night = targetNight;
      illuminate(night);
      moving = true;
    }
    const seconds = reduced.matches ? 0 : idleClock / 1000;
    pose(seconds, progress.arm, progress.cat, progress.chair, night);
    air.tick(seconds, night);
    const activity = collection.tick(
      manual ? 0 : cursor,
      time,
      camera,
      span,
      currentDistance,
      reduced.matches,
    );
    const framing = manual
      ? 0
      : Math.max(
          0,
          1 -
            T.MathUtils.smootherstep(
              Math.min(
                Math.abs(cursor - 1),
                Math.abs(cursor - 2),
                Math.abs(cursor - 3),
              ),
              0.05,
              0.46,
            ),
        );
    studioLight.focus(framing);
    if (activity === 2) moving = true;
    if (dirty) renderer.shadowMap.needsUpdate = true;
    dirty = false;
    renderer.render(scene, camera);
    if (!painted) {
      painted = true;
      events.painted();
    }
    canvas.dataset.zoomed = String(view.zoom > 1.15);
    canvas.dataset.home = String(
      Math.abs(view.zoom - 1) < 0.01 &&
        Math.cos((view.yaw - 45) * rad) > 0.999 &&
        Math.abs(view.pitch - 28) < 1 &&
        view.target.distanceTo(home.target) < 0.09,
    );
    if (showPins || animation === "cat") {
      for (const key of labels) {
        if (!showPins && key !== "cat") continue;
        point.set(...anchors[key]).project(camera);
        events.project(
          key,
          50 + point.x * 50 * (expanded() ? 1 : frameScale * camera.aspect),
          50 - point.y * 50 * (expanded() ? 1 : frameScale),
        );
      }
    }
    if (moving || (animation && !selection?.paused) || !video.paused) request();
    else if (
      inView &&
      !selection?.paused &&
      !reduced.matches &&
      !document.hidden &&
      (view.zoom < 3 || activity)
    )
      idleTimer = window.setTimeout(request, activity ? 32 : 100);
  }
  function request() {
    if (!frame && !disposed) frame = requestAnimationFrame(draw);
  }
  function theme(dark: boolean) {
    targetNight = Number(dark);
    if (!painted) {
      night = targetNight;
      illuminate(night);
    }
    request();
  }
  function illuminate(t: number) {
    studioLight.update(t);
    city[1].material.opacity = t;
    sky.color.set(0xfff9f0).lerp(new T.Color(0x8294ff), t);
    sky.groundColor.set(0xffdfbc).lerp(new T.Color(0xb38291), t);
    sky.intensity = 0.96 - 0.46 * t;
    sun.intensity = 4.85 - 3.52 * t;
    sun.color.set(0xffe2b6).lerp(new T.Color(0x809bff), t);
    rim.intensity = 1.02 - 0.46 * t;
    rim.color.set(0xfff3e7).lerp(new T.Color(0xb3bcff), t);
    bulb.intensity = 0.5 + 4.9 * t;
    shelf.intensity = 0.14 + 3.45 * t;
    strip.intensity = 1.81 * t;
    bounce.intensity = 8.35 * t;
    fill.intensity = 0.34 + 1.54 * t;
  }
  function animate(a: Action) {
    if (!["arm", "chair", "cat"].includes(a) || reduced.matches) return;
    progress.arm = progress.chair = progress.cat = 0;
    animation = a;
    start = idleClock;
    request();
  }
  function orient(yaw: number) {
    dest.yaw += T.MathUtils.euclideanModulo(yaw - dest.yaw + 180, 360) - 180;
  }

  function travel(t: number) {
    if (expanded()) return;
    if (Math.abs(t - scrollTarget) < 0.00001) return;
    if (manual) {
      manual = false;
      pause(true);
      events.reset();
    }
    if (Math.round(t) !== Math.round(scrollTarget)) collection.reset();
    if (scrollTarget < 3.8 && t >= 3.8 && selection?.item === "arm")
      animate("arm");
    scrollTarget = t;
    if (selection) collection.load(selection, t);
    request();
  }
  function content(next: Selection) {
    if (selection?.item !== next.item) {
      track.project(next.item);
      if (Math.abs(scrollTarget - 4) < 0.5) {
        manual = false;
        animate(next.item);
      }
    }
    selection = next;
    collection.load(selection, scrollTarget);
    request();
  }
  function focus(item: Item | Portal) {
    manual = true;
    goalDistance = 32;
    if (item !== "computer") pause(true);
    const spec = { ...portals, ...exhibits }[item];
    orient(spec.angle);
    dest.pitch = spec.elevation;
    dest.zoom = spec.zoom;
    dest.target.set(...anchors[item]);
    animate(item);
    request();
  }
  function zoom(scale: number, offsetX = 0, offsetY = 0) {
    manual = true;
    const before = dest.zoom;
    dest.zoom = clamp(dest.zoom * scale, 0.8, 6);
    const unit = 1 / before - 1 / dest.zoom;
    if (dest.zoom <= 1) dest.target.copy(home.target);
    else if (offsetX || offsetY) {
      point
        .set(offsetX * unit, offsetY * unit, 0)
        .applyQuaternion(camera.quaternion);
      dest.target.add(point);
      bound();
    }
    request();
  }
  function bound() {
    dest.target.x = clamp(dest.target.x, -3, 3);
    dest.target.z = clamp(dest.target.z, -3, 3);
    dest.target.y = clamp(dest.target.y, 0, 4.5);
  }
  function command(action: ViewCommand) {
    manual = action !== "reset";
    if (action === "reset") {
      collection.reset();
      pause(true);
      if (expanded()) {
        manual = true;
        goalDistance = 64;
      }
      orient(home.yaw);
      dest.zoom = 1;
      dest.pitch = home.pitch;
      dest.target.copy(home.target);
      events.reset();
    } else if (action === "in" || action === "out")
      zoom(action === "in" ? 1.28 : 1 / 1.28);
    else if (action === "up" || action === "down")
      dest.pitch = clamp(dest.pitch + (action === "up" ? 9 : -9), 7, 82);
    else dest.yaw += action === "left" ? -22.5 : 22.5;
    request();
  }
  const listener = new AbortController();
  const options = { signal: listener.signal };
  const contacts = new Map<number, T.Vector2>();
  let dragged = false,
    pan = false;
  const origin = new T.Vector2();
  function hit(e: PointerEvent): Action | "turn" | null {
    const rect = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        (2 * (e.clientX - rect.left)) / rect.width - 1,
        1 - (2 * (e.clientY - rect.top)) / rect.height,
      ),
      camera,
    );
    if (
      !manual &&
      cursor > 0.7 &&
      cursor < 3.3 &&
      Math.abs(cursor - Math.round(cursor)) < 0.28
    ) {
      if (
        Math.abs((e.clientX - rect.left) / rect.width - 0.5) < 0.26 &&
        Math.abs((e.clientY - rect.top) / rect.height - 0.5) < 0.31
      )
        return "turn";
    }
    for (const result of ray.intersectObject(root)) {
      let node: T.Object3D = result.object;
      let action: Action | null = null;
      while (node?.visible && !node.userData.ignore) {
        if (!action && node.userData.action) action = node.userData.action;
        node = node.parent;
      }
      if (!node) return action;
    }
    return null;
  }
  function hide() {
    events.hover(null, 0, 0);
    canvas.style.cursor = "grab";
  }
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button !== 0 && e.button !== 2) return;
      canvas.setPointerCapture(e.pointerId);
      contacts.set(e.pointerId, new T.Vector2(e.clientX, e.clientY));
      origin.set(e.clientX, e.clientY);
      pan = e.shiftKey || e.button === 2;
      dragged = contacts.size > 1 || pan;
      hide();
      canvas.style.cursor = "grabbing";
    },
    options,
  );
  canvas.addEventListener("contextmenu", (e) => e.preventDefault(), options);
  canvas.addEventListener(
    "pointermove",
    (e) => {
      const pos = contacts.get(e.pointerId);
      if (!pos) {
        if (contacts.size || e.pointerType === "touch") return;
        const a = hit(e);
        canvas.style.cursor = a ? "pointer" : "grab";
        events.hover(
          a === "turn" ? null : a,
          e.clientX - field.getBoundingClientRect().left,
          e.clientY - field.getBoundingClientRect().top,
        );
        return;
      }
      const dx = e.clientX - pos.x,
        dy = e.clientY - pos.y;
      if (
        !dragged &&
        Math.hypot(e.clientX - origin.x, e.clientY - origin.y) < 4
      )
        return;
      dragged = true;
      if (
        !manual &&
        cursor > 0.72 &&
        cursor < 3.28 &&
        Math.abs(cursor - Math.round(cursor)) < 0.28 &&
        contacts.size === 1
      ) {
        collection.rotate(dx * 0.012, dy * 0.007);
        pos.set(e.clientX, e.clientY);
        return;
      }
      manual = true;
      const size = expanded()
        ? Math.min(canvas.clientWidth, canvas.clientHeight)
        : field.clientWidth;
      if (contacts.size === 2) {
        const second = [...contacts.values()].find((p) => p !== pos);
        const old = pos.distanceTo(second);
        pos.set(e.clientX, e.clientY);
        if (old > 2) zoom(pos.distanceTo(second) / old);
      }
      if (pan || contacts.size === 2) {
        point
          .set(-dx, dy, 0)
          .multiplyScalar(9.28 / (size * dest.zoom * contacts.size))
          .applyQuaternion(camera.quaternion);
        dest.target.add(point);
        bound();
      } else {
        dest.yaw -= (dx * 196) / size;
        dest.pitch = clamp(dest.pitch + (dy * 125) / size, 7, 82);
      }
      pos.set(e.clientX, e.clientY);
      request();
    },
    options,
  );
  canvas.addEventListener(
    "pointerup",
    (e) => {
      if (!contacts.delete(e.pointerId)) return;
      if (!dragged) {
        const a = hit(e);
        if (a === "turn") events.turn();
        else if (a) {
          events.select(a);
          if (a === "cat" || a === "chair") animate(a);
        }
      }
      if (!contacts.size) hide();
    },
    options,
  );
  canvas.addEventListener(
    "lostpointercapture",
    (e) => {
      contacts.delete(e.pointerId);
      if (!contacts.size) hide();
    },
    options,
  );
  canvas.addEventListener("pointerleave", hide, options);
  canvas.addEventListener(
    "wheel",
    (e) => {
      hide();
      if (!expanded() && !e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const ratio = 9.28 / Math.min(canvas.clientWidth, canvas.clientHeight);
      zoom(
        Math.exp(
          -clamp(
            e.deltaY * (e.ctrlKey ? 0.012 : e.deltaMode ? 0.075 : 0.00165),
            -0.38,
            0.38,
          ),
        ),
        (e.offsetX - canvas.clientWidth / 2) * ratio,
        (canvas.clientHeight / 2 - e.offsetY) * ratio,
      );
    },
    { ...options, passive: false },
  );
  canvas.addEventListener("webglcontextlost", events.lost, options);
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    frameScale = expanded() ? h / Math.min(w, h) : h / field.clientWidth;
    renderer.setPixelRatio(
      Math.min(2, Math.max(devicePixelRatio, 1.5), 2000 / Math.max(w, h)),
    );
    renderer.setSize(w, h, false);
    request();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const visibility = new IntersectionObserver((entries) => {
    inView = entries.at(-1)?.isIntersecting;
    if (!inView && !video.paused) pause();
    if (inView) request();
  });
  visibility.observe(canvas);
  document.addEventListener("visibilitychange", request, options);
  reduced.addEventListener("change", request, options);
  resize();
  theme(!document.documentElement.classList.contains("light"));
  function dispose() {
    disposed = true;
    video.pause();
    video.onended = null;
    video.removeAttribute("src");
    if (clip) {
      video.load();
      clip.dispose();
      display.map = code;
    }
    listener.abort();
    observer.disconnect();
    visibility.disconnect();
    cancelAnimationFrame(frame);
    collection.dispose();
    const resources = new Set<{ dispose: () => void }>();
    scene.traverse((m) => {
      if (m instanceof T.Mesh) {
        resources.add(m.geometry);
        resources.add(m.material);
        if (m.material.map) resources.add(m.material.map);
      }
    });
    for (const resource of resources) resource.dispose();
    sun.shadow.dispose();
    window.clearTimeout(idleTimer);
    air.dispose();
    studioLight.dispose();
    renderer.dispose();
  }
  return {
    theme,
    command,
    travel,
    content,
    focus,
    dispose,
    pins,
    demo,
    pause,
  };
}
