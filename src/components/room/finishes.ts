import * as T from "three";

export async function loadSurfaces() {
  const loader = new T.TextureLoader();
  const [sky, atlas] = await Promise.all(
    ["window", "surfaces"].map((name) =>
      loader.loadAsync(`/images/${name}.webp`),
    ),
  );
  sky.colorSpace = T.SRGBColorSpace;
  sky.anisotropy = 4;
  function surface(
    x: number,
    y: number,
    repeat: number,
    roughness: number,
    bumpScale: number,
  ) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = 512;
    const ctx = tile.getContext("2d");
    const size = atlas.image.width / 2;
    ctx.drawImage(
      atlas.image,
      size * x + 5,
      size * y + 5,
      size - 10,
      size - 10,
      0,
      0,
      512,
      512,
    );
    if (x === 0 && y === 0) {
      ctx.fillStyle = "rgba(255,225,193,.27)";
      ctx.fillRect(0, 0, 512, 512);
    }
    const map = new T.CanvasTexture(tile);
    map.colorSpace = T.SRGBColorSpace;
    map.wrapS = map.wrapT = T.MirroredRepeatWrapping;
    map.repeat.setScalar(repeat);
    map.anisotropy = 4;
    return new T.MeshStandardMaterial({
      map,
      roughness,
      bumpMap: map,
      bumpScale,
    });
  }
  const wood = surface(0, 0, 1, 0.51, 0.025);
  const linen = surface(1, 0, 1.6, 0.92, 0.06);
  const wool = surface(0, 1, 3, 0.98, 0.105);
  const graphite = surface(1, 1, 1, 0.45, 0.018);
  graphite.metalness = 0.28;
  atlas.dispose();
  return { wood, linen, wool, graphite, sky };
}
export type Surfaces = Awaited<ReturnType<typeof loadSurfaces>>;
