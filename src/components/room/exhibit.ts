import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { ExhibitView } from "./editions";
import { badge, bookCover, reverse } from "./graphics";

const loader = new GLTFLoader();
export function dispose(obj: T.Object3D) {
  obj.traverse((m) => {
    if (m instanceof T.Mesh) {
      m.geometry.dispose();
      m.material.map?.dispose();
      m.material.dispose();
    }
  });
}
export async function model(view: ExhibitView) {
  const [file, cover] = await Promise.all([
    loader.loadAsync(`/models/${view.kind}.glb`),
    view.kind === "volume"
      ? bookCover(view.story)
      : view.kind === "pass"
        ? badge(view.index)
        : null,
  ]);
  const obj = file.scene;
  if (cover && (view.kind === "volume" || view.kind === "pass")) {
    const book = view.kind === "volume";
    const map = new T.Mesh(
      new T.PlaneGeometry(book ? 2.55 : 2.39, book ? 3.72 : 3.15),
      new T.MeshStandardMaterial({ map: cover, roughness: 0.74 }),
    );
    map.position.set(book ? 0.029 : 0, 0, book ? 0.254 : 0.12);
    obj.add(map);
    const back = new T.Mesh(
      map.geometry,
      new T.MeshStandardMaterial({ map: reverse(view), roughness: 0.8 }),
    );
    back.position.set(map.position.x, 0, book ? -0.254 : -0.09);
    back.rotation.y = Math.PI;
    obj.add(back);
  }
  const motions: ((t: number) => void)[] = [];
  const bindings = new Map<string, T.Object3D>();
  obj.traverse((m) => {
    if (!(m instanceof T.Mesh)) return;
    m.castShadow = m.receiveShadow = true;
    const base = m.position.clone();
    bindings.set(m.name, m);
    if (m.name.startsWith("gate_Signal")) {
      const i = Number(m.name.slice(11));
      motions.push((t) => {
        m.scale.y =
          0.56 +
          0.46 * Math.cos(i * 0.38 + t * 4.1) ** 2 +
          0.18 * Math.sin(i * 1.6 - t * 2.1);
      });
    }
    if (m.name.startsWith("valley_Cloud"))
      motions.push((t) => {
        m.position.x = base.x + 0.11 * Math.sin(t * 0.79 + base.z);
      });
    if (m.name.startsWith("valley_Current"))
      motions.push((t) => {
        m.position.z = base.z + 0.068 * Math.sin(t * 3 + base.z * 4);
      });
  });
  if (view.kind === "pulse")
    for (let i = 0; i < 11; i++) {
      const pivot = new T.Group();
      pivot.position.set((i - 5) * 0.29, 2.79, 0);
      obj.add(pivot);
      for (const key of ["Cord", "Bob", "Collar"]) {
        const child = bindings.get(`pulse_${key}${i}`);
        if (child) pivot.attach(child);
      }
      motions.push((t) => {
        pivot.rotation.x =
          0.56 * Math.cos(t * Math.sqrt(12 / (1.93 - 0.091 * i)) + i * 0.58);
      });
    }
  const portrait = !!cover;
  obj.position.y = portrait ? (view.kind === "pass" ? -0.42 : 0) : -1.16;
  return { obj, motions };
}

