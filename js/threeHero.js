/**
 * Interactive 3D Mathematical Geometry (Three.js / WebGL)
 * Renders a rotating geodesic icosahedron wireframe + inner dodecahedron dual +
 * glowing #00F0FF / #8B5CF6 InstancedMesh vertex nodes + floating mathematical
 * lattice particles with smooth mouse 3D parallax and software-WebGL pacing.
 */

import * as THREE from 'three';

function detectSoftwareWebGL() {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createGlowSpriteTexture() {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.72)');
  grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.16)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function extractUniqueVertices(geometry, precision = 1000) {
  const posAttr = geometry.attributes.position;
  const seen = new Set();
  const vertices = [];
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const key = `${Math.round(x * precision)}_${Math.round(y * precision)}_${Math.round(z * precision)}`;
    if (!seen.has(key)) {
      seen.add(key);
      vertices.push(new THREE.Vector3(x, y, z));
    }
  }
  return vertices;
}

export function initThreeHero(canvasId = 'hero-3d-canvas') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return () => {};

  canvas.style.position = 'absolute';
  canvas.style.inset = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.pointerEvents = 'none';
  if (!canvas.style.zIndex) canvas.style.zIndex = '0';

  const variant = canvas.getAttribute('data-hero-3d') || 'home';
  const isSubpage = variant === 'subpage';
  const isCoarsePointer =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(pointer: coarse)').matches;
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const isSoftwareGl = detectSoftwareWebGL();

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return () => {};
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isCoarsePointer ? 1.5 : 2)
  );

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x03050c, 0.045);

  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
  camera.position.set(0, 0.15, isSubpage ? 6.6 : 6.2);

  // Warm / Cool 3-Point Studio Lighting Rig
  const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x1e1b4b, 1.15);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0x00f0ff, 2.2);
  keyLight.position.set(4.5, 5, 5.5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x8b5cf6, 1.9);
  rimLight.position.set(-5, -3.5, -4);
  scene.add(rimLight);

  const accentLight = new THREE.PointLight(0xf59e0b, 0.9, 14);
  accentLight.position.set(2.2, -2.5, 3);
  scene.add(accentLight);

  // Composite 3D Mathematical Assembly (THREE.Group)
  const assembly = new THREE.Group();
  scene.add(assembly);

  // Track disposables cleanly
  const geometriesToDispose = [];
  const materialsToDispose = [];
  const texturesToDispose = [];

  // 1. Primary Geodesic Icosahedron Wireframe (Cyan #00F0FF)
  const outerGeo = new THREE.IcosahedronGeometry(1.75, 1);
  const outerEdges = new THREE.EdgesGeometry(outerGeo, 1);
  const outerWireMat = new THREE.LineBasicMaterial({
    color: 0x00f0ff,
    transparent: true,
    opacity: isSubpage ? 0.34 : 0.56,
  });
  const outerWireMesh = new THREE.LineSegments(outerEdges, outerWireMat);
  assembly.add(outerWireMesh);
  geometriesToDispose.push(outerGeo, outerEdges);
  materialsToDispose.push(outerWireMat);

  // 2. Translucent Inner Polyhedron Core Facets
  const coreFacetMat = new THREE.MeshStandardMaterial({
    color: 0x0b162c,
    emissive: 0x082f49,
    emissiveIntensity: 0.45,
    metalness: 0.65,
    roughness: 0.28,
    transparent: true,
    opacity: isSubpage ? 0.1 : 0.18,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const coreFacetMesh = new THREE.Mesh(outerGeo, coreFacetMat);
  coreFacetMesh.scale.setScalar(0.985);
  assembly.add(coreFacetMesh);
  materialsToDispose.push(coreFacetMat);

  // 3. Inner Dual Polyhedron (Dodecahedron Wireframe in Violet #8B5CF6)
  const innerGeo = new THREE.DodecahedronGeometry(1.06, 0);
  const innerEdges = new THREE.EdgesGeometry(innerGeo, 1);
  const innerWireMat = new THREE.LineBasicMaterial({
    color: 0x8b5cf6,
    transparent: true,
    opacity: isSubpage ? 0.4 : 0.66,
  });
  const innerWireMesh = new THREE.LineSegments(innerEdges, innerWireMat);
  assembly.add(innerWireMesh);
  geometriesToDispose.push(innerGeo, innerEdges);
  materialsToDispose.push(innerWireMat);

  // 4. Glowing Cyan (#00F0FF) & Violet (#8B5CF6) Geodesic Vertex Nodes (InstancedMesh)
  const outerVerts = extractUniqueVertices(outerGeo);
  const innerVerts = extractUniqueVertices(innerGeo);
  const totalNodes = outerVerts.length + innerVerts.length;

  const nodeGeo = new THREE.SphereGeometry(0.048, 10, 10);
  const nodeMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: isSubpage ? 0.65 : 0.92,
  });
  const nodeInstances = new THREE.InstancedMesh(nodeGeo, nodeMat, totalNodes);
  nodeInstances.frustumCulled = false;

  const _dummy = new THREE.Object3D();
  const _colorCyan = new THREE.Color(0x00f0ff);
  const _colorViolet = new THREE.Color(0x8b5cf6);
  const _colorAmber = new THREE.Color(0xf59e0b);

  outerVerts.forEach((v, idx) => {
    _dummy.position.copy(v);
    _dummy.scale.setScalar(idx % 4 === 0 ? 1.32 : 0.92);
    _dummy.updateMatrix();
    nodeInstances.setMatrixAt(idx, _dummy.matrix);
    nodeInstances.setColorAt(idx, idx % 5 === 0 ? _colorViolet : _colorCyan);
  });

  innerVerts.forEach((v, i) => {
    const idx = outerVerts.length + i;
    _dummy.position.copy(v);
    _dummy.scale.setScalar(0.84);
    _dummy.updateMatrix();
    nodeInstances.setMatrixAt(idx, _dummy.matrix);
    nodeInstances.setColorAt(idx, i % 6 === 0 ? _colorAmber : _colorViolet);
  });

  nodeInstances.instanceMatrix.needsUpdate = true;
  if (nodeInstances.instanceColor) nodeInstances.instanceColor.needsUpdate = true;
  nodeInstances.computeBoundingSphere();
  assembly.add(nodeInstances);
  geometriesToDispose.push(nodeGeo);
  materialsToDispose.push(nodeMat);

  // 5. Orbital Coordinate Gimbal Rings
  const ringGeo1 = new THREE.TorusGeometry(2.22, 0.008, 8, 96);
  const ringMat1 = new THREE.MeshBasicMaterial({
    color: 0x00f0ff,
    transparent: true,
    opacity: isSubpage ? 0.16 : 0.28,
  });
  const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
  ring1.rotation.set(Math.PI * 0.38, Math.PI * 0.14, 0);
  assembly.add(ring1);

  const ringGeo2 = new THREE.TorusGeometry(2.45, 0.006, 8, 96);
  const ringMat2 = new THREE.MeshBasicMaterial({
    color: 0x8b5cf6,
    transparent: true,
    opacity: isSubpage ? 0.14 : 0.24,
  });
  const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
  ring2.rotation.set(-Math.PI * 0.28, Math.PI * 0.42, 0.2);
  assembly.add(ring2);
  geometriesToDispose.push(ringGeo1, ringGeo2);
  materialsToDispose.push(ringMat1, ringMat2);

  // 6. Floating Mathematical Lattice Particles (THREE.Points)
  const particleCount = isSubpage ? 85 : isCoarsePointer ? 95 : 155;
  const particlePos = new Float32Array(particleCount * 3);
  const particleColors = new Float32Array(particleCount * 3);
  const palette = [_colorCyan, _colorViolet, _colorAmber];

  for (let i = 0; i < particleCount; i++) {
    const radius = 2.1 + Math.random() * 4.4;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    particlePos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    particlePos[i * 3 + 1] = (Math.random() - 0.5) * 4.8;
    particlePos[i * 3 + 2] = radius * Math.cos(phi) * 0.75;

    const c = i % 9 === 0 ? palette[2] : palette[i % 2];
    particleColors[i * 3] = c.r;
    particleColors[i * 3 + 1] = c.g;
    particleColors[i * 3 + 2] = c.b;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

  const glowSprite = createGlowSpriteTexture();
  if (glowSprite) texturesToDispose.push(glowSprite);

  const particleMat = new THREE.PointsMaterial({
    size: isSubpage ? 0.095 : 0.115,
    map: glowSprite,
    vertexColors: true,
    transparent: true,
    opacity: isSubpage ? 0.52 : 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const particleCloud = new THREE.Points(particleGeo, particleMat);
  scene.add(particleCloud);
  geometriesToDispose.push(particleGeo);
  materialsToDispose.push(particleMat);

  // Pointer Parallax State (pre-allocated)
  const pointer = { nx: 0, ny: 0 };
  const smoothed = { nx: 0, ny: 0 };
  const clock = new THREE.Clock();

  let lastWidth = 0;
  let lastHeight = 0;

  function updateLayoutSize() {
    const parent = canvas.parentElement || document.body;
    const rect = parent.getBoundingClientRect();
    const width = Math.max(Math.round(rect.width || window.innerWidth), 1);
    const height = Math.max(Math.round(rect.height || 420), 1);
    if (width === lastWidth && height === lastHeight) return;
    lastWidth = width;
    lastHeight = height;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isCoarsePointer ? 1.5 : 2)
    );

    const isWide = width >= 960;
    if (isSubpage) {
      assembly.position.set(isWide ? 2.4 : 0.9, -0.05, -0.8);
      assembly.scale.setScalar(isWide ? 0.76 : 0.56);
    } else {
      assembly.position.set(isWide ? 1.55 : 0.0, isWide ? 0.05 : -0.15, 0);
      assembly.scale.setScalar(isWide ? 1.05 : 0.78);
    }
  }

  function onPointerMove(e) {
    if (isCoarsePointer || prefersReducedMotion) return;
    const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    const ny = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
    pointer.nx = THREE.MathUtils.clamp(nx, -1, 1);
    pointer.ny = THREE.MathUtils.clamp(ny, -1, 1);
  }

  function onPointerLeave() {
    pointer.nx = 0;
    pointer.ny = 0;
  }

  let frameId = 0;
  let contextLost = false;
  let disposed = false;

  function afterDraw(cb) {
    try {
      const gl = renderer.getContext();
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed || contextLost) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
        return;
      }
    } catch {
      // Fallback below
    }
    frameId = window.setTimeout(cb, 80);
  }

  function renderOnce() {
    if (disposed || contextLost) return;
    const dt = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.getElapsedTime();

    if (!prefersReducedMotion) {
      // Outer icosahedron & vertex lattice rotation
      outerWireMesh.rotation.y += dt * 0.18;
      outerWireMesh.rotation.x += dt * 0.08;
      coreFacetMesh.rotation.copy(outerWireMesh.rotation);
      nodeInstances.rotation.copy(outerWireMesh.rotation);

      // Counter-rotating inner dodecahedron dual
      innerWireMesh.rotation.y -= dt * 0.24;
      innerWireMesh.rotation.z += dt * 0.12;

      // Gimbal rings
      ring1.rotation.z += dt * 0.09;
      ring2.rotation.x -= dt * 0.07;

      // Ambient particle cloud drift
      particleCloud.rotation.y += dt * 0.04;
      particleCloud.rotation.x = Math.sin(elapsed * 0.2) * 0.06;

      // Smooth damped pointer parallax
      const dampLambda = isCoarsePointer ? 2.5 : 4.2;
      smoothed.nx = THREE.MathUtils.damp(smoothed.nx, pointer.nx, dampLambda, dt);
      smoothed.ny = THREE.MathUtils.damp(smoothed.ny, pointer.ny, dampLambda, dt);

      assembly.rotation.y = smoothed.nx * 0.34;
      assembly.rotation.x = -smoothed.ny * 0.24;
      camera.position.x = smoothed.nx * 0.28;
      camera.position.y = 0.15 + smoothed.ny * 0.22;
      camera.lookAt(0, 0, 0);
    }

    renderer.render(scene, camera);
  }

  function tick() {
    if (disposed || contextLost) return;
    renderOnce();
    if (prefersReducedMotion) return;
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }
  }

  function onContextLost(e) {
    e.preventDefault();
    contextLost = true;
    window.cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
  }

  function onContextRestored() {
    contextLost = false;
    clock.start();
    tick();
  }

  canvas.addEventListener('webglcontextlost', onContextLost, false);
  canvas.addEventListener('webglcontextrestored', onContextRestored, false);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave, { passive: true });
  window.addEventListener('resize', updateLayoutSize, { passive: true });

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
    resizeObserver = new ResizeObserver(updateLayoutSize);
    resizeObserver.observe(canvas.parentElement);
  }

  updateLayoutSize();
  tick();

  return () => {
    disposed = true;
    window.cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
    resizeObserver?.disconnect();
    canvas.removeEventListener('webglcontextlost', onContextLost);
    canvas.removeEventListener('webglcontextrestored', onContextRestored);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('resize', updateLayoutSize);
    geometriesToDispose.forEach((g) => g.dispose());
    materialsToDispose.forEach((m) => m.dispose());
    texturesToDispose.forEach((t) => t.dispose());
    renderer.dispose();
  };
}
