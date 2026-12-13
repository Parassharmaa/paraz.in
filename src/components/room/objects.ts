import * as T from "three";
import type { Item } from "./catalog";
import type { ExhibitView, Story } from "./editions";
import { dispose, model } from "./exhibit";

export type Selection = {
  book: Story;
  paper: number;
  role: number;
  item: Item;
  paused: boolean;
  flipped: boolean;
};

export function objects(scene: T.Scene, request: () => void) {
  const rack = new T.Group();
  scene.add(rack);
  const slots = ["writing", "research", "experience"].map((name, index) => {
    const group = new T.Group();
    group.name = name;
    group.visible = false;
    group.userData.item = index;
    rack.add(group);
    return {
      group,
      key: "",
      asset: null as Awaited<ReturnType<typeof model>>,
      spin: 0,
      since: 0,
    };
  });
  let dead = false,
    clock = 0,
    last = 0,
    selection: Selection;
  let horizontal = 0,
    vertical = 0;
  function rotate(x: number, y: number) {
    horizontal += x;
    vertical = T.MathUtils.clamp(vertical + y, -0.8, 0.8);
    request();
  }
  function reset() {
    horizontal = vertical = 0;
  }
  const studies = ["valley", "gate", "pulse"] as const;
  async function replace(index: number, key: string, view: ExhibitView) {
    const slot = slots[index];
    if (slot.key === key) return;
    reset();
    slot.key = key;
    try {
      const next = await model(view);
      if (dead || slot.key !== key) {
        dispose(next.obj);
        return;
      }
      if (slot.asset) {
        slot.group.remove(slot.asset.obj);
        dispose(slot.asset.obj);
      }
      slot.asset = next;
      slot.group.add(next.obj);
      slot.spin = 0;
      slot.since = performance.now();
      request();
    } catch (error) {
      if (!dead && slot.key === key) {
        slot.key = "";
        console.warn("Could not load studio object", error);
      }
    }
  }
  function load(s: Selection, t: number) {
    selection = s;
    if (t < 1.9 && s.book)
      void replace(0, s.book.slug, { kind: "volume", story: s.book });
    if (t > 0.75 && t < 3.04)
      void replace(1, studies[s.paper], { kind: studies[s.paper] });
    if (t > 1.73 && t < 4.3)
      void replace(2, String(s.role), { kind: "pass", index: s.role });
  }
  function tick(
    t: number,
    ms: number,
    camera: T.PerspectiveCamera,
    span: number,
    dist: number,
    reduced: boolean,
  ) {
    if (!selection) return 0;
    const play = !selection.paused && !reduced;
    if (play) clock += Math.min(65, ms - last) / 1000;
    last = ms;
    let moving = 0;
    for (const [i, slot] of slots.entries()) {
      const step = t - (i + 1);
      const power = 1 - T.MathUtils.smootherstep(Math.abs(step), 0.1, 0.43);
      const node = slot.group;
      node.visible = power > 0.002 && !!slot.asset;
      if (!node.visible) continue;
      const age = reduced
        ? 1
        : T.MathUtils.smootherstep(ms - slot.since, 0, 390);
      const target = selection.flipped ? Math.PI : 0;
      slot.spin = reduced ? target : T.MathUtils.lerp(slot.spin, target, 0.175);
      const p = power * age;
      const depth = Math.min(dist * 0.57, 1.95);
      const frame = (depth * span) / dist;
      const rise = (1 - power) * 0.42;
      node.position
        .set(
          0,
          frame * (-rise + (play ? 0.012 * Math.sin(clock * 1.8) : 0)),
          -depth,
        )
        .applyQuaternion(camera.quaternion)
        .add(camera.position);
      const angle =
        horizontal +
        [0.34, -0.56, -0.22][i] +
        step * 0.8 +
        slot.spin +
        (1 - p) * 1.15;
      node.rotation.set(
        vertical + (i === 1 ? (selection.paper === 0 ? 0.54 : 0.27) : 0.082),
        angle + (play ? 0.051 * Math.sin(clock) : 0),
        i === 2
          ? -0.099 + (play ? 0.05 * Math.sin(1.8 * clock) : 0)
          : i === 0
            ? -0.052
            : 0,
      );
      node.quaternion.premultiply(camera.quaternion);
      node.scale.setScalar(p * frame * (i === 1 ? 0.124 : 0.183));
      for (const animate of slot.asset.motions) animate(clock);
      if (age < 1 || Math.abs(slot.spin - target) > 0.001) moving = 2;
      else if (play) moving = 1;
    }
    return moving;
  }
  return {
    load,
    tick,
    rotate,
    reset,
    dispose() {
      dead = true;
      rack.removeFromParent();
      for (const s of slots) if (s.asset) dispose(s.asset.obj);
    },
  };
}
