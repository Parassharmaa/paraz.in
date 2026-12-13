import * as T from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { items, portalKeys } from "./catalog";
import { loadSurfaces } from "./finishes";
import { badge } from "./graphics";
import { texture } from "./kit";
import { codeScreen, keyboardTexture, phoneTexture } from "./screens";

export async function loadRoom() {
  const [file, surfaces, pass] = await Promise.all([
    new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .loadAsync("/models/studio.glb"),
    loadSurfaces(),
    badge(0),
  ]);
  return { file, surfaces, pass };
}

export function atelier({
  file,
  surfaces,
  pass,
}: Awaited<ReturnType<typeof loadRoom>>) {
  const root = file.scene;
  const node = (name: string) => root.getObjectByName(name);
  const left = node("WindowWall"),
    back = node("BookWall");
  const buddy = new T.Group();
  buddy.name = "buddy";
  buddy.position.set(-1.469, 1.398, -1.43);
  const handset = new T.Mesh(
    new T.BoxGeometry(0.298, 0.054, 0.571),
    new T.MeshStandardMaterial({
      color: 0x252532,
      metalness: 0.4,
      roughness: 0.32,
    }),
  );
  buddy.add(handset);
  root.add(buddy);
  const lock = plane(
    buddy,
    texture(220, 434, (c) => {
      c.fillStyle = "#224a4c";
      c.fillRect(0, 0, 220, 434);
      c.fillStyle = "#f7ead4";
      c.textAlign = "center";
      c.font = "bold 45px sans-serif";
      c.fillText("Buddy", 110, 125);
      c.fillStyle = "#f88144";
      c.beginPath();
      c.arc(110, 249, 55, 0, 7);
      c.fill();
      c.fillStyle = "#213841";
      for (const x of [85, 120]) c.fillRect(x, 234, 12, 26);
    }),
    0,
    0.029,
    0,
    0.273,
    0.536,
  );
  lock.rotation.x = -Math.PI / 2;
  node("Mobile").name = "mempool";
  const actors = [...items, ...portalKeys, "cat", "chair", "lamp"];
  for (const name of actors) node(name).userData.action = name;
  const mapped = new Map<string, T.MeshStandardMaterial>();
  for (const [name, source, freq] of [
    ["oak", surfaces.wood, 6],
    ["woods", surfaces.wood, 5.5],
    ["rug", surfaces.wool, 12],
    ["suede", surfaces.linen, 16],
    ["black", surfaces.graphite, 16],
    ["linen", surfaces.linen, 18],
  ] as const) {
    const mat = source.clone();
    mat.name = name;
    mat.vertexColors = true;
    mat.map = mat.bumpMap = source.map.clone();
    mat.map.repeat.set(freq, freq);
    if (name === "woods") mat.color.setRGB(0.75, 0.663, 0.56);
    if (name === "linen") mat.color.setRGB(1.38, 2.56, 0.68);
    mapped.set(name, mat);
  }
  const lightMaterials = new Set<T.MeshStandardMaterial>();
  root.traverse((m) => {
    if (!(m instanceof T.Mesh)) return;
    const name = m.material.name;
    if (mapped.has(name)) m.material = mapped.get(name);
    if (["lit", "pixel", "cloud", "city"].includes(name))
      lightMaterials.add(m.material);
    m.castShadow = !["lit", "pixel", "city"].includes(name);
    m.receiveShadow = true;
    if (name === "city") m.visible = false;
  });
  function plane(
    parent: T.Object3D,
    map: T.Texture,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
  ) {
    const p = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map }),
    );
    p.position.set(x, y, z);
    parent.add(p);
    return p;
  }
  const city = [0.501, 0.001].map((offset, i) => {
    const map = i ? surfaces.sky.clone() : surfaces.sky;
    map.repeat.set(1, 0.498);
    map.offset.y = offset;
    const pane = plane(left, map, -3.159 + i * 0.002, 2.884, 0, 5.436, 2.762);
    pane.rotation.y = Math.PI / 2;
    pane.userData.ignore = true;
    if (i) {
      pane.material.transparent = true;
      pane.material.depthWrite = false;
    }
    return pane;
  });
  const display = plane(
    node("computer"),
    codeScreen(),
    0,
    0.956,
    0.072,
    1.958,
    1.123,
  ).material;
  const keycap = plane(
    node("writing"),
    keyboardTexture(),
    0,
    0.112,
    0,
    1.29,
    0.419,
  );
  keycap.rotation.x = -Math.PI / 2;
  keycap.material.transparent = true;
  keycap.material.depthWrite = false;
  plane(node("experience"), pass, 0, 0, 0.045, 0.458, 0.581);
  const phone = plane(
    node("mobile"),
    phoneTexture(),
    0,
    0.541,
    0.062,
    0.431,
    0.786,
  );
  phone.rotation.x = -0.164;
  const note = plane(
    node("notes"),
    texture(288, 88, (c) => {
      c.font = "bold 46px Georgia";
      c.fillStyle = "#441f19";
      c.fillText("CoWrite", 8, 50);
      c.fillRect(7, 64, 224, 3);
    }),
    -0.101,
    0.183,
    -0.17,
    0.52,
    0.159,
  );
  note.rotation.x = -Math.PI / 2;
  note.material.transparent = true;
  const bulb = new T.PointLight("#ffb452", 1, 2.72);
  bulb.position.set(-2.096, 2.135, -0.93);
  root.add(bulb);
  const lantern = new T.PointLight("#ffb85a", 0, 3.35);
  lantern.position.set(-1.97, 3.475, 2.338);
  left.add(lantern);
  const screen = new T.PointLight("#82dfff", 0, 1.6);
  screen.position.set(-1.66, 2.143, 0.32);
  root.add(screen);
  const studio = node("mempool"),
    rotors = [node("fan0"), node("fan1")];
  const mixer = new T.AnimationMixer(root);
  const clips = file.animations.map((clip) => {
    const action = mixer.clipAction(clip);
    action.play();
    action.paused = true;
    return { name: clip.name, action };
  });
  function pose(
    seconds: number,
    arm: number,
    cat: number,
    chair: number,
    night: number,
  ) {
    for (const { action, name } of clips) {
      const t =
        name === "KittenAction"
          ? cat
          : name === "chairAction"
            ? chair
            : name === "TailAction" || name === "BreathAction"
              ? (seconds / 6) % 1
              : arm;
      action.time = action.getClip().duration * t;
    }
    mixer.update(0);
    studio.rotation.z = 0.044 * Math.sin(seconds * 1.85);
    for (const rotor of rotors) rotor.rotation.z = seconds * 2.44;
    lantern.intensity = 0.05 + night * 4.2;
    screen.intensity = 0.12 + night * 0.72;
    for (const m of lightMaterials) {
      if (m.name === "cloud") {
        m.emissive.set("#ffb566");
        m.emissiveIntensity = 0.07 + night * 1.78;
      }
      if (m.name === "lit") m.emissiveIntensity = 0.28 + night * 2.24;
    }
  }
  return { root, left, back, city, display, bulb, pose };
}
