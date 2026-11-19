import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/* ------------------------------------------------------------------ */
/* Outils                                                              */
/* ------------------------------------------------------------------ */

// Générateur pseudo-aléatoire déterministe : la pizza est toujours la même
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Textures procédurales dessinées sur un canvas (aucune image à charger)
function paint(size, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  draw(canvas.getContext("2d"), size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* ------------------------------------------------------------------ */
/* Construction de la pizza                                            */
/* ------------------------------------------------------------------ */

function buildPizza() {
  const rand = rng(2026);
  const group = new THREE.Group();

  const speckle = (ctx, size, color, count, rMin, rMax, alpha) => {
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    for (let i = 0; i < count; i++) {
      ctx.beginPath();
      ctx.arc(rand() * size, rand() * size, rMin + rand() * (rMax - rMin), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  const shadowed = (mesh, cast = true) => {
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    return mesh;
  };

  /* ---------- Textures ---------- */
  const doughTex = paint(512, (c, s) => {
    c.fillStyle = "#e7b36a";
    c.fillRect(0, 0, s, s);
    speckle(c, s, "#c58a40", 1400, 1, 5, 0.25);
    speckle(c, s, "#f3cf94", 900, 1, 4, 0.3);
  });

  const crustTex = paint(512, (c, s) => {
    c.fillStyle = "#d6913d";
    c.fillRect(0, 0, s, s);
    speckle(c, s, "#9c5520", 40, 15, 45, 0.28);
    speckle(c, s, "#7a3f14", 500, 1, 4, 0.35);
    speckle(c, s, "#f6dfb0", 700, 1, 3, 0.28);
  });
  crustTex.wrapS = crustTex.wrapT = THREE.RepeatWrapping;
  crustTex.repeat.set(8, 2);

  const sauceTex = paint(512, (c, s) => {
    c.fillStyle = "#b02a1b";
    c.fillRect(0, 0, s, s);
    speckle(c, s, "#d43f26", 120, 10, 35, 0.35);
    speckle(c, s, "#7f1710", 200, 3, 14, 0.3);
    speckle(c, s, "#e8603a", 300, 1, 3, 0.5);
  });

  const cheeseTex = paint(1024, (c, s) => {
    c.fillStyle = "#ecbf5c";
    c.fillRect(0, 0, s, s);
    speckle(c, s, "#fbdc8a", 70, 25, 80, 0.4); // zones fondues claires
    speckle(c, s, "#d9953a", 70, 18, 55, 0.45); // zones dorées
    speckle(c, s, "#b86b25", 22, 6, 18, 0.5); // petites taches grillées
    speckle(c, s, "#fff3c8", 500, 1, 4, 0.5); // brillance
  });

  const pepperoniTex = paint(256, (c, s) => {
    c.fillStyle = "#b8281c";
    c.fillRect(0, 0, s, s);
    const g = c.createRadialGradient(s / 2, s / 2, s * 0.3, s / 2, s / 2, s * 0.5);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(80,10,5,0.65)");
    c.fillStyle = g;
    c.fillRect(0, 0, s, s);
    speckle(c, s, "#e9a089", 45, 3, 9, 0.7);
    speckle(c, s, "#6a0f0a", 35, 2, 7, 0.6);
  });

  /* ---------- Pâte, sauce, fromage ---------- */
  const dough = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.5, 0.1, 96),
      new THREE.MeshStandardMaterial({ map: doughTex, roughness: 0.9 })
    )
  );
  group.add(dough);

  const sauce = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(1.42, 1.42, 0.012, 96),
      new THREE.MeshStandardMaterial({ map: sauceTex, roughness: 0.55 })
    ),
    false
  );
  sauce.position.y = 0.056;
  group.add(sauce);

  const cheese = shadowed(
    new THREE.Mesh(
      new THREE.CylinderGeometry(1.34, 1.34, 0.05, 96),
      new THREE.MeshStandardMaterial({
        map: cheeseTex,
        bumpMap: cheeseTex,
        bumpScale: 1.2,
        roughness: 0.42,
      })
    ),
    false
  );
  cheese.position.y = 0.085;
  group.add(cheese);
  const CHEESE_TOP = 0.11;

  // Bulles de fromage fondu
  const bubbleGeo = new THREE.SphereGeometry(1, 20, 12);
  const bubbleMats = ["#f0c25e", "#e6b24c", "#f7d98a", "#d99a3c"].map(
    (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.4 })
  );
  for (let i = 0; i < 16; i++) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * 1.2;
    const size = 0.07 + rand() * 0.09;
    const bubble = shadowed(new THREE.Mesh(bubbleGeo, bubbleMats[i % bubbleMats.length]), false);
    bubble.scale.set(size, size * 0.3, size);
    bubble.position.set(Math.cos(a) * r, CHEESE_TOP, Math.sin(a) * r);
    group.add(bubble);
  }

  /* ---------- Croûte ---------- */
  const crustGeo = new THREE.TorusGeometry(1.5, 0.17, 28, 128);
  crustGeo.rotateX(Math.PI / 2);
  const cp = crustGeo.attributes.position;
  const v = new THREE.Vector3();
  const ringPoint = new THREE.Vector3();
  for (let i = 0; i < cp.count; i++) {
    v.fromBufferAttribute(cp, i);
    const a = Math.atan2(v.z, v.x);
    ringPoint.set(Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5);
    const normal = v.clone().sub(ringPoint).normalize();
    const bump =
      0.022 * (Math.sin(a * 11 + 1.3) + 0.5 * Math.sin(a * 23 + 0.4) + 0.3 * Math.sin(a * 5 + v.y * 9));
    v.addScaledVector(normal, bump);
    cp.setXYZ(i, v.x, v.y, v.z);
  }
  crustGeo.scale(1, 0.75, 1);
  crustGeo.computeVertexNormals();
  const crust = shadowed(
    new THREE.Mesh(crustGeo, new THREE.MeshStandardMaterial({ map: crustTex, roughness: 0.78 }))
  );
  crust.position.y = 0.06;
  group.add(crust);

  /* ---------- Placement des garnitures (sans chevauchement) ---------- */
  const placed = [];
  const scatter = (count, radius, gap = 0.03) => {
    const out = [];
    let tries = 0;
    const maxR = 1.27 - radius;
    while (out.length < count && tries < 1500) {
      tries++;
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * maxR;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (placed.every((p) => Math.hypot(p.x - x, p.z - z) > p.r + radius + gap)) {
        placed.push({ x, z, r: radius });
        out.push({ x, z });
      }
    }
    return out;
  };

  /* ---------- Pepperoni ---------- */
  const pepSide = new THREE.MeshStandardMaterial({ color: "#8e1a12", roughness: 0.5 });
  const pepTop = new THREE.MeshStandardMaterial({ map: pepperoniTex, roughness: 0.38 });
  const pepGeo = new THREE.CylinderGeometry(0.2, 0.21, 0.045, 40);
  scatter(9, 0.21).forEach(({ x, z }) => {
    const m = shadowed(new THREE.Mesh(pepGeo, [pepSide, pepTop, pepSide]));
    m.position.set(x, CHEESE_TOP + 0.024, z);
    m.rotation.set((rand() - 0.5) * 0.08, rand() * Math.PI * 2, (rand() - 0.5) * 0.08);
    group.add(m);
  });

  /* ---------- Champignons (tranches) ---------- */
  const shroom = new THREE.Shape();
  shroom.moveTo(-0.07, -0.17);
  shroom.lineTo(0.07, -0.17);
  shroom.bezierCurveTo(0.07, -0.08, 0.06, -0.04, 0.08, -0.03);
  shroom.bezierCurveTo(0.26, -0.02, 0.28, 0.2, 0.0, 0.22);
  shroom.bezierCurveTo(-0.28, 0.2, -0.26, -0.02, -0.08, -0.03);
  shroom.bezierCurveTo(-0.06, -0.04, -0.07, -0.08, -0.07, -0.17);
  const shroomGeo = new THREE.ExtrudeGeometry(shroom, {
    depth: 0.035,
    bevelEnabled: true,
    bevelSize: 0.008,
    bevelThickness: 0.008,
    bevelSegments: 2,
    curveSegments: 14,
  });
  shroomGeo.rotateX(-Math.PI / 2);
  const shroomMat = new THREE.MeshStandardMaterial({ color: "#e4d3b4", roughness: 0.7 });
  scatter(6, 0.22).forEach(({ x, z }) => {
    const m = shadowed(new THREE.Mesh(shroomGeo, shroomMat));
    m.position.set(x, CHEESE_TOP + 0.005, z);
    m.rotation.y = rand() * Math.PI * 2;
    group.add(m);
  });

  /* ---------- Olives (rondelles) ---------- */
  const oliveGeo = new THREE.TorusGeometry(0.085, 0.032, 14, 30);
  oliveGeo.rotateX(Math.PI / 2);
  const oliveMat = new THREE.MeshStandardMaterial({ color: "#2b1c30", roughness: 0.28 });
  scatter(9, 0.1).forEach(({ x, z }) => {
    const m = shadowed(new THREE.Mesh(oliveGeo, oliveMat));
    m.position.set(x, CHEESE_TOP + 0.03, z);
    m.rotation.y = rand() * Math.PI;
    group.add(m);
  });

  /* ---------- Basilic (feuilles courbées) ---------- */
  const leafGeo = new THREE.PlaneGeometry(2, 1, 10, 14);
  const lp = leafGeo.attributes.position;
  for (let i = 0; i < lp.count; i++) {
    const u = lp.getX(i); // -1..1 en largeur
    const t = lp.getY(i) + 0.5; // 0..1 de la base à la pointe
    const width = 0.17 * Math.sin(Math.PI * Math.pow(t, 0.75));
    const lift = 0.05 * u * u * Math.sin(Math.PI * t) + 0.02 * (1 - Math.abs(u)) * t;
    lp.setXYZ(i, u * width, t * 0.38 - 0.19, lift);
  }
  leafGeo.rotateX(-Math.PI / 2);
  leafGeo.computeVertexNormals();
  const leafMats = ["#2f7d32", "#3a8f3a", "#27692b"].map(
    (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, side: THREE.DoubleSide })
  );
  scatter(5, 0.15).forEach(({ x, z }, i) => {
    const m = shadowed(new THREE.Mesh(leafGeo, leafMats[i % leafMats.length]));
    m.position.set(x, CHEESE_TOP + 0.045, z);
    m.rotation.y = rand() * Math.PI * 2;
    group.add(m);
  });

  return group;
}

