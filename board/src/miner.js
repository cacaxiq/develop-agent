import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { animate } from "motion";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
export function createMine(canvas, open) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-4, 4, 3, -3, 0.1, 60);
  scene.background = new T.Color(0x9eb7d2);
  const white = 0xeaf3ff,
    orange = 0xff6506,
    ink = 0x172134,
    steel = 0x596981,
    blue = 0x125add;
  function put(parent, obj, x, y, z) {
    parent.add(obj);
    obj.position.set(x, y, z);
    return obj;
  }
  const group = (...a) => put(a[0], new T.Group(), ...a.slice(1));
  function mesh(p, g, c, x, y, z) {
    const m = put(
      p,
      new T.Mesh(
        g,
        c.isMaterial
          ? c
          : new T.MeshStandardMaterial({
              color: c,
              roughness: 0.43,
              metalness: 0.14,
            }),
      ),
      x,
      y,
      z,
    );
    m.castShadow = m.receiveShadow = true;
    return m;
  }
  const box = (p, c, x, y, z, w, h, d, r = 0) =>
    mesh(
      p,
      r ? new RoundedBoxGeometry(w, h, d, 3, r) : new T.BoxGeometry(w, h, d),
      c,
      x,
      y,
      z,
    );
  const ball = (p, c, x, y, z, a, b = a, d = a) => {
    let o = mesh(p, new T.SphereGeometry(1, 24, 16), c, x, y, z);
    o.scale.set(a, b, d);
    return o;
  };
  const cyl = (p, c, x, y, z, r, h) =>
    mesh(p, new T.CylinderGeometry(r, r, h, 16), c, x, y, z);
  const lit = (color) => new T.MeshBasicMaterial({ color });
  const lamp = lit(0xfffbe0);
  put(scene, new T.HemisphereLight(0xe4efff, 0xaaa6bd, 1.65), 0, 0, 0);
  put(scene, new T.DirectionalLight(0xffedd7, 2.45), -4, 8, 5);
  put(scene, new T.DirectionalLight(0xbadfff, 3), 3, 4, -4);
  let seed = 17;
  function rand() {
    return (seed = (seed * 16807) % 2147483647) / 2147483647;
  }
  function rock(x, y, z, s) {
    let m = mesh(
      scene,
      new T.DodecahedronGeometry(s, 0),
      new T.MeshStandardMaterial({
        color: [0x344055, 0x536076, 0x283345, 0x697689][Math.floor(rand() * 4)],
        flatShading: true,
      }),
      x,
      y,
      z,
    );
    m.rotation.set(rand(), rand(), rand());
    return m;
  }
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const terrain = new T.TextureLoader().load("QUARRY_ASSET", () => draw());
  terrain.colorSpace = T.SRGBColorSpace;
  scene.background = terrain;
  scene.fog = null;
  const env = terrain.clone();
  terrain.onUpdate = () => {
    if (!env.image) return;
    env.mapping = T.EquirectangularReflectionMapping;
    env.needsUpdate = true;
    scene.environment = env;
    scene.environmentIntensity = 0.52;
    terrain.onUpdate = null;
  };
  function theme() {
    scene.backgroundIntensity = dark.matches ? 0.64 : 1;
    draw();
  }
  dark.addEventListener("change", theme);
  scene.backgroundIntensity = dark.matches ? 0.64 : 1;
  function shadow(p, w, d) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d"),
      g = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
    g.addColorStop(0, "#000");
    g.addColorStop(0.52, "#061023ac");
    g.addColorStop(1, "#0000");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const mat = new T.MeshBasicMaterial({
      map: new T.CanvasTexture(c),
      transparent: true,
      depthWrite: false,
    });
    mesh(p, new T.PlaneGeometry(w, d), mat, 0, 0.012, 0).rotation.x =
      -Math.PI / 2;
  }
  function halo(parent, x, y, z, size, color) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d"),
      g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "white");
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const sprite = put(
      parent,
      new T.Sprite(
        new T.SpriteMaterial({
          map: new T.CanvasTexture(c),
          color,
          transparent: true,
          opacity: 0.6,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      ),
      x,
      y,
      z,
    );
    sprite.scale.setScalar(size);
    return sprite;
  }
  function crystal(p, x, y, z, size) {
    let g = group(p, x, y, z);
    halo(g, 0, 0, 0, size * 5, 0xff149b);
    const pink = new T.MeshStandardMaterial({
      color: 0xff329f,
      emissive: 0xa30055,
      flatShading: true,
    });
    mesh(g, new T.OctahedronGeometry(size), pink, 0, 0, 0).scale.y = 1.6;
    const lines = new T.LineSegments(
      new T.EdgesGeometry(g.children[1].geometry),
      new T.LineBasicMaterial({ color: 0xffebfe }),
    );
    g.children[1].add(lines);
    return g;
  }
  function miner(id, name, color) {
    const ice = lit(0xb9ffff);
    const bot = group(scene, -0.72, 0, 0);
    bot.rotation.y = 0.27;
    const body = group(bot, 0, 1, 0);
    for (let s of [-1, 1]) {
      let foot = group(bot, s * 0.34, 0, 0);
      foot.rotation.y = s * 0.18;
      box(foot, ink, 0, 0.105, 0.1, 0.56, 0.2, 0.79, 0.09);
      box(foot, white, 0, 0.25, 0.1, 0.54, 0.32, 0.76, 0.14);
      box(foot, ink, 0, 0.59, 0, 0.34, 0.62, 0.37, 0.09);
      box(foot, white, 0, 0.57, 0.03, 0.43, 0.37, 0.48, 0.12);
      box(foot, orange, 0, 0.59, 0.274, 0.25, 0.064, 0.03, 0.012);
    }
    box(body, ink, 0, 0.01, 0, 0.96, 0.35, 0.64, 0.14);
    box(body, color, 0, 0.48, 0, 1.05, 0.94, 0.71, 0.22);
    box(body, ink, 0, 0.15, 0, 1.1, 0.19, 0.77, 0.07);
    box(body, steel, 0, 0.15, 0.391, 0.29, 0.16, 0.06, 0.03);
    for (let s of [-1, 1]) {
      box(body, white, s * 0.31, 0.58, 0.348, 0.12, 0.59, 0.029, 0.012);
      box(body, ink, s * 0.49, 0.14, 0.24, 0.21, 0.27, 0.36, 0.055);
    }
    box(body, ink, 0, 0.62, 0.367, 0.37, 0.23, 0.05, 0.035);
    for (let i = -1; i <= 1; i++)
      box(body, ice, 0.086 * i, 0.62, 0.397, 0.05, 0.11, 0.015);
    cyl(body, ink, 0, 1, 0, 0.29, 0.32);
    const head = group(body, 0, 1.61, 0);
    box(head, white, 0, 0, 0, 1.75, 1.32, 1.36, 0.45);
    box(head, ink, 0, 0, 0.48, 1.54, 0.94, 0.44, 0.215);
    box(head, 0x030916, 0, 0.005, 0.51, 1.48, 0.88, 0.42, 0.202);
    for (let s of [-1, 1]) {
      for (let [x, c, r] of [
        [0.84, ink, 0.25],
        [0.92, steel, 0.19],
        [0.951, orange, 0.119],
      ])
        cyl(head, c, x * s, -0.03, 0, r, 0.097).rotation.z = Math.PI / 2;
      for (let i = 0; i < 3; i++)
        box(
          head,
          steel,
          s * (0.33 + i * 0.055),
          -0.494,
          0.565,
          0.025,
          0.06,
          0.03,
        );
    }
    halo(head, 0, 0.75, 1, 0.78, 0xffcb70);
    const eyes = [];
    for (let s of [-1, 1]) {
      let e = group(head, s * 0.316, 0, 0.73);
      const pixels = put(
        e,
        new T.InstancedMesh(new T.BoxGeometry(0.045, 0.045, 0.014), ice, 15),
        0,
        0,
        0,
      );
      pixels.frustumCulled = false;
      eyes.push(e);
    }
    mesh(
      head,
      new T.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      orange,
      0,
      0.49,
      0,
    ).scale.set(0.94, 0.64, 0.79);
    ball(head, orange, 0, 0.486, 0.057, 1, 0.106, 0.939);
    ball(head, ink, 0, 0.435, 0.048, 0.96, 0.083, 0.9);
    box(head, orange, 0, 0.97, 0, 0.22, 0.36, 0.87, 0.106);
    for (let [z, c, r] of [
      [0.768, ink, 0.234],
      [0.846, steel, 0.194],
      [0.91, lamp, 0.146],
    ])
      cyl(head, c, 0, 0.75, z, r, 0.12).rotation.x = Math.PI / 2;

    const arms = [];
    for (let s of [-1, 1]) {
      let a = group(body, s * 0.57, 0.71, 0);
      arms.push(a);
      ball(a, ink, 0, 0, 0, 0.2);
      box(a, white, s * 0.19, 0, 0, 0.39, 0.39, 0.43, 0.14);
      ball(a, ink, s * 0.408, 0, 0, 0.17);
      box(a, white, s * 0.56, 0, 0.07, 0.316, 0.39, 0.4, 0.11);
      box(a, orange, s * 0.68, 0, 0.07, 0.092, 0.4, 0.404, 0.04);
      box(a, ink, s * 0.843, 0, 0.1, 0.33, 0.32, 0.38, 0.102);
      for (let i = -1; i <= 1; i++)
        box(a, 0x354158, s * 0.85, i * 0.088, 0.28, 0.21, 0.076, 0.085, 0.035);
    }
    arms[0].rotation.z = id === "po" ? 0.62 : 1.27;
    if (id === "security" || id === "reviewer")
      box(body, ink, 0, 0.8, 0.39, 0.45, 0.065, 0.09);
    if (id === "qa") box(arms[0], blue, -0.84, 0.04, 0.32, 0.72, 0.53, 0.06);
    if (id === "deploy") box(body, orange, 0, 0.84, 0.34, 0.65, 0.1, 0.15);
    if (id === "infra") box(body, ink, 0, 0.34, 0.37, 0.87, 0.07, 0.07);
    const tool = group(arms[1], 0.85, 0, 0.09);
    if (name === "pickaxe") {
      cyl(tool, ink, 0, 0.22, 0, 0.063, 1.53);
      for (let y of [-0.49, 0.22, 0.85])
        cyl(tool, orange, 0, y, 0, 0.072, 0.089);
      box(tool, steel, 0, 0.99, 0, 0.28, 0.24, 0.214, 0.042);
      for (let s of [-1, 1]) {
        let blade = mesh(
          tool,
          new T.CylinderGeometry(0.012, 0.137, 0.58, 5),
          0x92a6c1,
          s * 0.366,
          0.91,
          0,
        );
        blade.rotation.z = -s * 1.83;
      }
    } else equip(tool, name);
    const prize = crystal(arms[1], 0.86, 0.42, 0.12, 0.238);
    const warning = group(bot, 1.41, 2.77, 0);
    ball(warning, 0xff3610, 0, 0, 0, 0.305, 0.305, 0.11);
    box(warning, lamp, 0, 0.066, 0.12, 0.06, 0.22, 0.02);
    ball(warning, lamp, 0, -0.116, 0.12, 0.04);
    const sweat = group(head, -0.65, 0.05, 0.74);
    ball(sweat, ice, 0, 0, 0, 0.066, 0.096, 0.045);
    mesh(sweat, new T.ConeGeometry(0.062, 0.13, 10), ice, 0, 0.097, 0);
    const digging = [
      "pickaxe",
      "chisel",
      "hammer",
      "sledge",
      "shovel",
      "brush",
    ].includes(name);
    const ore = group(bot, 1.66, 0, 0.08);
    if (digging) {
      shadow(ore, 2.4, 1.85);
      for (let i = 0; i < 6; i++) {
        const r = rock(0, 0, 0, 0.26 + rand() * 0.21);
        r.material.map = terrain;
        r.material.color.set(0xd4ddff);
        const uv = r.geometry.attributes.uv;
        for (let k = 0; k < uv.count; k++)
          uv.setXY(k, 0.86 + 0.13 * uv.getX(k), 0.82 + 0.17 * uv.getY(k));
        ore.add(r);
        r.position.set(
          rand() - 0.46,
          0.14 + rand() * 0.16,
          rand() * 0.66 - 0.32,
        );
      }
      for (let i = -1; i <= 1; i++)
        crystal(
          ore,
          i * 0.19,
          0.68 - Math.abs(i) * 0.12,
          0.09,
          0.19,
        ).rotation.z = -i * 0.5;
    }
    const sparks = group(bot, 1.74, 0.94, 0.18);
    if (digging)
      for (let i = 0; i < 7; i++)
        box(sparks, lamp, 0, 0, 0, 0.026, 0.13, 0.026);
    return {
      bot,
      pose(state, t, ratio) {
        let tired = state === "Tired",
          done = state === "Done",
          working = state === "Working",
          blocked = state === "Blocked";
        if (ratio >= 1) t = 0;
        let swing = working || tired ? Math.sin(t * (tired ? 1.5 : 4)) : 0;
        arms[1].rotation.z = done
          ? 0.28
          : working || tired
            ? -0.13 + swing * 0.4
            : -1.19;
        if (!done && !working && !tired) arms[1].rotation.z = -0.97;
        tool.rotation.z =
          digging && (working || tired) ? -0.47 + swing * 0.24 : 0.55;
        ore.visible = digging && !done;
        sparks.visible = digging && working && swing < -0.65 && ratio < 1;
        if (sparks.visible) {
          const f = (Math.cos(t * 4) + 0.76) / 1.52;
          sparks.children.forEach((m, i) => {
            m.position.set(
              (i - 3) * 0.17 * f,
              Math.sin(f * 2.7) * (0.3 + (i % 3) * 0.19),
              0.25 * f,
            );
            m.rotation.z = (3 - i) * 0.29;
          });
        }
        if (!digging && working) {
          arms[1].rotation.z = -0.23 + 0.095 * swing;
          tool.rotation.z = 0.2 + 0.093 * swing;
        }
        tool.visible = !done;
        prize.visible = done;
        warning.visible = blocked;
        sweat.visible = tired;
        sweat.position.y = 0.08 - 0.23 * (1 + Math.sin(t * 3));
        head.rotation.x = tired ? 0.31 : working ? 0.13 - 0.09 * swing : 0;
        head.rotation.y = working ? 0.24 : 0;
        body.rotation.z = tired ? -0.18 : working ? -0.12 + swing * 0.11 : 0;
        body.position.y =
          1 +
          0.023 * Math.sin(t * 3) +
          (working ? 0.087 * swing : done ? 0.046 * Math.sin(t * 4) : 0);
        if (done) {
          arms[1].rotation.z = 0.34 + 0.09 * Math.sin(t * 3);
          head.rotation.z = 0.105;
          prize.rotation.y = t * 2;
        } else head.rotation.z = blocked ? -0.17 : 0;
        arms[0].rotation.z = working ? 1.02 + 0.22 * swing : done ? 0.89 : 1.27;
        eyes.forEach((e, i) => {
          e.rotation.z = (i ? 1 : -1) * (blocked || tired ? 0.38 : 0);
          e.scale.y = tired ? 0.22 : Math.cos(t * 2.7) < -0.994 ? 0.085 : 1;
          const pixels = e.children[0];
          if (pixels.userData.state !== state) {
            pixels.userData.state = state;
            const smile = working || done;
            pixels.count = smile ? 10 : 15;
            for (let j = 0; j < pixels.count; j++) {
              const column = smile
                ? Math.floor(j / 2) - 2
                : Math.floor(j / 5) - 1;
              const y = smile
                ? ((j % 2) - 0.5) * 0.054 +
                  [0.075, 0.035, -0.055][Math.abs(column)]
                : ((j % 5) - 2) * 0.054;
              pixels.setMatrixAt(
                j,
                new T.Matrix4().makeTranslation(column * 0.054, y, 0),
              );
            }
            pixels.instanceMatrix.needsUpdate = true;
          }
        });
        ice.color.set(blocked ? 0xff6341 : done ? 0x62ffbf : 0xb9ffff);
      },
    };
  }
  function equip(p, name) {
    const rod = (x, y, len, r = 0.04) => cyl(p, ink, x, y, 0, r, len);
    const ring = (x, y, r, c = steel) =>
      mesh(p, new T.TorusGeometry(r, 0.052, 6, 24), c, x, y, 0);
    if (name === "map") {
      box(p, blue, 0, 0.4, 0, 1.08, 0.87, 0.08);
      for (let y of [0.23, 0.42, 0.6])
        box(p, white, 0, y, 0.048, 0.8, 0.025, 0.02);
      for (let x of [-0.52, 0.52]) cyl(p, white, x, 0.4, 0, 0.065, 1);
      return;
    }
    rod(0, 0.27, 1, 0.065);
    switch (name) {
      case "compass":
        for (let s of [-1, 1]) rod(s * 0.18, 0.36, 1).rotation.z = s * 0.4;
        ball(p, orange, 0, 0.84, 0, 0.14);
        break;
      case "brush":
        box(p, steel, 0, 0.68, 0, 0.5, 0.28, 0.18);
        box(p, 0xff6897, 0, 0.98, 0, 0.48, 0.35, 0.17);
        break;
      case "shovel":
        box(p, steel, 0, 0.98, 0, 0.6, 0.71, 0.18, 0.09);
        break;
      case "chisel":
        mesh(p, new T.ConeGeometry(0.15, 0.55, 6), steel, 0, 0.94, 0);
        break;
      case "wrench":
        ring(0, 0.89, 0.23);
        break;
      case "lens":
        ring(0, 1, 0.37, ink);
        ball(
          p,
          new T.MeshBasicMaterial({
            color: 0x79eeff,
            transparent: true,
            opacity: 0.45,
          }),
          0,
          1,
          0,
          0.35,
          0.35,
          0.04,
        );
        break;
      case "lantern":
        cyl(p, lamp, 0, 0.78, 0, 0.21, 0.56);
        for (let y of [0.5, 1.1]) cyl(p, ink, 0, y, 0, 0.27, 0.09);
        break;
      case "rope":
        for (let i = 0; i < 3; i++) ring(0, 0.57 + i * 0.1, 0.33, 0xe5aa55);
        break;
      case "scales":
        box(p, orange, 0, 0.85, 0, 1.15, 0.08, 0.08);
        for (let x of [-0.49, 0.49]) {
          rod(x, 0.57, 0.53, 0.022);
          cyl(p, orange, x, 0.31, 0, 0.22, 0.07);
        }
        break;
      default:
        box(
          p,
          steel,
          0,
          0.83,
          0,
          name === "hammer" ? 0.7 : 1,
          0.36,
          0.33,
          0.06,
        );
    }
  }
  // Combine rigid pieces with vertex colors while preserving the joint hierarchy.
  const solid = new T.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.12,
    roughness: 0.29,
  });
  function bake(p) {
    const parts = [];
    for (const m of [...p.children]) {
      if (m.isGroup) {
        bake(m);
        continue;
      }
      if (
        !m.isMesh ||
        m.children.length ||
        !m.material.isMeshStandardMaterial ||
        m.material.map ||
        m.material.emissive.getHex()
      )
        continue;
      m.updateMatrix();
      const g = m.geometry.index
        ? m.geometry.toNonIndexed()
        : m.geometry.clone();
      g.applyMatrix4(m.matrix);
      g.deleteAttribute("uv");
      const colors = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < colors.length; i += 3)
        m.material.color.toArray(colors, i);
      g.setAttribute("color", new T.BufferAttribute(colors, 3));
      parts.push(g);
      p.remove(m);
    }
    if (parts.length) mesh(p, mergeGeometries(parts), solid, 0, 0, 0);
  }
  const stage = canvas.parentElement,
    pit = stage.parentElement,
    svg = document.querySelector("#scene");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const table = group(scene, -14, 9.52, -1.7);
  box(table, blue, 0, 1.04, 0, 2.52, 0.1, 1.25);
  for (let x of [-1, 1]) cyl(table, steel, x, 0.5, 0, 0.06, 1);
  for (let x of [-0.8, -0.4, 0, 0.4, 0.8])
    box(table, white, x, 1.1, 0, 0.022, 0.02, 1);
  for (let z of [-0.4, 0, 0.4]) box(table, white, 0, 1.1, z, 2, 0.02, 0.025);
  const truck = group(scene, 9.12, 7.26, -1);
  truck.rotation.y = -0.44;
  truck.scale.setScalar(0.68);
  shadow(truck, 7, 3);
  for (let i = 0; i < 5; i++)
    box(truck, ink, 2.41, 1.13 + i * 0.12, 0, 0.08, 0.063, 1.27);
  for (let z of [-0.62, 0.62]) box(truck, lamp, 2.5, 0.87, z, 0.05, 0.22, 0.33);
  box(truck, ink, 2.42, 2.17, 0, 0.05, 0.89, 1.49);
  box(truck, steel, 2.51, 0.59, 0, 0.15, 0.23, 1.8);
  box(truck, ink, 0, 0.52, 0, 4.7, 0.3, 1.35);
  for (let x of [-1.84, -0.64, 1.61]) {
    cyl(truck, ink, x, 0.54, 1.17, 0.215, 0.08).rotation.x = Math.PI / 2;
    for (let j = 0; j < 6; j++)
      ball(
        truck,
        white,
        x + 0.16 * Math.cos(j * 1.047),
        0.54 + 0.16 * Math.sin(j * 1.047),
        1.22,
        0.034,
      );
  }
  box(truck, orange, 0, 0.95, 0, 5, 0.9, 1.6, 0.12);
  box(truck, white, 1.54, 1.95, 0, 1.7, 1.75, 1.55, 0.18);
  box(truck, ink, 1.54, 2.17, 0.77, 1.44, 0.88, 0.12, 0.08);
  box(truck, orange, 1.54, 2.84, 0, 1.8, 0.16, 1.7);
  for (let x of [-1.84, -0.64, 1.61]) {
    for (let [c, r, z] of [
      [ink, 0.57, 0.81],
      [steel, 0.32, 1.02],
    ])
      cyl(truck, c, x, 0.54, z, r, 0.26).rotation.x = Math.PI / 2;
  }
  bake(truck);
  const jewel = group(scene, 0, 12.25, -3);
  const shape = new T.LatheGeometry(
    [
      new T.Vector2(0.001, -2.48),
      new T.Vector2(2.94, 0.69),
      new T.Vector2(1.88, 1.68),
      new T.Vector2(0.001, 1.68),
    ],
    10,
  );
  const level = new T.Plane(new T.Vector3(0, -1, 0), 10);
  renderer.localClippingEnabled = true;
  const fill = new T.MeshStandardMaterial({
    color: 0x19edff,
    emissive: 0x007eab,
    flatShading: true,
    clippingPlanes: [level],
    side: T.DoubleSide,
  });
  mesh(jewel, shape, fill, 0, 0, 0);
  mesh(
    jewel,
    shape,
    new T.MeshPhysicalMaterial({
      color: 0x8beaff,
      flatShading: true,
      metalness: 0.34,
      roughness: 0.08,
      transparent: true,
      opacity: 0.31,
      depthWrite: false,
    }),
    0,
    0,
    0,
  );
  jewel.add(
    new T.LineSegments(
      new T.EdgesGeometry(shape, 1),
      new T.LineBasicMaterial({ color: 0xcbffff }),
    ),
  );
  const glow = put(scene, new T.PointLight(0x00eeff, 30, 9), 0, 9, -1);
  const shine = halo(scene, 0, 12, -3.3, 9, 0x24eeff);
  const cargo = crystal(truck, -0.88, 1.87, 0, 0.54);
  for (let x of [-2.27, 0.41]) box(truck, steel, x, 1.59, 0, 0.13, 0.61, 1.5);
  for (let x of [-1.98, -1.55, -1.12, -0.69, -0.26, 0.17])
    box(truck, 0xffac20, x, 1.1, 0.81, 0.21, 0.53, 0.06);
  box(truck, lamp, 2.34, 1.07, 0.82, 0.22, 0.21, 0.05);

  const gems = [],
    crew = new Map(),
    nodes = [];
  const filming = location.search === "?preview";
  const moving = () => !reduced.matches || filming;
  let arc = null,
    loadedAt = null,
    zoom = 1,
    targetX = 0,
    targetY = 8,
    time = 0,
    last = 0,
    flight,
    ready = false,
    delivery = false;
  function position(el, x, y) {
    el.style.left = 50 + (x * 100) / 36 + "%";
    el.style.top = 100 - y * 6.25 + "%";
  }
  function tag(text, x, y, cls, action) {
    const el = document.createElement(action ? "button" : "span");
    el.textContent = text;
    el.className = cls;
    position(el, x, y);
    if (action) el.onclick = action;
    stage.append(el);
    nodes.push(el);
    return el;
  }
  function draw() {
    terrain.repeat.set(1 / zoom, 1 / zoom);
    terrain.offset.set(
      0.5 - 0.5 / zoom + targetX / 36,
      0.5 - 0.5 / zoom + (targetY - 8) / 16,
    );
    camera.position.set(targetX, targetY + 5, 24);
    camera.lookAt(targetX, targetY, 0);
    camera.zoom = zoom;
    Object.assign(camera, { left: -18, right: 18, top: 8, bottom: -8 });
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  let tween;
  function focus(x = 0, y = 8, z = 1) {
    tween?.stop();
    const start = [targetX, targetY, zoom];
    stage.classList.toggle("zoom", z > 1);
    canvas.style.transform = z > 1 && x > 10 ? "translateX(-27%)" : "";
    function move(v) {
      targetX = T.MathUtils.lerp(start[0], x, v);
      targetY = T.MathUtils.lerp(start[1], y, v);
      zoom = T.MathUtils.lerp(start[2], z, v);
      draw();
    }
    if (reduced.matches) move(1);
    else tween = animate(0, 1, { duration: 0.45, onUpdate: move });
  }
  function tick() {
    if (arc) {
      const f = Math.min(1, (time - arc.start) / 1.1);
      arc.gem.position.lerpVectors(arc.origin, arc.dest, f);
      arc.gem.position.y += 3 * Math.sin(Math.PI * f);
      if (f >= 1) arc = null;
    }
    if (flight) {
      const { note, from, to, start } = flight;
      const f = Math.min(1, (time - start) / 1.45);
      position(
        note,
        T.MathUtils.lerp(from.x, to.x, f),
        T.MathUtils.lerp(from.y, to.y, f) + Math.sin(Math.PI * f) * 2,
      );
      if (f >= 1) {
        note.remove();
        flight = null;
      }
    }
    for (const a of crew.values()) a.pose(a.state, time + a.offset, a.ratio);
    jewel.rotation.y = time * 0.23;
    glow.intensity = ready ? 110 + 35 * Math.sin(time * 4) : 25;
    const load =
      loadedAt === null || !moving()
        ? 1
        : Math.max(0, Math.min(1, (time - loadedAt) / 1.22));
    cargo.position.set(
      1.48 - 2.36 * load,
      1.87 + 3 * (1 - load) + Math.sin(load * Math.PI) * 2,
      0,
    );
    truck.position.x =
      9.12 +
      (delivery && moving()
        ? Math.min(12, Math.max(0, time - delivery) * 5)
        : 0);
    truck.position.y = 7.26 - (truck.position.x - 9.12) * 0.17;
    draw();
  }
  function resize() {
    if (!canvas.clientWidth) return;
    renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    draw();
  }
  new ResizeObserver(resize).observe(canvas);
  function frame(now) {
    if (
      !document.hidden &&
      !filming &&
      !reduced.matches &&
      canvas.clientWidth
    ) {
      time += Math.min(0.08, (now - last) / 1000);
      tick();
    }
    last = now;
    requestAnimationFrame(frame);
  }
  function dispose(obj) {
    obj.removeFromParent();
    obj.traverse((m) => {
      if (m.isInstancedMesh) m.dispose();
      if (m.material?.map !== terrain) m.material?.map?.dispose();
      m.geometry?.dispose();
      if (m.material !== solid) m.material?.dispose();
    });
  }
  function update(list, accepted, units, kind, S, prev) {
    const active = document.activeElement.dataset.role;
    flight = null;
    arc = null;
    nodes.splice(0).forEach((n) => n.remove());
    const lower = list.filter(
      (a) => !["po", "architect", "deploy"].includes(a.id),
    );
    const step = 35 / Math.max(1, lower.length);
    for (const [id, a] of crew)
      if (!list.some((b) => b.id === id && b.tool === a.tool)) {
        dispose(a.bot);
        crew.delete(id);
      }
    function currentSpec(id) {
      const ref = S.events
        ?.filter((e) => e.from === id || e.to === id)
        .at(-1)?.ref;
      return (
        units.find((u) => u.id === ref) ||
        units.find((u) => u.id === S.spec) ||
        accepted.at(-1)
      );
    }
    const zones = {};
    for (const a of list) {
      const up = !lower.includes(a),
        i = lower.indexOf(a);
      const x = up
        ? { po: -15.95, architect: -12.25, deploy: 15.74 }[a.id]
        : (i - (lower.length - 1) / 2) * step;
      const zone = up
        ? a.id === "deploy"
          ? "Delivery"
          : "Planning"
        : a.id === "infra"
          ? "Foundation"
          : a.id.startsWith("dev-")
            ? "Build"
            : "Check";
      (zones[zone] ??= []).push(x);
      let m = crew.get(a.id);
      if (!m) {
        m = miner(
          a.id,
          a.tool,
          {
            Planning: blue,
            Foundation: 0xffb400,
            Build: orange,
            Check: 0x008f82,
            Delivery: 0x7446ed,
          }[zone],
        );
        bake(m.bot);
        shadow(m.bot, 3.8, 2.8);
        m.offset = rand() * 4;
        m.tool = a.tool;
        crew.set(a.id, m);
      }
      m.x = x;
      m.y = up ? (a.id === "deploy" ? 10.1 : 11.86) : 3.85;
      m.ratio = a.ratio;
      m.bot.position.set(
        x,
        up ? (a.id === "deploy" ? 7.59 : 9.33) : 1.9,
        up ? -3 : 0,
      );
      m.bot.rotation.y = up
        ? a.id === "po"
          ? 0.48
          : -0.45
        : zone === "Check"
          ? -0.27
          : 0.25;
      m.scale = up ? 1.09 : Math.min(1.18, step / 3.69);
      m.bot.scale.setScalar(m.scale);
      m.state =
        a.st === "done"
          ? "Done"
          : a.st === "blocked"
            ? "Blocked"
            : a.st === "working"
              ? a.mood
                ? "Tired"
                : "Working"
              : "Idle";
      const b = tag(
        a.label,
        x,
        up ? (a.id === "deploy" ? 7.58 : 9.19) : 0.88,
        "person",
        () => {
          focus(
            x > 9 ? 10.3 : Math.max(-10, x + 3),
            Math.max(3.41, Math.min(12.59, m.y)),
            2.35,
          );
          pit.scrollLeft = (stage.clientWidth - pit.clientWidth) / 2;
          open("agent", a.id);
        },
      );
      b.dataset.role = a.id;
      b.title = b.ariaLabel = a.description;
      b.style.setProperty("--reach", stage.clientWidth * 0.119 + "px");
      b.style.setProperty(
        "--tone",
        {
          Done: "#70ffbd",
          Working: "#78eaff",
          Blocked: "#ffa79a",
          Tired: "#ffd984",
        }[m.state] || "#ccd7e8",
      );
      b.style.setProperty("--energy", Math.max(0, 100 - a.ratio * 100) + "%");
      const status = document.createElement("small");
      status.textContent = a.mood && a.st === "working" ? a.mood.trim() : a.st;
      b.append(status, document.createElement("i"));
      b.onmouseenter = () => {
        m.bot.scale.setScalar(m.scale * 1.07);
        draw();
      };
      b.onmouseleave = () => {
        m.bot.scale.setScalar(m.scale);
        draw();
      };
      if (m.state === "Done" && currentSpec(a.id)) {
        const u = currentSpec(a.id);
        const held = tag("", x + 1.36 * m.scale, m.y + 0.54, "gem", () =>
          open(kind, u.id),
        );
        held.title = held.ariaLabel = u.id + " " + u.title;
      }
      if (a.id === active) b.focus({ preventScroll: true });
    }
    for (const [zone, xs] of Object.entries(zones))
      tag(
        zone,
        xs.reduce((x, y) => x + y) / xs.length,
        ["Delivery", "Planning"].includes(zone) ? 15.07 : 7.08,
        "zone",
      );
    const fraction = units.length ? accepted.length / units.length : 0;
    if (fraction === 1 && !ready) loadedAt = time + 0.01;
    ready = fraction === 1;
    shine.material.opacity = ready ? 0.95 : 0.33;
    cargo.visible = ready;
    level.constant = 9.76 + fraction * 4.2;
    fill.emissive.set(ready ? 0x00c5cd : 0x007eab);
    tag(
      "Vault · " + accepted.length + " / " + units.length,
      10.25,
      12.8,
      "zone",
    );
    const current = units.find((u) => u.id === S.spec) || units.at(-1);
    tag(
      ready ? "Product ready" : "Product · " + Math.round(100 * fraction) + "%",
      0,
      8.52,
      "product",
      current ? () => open(kind, current.id) : null,
    );
    while (gems.length < accepted.length)
      gems.push(crystal(scene, 0, 0, 0, 0.214));
    gems.forEach((g, i) => {
      const u = accepted[i];
      g.visible = !!u && i >= accepted.length - 8;
      if (!g.visible) return;
      const n = i % 8,
        x = 9.13 + (n % 4) * 0.62,
        y = 9.57 + Math.floor(n / 4) * 0.68;
      g.position.set(x, y, -2.26);
      const b = tag("", x, y + 0.4, "gem", () => open(kind, u.id));
      b.title = b.ariaLabel = u.id + " " + u.title;
    });
    if (
      prev &&
      accepted.length >
        (prev.specs || prev.stories || []).filter((s) =>
          /accepted/i.test(s.status),
        ).length &&
      moving()
    ) {
      const gem = gems[accepted.length - 1],
        dest = gem.position.clone();
      const owner =
        crew.get("qa") || crew.get("reviewer") || crew.values().next().value;
      arc = {
        start: time,
        gem,
        dest,
        origin: new T.Vector3(owner?.x || 0, 4, 0),
      };
    }
    if (list.some((a) => a.id === "deploy" && a.st === "done") && ready) {
      if (!delivery) delivery = Math.max(time || 0.01, loadedAt + 1.25);
    } else delivery = false;
    const event =
        S.findings?.length > (prev?.findings?.length || 0)
          ? S.findings.at(-1)
          : S.events?.at(-1),
      from = crew.get(event?.from),
      to = crew.get(event?.to);
    if (
      prev &&
      from &&
      to &&
      JSON.stringify(event) !== JSON.stringify(prev.events?.at(-1))
    ) {
      const back =
        /qa|security|reviewer/.test(event.from) && /^dev-|^po$/.test(event.to);
      const note = tag(
        back ? "↶ Rework" : "◆ " + (event.ref || "Task"),
        from.x,
        from.y,
        "transfer" + (back ? " back" : ""),
      );
      if (moving() && from !== to) flight = { start: time, from, to, note };
      else note.remove();
    }
    tick();
  }
  if (filming)
    window.advance = (v) => {
      time = v;
      tick();
    };
  svg.style.display = "none";
  pit.hidden = false;
  resize();
  requestAnimationFrame(frame);
  return { update, reset: () => focus() };
}
