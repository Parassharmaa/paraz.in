import * as T from "three";

export function lighting(root: T.Group, scene: T.Scene) {
  const focus = { value: 0 };
  const dusk = { value: 0 };
  const materials = new Set<T.MeshStandardMaterial>();
  root.traverse((node) => {
    if (node instanceof T.Mesh && node.material.isMeshStandardMaterial)
      materials.add(node.material);
  });
  for (const mat of materials) {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.focusAmount = focus;
      shader.uniforms.dusk = dusk;
      shader.vertexShader = `varying vec3 studioPos;\n${shader.vertexShader.replace(
        "#include <worldpos_vertex>",
        `#include <worldpos_vertex>
      studioPos=(modelMatrix*vec4(transformed,1.)).xyz;`,
      )}`;
      shader.fragmentShader = `
       varying vec3 studioPos;

       uniform float dusk;
       uniform float focusAmount;
     ${shader.fragmentShader.replace(
       "#include <opaque_fragment>",
       `
       vec3 N=inverseTransformDirection(normal,viewMatrix);
       // Light reflected from the desk and warm LED channels below the shelves.
       vec3 p=studioPos;
       float led=0.;
       for(int i=0;i<3;i++){
         float y=3.505-1.09*float(i);
         vec3 d=vec3(clamp(p.x,-1.15,2.54),y,-2.05)-p;
         led+=max(0.,dot(N,normalize(d)))*smoothstep(-.04,.1,d.y)*smoothstep(0.,.48,1.88-abs(p.x-.68))/(1.+dot(d,d)*9.);
       }
       outgoingLight+=diffuseColor.rgb*vec3(3.35,1.43,.42)*led*dusk;
       // Soft window and warm opposing softbox reflections on bevels.
       vec3 R=reflect(-inverseTransformDirection(normalize(vViewPosition),viewMatrix),N);
       float glint=pow(max(0.,dot(R,normalize(vec3(-.94,.38,.2)))),12.)+
         .62*pow(max(0.,dot(R,normalize(vec3(.81,.78,-.3)))),20.);
       outgoingLight+=mix(vec3(.96,.85,.72),vec3(.56,.66,1.),dusk)*glint*
        (.055+metalnessFactor*.56);
       outgoingLight=mix(outgoingLight,outgoingLight*.61+vec3(.017,.014,.012),focusAmount);
       #include <opaque_fragment>`,
     )}`;
    };
  }
  // A high dynamic range studio environment for broad material reflections.
  const w = 256,
    h = 128,
    data = new Uint16Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const u = (i % w) / w,
      v = Math.floor(i / w) / h;
    const panel =
      Math.abs(u - 0.51) < 0.105 && v > 0.48 && v < 0.78
        ? 2.8
        : ((u > 0.79 && u < 0.83) || u < 0.08) && v > 0.33 && v < 0.66
          ? 4
          : 0;
    for (let channel = 0; channel < 3; channel++)
      data[i * 4 + channel] = T.DataUtils.toHalfFloat(
        (v * 0.49 + 0.06 + panel) * (1 - 0.06 * channel),
      );
    data[i * 4 + 3] = T.DataUtils.toHalfFloat(1);
  }
  const env = new T.DataTexture(data, w, h, T.RGBAFormat, T.HalfFloatType);
  env.mapping = T.EquirectangularReflectionMapping;
  env.needsUpdate = true;
  scene.environment = env;
  return {
    focus(t: number) {
      focus.value = t;
    },
    update(t: number) {
      dusk.value = t;
      scene.environmentIntensity = 0.46 - 0.32 * t;
    },
    dispose() {
      env.dispose();
    },
  };
}