/* ------------------------------------------------------------------ */
/* Composant                                                           */
/* ------------------------------------------------------------------ */

const FIT_RADIUS = 1.95; // rayon (pizza + ombre) à faire tenir dans le cadre
const BASE_TILT = 1.0; // inclinaison de la pizza vers la caméra (rad)

export default function Pizza3D() {
  const mountRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFailed(true); // WebGL indisponible : on affiche l'emoji de secours
      return undefined;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    /* ----- Scène, caméra, éclairage ----- */
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    scene.environmentIntensity = 0.45;

    scene.add(new THREE.HemisphereLight(0xfff2e0, 0x5a2a12, 0.5));

    const key = new THREE.DirectionalLight(0xfff0d6, 2.3);
    key.position.set(-3.5, 5, 4.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = key.shadow.camera.bottom = -2.4;
    key.shadow.camera.right = key.shadow.camera.top = 2.4;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 14;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xff8a4a, 1.3); // liseré chaud à contre-jour
    rim.position.set(4, 1.5, -4);
    scene.add(rim);

    const fill = new THREE.DirectionalLight(0xffe2bd, 0.6);
    fill.position.set(4, 1, 3);
    scene.add(fill);

    /* ----- Pizza : tilt (inclinaison/souris) > spin (rotation sur elle-même) ----- */
    const tilt = new THREE.Group();
    const spin = new THREE.Group();
    const pizza = buildPizza();
    spin.add(pizza);
    tilt.add(spin);
    tilt.rotation.x = BASE_TILT;
    scene.add(tilt);

    /* ----- Ombre douce au sol (profondeur) ----- */
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = shadowCanvas.height = 128;
    const sctx = shadowCanvas.getContext("2d");
    const grad = sctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(40,15,5,0.7)");
    grad.addColorStop(0.55, "rgba(40,15,5,0.25)");
    grad.addColorStop(1, "rgba(40,15,5,0)");
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowGeo = new THREE.PlaneGeometry(1, 1);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.5,
    });
    const groundShadow = new THREE.Mesh(shadowGeo, shadowMat);
    groundShadow.position.y = -1.85;
    scene.add(groundShadow);

    /* ----- Taille responsive ----- */
    const resize = () => {
      const w = mount.clientWidth || 300;
      const h = mount.clientHeight || w;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
      const dist = (FIT_RADIUS / Math.tan(Math.min(vFov, hFov) / 2)) * 1.04;
      camera.position.set(0, 0.5, dist);
      camera.lookAt(0, -0.15, 0);
      camera.updateProjectionMatrix();
      if (reducedMotion) renderer.render(scene, camera);
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);

    /* ----- Interaction souris / toucher ----- */
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    const onMove = (e) => {
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onRelease = (e) => {
      if (e.pointerType === "touch") target.x = target.y = 0;
    };
    if (!reducedMotion) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerup", onRelease, { passive: true });
    }

    /* ----- Boucle d'animation (en pause hors écran / onglet masqué) ----- */
    let raf = 0;
    let last = 0;
    let time = 0;
    let onScreen = true;

    const frame = (now) => {
      raf = 0;
      if (!onScreen || document.hidden) return;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      time += dt;

      spin.rotation.y += dt * 0.45;

      const floatY = Math.sin(time * 1.1) * 0.09;
      tilt.position.y = floatY;
      tilt.rotation.z = Math.sin(time * 0.7) * 0.03;

      const k = 1 - Math.exp(-dt * 4);
      current.x += (target.x - current.x) * k;
      current.y += (target.y - current.y) * k;
      tilt.rotation.x = BASE_TILT + current.y * 0.22 + Math.sin(time * 0.9) * 0.025;
      tilt.rotation.y = current.x * 0.4;

      const s = 1 - floatY * 0.6; // plus haut = ombre plus petite et plus claire
      groundShadow.scale.set(3.3 * s, 1, 2.0 * s);
      shadowMat.opacity = 0.5 - floatY * 0.9;

      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (reducedMotion || raf) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };

    if (reducedMotion) {
      groundShadow.scale.set(3.3, 1, 2.0);
      spin.rotation.y = 0.6;
      renderer.render(scene, camera);
    } else {
      start();
    }

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) start();
    });
    visibilityObserver.observe(mount);
    document.addEventListener("visibilitychange", start);

    /* ----- Nettoyage ----- */
    return () => {
      if (raf) cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener("visibilitychange", start);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onRelease);

      scene.traverse((obj) => {
        if (!obj.isMesh) return;
        obj.geometry.dispose();
        (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((mat) => {
          mat.map?.dispose();
          mat.bumpMap?.dispose();
          mat.dispose();
        });
      });
      envTexture.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  if (failed) {
    return (
      <div className="pizza3d pizza3d-fallback" aria-hidden="true">
        🍕
      </div>
    );
  }

  return <div ref={mountRef} className="pizza3d" role="img" aria-label="Pizza en 3D qui tourne" />;
}
