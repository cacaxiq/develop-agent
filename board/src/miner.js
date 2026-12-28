import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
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
      r
        ? new RoundedBoxGeometry(w, h, d, Math.max(w, h, d) > 0.8 ? 2 : 1, r)
        : new T.BoxGeometry(w, h, d),
      c,
      x,
      y,
      z,
    );
  const ball = (p, c, x, y, z, a, b = a, d = a) => {
    let o = mesh(p, new T.SphereGeometry(1, 16, 10), c, x, y, z);
    o.scale.set(a, b, d);
    return o;
  };
  const cyl = (p, c, x, y, z, r, h) =>
    mesh(p, new T.CylinderGeometry(r, r, h, 16), c, x, y, z);
  const lit = (color) => new T.MeshBasicMaterial({ color });
  const lamp = lit(0xfffbe0);
  let seed = 17;
  function rand() {
    return (seed = (seed * 16807) % 2147483647) / 2147483647;
  }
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
  function helmet(body) {
    const ice = lit(0xe4f6ff);
    const head = group(body, 0, 1.64, 0);
    box(head, white, 0, 0, 0, 1.75, 1.32, 1.36, 0.45);
    box(head, ink, 0, 0, 0.48, 1.54, 0.94, 0.44, 0.215);
    box(head, glass, 0, 0.005, 0.51, 1.48, 0.88, 0.42, 0.202);
    for (let s of [-1, 1]) {
      for (let [x, c, r] of [
        [0.84, ink, 0.25],
        [0.92, steel, 0.19],
        [0.951, shell, 0.119],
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
      shell,
      0,
      0.49,
      0,
    ).scale.set(0.94, 0.64, 0.79);
    ball(head, shell, 0, 0.486, 0.057, 1, 0.106, 0.939);
    ball(head, ink, 0, 0.435, 0.048, 0.96, 0.083, 0.9);
    box(head, shell, 0, 0.97, 0, 0.22, 0.36, 0.87, 0.106);
    for (let [z, c, r] of [
      [0.768, ink, 0.234],
      [0.846, steel, 0.194],
      [0.91, lamp, 0.146],
    ])
      cyl(head, c, 0, 0.75, z, r, 0.12).rotation.x = Math.PI / 2;

    return { head, eyes };
  }
  const V = (...a) => new T.Vector3(...a),
    up = V(0, 1, 0),
    pi = Math.PI;
  const metal = (color, roughness, metalness) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const shell = metal(0xff6100, 0.31, 0.14),
    glass = metal(0x010211, 0.16, 0.19),
    rim = metal(0xa6b8cf, 0.28, 0.84),
    rubber = metal(0x151721, 0.67, 0.05);
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.5;

  const terrain = new T.TextureLoader().load("QUARRY_ASSET", () => draw());
  terrain.colorSpace = T.SRGBColorSpace;
  scene.background = terrain;
  const dark = matchMedia("(prefers-color-scheme: dark)");
  scene.backgroundIntensity = dark.matches ? 0.74 : 1;
  dark.addEventListener("change", () => {
    scene.backgroundIntensity = dark.matches ? 0.74 : 1;
    draw();
  });
  const key = put(scene, new T.DirectionalLight(0xffead3, 1.66), -4, 9, 5);
  key.castShadow = false;
  Object.assign(key.shadow.camera, {
    left: -6,
    right: 6,
    top: 5,
    bottom: -5,
    near: 0.1,
    far: 23,
  });
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.normalBias = 0.018;
  key.shadow.bias = -0.0002;
  put(scene, new T.DirectionalLight(0xc9dcff, 2.27), 3, 5, -4);
  put(scene, new T.HemisphereLight(0xf4f8ff, 0xa2a4c7, 0.47), 0, 1, 0);
  function granite() {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const ctx = c.getContext("2d"),
      image = ctx.createImageData(512, 512);
    const fields = [8, 17, 37, 93, 191, 512].map((n) => ({
      n,
      a: Float32Array.from({ length: (n + 1) ** 2 }, () => rand() - 0.5),
    }));
    for (let i = 0; i < 512 ** 2; i++) {
      let gray = 122;
      for (const { n, a } of fields) {
        const u = ((i % 512) * n) / 512,
          v = (Math.floor(i / 512) * n) / 512,
          x = Math.floor(u),
          y = Math.floor(v),
          j = x + y * (n + 1);
        const k = T.MathUtils.lerp(a[j], a[j + 1], u - x),
          l = T.MathUtils.lerp(a[j + n + 1], a[j + n + 2], u - x);
        gray += T.MathUtils.lerp(k, l, v - y) * 48;
      }
      if (rand() < 0.014) gray += 65;
      image.data.set([gray * 0.92, gray * 0.96, gray * 1.07, 255], i * 4);
    }
    ctx.putImageData(image, 0, 0);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.wrapS = map.wrapT = T.RepeatWrapping;
    return map;
  }
  const graniteMap = granite();
  const pink = new T.MeshPhysicalMaterial({
    color: 0xff2494,
    roughness: 0.08,
    flatShading: true,
    metalness: 0.27,
    emissive: 0xc9005f,
  });
  function gem(parent, x, y, z, size) {
    const o = group(parent, x, y, z);
    const shape = new T.LatheGeometry(
      [
        new T.Vector2(0.001, -0.94),
        new T.Vector2(1, 0.22),
        new T.Vector2(0.61, 0.74),
        new T.Vector2(0, 0.74),
      ],
      7,
    );
    mesh(o, shape, pink, 0, 0, 0);
    o.add(
      new T.LineSegments(
        new T.EdgesGeometry(shape, 2),
        new T.LineBasicMaterial({ color: 0xffddfa }),
      ),
    );
    halo(o, 0, 0, 0.25, 4, 0xff1195);
    o.scale.setScalar(size);
    return o;
  }
  function span(obj, a, b) {
    const axis = b.clone().sub(a);
    obj.position.lerpVectors(a, b, 0.5);
    obj.scale.y = axis.length();
    obj.quaternion.setFromUnitVectors(up, axis.normalize());
  }
  function limb(scene, radius) {
    const pivot = group(scene, 0, 0, 0);
    cyl(pivot, rubber, 0, 0, 0, radius * 0.73, 1);
    box(pivot, white, 0, 0, 0, radius * 2, 0.87, radius * 2, radius * 0.83);
    cyl(pivot, steel, 0, -0.29, 0, radius * 1.01, 0.058);
    return pivot;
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
        ring(0, 1, 0.49, ink);
        ring(0, 1, 0.43, steel);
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
          0.42,
          0.42,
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
        box(p, 0xffb536, 0, 0.96, 0, 1.56, 0.075, 0.08);
        ball(p, 0xffb536, 0, 0.96, 0, 0.114);
        for (const x of [-0.69, 0.69]) {
          for (let side of [-1, 1])
            rod(x + side * 0.13, 0.61, 0.72, 0.021).rotation.z = side * 0.37;
          cyl(p, 0xffb536, x, 0.25, 0, 0.34, 0.086);
          gem(p, x, 0.48, 0, 0.14);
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
        m.material.transparent ||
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
  const ease = (t) => {
    t = Math.min(1, Math.max(0, t));
    return t * t * (3 - 2 * t);
  };
  const crystal = gem;
  let lensPass;
  const rootScene = scene;
  function mount(x, y, z, scale) {
    const root = group(scene, x, y, z);
    root.scale.setScalar(scale);
    return root;
  }
  const rigs = new Map();
  function actor(parent, id, vest = shell) {
    const scene = group(parent, 0, 0, 0);
    const rig = { id, scene, clock: 0, hover: false };
    rigs.set(id, rig);
    const prize = gem(scene, 0, 0, 0, 0.259);
    const warning = group(scene, 0, 0, 0);
    ball(warning, lit(0xe83e16), 0, 0, 0, 0.303, 0.303, 0.11);
    box(warning, lamp, 0, 0.067, 0.117, 0.067, 0.22, 0.02);
    ball(warning, lamp, 0, -0.116, 0.117, 0.043);
    const drop = group(scene, 0, 0, 0);
    ball(drop, lit(0x88ffff), 0, 0, 0, 0.079, 0.105, 0.047);
    mesh(
      drop,
      new T.ConeGeometry(0.076, 0.146, 10),
      lit(0x88ffff),
      0,
      0.104,
      0,
    );
    const body = group(scene, 0, 0, 0);
    const { head, eyes } = helmet(body);
    box(body, rubber, 0, 0.12, 0, 0.88, 0.44, 0.69, 0.19);
    box(body, white, 0, 0.57, 0, 1.05, 0.95, 0.72, 0.26);
    box(body, vest, 0, 0.54, 0.007, 1.09, 0.77, 0.764, 0.15);
    box(body, ink, 0, 0.17, 0, 1.12, 0.19, 0.81, 0.079);
    box(body, rim, 0, 0.17, 0.415, 0.29, 0.145, 0.05, 0.03);
    box(body, ink, 0, 0.68, 0.39, 0.255, 0.3, 0.04, 0.034);
    cyl(body, ink, 0, 1.05, 0, 0.31, 0.25);
    for (let s of [-1, 1]) {
      box(body, white, s * 0.295, 0.585, 0.386, 0.134, 0.64, 0.029, 0.012);
      box(body, steel, s * 0.295, 0.56, 0.41, 0.135, 0.125, 0.02);
      box(body, ink, s * 0.295, 0.56, 0.43, 0.075, 0.062, 0.015);
      for (let i = 0; i < 3; i++)
        box(body, lit(0x8befff), 0, 0.6 + i * 0.078, 0.42, 0.158, 0.03, 0.013);
    }
    const parts = [-1, 1].map((s) => {
      const foot = group(scene, 0, 0, 0);
      box(foot, rubber, 0, 0.105, 0.069, 0.57, 0.205, 0.83, 0.09);
      box(foot, white, 0, 0.254, 0.059, 0.565, 0.35, 0.809, 0.15);
      box(foot, rubber, 0, 0.19, 0.436, 0.481, 0.173, 0.086, 0.04);
      const hand = group(scene, 0, 0, 0);
      ball(hand, rubber, 0, 0, 0, 0.205, 0.208, 0.184);
      for (let j = -1; j <= 1; j++)
        box(hand, white, j * 0.112, 0, 0.086, 0.117, 0.287, 0.228, 0.054);
      ball(hand, white, -s * 0.16, 0.046, 0.16, 0.095, 0.123, 0.093);
      const elbow = ball(scene, rubber, 0, 0, 0, 0.172),
        knee = ball(scene, ink, 0, 0, 0, 0.219);
      return {
        foot,
        hand,
        elbow,
        knee,
        upper: limb(scene, 0.192),
        lower: limb(scene, 0.185),
        thigh: limb(scene, 0.232),
        shin: limb(scene, 0.232),
      };
    });

    bake(body);
    for (const part of parts) {
      bake(part.foot);
      bake(part.hand);
      bake(part.upper);
      bake(part.lower);
      bake(part.thigh);
      bake(part.shin);
    }
    rig.head = head;
    rig.prize = prize;
    return function pose(
      t,
      hips,
      angle,
      lean,
      look,
      feet,
      hands,
      happy = true,
    ) {
      const a = crew.get(rig.id);
      scene.visible = !!a;
      if (!a) return;
      const done = a.state === "Done",
        tired = a.state === "Tired",
        blocked = a.state === "Blocked";
      warning.visible = blocked;
      drop.visible = tired;
      warning.position.copy(hips).add(V(1, 2.31, 0.91));
      drop.position
        .copy(hips)
        .add(V(-0.54, 1.66 + 0.145 * Math.sin(t * 4), 1.01));
      if (tired) {
        look[0] += 0.21;
        lean -= 0.082;
      }
      head.scale.setScalar(rig.hover ? 1.088 : 1);
      prize.visible = done && id !== "deploy";
      if (prize.visible) {
        const side =
          id === "po" || id === "qa" || id === "dev-frontend" ? 0 : 1;
        hands[side] = hips
          .clone()
          .add(V(side ? 1.13 : -1.13, 1.27 + 0.042 * Math.sin(t * 3), 0.56));
        prize.position.copy(hands[side]).add(V(0, 0.428, 0));
        prize.rotation.y = t;
      }
      if (rig.other) {
        rig.other.visible = !done;
        rig.other.position.copy(hands[1]);
        rig.other.rotation.z = -0.49 + 0.12 * Math.sin(t * 4);
      }
      happy = done || happy;
      body.position.copy(hips);
      body.rotation.set(0.055, angle, lean, "YXZ");
      head.rotation.set(look[0], look[1], look[2]);
      body.updateMatrixWorld(true);
      parts.forEach(
        ({ foot, hand, elbow, knee, upper, lower, thigh, shin }, i) => {
          const s = i * 2 - 1,
            [base, bend, yaw] = feet[i];
          foot.position.copy(base);
          foot.rotation.y = yaw;
          knee.position.copy(bend);
          span(
            thigh,
            scene.worldToLocal(body.localToWorld(V(0.297 * s, 0, 0))),
            bend,
          );
          span(shin, bend, base.clone().add(V(0, 0.28, 0)));
          const shoulder = scene.worldToLocal(
              body.localToWorld(V(0.52 * s, 0.82, 0)),
            ),
            wrist = hands[i];
          const axis = wrist.clone().sub(shoulder),
            distance = axis.length();
          axis.normalize();
          const pole = V(0.51 * s, -1, 0.19);
          pole.addScaledVector(axis, -pole.dot(axis)).normalize();
          elbow.position
            .lerpVectors(shoulder, wrist, 0.5)
            .addScaledVector(
              pole,
              Math.sqrt(Math.max(0.009, 0.405 - distance ** 2 * 0.25)),
            );
          span(upper, shoulder, elbow.position);
          span(lower, elbow.position, wrist);
          hand.position.copy(wrist);
          hand.rotation.z = -s * 0.32;
          const eye = eyes[i],
            pixels = eye.children[0];
          eye.scale.y = tired ? 0.25 : Math.cos(t * 2.7) > 0.994 ? 0.105 : 1;
          pixels.material.color.set(
            blocked ? 0xff6532 : done ? 0x76ffcf : 0xe4f6ff,
          );
          pixels.count = 14;
          for (let j = 0; j < 14; j++) {
            const n = Math.floor(j / 2) - 3;
            const y = happy ? 0.096 - 0.018 * n * n : 0.01 + s * n * 0.022;
            pixels.setMatrixAt(
              j,
              new T.Matrix4().makeTranslation(
                n * 0.049,
                y + ((j % 2) - 0.5) * 0.05,
                0,
              ),
            );
          }
          pixels.instanceMatrix.needsUpdate = true;
        },
      );
    };
  }

  function visible(id) {
    return (
      crew.has(id) && crew.get(id).state !== "Done" && !rigs.get(id)?.other
    );
  }
  function local(parent, obj, pt) {
    return parent.worldToLocal(obj.localToWorld(pt));
  }
  function clock(id, rest = 0) {
    const a = crew.get(id);
    if (!a) return rest;
    if (a.state === "Done") return 6.7;
    if (a.state === "Idle" || a.state === "Blocked") return rest;
    return rigs.get(id).clock;
  }
  function planning(scene) {
    const desk = group(scene, -0.18, 1.54, 1.69);
    desk.rotation.order = "YXZ";
    desk.rotation.y = -0.117;
    desk.rotation.x = 0.215;
    box(desk, ink, 0, -0.134, 0, 5.63, 0.24, 2.77, 0.092);
    box(desk, rim, 0, -0.045, 0, 5.65, 0.079, 2.79, 0.035);
    for (let x of [-2.32, 2.32])
      for (let z of [0.86, 2.54]) {
        cyl(scene, ink, x, z < 1 ? 0.75 : 0.536, z, 0.11, z < 1 ? 1.5 : 1.05);
        cyl(scene, shell, x, 0.967, z, 0.127, 0.115);
      }
    function draft() {
      const c = document.createElement("canvas");
      c.width = 2048;
      c.height = 1024;
      const ctx = c.getContext("2d");
      const wash = ctx.createLinearGradient(0, 0, 600, 1024);
      wash.addColorStop(0, "#195ba9");
      wash.addColorStop(1, "#064399");
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, 2048, 1024);
      function lines(points, width = 4, color = "#edfbff") {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        points.forEach(([x, y], i) =>
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y),
        );
        ctx.stroke();
      }
      for (let x = 0; x <= 2048; x += 32)
        lines(
          [
            [x, 0],
            [x, 1024],
          ],
          x % 160 ? 1 : 2,
          "#83caff55",
        );
      for (let y = 0; y <= 1024; y += 32)
        lines(
          [
            [0, y],
            [2048, y],
          ],
          y % 160 ? 1 : 2,
          "#83caff55",
        );
      const rect = (x, y, w, h) =>
        lines([
          [x, y],
          [x + w, y],
          [x + w, y + h],
          [x, y + h],
          [x, y],
        ]);
      rect(65, 49, 1918, 926);
      function label(text, x, y, size = 26) {
        ctx.fillStyle = "#ddf7ff";
        ctx.font = "bold " + size + "px monospace";
        ctx.fillText(text, x, y);
      }
      label("CUT PLAN", 106, 122, 31);
      label("A – 01", 1710, 128, 40);
      const tip = [1024, 831],
        girdle = [
          [566, 407],
          [811, 440],
          [1237, 440],
          [1482, 407],
        ];
      lines([...girdle, tip, girdle[0]], 7);
      lines(
        [
          [566, 407],
          [764, 215],
          [1284, 215],
          [1482, 407],
        ],
        7,
      );
      lines(
        [
          [764, 215],
          [811, 440],
          [1024, 215],
          [1237, 440],
          [1284, 215],
        ],
        5,
      );
      for (let p of girdle.slice(1, 3)) lines([p, tip], 5);
      lines(
        [
          [566, 407],
          [1024, 354],
          [1482, 407],
        ],
        3,
        "#83caff",
      );
      ctx.setLineDash([17, 11]);
      lines(
        [
          [1024, 116],
          [1024, 898],
        ],
        2,
      );
      ctx.setLineDash([]);
      for (let x of [560, 1480])
        lines(
          [
            [x, 145],
            [x, 310],
          ],
          2,
        );
      lines(
        [
          [560, 170],
          [1480, 170],
        ],
        3,
      );
      for (let y of [281, 593]) {
        const pts = Array.from({ length: 9 }, (_, i) => [
          289 + 125 * Math.cos((i * Math.PI) / 4),
          y + 105 * Math.sin((i * Math.PI) / 4),
        ]);
        lines(pts);
        for (const pt of pts) lines([pt, [289, y]], 2);
      }
      for (let j = 0; j < 3; j++) {
        rect(1580, 258 + j * 134, 271, 84);
        lines(
          [
            [1610, 300 + j * 134],
            [1770, 300 + j * 134],
          ],
          4,
        );
      }
      rect(1458, 752, 525, 223);
      lines([
        [1458, 859],
        [1982, 859],
      ]);
      label("DEVELOP AGENT", 1501, 823, 36);
      label("BUILD     REV. 03", 1501, 925, 30);
      for (let i = 0; i < 4; i++)
        lines(
          [
            [130, 802 + i * 34],
            [443 + (i % 2) * 89, 802 + i * 34],
          ],
          4,
        );
      const texture = new T.CanvasTexture(c);
      texture.colorSpace = T.SRGBColorSpace;
      texture.anisotropy = 8;
      return new T.MeshStandardMaterial({ map: texture, roughness: 0.82 });
    }
    const sheet = mesh(
      desk,
      new T.PlaneGeometry(5.18, 2.61),
      draft(),
      0,
      0.01,
      0,
    );
    sheet.rotation.x = -pi / 2;
    for (const s of [-1, 1]) {
      const tube = group(desk, s * 2.56, 0.156, 0);
      tube.rotation.x = pi / 2;
      cyl(tube, 0xeaf0ed, 0, 0, 0, 0.159, 2.66);
      cyl(tube, 0x405067, 0, 1.337, 0, 0.096, 0.012);
      cyl(tube, ink, 0, 1.345, 0, 0.069, 0.012);
      mesh(
        tube,
        new T.CylinderGeometry(
          0.164,
          0.164,
          2.647,
          48,
          1,
          true,
          0,
          Math.PI * 1.52,
        ),
        new T.MeshStandardMaterial({ color: 0x155cc8, side: T.DoubleSide }),
        0,
        0,
        0,
      );
    }
    box(desk, ink, 0, -0.415, 1.235, 5.25, 0.5, 0.136, 0.05);
    box(desk, steel, 0, -0.339, 1.31, 5.08, 0.054, 0.03);
    for (let x of [-2.4, -2.14, 2.14, 2.4])
      box(desk, shell, x, -0.49, 1.318, 0.116, 0.2, 0.04).rotation.z = -0.42;
    const rail = group(scene, 0, 0, -1.62);
    const po = actor(scene, "po"),
      architect = actor(scene, "architect");
    const ease = (v) => {
      v = Math.max(0, Math.min(1, v));
      return v * v * (3 - 2 * v);
    };
    const finger = group(scene, 0, 0, 0);
    box(finger, white, 0, 0.24, 0, 0.144, 0.51, 0.155, 0.069);
    cyl(finger, steel, 0, 0.256, 0, 0.075, 0.023);
    const thinking = group(scene, 0, 0, 0);
    box(thinking, white, 0, 0.14, 0, 0.141, 0.32, 0.153, 0.064);
    const ring = mesh(
      desk,
      new T.RingGeometry(0.102, 0.121, 36),
      lit(0x82ffff),
      0,
      0.025,
      0,
    );
    ring.rotation.x = -pi / 2;

    return () => {
      const sec = Math.max(clock("po", 0.3), clock("architect", 0.3));
      const t = sec % 8;
      const point = ease((t - 2.42) / 1.04) - ease((t - 5.64) / 1.05);
      const glance = ease((t - 2.88) / 0.88) - ease((t - 6.1) / 0.92);
      const nod =
        Math.sin((t - 6.8) * 7) * Math.sin(Math.PI * ease((t - 6.8) / 1.13));
      const breathe = Math.sin(t * pi * 0.5);
      const poChin = V(-1.07, 2.265 + 0.025 * breathe + 0.092 * glance, 0.756);
      po(
        t + 0.61,
        V(-1.39, 1.23 + 0.022 * breathe, 0),
        0.24,
        -0.057,
        [0.25 - 0.36 * glance + 0.092 * nod, 0.14 + 0.39 * glance, -0.06],
        [
          [V(-1.81, 0, 0.1), V(-1.75, 0.71, 0.13), -0.2],
          [V(-1, 0, 0), V(-1.07, 0.69, 0.19), 0.29],
        ],
        [V(-1.65, 1.948, 0.69), poChin],
        t > 6.64 && t < 7.93,
      );
      thinking.position.copy(poChin).add(V(0.08, 0.035, 0.092));
      thinking.rotation.z = -0.42;
      const site = V(2.49, 2.79 + 0.095 * Math.sin(2 * t), 0.53);
      const target = V(
        0.44 + 0.51 * Math.sin((t * pi) / 4),
        0.034,
        -0.43 + 0.14 * breathe,
      );
      ring.position.copy(target);
      ring.visible = point < 0.08;
      local(scene, desk, target);
      const axis = V(-0.56, -0.56, 0.71)
        .normalize()
        .lerp(V(1, 0.17, 0.1).normalize(), point)
        .normalize();
      const hand = target
        .clone()
        .addScaledVector(axis, -0.59)
        .lerp(site, point);
      hand.y += 0.31 * Math.sin(point * pi);
      finger.position.copy(hand).addScaledVector(axis, 0.115);
      finger.quaternion.setFromUnitVectors(up, axis);
      architect(
        t + 0.18,
        V(0.99, 1.22 + 0.023 * Math.sin(t * pi * 0.5 + 0.97), -0.06),
        -0.21 + 0.56 * point,
        -0.048 * point,
        [0.31 - 0.38 * point, 0.07 + 0.22 * point, 0.055],
        [
          [V(0.63, 0, 0.03), V(0.68, 0.69, 0.1), -0.22],
          [V(1.43, 0, 0.01), V(1.31, 0.68, 0.11), 0.33],
        ],
        [V(0.24, 1.94, 0.685), hand],
        true,
      );

      thinking.visible = visible("po");
      finger.visible = visible("architect");
      ring.visible = ring.visible && finger.visible;
    };
  }
  function foundation(scene) {
    const vein = group(scene, 0, 0, 0);
    shadow(vein, 6, 4);
    // Multiscale granite grain, shared by all ore fragments.
    function stone(x, y, z, w, h, d) {
      const g = new T.DodecahedronGeometry(1, w > 1 ? 3 : 1),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const a = p.getX(i),
          b = p.getY(i),
          c = p.getZ(i);
        const r =
          1 +
          0.082 * Math.cos(a * 17 + b * 11 - c * 9) +
          0.061 * Math.sin(c * 13 - b * 19);
        p.setXYZ(i, a * r, Math.max(-0.55, b * r + a * 0.17), c * r);
        g.attributes.uv.setXY(
          i,
          0.5 + 0.46 * a + 0.16 * c,
          0.5 + 0.45 * b - 0.31 * c,
        );
      }
      g.computeVertexNormals();
      const m = mesh(
        vein,
        g,
        new T.MeshStandardMaterial({
          map: graniteMap,
          bumpMap: graniteMap,
          bumpScale: 0.025,
          color: 0xc2c5d5,
          roughness: 1,
          flatShading: true,
        }),
        x,
        y,
        z,
      );
      m.scale.set(w, h, d);
      m.rotation.y = rand() * 0.28;
      return m;
    }
    const infra = actor(scene, "infra");
    const amber = metal(0xff9f14, 0.37, 0.31);
    const clay = metal(0x714939, 0.95, 0.02);
    const loam = metal(0x996c49, 0.92, 0.01);
    const shovel = group(scene, 0, 0, 0);
    // D grip and reinforced ash shaft
    box(shovel, rubber, 0, 0, 0, 0.59, 0.131, 0.148, 0.064);
    for (const s of [-1, 1]) {
      box(
        shovel,
        shell,
        s * 0.186,
        -0.154,
        0,
        0.094,
        0.405,
        0.107,
        0.041,
      ).rotation.z = -s * 0.56;
      ball(shovel, shell, s * 0.269, 0, 0, 0.071);
    }
    cyl(shovel, 0x985424, 0, -0.965, 0, 0.068, 1.39);
    for (const y of [-0.333, -1.56]) cyl(shovel, rim, 0, y, 0, 0.091, 0.156);
    cyl(shovel, rubber, 0, -0.93, 0, 0.077, 0.479);
    for (let i = 0; i < 6; i++)
      cyl(shovel, steel, 0, -0.78 - i * 0.059, 0, 0.078, 0.012);
    const blade = group(shovel, 0, -1.64, 0);
    const bladeGeo = new T.PlaneGeometry(0.795, 0.81, 32, 14);
    const p = bladeGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / 0.3975,
        v = 0.5 - p.getY(i) / 0.81;
      p.setXYZ(
        i,
        0.398 * u * (1 - 0.14 * v),
        -0.81 * v + 0.232 * v ** 4 * Math.abs(u) ** 1.55,
        0.139 * u * u + 0.035 * v,
      );
    }
    bladeGeo.computeVertexNormals();
    const iron = metal(0xbcc9da, 0.275, 0.85);
    iron.side = T.DoubleSide;
    mesh(blade, bladeGeo, iron, 0, 0, 0);
    for (const s of [-1, 1])
      box(blade, steel, s * 0.229, 0, 0.056, 0.354, 0.058, 0.176, 0.02);
    mesh(
      blade,
      new T.CylinderGeometry(0.087, 0.027, 0.497, 16),
      iron,
      0,
      -0.126,
      0.019,
    );
    for (const y of [-0.076, -0.251]) ball(blade, rubber, 0, y, 0.102, 0.017);
    const stake = (x, z) => {
      const post = group(scene, x, 0, z);
      shadow(post, 0.75, 0.73);
      box(post, steel, 0, 0.518, 0, 0.102, 1.026, 0.111, 0.017);
      for (let i = 0; i < 3; i++)
        box(
          post,
          i === 1 ? white : shell,
          0,
          0.894 + 0.126 * i,
          0,
          0.126,
          0.127,
          0.133,
          0.018,
        );
      cyl(post, ink, 0, 0.776, 0, 0.095, 0.092);
      return V(x, 0.76, z);
    };
    const survey = [stake(-2.87, -1.2), stake(2.98, -1.2), stake(3.43, 1.09)];
    for (let j = 1; j < 3; j++)
      span(cyl(scene, amber, 0, 0, 0, 0.012, 1), survey[j - 1], survey[j]);
    const beacon = lit(0xffbc2c);
    ball(scene, beacon, 2.98, 1.282, -1.2, 0.09);
    const light = halo(scene, 2.98, 1.28, -1.14, 0.63, 0xffb400);
    shadow(group(scene, -0.91, 0, 0.04), 3.7, 2.6);
    shadow(group(scene, 1.42, 0, 0.86), 5.24, 2.81);
    for (let i = 0; i < 60; i++) {
      const x = 0.96 + rand() * 3.24 - 1.6,
        z = 0.22 + rand() * 1.75,
        r = 0.035 + rand() ** 3 * 0.114;
      stone(x, 0.42 * r, z, r * 1.5, r, r);
    }
    const earth = new T.PlaneGeometry(3.91, 2.06, 72, 38);
    earth.rotateX(-pi / 2);
    const soil = new T.MeshStandardMaterial({
      map: graniteMap,
      bumpMap: graniteMap,
      bumpScale: 0.043,
      color: 0xdfab86,
      roughness: 0.99,
      flatShading: true,
    });
    mesh(scene, earth, soil, 1.34, 0.009, 0.92);
    const ground = earth.attributes.position;
    const samples = Array.from({ length: ground.count }, (_, i) => {
      const x = ground.getX(i),
        z = ground.getZ(i);
      const edge = Math.max(0, 1 - (x / 1.94) ** 2 - z * z);
      const noise = 0.082 * rand() + 0.041 * Math.sin(x * 11 + z * 13);
      const mound = Math.exp(-((x + 0.85) ** 2 * 2.8 + z * z * 5));
      const bank = Math.exp(-((x - 0.86) ** 2 * 3.1 + (z - 0.19) ** 2 * 5));
      return [edge, noise, mound, bank];
    });
    const triangles = [];
    for (let i = 0; i < earth.index.count; i += 3) {
      const face = Array.from(earth.index.array.slice(i, i + 3));
      if (face.some((n) => samples[n][0] > 0.015)) triangles.push(...face);
    }
    earth.setIndex(triangles);
    const dirt = Array.from({ length: 53 }, (_, i) => {
      const size = 0.032 + 0.067 * rand();
      const m = mesh(
        scene,
        new T.DodecahedronGeometry(size, 0),
        i % 4 ? clay : loam,
        0,
        0,
        0,
      );
      return {
        m,
        x: (rand() - 0.5) * 0.546,
        y: -0.217 - rand() * 0.396,
        z: 0.085 + rand() * 0.138,
        delay: rand() * 0.23,
      };
    });
    const dust = Array.from({ length: 26 }, () => {
      const m = mesh(
        scene,
        new T.IcosahedronGeometry(0.021 + rand() * 0.023),
        loam,
        0,
        0,
        0,
      );
      return {
        m,
        delay: rand() * 0.16,
        v: V(rand() * 1.7 - 0.85, rand() * 2.2 + 1.04, rand() * 0.96 - 0.24),
      };
    });
    const ramp = (t, a, b) => ease((t - a) / (b - a));
    const keys = [
      // Time, grip x/y, shaft angle, blade roll, compression, hip shift
      [0, 0.357, 2.438, 0.047, -0.26, 0, 0],
      [1, 0.357, 2.438, 0.047, -0.26, 0, 0],
      [1.73, -0.658, 2.35, 0.392, -0.71, 0.12, -0.07],
      [2.12, -0.496, 2.331, 0.48, -1.07, 0.23, 0.04],
      [2.57, -0.596, 1.62, 0.68, -1.38, 1, 0.22],
      [2.98, -0.84, 1.295, 1.032, -1.43, 0.93, 0.12],
      [3.48, -0.41, 1.887, 1.278, -1.36, 0.18, 0.07],
      [3.87, -0.117, 1.964, 1.365, -1.23, 0.09, 0.19],
      [4.34, -0.053, 1.881, 1.176, 0.64, 0.19, 0.23],
      [4.82, -0.5, 1.767, 0.986, 0.23, 0.33, 0.13],
      [5.26, -0.12, 1.413, 1.064, 0.28, 0.8, 0.28],
      [5.94, -0.765, 1.765, 0.722, 0.35, 0.64, 0.04],
      [6.36, -0.62, 2.313, 0.481, -0.076, 0.26, -0.04],
      [7.03, 0.357, 2.438, 0.047, -0.26, 0, 0],
      [8, 0.357, 2.438, 0.047, -0.26, 0, 0],
    ];

    return () => {
      const sec = clock("infra") % 8;
      shovel.visible = visible("infra");
      const t = Math.min(sec, 7.999);
      const j = keys.findIndex((k) => k[0] > t),
        a = keys[j - 1],
        b = keys[j];
      const f = ramp(t, a[0], b[0]);
      const [, x, y, angle, roll, bend, shift] = a.map((v, i) =>
        T.MathUtils.lerp(v, b[i], f),
      );
      shovel.position.set(x, y, 0.824 + 0.185 * Math.sin(angle));
      shovel.rotation.set(0, 0, angle);
      blade.rotation.y = -roll;
      const grasp = ramp(t, 0.87, 1.69) - ramp(t, 6.51, 7.15);
      const right = local(scene, shovel, V(0.033, -0.926 * grasp, 0));
      const left = V(-1.478, 1.445, 0.465).lerp(
        local(scene, shovel, V(-0.082, 0, 0)),
        grasp,
      );
      const nod = Math.sin((t - 6.58) * 7) * Math.sin(pi * ramp(t, 6.61, 7.76));
      infra(
        t + 0.94,
        V(-0.927 + shift, 1.17 - 0.396 * bend + 0.016 * Math.sin(pi * t), 0.05),
        0.411 + 0.411 * grasp,
        -0.034 - 0.296 * bend - 0.103 * grasp,
        [
          0.09 + 0.236 * grasp + 0.107 * nod,
          0.07 + 0.105 * Math.sin(pi * t * 0.5),
          0.03 - 0.06 * bend,
        ],
        [
          [
            V(-1.523, 0, 0.09),
            V(-1.32 + 0.19 * bend, 0.71 - 0.135 * bend, 0.24 + 0.26 * bend),
            -0.16,
          ],
          [
            V(-0.372, 0, 0.076),
            V(-0.438 + 0.36 * bend, 0.699 - 0.119 * bend, 0.164 + 0.207 * bend),
            0.625,
          ],
        ],
        [left, right],
        true,
      );
      const scoop = ramp(t, 2.48, 3.21),
        dump = ramp(t, 4.32, 4.68),
        level = ramp(t, 5.25, 5.99),
        reset = 0;
      for (let i = 0; i < ground.count; i++) {
        const [edge, noise, mound, bank] = samples[i];
        const h =
          0.168 +
          noise +
          (0.485 - 0.431 * scoop) * mound +
          (0.097 + 0.39 * dump) * bank;
        ground.setY(
          i,
          edge *
            T.MathUtils.lerp(
              T.MathUtils.lerp(h, 0.341 + 0.31 * noise, level),
              0.168 + noise + 0.485 * mound + 0.097 * bank,
              reset,
            ),
        );
      }
      ground.needsUpdate = true;
      earth.computeVertexNormals();
      for (const d of dirt) {
        const age = t - 3.946 - d.delay;
        const m = d.m;
        m.visible = t > 2.65 && age < 0.58;
        if (!m.visible) continue;
        if (age <= 0) {
          m.position.copy(local(scene, blade, V(d.x, d.y, d.z)));
          m.scale.setScalar(ramp(t, 2.65, 3.04));
        } else {
          const u = ramp(3.946 + d.delay, 3.87, 4.34);
          m.position.set(d.x, d.y, d.z);
          m.position.applyAxisAngle(up, 1.23 - 1.87 * u);
          m.position.y -= 1.64;
          m.position.applyAxisAngle(V(0, 0, 1), 1.365 - 0.189 * u);
          m.position.add(V(-0.117 + 0.064 * u, 1.964 - 0.083 * u, 1.003));
          m.position.add(V(age * (0.58 + d.x), -6.28 * age * age, age * 0.62));
          m.rotation.set(age * 9, d.x * 14, age * 11);
          m.visible = m.position.y > 0.24 + 0.18 * dump;
        }
      }
      for (const { m, delay, v } of dust) {
        const first = t < 3.6,
          age = t - (first ? 2.395 : 4.398) - delay;
        m.visible = age >= 0 && age < 0.49;
        if (!m.visible) continue;
        m.position
          .copy(v)
          .multiplyScalar(age)
          .add(V(first ? 0.74 : 2.24, first ? 0.446 : 0.42, 1.08));
        m.position.y -= 8 * age ** 2;
        m.visible = m.position.y > 0.22;
        m.scale.setScalar(1 - age * 1.63);
      }
      beacon.color.set(t > 6.04 ? 0x51ffb2 : 0xffbc2c);
      light.material.color.copy(beacon.color);
    };
  }
  function build(scene, ids) {
    const [left, middle, right] = ids;
    const vein = group(scene, 0, 0, 1.08);
    shadow(vein, 6, 4);
    // Multiscale granite grain, shared by all ore fragments.
    function stone(x, y, z, w, h, d) {
      const g = new T.DodecahedronGeometry(1, w > 1 ? 3 : 1),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const a = p.getX(i),
          b = p.getY(i),
          c = p.getZ(i);
        const r =
          1 +
          0.082 * Math.cos(a * 17 + b * 11 - c * 9) +
          0.061 * Math.sin(c * 13 - b * 19);
        p.setXYZ(i, a * r, Math.max(-0.55, b * r + a * 0.17), c * r);
        g.attributes.uv.setXY(
          i,
          0.5 + 0.46 * a + 0.16 * c,
          0.5 + 0.45 * b - 0.31 * c,
        );
      }
      g.computeVertexNormals();
      const m = mesh(
        vein,
        g,
        new T.MeshStandardMaterial({
          map: graniteMap,
          bumpMap: graniteMap,
          bumpScale: 0.025,
          color: 0xc2c5d5,
          roughness: 1,
          flatShading: true,
        }),
        x,
        y,
        z,
      );
      m.scale.set(w, h, d);
      m.rotation.y = rand() * 0.28;
      return m;
    }
    stone(0, 0.52, 0, 1.85, 1.05, 0.94);
    stone(-1.22, 0.31, 0.05, 0.93, 0.66, 0.85);
    stone(1.16, 0.31, 0.08, 0.91, 0.74, 0.85);
    for (let i = 0; i < 55; i++) {
      const x = (rand() - 0.5) * 5.6,
        s = 0.042 + rand() ** 3 * 0.25;
      stone(x, s * 0.48, 0.6 + rand() * 0.94, s * 1.3, s, s);
    }
    for (let i = -2; i <= 2; i++) {
      const m = mesh(
        vein,
        new T.OctahedronGeometry(0.235),
        pink,
        i * 0.216,
        0.72 - Math.abs(i) * 0.14,
        0.86,
      );
      m.scale.y = 1.65;
      m.rotation.z = -i * 0.49;
      m.add(
        new T.LineSegments(
          new T.EdgesGeometry(m.geometry),
          new T.LineBasicMaterial({ color: 0xffbbf3 }),
        ),
      );
    }
    const light = put(scene, new T.PointLight(0xff1184, 3, 2.3), 0, 0.53, 2.21);
    halo(vein, 0, 0.72, 1.11, 2, 0xff1788);
    const dig = actor(scene, left),
      find = actor(scene, middle),
      clean = actor(scene, right);
    const pick = group(scene, 0, 0, 0);
    cyl(pick, 0x844223, 0, 0.24, 0, 0.071, 2.06);
    for (const y of [-0.69, 0.99, 1.3]) cyl(pick, steel, 0, y, 0, 0.089, 0.092);
    box(pick, steel, 0, 1.22, 0, 0.27, 0.25, 0.24, 0.048);
    for (let s of [-1, 1]) {
      const blade = mesh(
        pick,
        new T.CylinderGeometry(0.012, 0.148, 0.74, 6),
        rim,
        s * 0.423,
        1.08,
        0,
      );
      blade.rotation.z = -s * 1.94;
    }
    const brush = group(scene, 0, 0, 0);
    cyl(brush, 0x914119, 0, -0.015, 0, 0.082, 0.69);
    box(brush, rim, 0, -0.372, 0, 0.53, 0.18, 0.21, 0.038);
    for (let i = -6; i <= 6; i++) {
      const tuft = box(
        brush,
        i % 2 ? 0xd0904d : 0xf8c780,
        i * 0.046,
        -0.61,
        0,
        0.058,
        0.348 + rand() * 0.07,
        0.156,
        0.019,
      );
      tuft.rotation.z = i * 0.025;
    }
    const jewel = gem(scene, 0, 0, 0, 0.39);
    const glints = Array.from({ length: 5 }, (_, i) => {
      const star = group(scene, 0, 0, 0);
      box(star, lamp, 0, 0, 0, 0.026, 0.29, 0.02);
      box(star, lamp, 0, 0, 0, 0.16, 0.024, 0.02);
      return star;
    });
    const shards = Array.from({ length: 18 }, (_, i) =>
      mesh(
        scene,
        new T.TetrahedronGeometry(0.025 + rand() * 0.062),
        i % 4 ? steel : lamp,
        0,
        0,
        0,
      ),
    );
    ids.forEach((id, i) =>
      shadow(
        group(rigs.get(id).scene, [-3.23, 0, 3.06][i], 0, i === 1 ? -1 : 0.04),
        3.7,
        3.5,
      ),
    );

    return () => {
      let t = clock(left, 0.62) % 8;
      pick.visible = visible(left);
      brush.visible = visible(right);
      const beat = t % 1.6;
      const lift = ease(beat / 1.04) - ease((beat - 1.04) / 0.32);
      pick.position.set(-2.27 + 0.078 * lift, 1.42 + 0.59 * lift, 1.02);
      pick.rotation.z = -1.38 + 0.992 * lift;
      pick.rotation.y = 0.62 * lift;
      const grip = (ob, y) => local(scene, ob, V(0, y, 0));
      dig(
        t + 0.4,
        V(-3.25, 0.98 + 0.21 * lift, 0.15),
        0.76,
        -0.25 + 0.23 * lift,
        [0.29 - 0.14 * lift, 0.055, 0.04],
        [
          [V(-3.96, 0, 0.31), V(-3.63, 0.69, 0.45), 0.33],
          [V(-2.78, 0, 0.15), V(-2.71, 0.66, 0.29), 1.01],
        ],
        [grip(pick, -0.29), grip(pick, 0.285)],
        true,
      );
      const impact = (beat - 1.36 + 1.6) % 1.6;
      shards.forEach((m, i) => {
        m.visible = pick.visible && impact < 0.46;
        m.position.set(
          -1.04 + Math.cos(i * 13) * impact * 2,
          0.88 + impact * (2.5 + (i % 4)) - 12 * impact ** 2,
          1.08 + Math.sin(i * 7) * impact * 2.6,
        );
        m.rotation.set(i, impact * 14, i + impact * 8);
      });
      t = clock(right, 0.73) % 8;
      const sweep = Math.sin(t * 5.6);
      brush.position.set(1.84 + 0.22 * sweep, 1.66 - 0.238 * sweep, 1.81);
      brush.rotation.z = -0.59 + 0.076 * sweep;
      clean(
        t + 1,
        V(3.13, 0.636, 0.37),
        -0.75,
        0.29 - 0.04 * sweep,
        [0.34, -0.03, -0.065],
        [
          [V(2.55, 0, 0.92), V(2.47, 0.825, 0.81), -0.62],
          [V(3.89, 0, -0.15), V(3.46, 0.267, 0.74), 1.57],
        ],
        [grip(brush, 0.12), V(2.81, 1.06, 1.13)],
      );
      t = clock(middle, 0.27) % 8;
      const raise = ease((t - 1.38) / 1.19) - ease((t - 6.64) / 1.1);
      const hand = V(
        0.89 + 0.3 * raise + 0.36 * Math.sin(Math.PI * raise),
        1.52 + 1.75 * raise + 0.07 * raise * Math.sin(3 * t),
        0.53 - raise * 1.26,
      );
      find(
        t + 0.85,
        V(-0.05, 0.84 + 0.414 * raise, -1.03),
        0.17,
        0.145 * raise - 0.1 * (1 - raise),
        [0.34 - 0.6 * raise, 0.18, -0.06 + 0.09 * raise],
        [
          [V(-0.56, 0, -1), V(-0.5, 0.67, -0.8), -0.29],
          [V(0.46, 0, -0.83), V(0.42, 0.69, -0.61), 0.42],
        ],
        [V(-0.67, 1.37 + 0.11 * raise, -0.43), hand],
        true,
      );
      jewel.position.copy(hand).add(V(0.06, 0.5, 0));
      jewel.rotation.set(0.13, t * 1.36, 0.13);
      jewel.visible = visible(middle) && raise > 0.025;
      jewel.scale.setScalar(0.41 * ease((raise - 0.22) * 2.4));
      glints.forEach((star, i) => {
        const f = (t * 1.3 + i * 0.2) % 1;
        star.position
          .copy(jewel.position)
          .add(V(Math.cos(i * 13.9) * 0.54, 0.21 + f * 0.42, 0.23));
        star.scale.setScalar(+jewel.visible * raise * Math.sin(f * pi) ** 5);
      });
      light.intensity =
        2.2 + Math.sin(4 * t) + 3 * (impact < 0.16 ? 1 - impact / 0.16 : 0);
    };
  }
  function inspection(scene) {
    const reviewer = actor(scene, "reviewer"),
      security = actor(scene, "security", metal(0x235577, 0.38, 0.16)),
      qa = actor(scene, "qa");
    const brass = metal(0xffad29, 0.24, 0.68),
      gold = metal(0xffcf54, 0.27, 0.54);
    const v = group(scene, -1.34, 0, 1.08);
    shadow(v, 3.8, 2.4);
    const stone = new T.MeshStandardMaterial({
      map: graniteMap,
      bumpMap: graniteMap,
      bumpScale: 0.036,
      color: 0x9ea5b8,
      roughness: 0.96,
    });
    box(v, stone, 0, 0.42, 0, 1.86, 0.84, 1.14, 0.067);
    cyl(v, rubber, 0, 0.873, 0, 0.48, 0.071);
    cyl(v, rim, 0, 0.918, 0, 0.42, 0.033);
    const specimen = gem(v, 0, 1.296, 0, 0.402);
    put(v, new T.PointLight(0xff3294, 1.26, 1.65), 0, 1.16, 0.33);
    for (const [id, x, z] of [
      ["reviewer", -3.57, 0.18],
      ["security", -0.12, -0.79],
      ["qa", 3.22, 0.25],
    ])
      shadow(group(rigs.get(id).scene, x, 0, z), 3.12, 2.75);
    function ring(p, c, r, d, z = 0) {
      return mesh(p, new T.TorusGeometry(r, d, 12, 64), c, 0, 0, z);
    }
    const lens = group(scene, 0, 0, 0);
    ring(lens, rubber, 0.524, 0.062);
    ring(lens, rim, 0.48, 0.023, 0.042);
    ring(lens, brass, 0.553, 0.012, 0.043);
    cyl(lens, rim, 0, -0.641, 0, 0.077, 0.256);
    cyl(lens, rubber, 0, -0.991, 0, 0.092, 0.567);
    for (const y of [-0.753, -1.24]) cyl(lens, brass, 0, y, 0, 0.098, 0.045);
    // Sample the rendered work surface through a convex lens.
    const target = new T.WebGLRenderTarget(1, 1, { samples: 2 });
    const center = new T.Vector2();
    const optics = new T.ShaderMaterial({
      uniforms: {
        view: { value: target.texture },
        center: { value: center },
        size: { value: new T.Vector2() },
      },
      vertexShader:
        "varying vec2 disc;void main(){disc=position.xy/.47;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `uniform sampler2D view;uniform vec2 center,size;varying vec2 disc;
 void main(){
 vec2 uv=gl_FragCoord.xy/size;
 float r=length(disc);
 vec3 c=texture2D(view,mix(center,uv,.685+.087*r*r)).rgb;
 c=mix(c,vec3(.16,.42,.65),.103+.27*pow(r,6.));
 c+=.31*exp(-190.*pow(abs(r-.86),2.))*smoothstep(.72,1.2,disc.y-disc.x);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    });
    const glassDisc = mesh(
      lens,
      new T.CircleGeometry(0.476, 64),
      optics,
      0,
      0,
      0,
    );

    const tint = new T.MeshBasicMaterial({
      color: 0x7ecaff,
      transparent: true,
      opacity: 0.22,
    });
    lensPass = () => {
      if (!lens.visible || !scene.visible) return;
      glassDisc.material = zoom > 1.3 ? optics : tint;
      if (zoom <= 1.3) return;
      const p = glassDisc.getWorldPosition(new T.Vector3()).project(camera);
      center.set(0.5 + 0.5 * p.x, 0.5 + 0.5 * p.y);
      const size = renderer.getDrawingBufferSize(optics.uniforms.size.value);
      target.setSize(Math.round(size.x * 0.65), Math.round(size.y * 0.65));
      lens.visible = false;
      renderer.setRenderTarget(target);
      renderer.render(rootScene, camera);
      renderer.setRenderTarget(null);
      lens.visible = true;
    };

    const torch = group(scene, 0, 0, 0);
    cyl(torch, rubber, 0, 0.068, 0, 0.134, 0.543);
    for (const y of [-0.21, 0.226, 0.337])
      cyl(torch, rim, 0, y, 0, 0.146, 0.048);
    mesh(
      torch,
      new T.CylinderGeometry(0.144, 0.24, 0.19, 32),
      shell,
      0,
      -0.28,
      0,
    );
    cyl(torch, ink, 0, -0.425, 0, 0.245, 0.164);
    cyl(torch, lamp, 0, -0.514, 0, 0.203, 0.02);
    halo(torch, 0, -0.55, 0, 0.96, 0xffe6a3);
    const aim = group(scene, 0, 0, 0);
    const spot = put(
      scene,
      new T.SpotLight(0xffedb5, 5, 3.8, 0.34, 0.65, 1.6),
      0,
      0,
      0,
    );
    spot.target = aim;
    const cone = mesh(
      torch,
      new T.CylinderGeometry(0.19, 0.62, 1, 36, 1, true),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
        vertexShader:
          "varying float a;void main(){a=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader:
          "varying float a;void main(){gl_FragColor=vec4(1.,.84,.45,.245*a*a+.045*a);}",
      }),
      0,
      -1,
      0,
    );
    cone.castShadow = false;
    // Both pans hang from the moving crossbeam and remain level under gravity.
    const scale = group(scene, 0, 0, 0);
    ring(scale, gold, 0.15, 0.035);
    cyl(scale, brass, 0, -0.24, 0, 0.049, 0.35);
    const pivot = group(scale, 0, -0.423, 0);
    box(pivot, brass, 0, 0, 0, 2.07, 0.103, 0.119, 0.047);
    ball(pivot, gold, 0, 0, 0, 0.146);
    ball(pivot, rubber, 0, 0, 0.11, 0.08);
    const led = lit(0xffad23);
    ball(pivot, led, 0, 0, 0.149, 0.061);
    const pans = [-1, 1].map((s) => {
      const pan = group(pivot, s * 0.938, 0, 0);
      ball(pan, gold, 0, 0, 0, 0.081);
      for (let j = 0; j < 3; j++) {
        const a = (j * 2 * pi) / 3 + pi / 2;
        span(
          cyl(pan, brass, 0, 0, 0, 0.014, 1),
          V(0, 0, 0),
          V(Math.cos(a) * 0.432, -0.87, Math.sin(a) * 0.432),
        );
      }
      mesh(
        pan,
        new T.CylinderGeometry(0.465, 0.23, 0.146, 32),
        brass,
        0,
        -0.945,
        0,
      );
      ring(pan, gold, 0.45, 0.026).rotation.x = pi / 2;
      pan.children.at(-1).position.y = -0.87;
      const sample = gem(pan, 0, -0.628, 0, 0.251);
      return { pan, sample };
    });
    const ease = (v) => {
      v = Math.max(0, Math.min(1, v));
      return v * v * (3 - 2 * v);
    };

    return () => {
      let t = clock("reviewer", 0.35) % 8;
      lens.visible = visible("reviewer");
      torch.visible = spot.visible = visible("security");
      scale.visible = visible("qa");
      const scan = ease((t - 0.35) / 1.44) - ease((t - 3.74) / 1.39);
      const agree = ease((t - 5.22) / 0.63) - ease((t - 7.35) / 0.65);
      const nod =
        Math.sin((t - 5.65) * 7) * Math.sin(pi * ease((t - 5.65) / 1.16));
      const sweep = Math.sin((t * pi) / 2);
      specimen.rotation.y = (t * pi) / 4;
      lens.position.set(
        -1.942 + 0.591 * scan + 0.055 * sweep,
        1.841 - 0.402 * scan + 0.039 * Math.cos(t * pi),
        1.79,
      );
      lens.rotation.set(-0.12, -0.4 + 0.22 * scan, -0.65 - 0.36 * scan);
      const grip = local(scene, lens, V(0, -0.98, 0));
      reviewer(
        t + 0.7,
        V(-3.39, 0.65, 0.36),
        0.79,
        -0.245 - 0.095 * scan,
        [0.238 + 0.112 * scan - 0.21 * agree, 0.084, -0.014],
        [
          [V(-4.22, 0, -0.1), V(-3.78, 0.254, 0.66), -1.42],
          [V(-2.87, 0, 0.83), V(-2.85, 0.846, 0.68), 0.74],
        ],
        [V(-3.02, 1.119, 1.02), grip],
        true,
      );
      t = clock("security", 1.7) % 8;
      const source = V(
        -0.463 - 0.094 * sweep,
        2.118 + 0.083 * Math.cos((t * pi) / 2),
        0.31,
      );
      aim.position.set(
        -1.32 + 0.54 * sweep,
        1.03,
        1.16 + 0.14 * Math.sin(t * pi),
      );
      torch.position.copy(source);
      torch.quaternion.setFromUnitVectors(
        V(0, -1, 0),
        aim.position.clone().sub(source).normalize(),
      );
      spot.position.copy(local(scene, torch, V(0, -0.531, 0)));
      cone.scale.y = aim.position.distanceTo(spot.position) + 0.14;
      cone.position.y = -0.53 - cone.scale.y * 0.5;
      security(
        t + 1.48,
        V(0.052, 1.165 + 0.024 * Math.sin((t * pi) / 2), -0.78),
        -0.29,
        0.046,
        [0.31 - 0.23 * agree, -0.16 + 0.082 * sweep + 0.59 * agree, -0.051],
        [
          [V(-0.56, 0, -0.72), V(-0.464, 0.66, -0.584), -0.43],
          [V(0.381, 0, -0.74), V(0.31, 0.679, -0.566), 0.21],
        ],
        [local(scene, torch, V(0, 0.036, 0)), V(0.65, 1.44, -0.264)],
        agree > 0.26,
      );
      t = clock("qa", 0.5) % 8;
      scale.position.set(
        2.064,
        2.39 + 0.117 * agree + 0.032 * Math.sin(pi * t),
        1.024,
      );
      const damping = 1 - ease((t - 3.34) / 2.3) + ease((t - 6.82) / 1.18);
      const tilt = 0.242 * Math.cos(t * pi) * damping;
      pivot.rotation.z = tilt;
      led.color.set(agree > 0.46 ? 0x38ffac : 0xffae22);
      pans.forEach(({ pan, sample }, i) => {
        pan.rotation.z = -tilt + 0.049 * Math.sin(t * pi + 0.59) * damping;
        sample.rotation.y = (t * pi) / 4 + i;
      });
      qa(
        t + 1.23,
        V(3.21, 1.21 + 0.036 * Math.cos(t * pi * 0.5), 0.03),
        -0.38,
        0.058,
        [
          0.31 - 0.21 * agree + 0.119 * nod,
          -0.11 + 0.18 * Math.sin(t * pi * 0.5) * damping,
          0.114 * Math.sin(t * pi) * damping,
        ],
        [
          [V(2.82, 0, 0.15), V(2.93, 0.682, 0.24), -0.49],
          [V(3.78, 0, 0.06), V(3.65, 0.68, 0.12), 0.27],
        ],
        [
          local(scene, scale, V(0, 0.112, 0)),
          V(3.83, 1.46 + 0.085 * agree, 0.54),
        ],
        true,
      );
    };
  }
  function shipping(scene) {
    const truck = group(scene, 0, 0, 0),
      body = group(truck, 0, 0, 0);
    const person = group(scene, 0, 0, 0),
      pose = actor(person, "deploy");
    const aluminum = metal(0x9ca9bb, 0.34, 0.68),
      paint = metal(0xf1f4fe, 0.27, 0.15),
      slate = metal(0x38435a, 0.42, 0.42);
    const warm = lit(0xffaf26),
      red = lit(0xff3926),
      mint = lit(0x69ffd3);
    const clear = new T.MeshPhysicalMaterial({
      color: 0x5baaff,
      transparent: true,
      opacity: 0.115,
      roughness: 0.14,
      depthWrite: false,
    });
    const line = (p, a, b, r, c) => {
      const o = cyl(p, c, 0, 0, 0, r, 1);
      span(o, a, b);
      return o;
    };
    function emblem(p, x, y, z, w, front = false) {
      const e = group(p, x, y, z);
      e.scale.setScalar(w);
      if (front) e.rotation.y = pi / 2;
      const pt = (a, b) => V(a, b, 0);
      for (const s of [-1, 1]) {
        const a = pt(0, -0.52),
          b = pt(0.65 * s, 0.15),
          c = pt(0.41 * s, 0.44),
          d = pt(s * 0.26, 0.15);
        for (const pair of [
          [a, b],
          [b, c],
          [c, pt(0, 0.44)],
          [b, pt(0, 0.15)],
          [a, d],
          [d, c],
          [d, pt(0, 0.44)],
        ])
          line(e, ...pair, 0.017, lamp);
      }
    }
    function sign(p, text, x, y, z, w, h, color = "#fff") {
      const c = document.createElement("canvas");
      c.width = 768;
      c.height = 128;
      const ctx = c.getContext("2d");
      ctx.font = "bold 92px Arial";
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.fillText(text, 384, 98, 740);
      const map = new T.CanvasTexture(c);
      map.colorSpace = T.SRGBColorSpace;
      const o = mesh(
        p,
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
        x,
        y,
        z,
      );
      o.castShadow = false;
      return o;
    }
    shadow(truck, 10, 4.2);
    box(body, rubber, 0, 0.79, 0, 7.27, 0.41, 1.93, 0.085);
    box(body, steel, 0, 1.03, 0, 7.39, 0.14, 2.13);
    const wheels = [];
    for (const side of [-1, 1]) {
      for (const x of [-2.84, -1.47, 2.43]) {
        const wheel = group(truck, x, 0.619, side * 1.078);
        wheels.push(wheel);
        const hub = (c, r, h, z) => {
          let o = mesh(
            wheel,
            new T.CylinderGeometry(r, r, h, 44),
            c,
            0,
            0,
            z * side,
          );
          o.rotation.x = pi / 2;
          return o;
        };
        hub(rubber, 0.598, 0.44, 0);
        const torus = mesh(
          wheel,
          new T.TorusGeometry(0.466, 0.107, 12, 48),
          rubber,
          0,
          0,
          side * 0.174,
        );
        for (let j = 0; j < 28; j++) {
          const a = (j * pi) / 14;
          box(
            wheel,
            rubber,
            0.594 * Math.cos(a),
            0.594 * Math.sin(a),
            0,
            0.05,
            0.097,
            0.402,
          ).rotation.z = a;
        }
        hub(aluminum, 0.371, 0.12, 0.19);
        hub(slate, 0.306, 0.13, 0.215);
        hub(rim, 0.153, 0.127, 0.256);
        for (let j = 0; j < 8; j++) {
          const a = (pi * j) / 4;
          const nut = hub(white, 0.029, 0.03, 0.289);
          nut.position.set(
            0.224 * Math.sin(a),
            0.224 * Math.cos(a),
            0.296 * side,
          );
        }
        shadow(group(truck, x, 0, side * 1.077), 1.85, 0.99);
      }
      box(body, ink, -2.16, 1.303, side * 1.12, 2.77, 0.149, 0.48, 0.052);
      box(body, aluminum, 0.026, 0.813, side * 0.99, 1.24, 0.704, 0.55, 0.122);
      for (const x of [-0.38, 0.425])
        box(body, rubber, x, 0.824, side * 1.266, 0.098, 0.64, 0.04);
      box(body, rubber, -3.587, 0.758, side * 1.1, 0.07, 0.87, 0.374);
      box(body, red, -3.68, 1.089, side * 0.897, 0.1, 0.176, 0.354);
      for (const x of [-3.34, -2.33, -1.1, 0.248, 1.37])
        box(body, warm, x, 1.399, side * 1.246, 0.16, 0.069, 0.056);
    }
    // Freight box and motorized sliding panel
    box(body, shell, -1.314, 1.478, 0, 4.79, 0.188, 2.419, 0.055);
    box(body, shell, -1.314, 3.682, 0, 4.79, 0.172, 2.419, 0.057);
    box(body, slate, -1.314, 2.561, -1.101, 4.59, 2.113, 0.116);
    for (const x of [-3.62, 0.972])
      box(body, shell, x, 2.582, 0, 0.188, 2.12, 2.37, 0.04);
    box(body, slate, -2.456, 2.565, 1.081, 2.16, 1.997, 0.15, 0.043);
    for (let x = -3.47; x < -0.99; x += 0.15)
      box(body, steel, x, 2.593, 1.17, 0.032, 1.878, 0.03);
    for (const y of [1.587, 3.544])
      box(body, aluminum, -1.304, y, 1.232, 4.689, 0.073, 0.079, 0.023);
    for (let x = -3.56; x < 1; x += 0.29)
      ball(body, rim, x, 3.685, 1.215, 0.024);
    box(body, lamp, -0.289, 3.47, 0.221, 1.528, 0.06, 0.113);
    const shutter = group(body, -2.39, 2.56, 1.235);
    box(shutter, aluminum, 0, 0, 0, 2.282, 1.867, 0.134, 0.061);
    box(shutter, slate, 0, 0, 0.07, 2.155, 1.73, 0.038, 0.044);
    emblem(shutter, 0, 0.11, 0.099, 1.037);
    sign(shutter, "D E V E L O P", 0, -0.579, 0.102, 1.59, 0.195);
    for (let y of [-0.635, 0.635])
      box(shutter, ink, 1.029, y, 0.113, 0.09, 0.278, 0.091, 0.022);
    // Cab, split grille, glazed windows, lights, steps and mirrors
    box(body, paint, 2.415, 1.506, 0, 2.397, 0.544, 2.405, 0.128);
    box(body, ink, 2.427, 1.75, 0, 2.347, 0.13, 2.36, 0.06);
    box(body, paint, 1.311, 2.573, 0, 0.203, 1.967, 2.364, 0.071);
    box(body, rubber, 1.634, 2.086, 0.321, 0.29, 1.228, 1.13, 0.14);
    box(body, paint, 2.415, 3.581, 0, 2.38, 0.194, 2.474, 0.096);
    box(body, shell, 2.449, 3.703, 0, 2.179, 0.122, 2.367, 0.06);
    box(body, ink, 3.559, 3.417, 0, 0.232, 0.096, 2.419, 0.043);
    box(body, glass, 3.604, 1.39, 0, 0.157, 0.932, 1.65, 0.066);
    for (let j = 0; j < 6; j++)
      box(
        body,
        aluminum,
        3.688,
        1.018 + j * 0.138,
        0,
        0.093,
        0.051,
        1.523,
        0.016,
      );
    box(body, paint, 3.562, 1.995, 0, 0.139, 0.423, 2.322, 0.066);
    box(body, steel, 3.67, 0.68, 0, 0.254, 0.315, 2.404, 0.075);
    box(body, ink, 3.806, 0.695, 0, 0.05, 0.204, 1.05, 0.023);
    sign(body, "DEPLOY", 3.845, 0.693, 0, 0.987, 0.172).rotation.y = pi / 2;
    emblem(body, 3.672, 1.965, 0, 0.299, true);
    const wind = box(body, clear, 3.516, 2.809, 0, 0.043, 1.25, 2.236);
    wind.rotation.z = 0.084;
    wind.castShadow = false;
    const beacons = [];
    for (const s of [-1, 1]) {
      box(
        body,
        paint,
        3.505,
        2.805,
        1.123 * s,
        0.138,
        1.368,
        0.146,
        0.039,
      ).rotation.z = 0.085;
      box(body, paint, 3.594, 1.337, 0.985 * s, 0.137, 0.934, 0.422, 0.034);
      box(body, ink, 3.683, 1.198, 0.973 * s, 0.103, 0.525, 0.416, 0.038);
      for (let j = 0; j < 2; j++)
        box(
          body,
          lamp,
          3.747,
          1.108 + j * 0.182,
          0.968 * s,
          0.044,
          0.126,
          0.305,
          0.02,
        );
      box(body, warm, 3.76, 1.385, 0.963 * s, 0.026, 0.063, 0.335);
      halo(body, 3.82, 1.159, 0.982 * s, 0.97, 0xffd989);
      box(body, ink, 3.622, 2.24, 0.55 * s, 0.056, 0.031, 0.88).rotation.x =
        0.131 * s;
      box(body, ink, 2.527, 3.808, 0.811 * s, 0.38, 0.103, 0.338, 0.041);
      cyl(body, warm, 2.527, 3.924, 0.811 * s, 0.138, 0.201);
      beacons.push(halo(body, 2.526, 3.947, 0.811 * s, 0.954, 0xff8511));
      box(body, rubber, 2.436, 1.318, s * 1.119, 1.463, 0.133, 0.478, 0.045);
      box(body, steel, 1.505, 0.98, s * 1.1, 0.481, 0.649, 0.41, 0.035);
      for (const y of [0.591, 0.89, 1.196])
        box(body, ink, 1.482, y, s * 1.29, 0.552, 0.08, 0.28, 0.029);
      box(body, ink, 3.398, 2.894, 1.345 * s, 0.08, 0.07, 0.485);
      box(body, ink, 3.386, 2.717, 1.572 * s, 0.183, 0.47, 0.132, 0.052);
    }
    box(body, paint, 2.434, 1.946, -1.157, 2.19, 0.535, 0.122, 0.043);
    box(body, steel, 2.439, 2.855, -1.166, 2.036, 1.251, 0.071);
    box(body, paint, 2.409, 3.456, 1.156, 2.163, 0.09, 0.121);
    box(body, slate, 0.871, 2.589, 1.193, 0.226, 2.108, 0.06);
    box(body, ink, 3.294, 2.158, 0, 0.393, 0.135, 2.214, 0.043);
    for (let z of [-0.75, -0.38, 0, 0.38, 0.75])
      box(body, shell, -1.354, 3.772, z, 4.244, 0.018, 0.036);
    const door = group(body, 3.41, 1.812, 1.216);
    box(door, paint, -0.966, 0.008, 0, 1.934, 0.753, 0.11, 0.057);
    box(door, shell, -0.93, -0.184, 0.062, 1.856, 0.095, 0.023);
    box(door, ink, -1.654, 0.146, 0.073, 0.317, 0.083, 0.061, 0.021);
    box(door, paint, -1.851, 0.976, 0, 0.14, 1.367, 0.12);
    box(door, paint, -0.919, 1.594, 0, 1.898, 0.098, 0.116);
    box(door, ink, -0.107, 0.988, 0, 0.069, 1.223, 0.075);
    box(door, clear, -0.96, 0.957, 0, 1.755, 1.14, 0.033).castShadow = false;
    sign(door, "D–01", -0.56, 0.068, 0.071, 0.658, 0.196, "#1a2636");
    const wheel = mesh(
      body,
      new T.TorusGeometry(0.332, 0.042, 10, 36),
      rubber,
      3.113,
      2.153,
      0.304,
    );
    wheel.rotation.y = 1.19;
    for (let j = 0; j < 3; j++) {
      box(body, steel, 3.652, 0.666, -0.859 + j * 0.844, 0.107, 0.079, 0.13);
    }

    const world = group(scene, 0, 0, 0);
    const tray = group(scene, 0, 0, 0),
      samples = [];
    box(tray, rubber, 0, 0, 0, 1.672, 0.161, 0.956, 0.047);
    box(tray, aluminum, 0, 0.091, 0, 1.642, 0.066, 0.949, 0.025);
    for (let s of [-1, 1]) {
      cyl(tray, ink, s * 0.403, 0.163, 0, 0.324, 0.122);
      samples.push(gem(tray, s * 0.403, 0.533, 0, 0.321));
    }
    box(tray, mint, 0, 0.012, 0.479, 1.331, 0.032, 0.019);
    // Paired guide rails support the pallet as it rolls out to the receiving station.
    for (const x of [-0.911, 0.371]) {
      box(body, steel, x, 1.572, 0.328, 0.144, 0.069, 1.79);
      for (let z = 0; z < 1.17; z += 0.18)
        cyl(body, rim, x, 1.594, z, 0.039, 0.159).rotation.z = pi / 2;
    }
    for (let j = 0; j < 4; j++) {
      const z = -0.94 + j * 0.63;
      box(body, steel, -3.734, 2.58, z, 0.043, 2.018, 0.068);
      box(body, rim, -3.772, 1.87, z, 0.093, 0.234, 0.096);
    }
    for (const x of [-2.84, -1.47, 2.43]) {
      for (const side of [-1, 1]) {
        const arch = mesh(
          body,
          new T.TorusGeometry(0.678, 0.063, 8, 36, pi * 0.84),
          rubber,
          x,
          0.606,
          side * 1.306,
        );
        arch.rotation.z = pi * 0.08;
      }
    }
    for (const x of [-0.85, -0.56, -0.27, 0.02, 0.31]) {
      box(body, steel, x, 2.56, -1.013, 0.044, 1.815, 0.075);
    }
    for (const s of [-1, 1])
      box(body, slate, 3.257, 1.13, s * 1.19, 0.233, 0.313, 0.141, 0.032);
    const dock = group(world, 21.73, 0, 2.336);
    shadow(dock, 3.6, 2.1);
    box(dock, slate, 0, 0.721, 0, 2.374, 1.442, 1.383, 0.094);
    box(dock, shell, 0, 1.501, 0, 2.487, 0.135, 1.456, 0.028);
    for (let x = -1.05; x < 1.09; x += 0.291)
      box(dock, ink, x, 1.493, 0.732, 0.142, 0.135, 0.023).rotation.z = 0.38;
    const status = lit(0xffae24);
    box(dock, status, 0, 1.209, 0.701, 1.945, 0.061, 0.023);
    const receiving = sign(dock, "RECEIVING", 0, 0.758, 0.709, 1.915, 0.323);
    const delivered = sign(
      dock,
      "DELIVERED",
      0,
      0.758,
      0.709,
      1.915,
      0.323,
      "#65ffbe",
    );
    for (const x of [-0.64, 0.64])
      box(dock, aluminum, x, 1.559, -0.094, 0.144, 0.062, 1.92);

    for (let j = 0; j < 2; j++)
      box(
        body,
        shell,
        3.25 + j * 0.156,
        1.786,
        1.278,
        0.076,
        0.24,
        0.017,
      ).rotation.z = -0.42;

    const ramp = (t, a, b) => ease((t - a) / (b - a));

    bake(truck);
    return () => {
      const sec = deliveryTime();
      const t = sec,
        r = (a, b) => ramp(t, a, b),
        drive = r(7.5, 12.76),
        distance = 22 * drive;
      world.position.x = -22;
      world.visible = t > 12.75;
      world.scale.y = 0.001 + 0.999 * r(12.75, 13.8);
      scene.position.x = 14.05 - 0.18 * drive;
      scene.rotation.y = -0.37 - 0.49 * Math.sin(drive * pi);
      const move = Math.sin(drive * pi),
        bounce = 0.018 * Math.sin(distance * 5) * move;
      body.position.y = bounce;
      wheels.forEach((w) => (w.rotation.z = -distance / 0.619));
      beacons.forEach(
        (b, i) =>
          (b.material.opacity =
            0.13 + 0.87 * Math.pow(0.5 + 0.5 * Math.sin(t * 11 + i * pi), 3)),
      );
      shutter.position.x = -2.39 + 2.128 * (r(2.84, 3.98) - r(12.81, 13.83));
      door.rotation.y = 1.198 * (r(4.05, 4.99) - r(6.51, 7.37));
      const carry = r(0.33, 1.58),
        load = r(1.48, 2.77),
        unload = r(13.89, 14.91);
      tray.position.set(
        -1.316 + 1.046 * carry,
        1.204 + 0.654 * r(0.8, 1.62) - 0.2 * r(2.31, 2.77) + bounce,
        -0.0 + 2.57 - 0.966 * carry - 1.071 * load + 1.803 * unload,
      );
      tray.rotation.y = -0.19 * (1 - carry);
      receiving.visible = unload < 0.99;
      delivered.visible = !receiving.visible;
      status.color.set(unload > 0.99 ? 0x4effae : 0xffae24);
      const walk = r(2.85, 5.19),
        step = r(5.15, 6.45),
        board = r(5.59, 6.6),
        settle = r(6.35, 6.89);
      const gait = t < 2.8 ? carry * 2 : walk * 5;
      const stride = Math.sin(gait * pi * 2) * 0.32;
      const swing = Math.sin(t * pi * 1.6);
      const x =
        -2.413 + 1.253 * carry + 0.443 * load + 2.198 * walk + 0.896 * step;
      const z =
        2.355 +
        0.037 * carry -
        0.617 * load +
        0.539 * Math.sin(walk * pi) -
        1.316 * board;
      person.position.set(x, 1.245 * step + bounce, z);
      person.rotation.y =
        1.14 +
        1.167 * carry +
        0.558 * load -
        1.305 * walk +
        1.094 * step -
        1.183 * settle;
      person.scale.setScalar(0.693 - 0.056 * step);
      const seated = r(5.23, 6.18);
      const feet = [-1, 1].map((s) => {
        const climbing = Math.sin(pi * step);
        const kneeLift = Math.max(0, s * Math.sin(step * 4 * pi)) * climbing;
        const up =
          Math.max(0, s * stride * 0.74) + 0.05 * seated + 0.48 * kneeLift;
        return [
          V(s * 0.329, up, s * stride + 0.704 * seated + 0.19 * kneeLift),
          V(
            s * 0.327,
            0.67 - 0.034 * seated + 0.39 * kneeLift,
            0.15 + 0.58 * seated + 0.19 * kneeLift,
          ),
          s * 0.13,
        ];
      });
      const release = r(2.51, 3.06);
      const hands = [-1, 1].map((s) => {
        const at = tray.localToWorld(
          V(
            -s * (0.087 + 0.402 * carry) - 0.423 * (1 - carry),
            -0.108,
            -s * 0.371 * (1 - carry) + 0.284 * carry,
          ),
        );
        const grip = person.worldToLocal(at);
        const free = V(s * 0.842, 1.244 + Math.abs(stride), 0.371 - s * stride);
        const steering = V(s * 0.361, 1.46, 1.136);
        free.lerp(steering, seated);
        if (s === 1) free.y += 0.36 * Math.sin(pi * step);
        return grip.lerp(free, release);
      });
      pose(
        t + 0.56,
        V(0, 1.17 + 0.18 * Math.abs(stride) - 0.682 * seated, 0),
        0,
        0.04 * Math.sin(gait * 2 * pi),
        [
          0.178 - 0.215 * board + 0.07 * swing,
          -0.624 + 0.689 * walk - 0.814 * r(13, 15),
          0.034 * swing,
        ],
        feet,
        hands,
        true,
      );

      tray.visible = acceptedCount > 0;
      samples[1].visible = acceptedCount > 1;
    };
  }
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

  let acceptedCount = 0,
    previousTime = 0,
    layout = "",
    builds = [];
  const planRoot = mount(-13.84, 9.44, -1, 1.16),
    infraRoot = mount(-14.46, 1.88, 0, 1.13),
    checkRoot = mount(11.77, 1.88, 0, 1.13),
    shipRoot = mount(14.36, 8.48, -1, 0.837);
  const planTick = planning(planRoot),
    infraTick = foundation(infraRoot),
    checkTick = inspection(checkRoot),
    shipTick = shipping(shipRoot);
  function deliveryTime() {
    return ready
      ? moving()
        ? Math.min(
            16,
            Math.max(
              0,
              (time - loadedAt) *
                (filming ? 8.6 : location.hash === "#demo" ? 3.65 : 1),
            ),
          )
        : 16
      : 0;
  }
  const coords = {
    po: -15.91,
    architect: -12.69,
    infra: -15.51,
    reviewer: 7.74,
    security: 11.83,
    qa: 15.59,
    deploy: 14.25,
  };
  function arrange(list) {
    const ids = list.map((a) => a.id).filter((id) => id.startsWith("dev-"));
    const key = ids.join(",");
    if (key === layout) return;
    layout = key;
    for (const b of builds) {
      dispose(b.root);
      b.ids.forEach((id) => rigs.delete(id));
    }
    builds = [];
    const sorted = ["dev-backend", "dev-ux", "dev-frontend"].filter((id) =>
      ids.includes(id),
    );
    sorted.push(...ids.filter((id) => !sorted.includes(id)));
    const wide = ids.length > 3;
    while (sorted.length) {
      const index = builds.length,
        x = wide ? (index ? 0.75 : -7.16) : -3.32,
        s = wide ? 0.855 : 1.205;
      const set = sorted.splice(0, 3);
      if (set.length === 2) set.splice(1, 0, "_" + index);
      while (set.length < 3) set.push("_" + index + set.length);
      const root = mount(x, 1.88, 0, s);
      set.forEach((id, i) => (coords[id] = x + [-3.25, 0, 3.13][i] * s));
      builds.push({ root, ids: set, tick: build(root, set) });
    }
  }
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
    camera.updateMatrixWorld();
    lensPass?.();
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

    const dt = Math.max(0, time - previousTime);
    previousTime = time;
    for (const [id, a] of crew) {
      const rig = rigs.get(id);
      if (a.state === "Working" || a.state === "Tired")
        rig.clock += dt * (a.ratio >= 1 ? 0 : a.state === "Tired" ? 0.43 : 1);
    }
    if (planRoot.visible) planTick();
    if (infraRoot.visible) infraTick();
    if (checkRoot.visible) checkTick();
    if (shipRoot.visible) shipTick();
    builds.forEach((b) => b.tick());
    for (const [id, a] of crew)
      if (a.held) {
        const p = rigs.get(id).prize.getWorldPosition(new T.Vector3());
        position(
          a.held,
          p.x,
          8 + ((p.y - 8) * 24 - p.z * 5) / Math.hypot(24, 5),
        );
      }
    jewel.rotation.y = time * 0.23;
    glow.intensity = ready ? 110 + 35 * Math.sin(time * 4) : 25;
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
      time += Math.min(0.25, (now - last) / 1000);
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
  // Every spec, in order. It stands at the one being built, and follows it, but
  // stays where the person left it for as long as that one does not change.
  const rail = document.getElementById("specRail");
  const track = document.createElement("div");
  track.className = "track";
  const [back, on] = [
    ["‹", "Earlier specs", -1],
    ["›", "Later specs", 1],
  ].map(([sign, label, way]) => {
    const b = document.createElement("button");
    b.className = "step";
    b.textContent = sign;
    b.title = b.ariaLabel = label;
    b.onclick = () => slide(track.scrollLeft + way * track.clientWidth * 0.9);
    return b;
  });
  let drawn, standing;
  function slide(left, at_once) {
    track.scrollTo({
      left,
      behavior: at_once || reduced.matches ? "instant" : "smooth",
    });
  }
  function ends() {
    back.disabled = track.scrollLeft < 2;
    on.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 2;
  }
  track.addEventListener("scroll", ends, { passive: true });
  function toStanding(at_once) {
    const b = [...track.children].find((c) => c.dataset.id === standing);
    if (b)
      slide(b.offsetLeft - (track.clientWidth - b.offsetWidth) / 2, at_once);
    ends();
  }
  new ResizeObserver(() => toStanding(true)).observe(track);
  function drawRail(units, accepted, kind, S) {
    const state = (u) =>
      accepted.includes(u)
        ? "done"
        : S.now.includes(u.id)
          ? "active"
          : "pending";
    const next = JSON.stringify([
      kind,
      units.map((u) => [u.id, u.title, u.status, state(u)]),
    ]);
    if (next === drawn) return;
    const first = drawn === undefined,
      left = track.scrollLeft,
      focused = track.contains(document.activeElement)
        ? document.activeElement.dataset.id
        : undefined;
    drawn = next;
    track.replaceChildren(
      ...units.map((u) => {
        const b = document.createElement("button");
        const code = document.createElement("strong"),
          title = document.createElement("span"),
          status = document.createElement("small");
        code.textContent = u.id;
        title.textContent = b.title = u.title;
        status.textContent = u.status;
        b.dataset.id = u.id;
        b.dataset.state = state(u);
        if (state(u) === "active") b.ariaCurrent = "step";
        b.append(code, title, status);
        b.onclick = () => open(kind, u.id);
        return b;
      }),
    );
    rail.replaceChildren(...(units.length ? [back, track, on] : []));
    track.scrollLeft = left;
    [...track.children]
      .find((c) => c.dataset.id === focused)
      ?.focus({ preventScroll: true });
    // What is being built; or what comes next; or, at the end, the last one.
    const now =
      units.find((u) => state(u) === "active") ||
      units.find((u) => state(u) === "pending") ||
      units.at(-1);
    if (now?.id !== standing) {
      standing = now?.id;
      toStanding(first);
    } else ends();
  }
  function update(list, accepted, units, kind, S, prev) {
    const active = document.activeElement.dataset.role;
    flight = null;
    arc = null;
    nodes.splice(0).forEach((n) => n.remove());
    const lower = list.filter(
      (a) => !["po", "architect", "deploy"].includes(a.id),
    );

    arrange(lower);
    crew.clear();
    planRoot.visible = list.some((a) => ["po", "architect"].includes(a.id));
    infraRoot.visible = list.some((a) => a.id === "infra");
    checkRoot.visible = list.some((a) =>
      ["reviewer", "security", "qa"].includes(a.id),
    );
    shipRoot.visible = list.some((a) => a.id === "deploy");
    function currentSpec(id) {
      const ref = S.events
        ?.filter((e) => e.from === id || e.to === id)
        .at(-1)?.ref;
      return (
        units.find((u) => u.id === ref) ||
        units.find((u) => S.now.includes(u.id)) ||
        accepted.at(-1)
      );
    }
    const zones = {};
    for (const a of list) {
      const up = !lower.includes(a),
        i = lower.indexOf(a);
      const x = coords[a.id];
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

      const rig = rigs.get(a.id);
      if (!rig) continue;
      const m = {
        side: ["po", "qa", "dev-frontend"].includes(a.id) ? -1 : 1,
        scale: 1,
        resize: (k) => {
          rig.hover = k > 1;
          rig.head.scale.setScalar(k);
        },
      };
      crew.set(a.id, m);
      const dedicated = {
        infra: "shovel",
        reviewer: "lens",
        security: "lantern",
        qa: "scales",
        "dev-backend": "pickaxe",
        "dev-frontend": "brush",
      };
      const tool =
        (a.skill ||
          ["dev-database", "dev-mobile", "dev-desktop"].includes(a.id)) &&
        a.tool !== dedicated[a.id]
          ? a.tool
          : null;
      if (tool !== rig.tool) {
        if (rig.other) dispose(rig.other);
        rig.other = null;
        rig.tool = tool;
        if (tool) {
          rig.other = group(rig.scene, 0, 0, 0);
          equip(rig.other, tool);
        }
      }
      m.x = x;
      m.y = up ? (a.id === "deploy" ? 10.1 : 11.86) : 3.85;
      m.ratio = a.ratio;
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
        m.resize(1.07);
        draw();
      };
      b.onmouseleave = () => {
        m.resize(1);
        draw();
      };
      if (a.id !== "deploy" && m.state === "Done" && currentSpec(a.id)) {
        const u = currentSpec(a.id);
        const held = tag("", x + m.side * 1.28, m.y + 0.54, "gem", () =>
          open(kind, u.id),
        );
        m.held = held;
        held.title = held.ariaLabel = u.id + " " + u.title;
      }
      if (a.id === active) b.focus({ preventScroll: true });
    }
    for (const [zone, xs] of Object.entries(zones))
      tag(
        zone,
        xs.reduce((x, y) => x + y) / xs.length,
        ["Delivery", "Planning"].includes(zone) ? 15.4 : 7.58,
        "zone",
      );
    drawRail(units, accepted, kind, S);
    const fraction = units.length ? accepted.length / units.length : 0;
    if (fraction === 1 && !ready) loadedAt = time + 0.01;
    ready = fraction === 1;
    shine.material.opacity = ready ? 0.95 : 0.33;
    acceptedCount = accepted.length;
    level.constant = 9.76 + fraction * 4.2;
    fill.emissive.set(ready ? 0x00c5cd : 0x007eab);
    tag(
      "Vault · " + accepted.length + " / " + units.length,
      10.25,
      12.8,
      "zone",
    );
    const current = units.find((u) => S.now.includes(u.id)) || units.at(-1);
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
