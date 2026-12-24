(function (global) {
  "use strict";

  const state = {
    theme: "light",
    accentHex: "#2bb694",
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

  function hexToRgb(hex) {
    const clean = (hex || "#2bb694").replace("#", "");
    const num = parseInt(clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean, 16);
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  // =========================================================
  // 1. THREE.JS WEBGL 3D ENGINE (Primary)
  // =========================================================
  function initThreeScene(canvas) {
    const THREE = global.THREE;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch (_) {
      return false;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 12);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0x3fbf9f, 1.8);
    keyLight.position.set(6, 8, 10);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x5ca8ff, 2.2, 40);
    rimLight.position.set(-8, -4, 6);
    scene.add(rimLight);

    const accentLight = new THREE.PointLight(0x2bb694, 2.4, 30);
    accentLight.position.set(4, 2, 5);
    scene.add(accentLight);

    // Master World Group (choreographed by scroll)
    const world = new THREE.Group();
    scene.add(world);

    // A. Central Sculptural Wellness Core (Crystalline Icosahedron + Wireframe Cage)
    const coreGroup = new THREE.Group();
    coreGroup.position.set(3.2, 0.4, -1.2);
    world.add(coreGroup);

    const coreGeo = new THREE.IcosahedronGeometry(1.65, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(state.accentHex),
      metalness: 0.12,
      roughness: 0.18,
      transmission: 0.55,
      thickness: 1.4,
      transparent: true,
      opacity: 0.85,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(coreMesh);

    const wireGeo = new THREE.IcosahedronGeometry(2.05, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#4a90e2"),
      wireframe: true,
      transparent: true,
      opacity: 0.24
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    coreGroup.add(wireMesh);

    // B. Orbiting Vitality Torus Rings
    const rings = [];
    const ringConfigs = [
      { r: 2.65, tube: 0.045, color: "#2bb694", rx: 1.1, ry: 0.3 },
      { r: 3.15, tube: 0.032, color: "#4a90e2", rx: -0.8, ry: 0.9 },
      { r: 3.65, tube: 0.024, color: "#7b8cff", rx: 0.4, ry: -1.1 }
    ];
    ringConfigs.forEach((cfg) => {
      const geo = new THREE.TorusGeometry(cfg.r, cfg.tube, 16, 100);
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(cfg.color),
        metalness: 0.4,
        roughness: 0.25,
        transparent: true,
        opacity: 0.65
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(cfg.rx, cfg.ry, 0);
      coreGroup.add(mesh);
      rings.push(mesh);
    });

    // C. Sculptural 3D DNA Bio-Helix on the left/background
    const helixGroup = new THREE.Group();
    helixGroup.position.set(-4.2, -0.6, -3.2);
    world.add(helixGroup);

    const sphereGeo = new THREE.SphereGeometry(0.14, 16, 16);
    const strandMatA = new THREE.MeshStandardMaterial({ color: 0x2bb694, roughness: 0.25, metalness: 0.2 });
    const strandMatB = new THREE.MeshStandardMaterial({ color: 0x4a90e2, roughness: 0.25, metalness: 0.2 });
    const rungMat = new THREE.MeshBasicMaterial({ color: 0x7b8cff, transparent: true, opacity: 0.32 });

    const steps = 26;
    for (let i = 0; i < steps; i++) {
      const t = (i / steps) * Math.PI * 3.6;
      const y = (i - steps / 2) * 0.42;
      const radius = 1.15;

      const x1 = Math.cos(t) * radius;
      const z1 = Math.sin(t) * radius;
      const x2 = Math.cos(t + Math.PI) * radius;
      const z2 = Math.sin(t + Math.PI) * radius;

      const nodeA = new THREE.Mesh(sphereGeo, strandMatA);
      nodeA.position.set(x1, y, z1);
      helixGroup.add(nodeA);

      const nodeB = new THREE.Mesh(sphereGeo, strandMatB);
      nodeB.position.set(x2, y, z2);
      helixGroup.add(nodeB);

      if (i % 2 === 0) {
        const rungGeo = new THREE.CylinderGeometry(0.022, 0.022, radius * 2, 8);
        const rung = new THREE.Mesh(rungGeo, rungMat);
        rung.position.set(0, y, 0);
        rung.rotation.z = Math.PI / 2;
        rung.rotation.y = -t;
        helixGroup.add(rung);
      }
    }

    // D. Floating 3D Geometric Bio-Nodes across scroll depth
    const floaters = [];
    const shapes = [
      new THREE.OctahedronGeometry(0.28, 0),
      new THREE.TorusKnotGeometry(0.22, 0.06, 48, 8),
      new THREE.DodecahedronGeometry(0.24, 0)
    ];
    for (let i = 0; i < 22; i++) {
      const geo = shapes[i % shapes.length];
      const mat = new THREE.MeshStandardMaterial({
        color: i % 3 === 0 ? 0x2bb694 : i % 3 === 1 ? 0x4a90e2 : 0x7b8cff,
        roughness: 0.28,
        metalness: 0.35,
        transparent: true,
        opacity: 0.55
      });
      const m = new THREE.Mesh(geo, mat);
      const spreadX = (Math.random() - 0.5) * 18;
      const spreadY = (Math.random() - 0.5) * 14;
      const spreadZ = -2 - Math.random() * 8;
      m.position.set(spreadX, spreadY, spreadZ);
      m.userData = {
        baseY: spreadY,
        speed: 0.4 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.015
      };
      world.add(m);
      floaters.push(m);
    }

    // E. Ambient Particle Field
    const pCount = 260;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 26;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 22;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 16 - 3;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x3fbf9f,
      size: 0.065,
      transparent: true,
      opacity: 0.5
    });
    const particles = new THREE.Points(pGeo, pMat);
    world.add(particles);

    onThemeChange = (theme) => {
      const isDark = theme === "dark";
      ambientLight.intensity = isDark ? 0.65 : 1.05;
      keyLight.intensity = isDark ? 2.1 : 1.5;
      wireMat.opacity = isDark ? 0.32 : 0.2;
      pMat.opacity = isDark ? 0.65 : 0.4;
    };

    onAccentChange = (hex) => {
      const c = new THREE.Color(hex);
      coreMat.color.copy(c);
      accentLight.color.copy(c);
      keyLight.color.copy(c);
      pMat.color.copy(c);
    };

    onThemeChange(state.theme);
    onAccentChange(state.accentHex);

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const motionScale = state.reducedMotion ? 0.15 : 1;

      state.currentScroll += (state.targetScroll - state.currentScroll) * 0.065;
      state.smoothMouseX += (state.mouseX - state.smoothMouseX) * 0.05;
      state.smoothMouseY += (state.mouseY - state.smoothMouseY) * 0.05;
      state.pulseEnergy *= 0.94;

      const s = state.currentScroll;

      // Scroll-driven 3D camera choreography
      camera.position.x = Math.sin(s * Math.PI * 2) * 1.9 + state.smoothMouseX * 0.85 * motionScale;
      camera.position.y = (0.5 - s) * 2.2 - state.smoothMouseY * 0.55 * motionScale;
      camera.position.z = 11.8 - Math.sin(s * Math.PI) * 2.1;
      camera.lookAt(0, (0.5 - s) * 0.7, -1.5);

      // Core glides smoothly across the screen as user scrolls
      coreGroup.position.x = Math.cos(s * Math.PI * 1.5) * 3.4;
      coreGroup.position.y = Math.sin(s * Math.PI * 2) * 1.1 + Math.sin(t * 1.1) * 0.22 * motionScale;
      coreGroup.position.z = -1.2 - Math.sin(s * Math.PI) * 1.6;

      const breath = 1 + Math.sin(t * 2.1) * 0.045 * motionScale + state.pulseEnergy * 0.18;
      coreMesh.scale.setScalar(breath);
      coreMesh.rotation.y = t * 0.32 * motionScale + s * Math.PI * 2.4;
      coreMesh.rotation.x = t * 0.18 * motionScale + s * Math.PI;
      wireMesh.rotation.y = -t * 0.22 * motionScale - s * Math.PI * 1.8;
      wireMesh.rotation.z = t * 0.12 * motionScale;

      rings.forEach((ring, i) => {
        ring.rotation.x += (0.004 + i * 0.002) * motionScale;
        ring.rotation.y += (0.006 - i * 0.0015) * motionScale;
        ring.rotation.z = s * Math.PI * (1.2 + i * 0.5);
      });

      // Helix rotates & shifts vertically with scroll
      helixGroup.rotation.y = t * 0.45 * motionScale + s * Math.PI * 4;
      helixGroup.rotation.z = 0.22 + Math.sin(s * Math.PI) * 0.35;
      helixGroup.position.y = -0.6 + (s - 0.5) * 4.2;
      helixGroup.position.x = -4.2 + Math.sin(s * Math.PI * 1.5) * 1.8;

      // Floaters drift in 3D space
      floaters.forEach((f) => {
        f.position.y = f.userData.baseY + Math.sin(t * f.userData.speed + f.userData.phase) * 0.45 * motionScale + (s - 0.5) * 3.0;
        f.rotation.x += f.userData.rotSpeed * motionScale;
        f.rotation.y += f.userData.rotSpeed * 1.3 * motionScale;
      });

      particles.rotation.y = t * 0.03 * motionScale + s * 1.1;
      particles.rotation.x = s * 0.5;

      renderer.render(scene, camera);
    }

    animate();
    return true;
  }

  // =========================================================
  // 2. PURE 2D-CANVAS 3D PROJECTION FALLBACK (If offline / no WebGL)
  // =========================================================
  function initCanvas3DFallback(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    const nodes = [];
    for (let i = 0; i < 42; i++) {
      const angle = (i / 42) * Math.PI * 4;
      nodes.push({
        angle,
        y: (i - 21) * 18,
        radius: 110,
        strand: i % 2
      });
    }

    let frame = 0;
    function tick() {
      requestAnimationFrame(tick);
      frame += 0.016;
      state.currentScroll += (state.targetScroll - state.currentScroll) * 0.07;
      state.smoothMouseX += (state.mouseX - state.smoothMouseX) * 0.05;
      state.smoothMouseY += (state.mouseY - state.smoothMouseY) * 0.05;

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const rgb = hexToRgb(state.accentHex);
      const s = state.currentScroll;
      const cx = w * (0.76 - s * 0.46) + state.smoothMouseX * 26;
      const cy = h * 0.48 - state.smoothMouseY * 22;

      // Projected 3D orbiting rings
      for (let r = 0; r < 3; r++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(frame * (0.25 + r * 0.1) + s * Math.PI * (r + 1));
        ctx.scale(1, 0.36 + r * 0.14);
        ctx.beginPath();
        ctx.arc(0, 0, 125 + r * 42, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${0.26 - r * 0.06})`;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // Projected 3D DNA helix
      const hx = w * (0.16 + s * 0.14) - state.smoothMouseX * 18;
      const hy = h * 0.5;
      nodes.forEach((n) => {
        const a = n.angle + frame * 0.9 + s * Math.PI * 4;
        const x3 = Math.cos(a) * n.radius * (n.strand === 0 ? 1 : -1);
        const z3 = Math.sin(a) * n.radius * (n.strand === 0 ? 1 : -1);
        const persp = 420 / (420 + z3 + 140);
        const px = hx + x3 * persp;
        const py = hy + (n.y + (s - 0.5) * 160) * persp;
        const size = Math.max(2, 6.5 * persp);

        ctx.beginPath();
        ctx.arc(px, py, size, 0, Math.PI * 2);
        ctx.fillStyle = n.strand === 0
          ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${0.22 + persp * 0.4})`
          : `rgba(74, 144, 226, ${0.22 + persp * 0.4})`;
        ctx.fill();
      });
    }
    tick();
  }

  function init() {
    const canvas = document.getElementById("bg3d");
    if (!canvas) return;
    updateScrollTarget();

    if (global.THREE && initThreeScene(canvas)) {
      return;
    }
    initCanvas3DFallback(canvas);
  }

  global.HealthTrack3D = {
    setTheme(theme) {
      state.theme = theme;
      if (onThemeChange) onThemeChange(theme);
    },
    setAccent(hex) {
      state.accentHex = hex || "#2bb694";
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
