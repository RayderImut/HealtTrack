(function (global) {
  "use strict";

  const state = {
    theme: "light",
    accentHex: "#18b892",
    targetScroll: 0,
    currentScroll: 0,
    mouseX: 0,
    mouseY: 0,
    smoothMouseX: 0,
    smoothMouseY: 0,
    pulseEnergy: 0,
    reducedMotion: window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  };

  let onThemeChange = null;
  let onAccentChange = null;

  function updateScrollTarget() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    state.targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  }

  window.addEventListener("scroll", updateScrollTarget, { passive: true });
  window.addEventListener("resize", updateScrollTarget, { passive: true });
  window.addEventListener(
    "mousemove",
    (e) => {
      state.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      state.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true }
  );

  // Frame-rate independent exponential smoothing
  function damp(current, target, lambda, dt) {
    return current + (target - current) * (1 - Math.exp(-lambda * dt));
  }

  function hexToRgb(hex) {
    const clean = (hex || "#18b892").replace("#", "");
    const num = parseInt(clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean, 16);
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  // =========================================================
  // 1. OPTIMIZED THREE.JS WEBGL 3D ENGINE (Silky 60-120fps)
  // =========================================================
  function initThreeScene(canvas) {
    const THREE = global.THREE;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        stencil: false,
        powerPreference: "high-performance"
      });
    } catch (_) {
      return false;
    }

    // Cap pixel ratio at 1.5 for crisp visuals without GPU bottleneck
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 80);
    camera.position.set(0, 0, 12);

    // Lightweight, high-impact lighting (Hemisphere + 2 Directional, no expensive shadows/transmission)
    const hemiLight = new THREE.HemisphereLight(0xe8fffb, 0x3b82f6, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0x18b892, 1.5);
    keyLight.position.set(6, 8, 10);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x6366f1, 1.1);
    rimLight.position.set(-7, -5, 6);
    scene.add(rimLight);

    const world = new THREE.Group();
    scene.add(world);

    // A. Central Sculptural Wellness Core (Fast Phong/Standard specular glass look — ZERO extra transmission pass)
    const coreGroup = new THREE.Group();
    coreGroup.position.set(3.2, 0.4, -1.2);
    world.add(coreGroup);

    const coreGeo = new THREE.IcosahedronGeometry(1.62, 1);
    const coreMat = new THREE.MeshPhongMaterial({
      color: new THREE.Color(state.accentHex),
      emissive: new THREE.Color(state.accentHex),
      emissiveIntensity: 0.22,
      specular: new THREE.Color(0xffffff),
      shininess: 110,
      transparent: true,
      opacity: 0.84,
      flatShading: true
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(coreMesh);

    const wireGeo = new THREE.IcosahedronGeometry(2.02, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#3b82f6"),
      wireframe: true,
      transparent: true,
      opacity: 0.22
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    coreGroup.add(wireMesh);

    // B. Orbiting Vitality Torus Rings (optimized segments)
    const rings = [];
    const ringConfigs = [
      { r: 2.6, tube: 0.042, color: "#18b892", rx: 1.1, ry: 0.3, speedX: 0.38, speedY: 0.52 },
      { r: 3.12, tube: 0.03, color: "#3b82f6", rx: -0.8, ry: 0.9, speedX: -0.3, speedY: 0.44 },
      { r: 3.62, tube: 0.022, color: "#6366f1", rx: 0.4, ry: -1.1, speedX: 0.24, speedY: -0.34 }
    ];
    ringConfigs.forEach((cfg) => {
      const geo = new THREE.TorusGeometry(cfg.r, cfg.tube, 10, 64);
      const mat = new THREE.MeshPhongMaterial({
        color: new THREE.Color(cfg.color),
        emissive: new THREE.Color(cfg.color),
        emissiveIntensity: 0.18,
        shininess: 90,
        transparent: true,
        opacity: 0.65
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(cfg.rx, cfg.ry, 0);
      mesh.userData = { speedX: cfg.speedX, speedY: cfg.speedY };
      coreGroup.add(mesh);
      rings.push(mesh);
    });

    // C. Lightweight 3D DNA Bio-Helix
    const helixGroup = new THREE.Group();
    helixGroup.position.set(-4.2, -0.6, -3.2);
    world.add(helixGroup);

    const sphereGeo = new THREE.SphereGeometry(0.14, 10, 10);
    const strandMatA = new THREE.MeshPhongMaterial({ color: 0x18b892, emissive: 0x0d9488, emissiveIntensity: 0.2, shininess: 80 });
    const strandMatB = new THREE.MeshPhongMaterial({ color: 0x3b82f6, emissive: 0x2563eb, emissiveIntensity: 0.2, shininess: 80 });
    const rungGeo = new THREE.CylinderGeometry(0.02, 0.02, 2.24, 6);
    const rungMat = new THREE.MeshBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.28 });

    const steps = 20;
    for (let i = 0; i < steps; i++) {
      const t = (i / steps) * Math.PI * 3.4;
      const y = (i - steps / 2) * 0.46;
      const radius = 1.12;

      const x1 = Math.cos(t) * radius;
      const z1 = Math.sin(t) * radius;

      const nodeA = new THREE.Mesh(sphereGeo, strandMatA);
      nodeA.position.set(x1, y, z1);
      helixGroup.add(nodeA);

      const nodeB = new THREE.Mesh(sphereGeo, strandMatB);
      nodeB.position.set(-x1, y, -z1);
      helixGroup.add(nodeB);

      if (i % 2 === 0) {
        const rung = new THREE.Mesh(rungGeo, rungMat);
        rung.position.set(0, y, 0);
        rung.rotation.z = Math.PI / 2;
        rung.rotation.y = -t;
        helixGroup.add(rung);
      }
    }

    // D. Lightweight Floating Geometric Bio-Nodes
    const floaters = [];
    const shapes = [
      new THREE.OctahedronGeometry(0.26, 0),
      new THREE.IcosahedronGeometry(0.22, 0),
      new THREE.DodecahedronGeometry(0.22, 0)
    ];
    const floaterMats = [
      new THREE.MeshPhongMaterial({ color: 0x18b892, shininess: 70, transparent: true, opacity: 0.52 }),
      new THREE.MeshPhongMaterial({ color: 0x3b82f6, shininess: 70, transparent: true, opacity: 0.52 }),
      new THREE.MeshPhongMaterial({ color: 0x6366f1, shininess: 70, transparent: true, opacity: 0.52 })
    ];

    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(shapes[i % shapes.length], floaterMats[i % floaterMats.length]);
      const spreadX = (Math.random() - 0.5) * 18;
      const spreadY = (Math.random() - 0.5) * 13;
      const spreadZ = -2.2 - Math.random() * 7;
      m.position.set(spreadX, spreadY, spreadZ);
      m.userData = {
        baseY: spreadY,
        speed: 0.5 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.75
      };
      world.add(m);
      floaters.push(m);
    }

    // E. Ambient Particle Field
    const pCount = 150;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 24;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 3;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x18b892,
      size: 0.068,
      transparent: true,
      opacity: 0.45
    });
    const particles = new THREE.Points(pGeo, pMat);
    world.add(particles);

    onThemeChange = (theme) => {
      const isDark = theme === "dark";
      hemiLight.intensity = isDark ? 0.85 : 1.25;
      keyLight.intensity = isDark ? 1.85 : 1.45;
      coreMat.emissiveIntensity = isDark ? 0.34 : 0.18;
      wireMat.opacity = isDark ? 0.3 : 0.2;
      pMat.opacity = isDark ? 0.62 : 0.42;
    };

    onAccentChange = (hex) => {
      const c = new THREE.Color(hex);
      coreMat.color.copy(c);
      coreMat.emissive.copy(c);
      keyLight.color.copy(c);
      pMat.color.copy(c);
    };

    onThemeChange(state.theme);
    onAccentChange(state.accentHex);

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    });

    let lastTime = performance.now();
    let elapsed = 0;

    function animate(now) {
      requestAnimationFrame(animate);
      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      const motionScale = state.reducedMotion ? 0.12 : 1;

      // Silky frame-rate independent damping
      state.currentScroll = damp(state.currentScroll, state.targetScroll, 6.5, dt);
      state.smoothMouseX = damp(state.smoothMouseX, state.mouseX, 5.5, dt);
      state.smoothMouseY = damp(state.smoothMouseY, state.mouseY, 5.5, dt);
      state.pulseEnergy = damp(state.pulseEnergy, 0, 4.5, dt);

      const s = state.currentScroll;

      // Fluid scroll-choreographed 3D camera
      camera.position.x = Math.sin(s * Math.PI * 2) * 1.85 + state.smoothMouseX * 0.8 * motionScale;
      camera.position.y = (0.5 - s) * 2.1 - state.smoothMouseY * 0.5 * motionScale;
      camera.position.z = 11.8 - Math.sin(s * Math.PI) * 1.9;
      camera.lookAt(0, (0.5 - s) * 0.65, -1.5);

      // Core glides smoothly across the viewport on scroll
      coreGroup.position.x = Math.cos(s * Math.PI * 1.5) * 3.3;
      coreGroup.position.y = Math.sin(s * Math.PI * 2) * 1.05 + Math.sin(elapsed * 1.2) * 0.2 * motionScale;
      coreGroup.position.z = -1.2 - Math.sin(s * Math.PI) * 1.5;

      const breath = 1 + Math.sin(elapsed * 2.0) * 0.04 * motionScale + state.pulseEnergy * 0.16;
      coreMesh.scale.setScalar(breath);
      coreMesh.rotation.y = elapsed * 0.35 * motionScale + s * Math.PI * 2.2;
      coreMesh.rotation.x = elapsed * 0.2 * motionScale + s * Math.PI;
      wireMesh.rotation.y = -elapsed * 0.24 * motionScale - s * Math.PI * 1.6;
      wireMesh.rotation.z = elapsed * 0.14 * motionScale;

      for (let i = 0; i < rings.length; i++) {
        const ring = rings[i];
        ring.rotation.x += ring.userData.speedX * dt * motionScale;
        ring.rotation.y += ring.userData.speedY * dt * motionScale;
        ring.rotation.z = s * Math.PI * (1.1 + i * 0.45);
      }

      helixGroup.rotation.y = elapsed * 0.5 * motionScale + s * Math.PI * 3.8;
      helixGroup.rotation.z = 0.2 + Math.sin(s * Math.PI) * 0.32;
      helixGroup.position.y = -0.6 + (s - 0.5) * 4.0;
      helixGroup.position.x = -4.2 + Math.sin(s * Math.PI * 1.5) * 1.6;

      for (let i = 0; i < floaters.length; i++) {
        const f = floaters[i];
        f.position.y =
          f.userData.baseY +
          Math.sin(elapsed * f.userData.speed + f.userData.phase) * 0.42 * motionScale +
          (s - 0.5) * 2.8;
        f.rotation.x += f.userData.rotSpeed * dt * motionScale;
        f.rotation.y += f.userData.rotSpeed * 1.25 * dt * motionScale;
      }

      particles.rotation.y = elapsed * 0.035 * motionScale + s * 1.0;
      particles.rotation.x = s * 0.45;

      renderer.render(scene, camera);
    }

    requestAnimationFrame(animate);
    return true;
  }

  // =========================================================
  // 2. PURE 2D-CANVAS 3D PROJECTION FALLBACK
  // =========================================================
  function initCanvas3DFallback(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    const nodes = [];
    for (let i = 0; i < 36; i++) {
      nodes.push({ angle: (i / 36) * Math.PI * 4, y: (i - 18) * 20, radius: 108, strand: i % 2 });
    }

    let lastTime = performance.now();
    let elapsed = 0;

    function tick(now) {
      requestAnimationFrame(tick);
      if (document.hidden) {
        lastTime = now;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      state.currentScroll = damp(state.currentScroll, state.targetScroll, 6.5, dt);
      state.smoothMouseX = damp(state.smoothMouseX, state.mouseX, 5.5, dt);
      state.smoothMouseY = damp(state.smoothMouseY, state.mouseY, 5.5, dt);

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const rgb = hexToRgb(state.accentHex);
      const s = state.currentScroll;
      const cx = w * (0.76 - s * 0.46) + state.smoothMouseX * 24;
      const cy = h * 0.48 - state.smoothMouseY * 20;

      for (let r = 0; r < 3; r++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(elapsed * (0.3 + r * 0.12) + s * Math.PI * (r + 1));
        ctx.scale(1, 0.36 + r * 0.14);
        ctx.beginPath();
        ctx.arc(0, 0, 120 + r * 40, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${0.24 - r * 0.05})`;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      const hx = w * (0.16 + s * 0.14) - state.smoothMouseX * 16;
      const hy = h * 0.5;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const a = n.angle + elapsed * 0.9 + s * Math.PI * 4;
        const x3 = Math.cos(a) * n.radius * (n.strand === 0 ? 1 : -1);
        const z3 = Math.sin(a) * n.radius * (n.strand === 0 ? 1 : -1);
        const persp = 420 / (420 + z3 + 140);
        const px = hx + x3 * persp;
        const py = hy + (n.y + (s - 0.5) * 150) * persp;
        const size = Math.max(2, 6 * persp);

        ctx.beginPath();
        ctx.arc(px, py, size, 0, Math.PI * 2);
        ctx.fillStyle = n.strand === 0
          ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${0.22 + persp * 0.4})`
          : `rgba(59, 130, 246, ${0.22 + persp * 0.4})`;
        ctx.fill();
      }
    }
    requestAnimationFrame(tick);
  }

  function init() {
    const canvas = document.getElementById("bg3d");
    if (!canvas) return;
    updateScrollTarget();
    if (global.THREE && initThreeScene(canvas)) return;
    initCanvas3DFallback(canvas);
  }

  global.HealthTrack3D = {
    setTheme(theme) {
      state.theme = theme;
      if (onThemeChange) onThemeChange(theme);
    },
    setAccent(hex) {
      state.accentHex = hex || "#18b892";
      if (onAccentChange) onAccentChange(state.accentHex);
    },
    pulse() {
      state.pulseEnergy = 1;
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