export function exhibit(
  canvas: HTMLCanvasElement,
  ready: (ok: boolean) => void,
) {
  const r = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const pivot = new T.Group();
  scene.add(pivot);
  const camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 44);
  camera.position.z = 15;
  const sun = new T.DirectionalLight("#fff3e7", 2.32);
  sun.position.set(-4, 7, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.011;
  const fill = new T.DirectionalLight("#d7edff", 1.03);
  fill.position.set(4, 1, -3);
  const ambient = new T.HemisphereLight("#fff", "#ffe6ce", 1.7);
  const edge = new T.PointLight("#ff9752", 0, 7);
  edge.position.set(-2, 1, 2.2);
  scene.add(sun, fill, ambient, edge);
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  let current: Awaited<ReturnType<typeof model>>,
    v: ExhibitView,
    dead = false,
    visible = true,
    drag = false,
    stopped = false;
  let timer = 0,
    id = 0,
    version = 0,
    last = 0,
    elapsed = 0,
    dx = 0,
    dy = 0,
    tx = 0,
    ty = 0,
    enter = 0,
    down = 0;
  const page = document.documentElement;
  let night = Number(!page.classList.contains("light")),
    lighting = night,
    drift = 0;
  const themeWatch = new MutationObserver(() => {
    night = Number(!page.classList.contains("light"));
    request();
  });
  themeWatch.observe(page, { attributeFilter: ["class"] });
  function request() {
    if (!dead && visible && !id) id = requestAnimationFrame(draw);
  }
  function draw(ms: number) {
    clearTimeout(timer);
    id = 0;
    if (dead || !current || !visible) return;
    const dt = Math.min(0.06, (ms - last) * 0.001);
    last = ms;
    const motion = !stopped && !reduced.matches;
    if (motion) elapsed += dt;
    lighting = T.MathUtils.damp(lighting, night, 7, dt);
    if (reduced.matches || Math.abs(lighting - night) < 0.001) lighting = night;
    sun.intensity = 2.32 - lighting * 0.82;
    fill.intensity = 1.03 + lighting * 1.62;
    ambient.intensity = 1.7 - lighting * 0.62;
    edge.intensity = lighting * 5.5;
    const a = reduced.matches ? 1 : 1 - Math.exp(-dt * 14);
    dy += (ty - dy) * a;
    dx += (tx - dx) * a;
    enter = reduced.matches ? 1 : Math.min(1, enter + 2.15 * dt);
    const travel =
      motion && !page.querySelector("[data-travelling]")
        ? T.MathUtils.clamp(
            (canvas.getBoundingClientRect().top + canvas.clientHeight * 0.5) /
              innerHeight -
              0.5,
            -0.78,
            0.78,
          )
        : 0;
    drift += (travel - drift) * a;
    const rest = (1 - enter) ** 3;
    const book = v.kind === "volume",
      pass = v.kind === "pass";
    pivot.scale.setScalar(1 - rest * 0.29);

    pivot.rotation.set(
      dx + (book ? 0.11 : pass ? 0.045 : v.kind === "valley" ? 0.56 : 0.32),
      dy +
        (book ? 0.36 : pass ? -0.21 : -0.54) +
        rest * 0.9 +
        drift * 0.39 +
        (motion ? 0.064 * Math.sin(elapsed * 1.1) : 0),
      pass
        ? -0.095 + (motion ? 0.061 * Math.sin(elapsed * 1.7) : 0)
        : book
          ? -0.065
          : 0,
      "XYZ",
    );
    pivot.position.y = motion ? 0.052 * Math.sin(elapsed * 1.7) : 0;
    for (const animate of current.motions) animate(elapsed);
    r.render(scene, camera);
    if (
      lighting !== night ||
      enter < 1 ||
      Math.abs(ty - dy) + Math.abs(tx - dx) > 0.001
    )
      request();
    else if (motion) timer = window.setTimeout(request, 30);
  }
  function size() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const portrait = v?.kind === "volume" || v?.kind === "pass";
    const unit = portrait
      ? Math.max(2.51 / h, 1.95 / w)
      : Math.max(2.44 / h, 3.09 / w);
    Object.assign(camera, {
      left: -unit * w,
      right: unit * w,
      top: unit * h,
      bottom: -unit * h,
    });
    camera.updateProjectionMatrix();
    r.setPixelRatio(Math.min(2, Math.max(1.5, devicePixelRatio)));
    r.setSize(w, h, false);
    request();
  }
  async function show(view: ExhibitView) {
    const token = ++version;
    try {
      const next = await model(view);
      if (dead || token !== version) {
        dispose(next.obj);
        return;
      }
      if (current) {
        pivot.remove(current.obj);
        dispose(current.obj);
      }
      v = view;
      current = next;
      pivot.add(next.obj);
      enter = tx = ty = dx = dy = 0;
      size();
      ready(true);
    } catch (error) {
      if (token === version && !dead) {
        ready(false);
        console.warn("3D exhibit unavailable", error);
      }
    }
  }
  const events = new AbortController(),
    opts = { signal: events.signal };
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      drag = true;
      down = e.clientX;
      canvas.setPointerCapture(e.pointerId);
    },
    opts,
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (!drag) return;
      ty += e.movementX * 0.011;
      tx = T.MathUtils.clamp(tx + e.movementY * 0.006, -0.82, 0.81);
      request();
    },
    opts,
  );
  function turn() {
    tx = 0;
    ty = (Math.round(ty / Math.PI) + 1) * Math.PI;
    request();
  }
  canvas.addEventListener(
    "pointerup",
    (e) => {
      if (Math.abs(down - e.clientX) < 4) turn();
    },
    opts,
  );
  canvas.addEventListener(
    "lostpointercapture",
    () => {
      drag = false;
    },
    opts,
  );
  canvas.addEventListener(
    "unfold-exhibit",
    () => {
      enter = 0;
      tx = ty = dx = dy = 0;
      request();
    },
    opts,
  );
  const observer = new ResizeObserver(size);
  observer.observe(canvas);
  const watch = new IntersectionObserver((entries) => {
    visible = entries.at(-1).isIntersecting;
    request();
  });
  watch.observe(canvas);
  reduced.addEventListener("change", request, opts);
  return {
    show,
    turn,
    pause(value: boolean) {
      stopped = value;
      request();
    },
    reset() {
      tx = ty = 0;
      request();
    },
    destroy() {
      dead = true;
      clearTimeout(timer);
      cancelAnimationFrame(id);
      events.abort();
      observer.disconnect();
      themeWatch.disconnect();
      watch.disconnect();
      if (current) dispose(current.obj);
      sun.shadow.dispose();
      r.dispose();
    },
  };
}
