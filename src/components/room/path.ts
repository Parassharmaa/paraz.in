import * as T from "three";
import type { Action, Item } from "./catalog";
import { exhibits } from "./catalog";
import type { XYZ } from "./kit";

// Intermediate poses pull back around the chair before crossing the room.
// Frame is the vertical span in world units at the camera's point of interest.
type Pose = [
  at: number,
  yaw: number,
  pitch: number,
  frame: number,
  distance: number,
  focus: XYZ,
];

export function route(anchors: Record<Action, XYZ>) {
  const at = (name: Action) => anchors[name];
  const path: Pose[] = [
    [0, 45, 28, 9.28, 64, [0, 2.01, 0]],
    [0.42, 58, 33, 6, 11, [-0.83, 1.91, 0.49]],
    [1, 79, 26, 2.95, 4.5, [-1.89, 2.06, 0.34]],
    [1.45, 49, 25, 4.32, 7, [-0.98, 2.78, -0.84]],
    [2, 14, 18, 2.55, 4.1, [0.24, 3.78, -2.2]],
    [2.48, 30, 27, 5.58, 8.6, [1.32, 2.78, -0.42]],
    [3, 67, 15, 2.23, 3.67, [2.716, 0.83, 1.42]],
    [3.47, 58, 27, 4.44, 6.81, [2.04, 1.56, 0.93]],
    [4, 32, 25, 3.69, 5.66, at("arm")],
    [4.5, 47, 37, 6.23, 9, [0.41, 1.48, 1.22]],
    [5, 32, 23, 2.97, 4.3, [-0.77, 0.736, 2.17]],
    [5.49, 24, 27, 6.34, 10, [-1.21, 1.67, 1.04]],
    [6, 45, 28, 9.28, 64, [0, 2.01, 0]],
  ];
  const spline = new T.CatmullRomCurve3(
    path.map((p) => new T.Vector3(...p[5])),
    false,
    "catmullrom",
    0.44,
  );
  let selected: Item;
  function project(item: Item) {
    if (selected === item) return;
    selected = item;
    const e = exhibits[item];
    const zoom = item === "arm" ? 2.58 : e.zoom;
    path[8] = [
      4,
      e.angle,
      e.elevation,
      9.28 / zoom,
      item === "arm" ? 5.66 : Math.max(3.32, 12 / zoom),
      at(item),
    ];
    spline.points[8].set(...at(item));
  }
  function sample(t: number) {
    const segment = Math.min(
      path.length - 2,
      path.findLastIndex((p) => p[0] <= t),
    );
    const a = path[segment],
      b = path[segment + 1];
    // Ease into stops, but maintain velocity through the intermediate poses.
    const u = (t - a[0]) / (b[0] - a[0]);
    const f = segment % 2 === 0 ? u * u * (2 - u) : u * (1 + u - u * u);
    const lerp = (axis: 1 | 2 | 3 | 4) => T.MathUtils.lerp(a[axis], b[axis], f);
    return {
      yaw: lerp(1),
      pitch: lerp(2),
      zoom: 9.28 / lerp(3),
      distance: 1 / T.MathUtils.lerp(1 / a[4], 1 / b[4], f),
      target: spline.getPoint((segment + f) / (path.length - 1)),
    };
  }
  return { sample, project };
}
