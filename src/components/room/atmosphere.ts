import * as T from "three";
import { texture } from "./kit";

// Camera-facing light scatter, anchored to individual fixtures in world space.
export function atmosphere(root: T.Group) {
  const light = texture(96, 96, (c) => {
    const gradient = c.createRadialGradient(48, 48, 0, 48, 48, 48);
    gradient.addColorStop(0, "#ffffffff");
    gradient.addColorStop(0.22, "#ffffff86");
    gradient.addColorStop(0.54, "#ffffff23");
    gradient.addColorStop(1, "#ffffff00");
    c.fillStyle = gradient;
    c.fillRect(0, 0, 96, 96);
  });
  function sprite(
    parent: T.Object3D,
    color: string,
    size: number,
    x: number,
    y: number,
    z: number,
  ) {
    const material = new T.SpriteMaterial({
      map: light,
      color,
      transparent: true,
      opacity: 0,
      blending: T.AdditiveBlending,
      depthWrite: false,
    });
    const sprite = new T.Sprite(material);
    sprite.userData.ignore = true;
    parent.add(sprite);
    sprite.scale.setScalar(size);
    sprite.position.set(x, y, z);
    return sprite;
  }
  const haze = sprite(root, "#ff9637", 1.97, -2.01, 2.19, -0.87);
  const filament = sprite(root, "#ffd969", 0.68, -2.0, 2.242, -0.84);
  const glow = sprite(root, "#4cdafa", 1.94, -2.067, 2.154, 0.36);
  const shade = (w: number, d: number, x: number, y: number, z: number) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({
        map: light,
        color: "#240f09",
        transparent: true,
        opacity: 0.63,
        depthWrite: false,
      }),
    );
    m.position.set(x, y, z);
    m.rotation.x = -Math.PI / 2;
    m.userData.ignore = true;
    root.add(m);
    return m;
  };
  shade(2.8, 1.88, -0.73, 0.061, 2.21);
  shade(2.55, 2.4, -0.48, 0.061, 0.29);
  shade(1.91, 1.39, -2.26, 0.013, 2.31);
  shade(1.69, 1.34, 2.102, 1.173, -0.164);
  const carShadow = shade(1.55, 0.869, 2.109, 1.201, 0.96);
  const car = root.getObjectByName("Wrist");
  const lightAnchor = new T.Vector3();
  const lantern = sprite(root, "#ffae62", 1.8, -2.11, 3.699, 2.56);
  const orbit = sprite(root, "#ffb560", 1.27, -1.73, 4.13, -2.45);
  const steam = Array.from({ length: 14 }, () =>
    sprite(root, "#fff8e8", 0.128, 0, 0, 0),
  );
  const beams = [1.415, 2.505, 3.585].map((y) => {
    const s = sprite(root, "#ff9d3b", 1, 0.68, y - 0.08, -1.973);
    s.scale.set(2.34, 1.61, 1);
    return s;
  });
  const materials = [
    haze,
    filament,
    glow,
    lantern,
    orbit,
    ...steam,
    ...beams,
  ].map((s) => s.material);
  return {
    tick(t: number, night: number) {
      car.localToWorld(lightAnchor.set(0, -0.986, 0));
      const distance = Math.max(0, lightAnchor.y - 1.421);
      carShadow.position.x = lightAnchor.x;
      carShadow.position.z = lightAnchor.z;
      carShadow.material.opacity = 0.78 / (1 + distance * 4);
      lantern.visible = root.getObjectByName("WindowWall").visible;
      lantern.material.opacity = night * 0.54;
      orbit.material.opacity = 0.095 + night * 0.41;
      haze.material.opacity = 0.08 + 0.35 * night;
      filament.material.opacity = 0.12 + 0.69 * night;
      glow.material.opacity = 0.05 + 0.2 * night;
      for (const beam of beams) beam.material.opacity = 0.15 * night;
      for (const [i, p] of steam.entries()) {
        const f = (i / steam.length + t * 0.408) % 1;
        p.position.set(
          -1.535 + f * 0.069 * Math.cos(f * 7 + t * 2),
          1.701 + 0.713 * f,
          1.305 + 0.051 * Math.sin(t * 1.83 + f * 8),
        );
        p.scale.set(0.07 + 0.195 * f, 0.155 + 0.19 * f, 1);
        p.material.opacity = Math.sin(f * Math.PI) * (0.122 + 0.058 * night);
      }
    },
    dispose() {
      light.dispose();
      for (const m of materials) m.dispose();
    },
  };
}
