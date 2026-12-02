import * as THREE from "three";

// The badge is a damped mass attached to its resting point. The straps follow
// the actual attachment in world space, including the badge's swing and turn.
export async function mountLanyard(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>(".lanyard-stage")!;
  const fallback = root.querySelector<HTMLElement>(".badge-fallback")!;
  const controls = root.querySelector<HTMLElement>(".lanyard-controls")!;
  const flipButton = root.querySelector<HTMLButtonElement>("[data-flip]")!;
  const resetButton = root.querySelector<HTMLButtonElement>("[data-reset]")!;
  const status = root.querySelector<HTMLElement>("[data-badge-status]")!;
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
  } catch {
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  const surface = renderer.domElement;
  surface.setAttribute("aria-hidden", "true");
  const canvas = document.createElement("div");
  canvas.className = "badge-input";
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "Draggable 3D credential for Arief Gusti");
  canvas.setAttribute("aria-describedby", "badge-instructions");
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 14.5);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x707365, 3));
  const light = new THREE.DirectionalLight(0xffffff, 4);
  light.position.set(-4, 6, 9);
  scene.add(light);
  const rim = new THREE.DirectionalLight(0xe4eaff, 2);
  rim.position.set(5, 1, -3);
  scene.add(rim);

  const rounded = (w: number, h: number, r: number) => {
    const s = new THREE.Shape();
    const x = -w / 2,
      y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  };
  const badge = new THREE.Group();
  scene.add(badge);
  const shell = new THREE.Mesh(
    new THREE.ExtrudeGeometry(rounded(2.85, 4.25, 0.16), {
      depth: 0.1,
      bevelEnabled: true,
      bevelSize: 0.035,
      bevelThickness: 0.035,
      bevelSegments: 3,
      steps: 1,
    }),
    new THREE.MeshPhysicalMaterial({
      color: 0xd8dcd7,
      metalness: 0.35,
      roughness: 0.22,
      clearcoat: 1,
    }),
  );
  shell.position.z = -0.05;
  badge.add(shell);
  const silver = new THREE.MeshStandardMaterial({
    color: 0xcbd0cf,
    metalness: 0.85,
    roughness: 0.23,
  });
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.14, 0.035, 12, 32),
    silver,
  );
  ring.position.set(0, 2.38, 0);
  ring.scale.y = 1.55;
  badge.add(ring);
  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.36, 0.09), silver);
  clip.position.set(0, 2.13, 0.1);
  badge.add(clip);
  const slot = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.04, 0.38, 4, 12),
    new THREE.MeshStandardMaterial({ color: 0x8d938c, roughness: 0.6 }),
  );
  slot.rotation.z = Math.PI / 2;
  slot.position.set(0, 1.97, 0.1);
  badge.add(slot);

  const image = new Image();
  image.src = "/images/arief-gusti.webp";
  try {
    await image.decode();
  } catch {
    renderer.dispose();
    return;
  }
  await document.fonts.ready;
  function texture(back: boolean) {
    const sheet = document.createElement("canvas");
    sheet.width = 1024;
    sheet.height = 1536;
    const c = sheet.getContext("2d")!;
    c.fillStyle = back ? "#263b33" : "#faf9f3";
    c.fillRect(0, 0, 1024, 1536);
    const text = (
      value: string,
      x: number,
      y: number,
      font: string,
      color = back ? "#f4f1e6" : "#263029",
    ) => {
      c.font = font;
      c.fillStyle = color;
      c.fillText(value, x, y);
    };
    text("ARIEF GUSTI  /  INDEPENDENT", 80, 110, "24px monospace");
    c.fillStyle = back ? "#65766c" : "#d3d5cb";
    c.fillRect(80, 150, 864, 2);
    if (!back) {
      text("Arief", 75, 310, '140px "Libre Caslon Display", Georgia');
      text(
        "Gusti.",
        75,
        445,
        '140px "Libre Caslon Display", Georgia',
        "#b34b30",
      );
      c.save();
      c.beginPath();
      c.roundRect(80, 505, 864, 610, 8);
      c.clip();
      // Crop the original photo, not the AI-edited cutout, for the credential.
      c.drawImage(
        image,
        0,
        0,
        image.width,
        image.height * 0.85,
        80,
        505,
        864,
        734,
      );
      c.restore();
      text("Technical Product Manager", 80, 1210, '35px "DM Sans", Arial');
      text("& AI Engineer", 80, 1260, '35px "DM Sans", Arial');
      text("FROM ROADMAP TO RUNTIME", 80, 1405, "23px monospace");
      text("AG—01", 80, 1460, "22px monospace");
      text("↗", 900, 1460, "40px Arial");
    } else {
      text("Strategy.", 75, 330, '105px "Libre Caslon Display", Georgia');
      text("Systems.", 75, 445, '105px "Libre Caslon Display", Georgia');
      text("Software.", 75, 560, '105px "Libre Caslon Display", Georgia');
      text("01  DEFINE THE RIGHT PROBLEM", 80, 730, "25px monospace");
      text("Product strategy & roadmaps", 80, 785, '32px "DM Sans", Arial');
      text("02  BUILD THE SYSTEM", 80, 935, "25px monospace");
      text("Architecture & AI orchestration", 80, 990, '32px "DM Sans", Arial');
      text("03  OWN THE DELIVERY", 80, 1140, "25px monospace");
      text("Hands-on engineering", 80, 1195, '32px "DM Sans", Arial');
      c.fillStyle = "#65766c";
      c.fillRect(80, 1330, 864, 2);
      text("10+ YEARS / PRODUCT + ENGINEERING", 80, 1410, "24px monospace");
    }
    const map = new THREE.CanvasTexture(sheet);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return map;
  }
  const faceGeometry = new THREE.PlaneGeometry(2.65, 3.98);
  const front = new THREE.Mesh(
    faceGeometry,
    new THREE.MeshBasicMaterial({
      map: texture(false),
      toneMapped: false,
    }),
  );
  front.position.set(0, -0.03, 0.09);
  badge.add(front);
  const back = new THREE.Mesh(
    faceGeometry,
    new THREE.MeshBasicMaterial({
      map: texture(true),
      toneMapped: false,
    }),
  );
  back.rotation.y = Math.PI;
  back.position.set(0, -0.03, -0.09);
  badge.add(back);
  const strapMaterial = new THREE.MeshStandardMaterial({
    color: 0x26372e,
    roughness: 1,
    side: THREE.DoubleSide,
  });
  const straps = [-1, 1].map(() => {
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), strapMaterial);
    scene.add(mesh);
    return mesh;
  });
  function strap(mesh: THREE.Mesh, side: number, end: THREE.Vector3) {
    const anchor = new THREE.Vector3(
      side * (stage.clientWidth < 650 ? 0.12 : 2.05),
      7,
      -0.4,
    );
    const middle = anchor.clone().lerp(end, 0.53);
    middle.z -= 0.18;
    const curve = new THREE.QuadraticBezierCurve3(anchor, middle, end);
    const points = curve.getPoints(30);
    const vertices: number[] = [];
    const indices: number[] = [];
    points.forEach((p, i) => {
      const tangent = curve.getTangent(i / 30);
      const width = new THREE.Vector3(tangent.y, -tangent.x, 0)
        .normalize()
        .multiplyScalar(0.105);
      vertices.push(
        p.x - width.x,
        p.y - width.y,
        p.z,
        p.x + width.x,
        p.y + width.y,
        p.z,
      );
      if (i < 30) {
        const a = i * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    mesh.geometry.dispose();
    mesh.geometry = g;
  }
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sc = shadowCanvas.getContext("2d")!;
  const gradient = sc.createRadialGradient(128, 128, 5, 128, 128, 125);
  gradient.addColorStop(0, "rgba(35,42,33,.28)");
  gradient.addColorStop(1, "rgba(35,42,33,0)");
  sc.fillStyle = gradient;
  sc.fillRect(0, 0, 256, 256);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.5, 5.8),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(shadowCanvas),
      transparent: true,
      depthWrite: false,
    }),
  );
  shadow.position.set(0.5, -0.7, -1);
  scene.add(shadow);

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let x = reduced.matches ? 0 : 0.5,
    y = -0.15,
    vx = 0,
    vy = 0,
    rotation = 0,
    turn = 0,
    targetTurn = 0;
  let drag: number | null = null,
    offsetX = 0,
    offsetY = 0,
    frame = 0,
    last = 0,
    visible = true,
    destroyed = false;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const point = new THREE.Vector3();
  let maxX = 2.5;
  function schedule() {
    if (!frame && visible && !destroyed) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function tick(now: number) {
    frame = 0;
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    if (drag === null) {
      if (reduced.matches) {
        x = 0;
        y = -0.15;
        vx = vy = 0;
      } else {
        vx += (-x * 24 - vx * 5.8) * dt;
        vy += ((-0.15 - y) * 32 - vy * 7) * dt;
        x += vx * dt;
        y += vy * dt;
      }
    }
    const desired = -x * 0.15 - vx * 0.025;
    rotation = THREE.MathUtils.damp(rotation, desired, 7, dt);
    turn = reduced.matches
      ? targetTurn
      : THREE.MathUtils.damp(turn, targetTurn, 8, dt);
    badge.position.set(x, y, 0);
    badge.rotation.set(-vy * 0.015, turn, rotation);
    badge.updateMatrixWorld();
    const end = badge.localToWorld(new THREE.Vector3(0, 2.6, 0));
    strap(straps[0], -1, end);
    strap(straps[1], 1, end);
    shadow.position.set(x + 0.4, y - 0.35, -1);
    shadow.rotation.z = rotation;
    renderer.render(scene, camera);
    const bounds = new THREE.Box3().setFromObject(badge);
    const corners = [
      new THREE.Vector3(bounds.min.x, bounds.min.y, bounds.max.z),
      new THREE.Vector3(bounds.max.x, bounds.max.y, bounds.max.z),
    ].map((p) => p.project(camera));
    const width = stage.clientWidth,
      height = stage.clientHeight;
    const left = ((corners[0].x + 1) * width) / 2,
      top = ((1 - corners[1].y) * height) / 2;
    canvas.style.left = `${left}px`;
    canvas.style.top = `${top}px`;
    canvas.style.width = `${Math.max(44, ((corners[1].x - corners[0].x) * width) / 2)}px`;
    canvas.style.height = `${((corners[1].y - corners[0].y) * height) / 2}px`;
    if (
      drag !== null ||
      Math.abs(x) +
        Math.abs(y + 0.15) +
        Math.abs(vx) +
        Math.abs(vy) +
        Math.abs(rotation) +
        Math.abs(turn - targetTurn) >
        0.002
    )
      frame = requestAnimationFrame(tick);
  }
  function position(e: PointerEvent) {
    const rect = surface.getBoundingClientRect();
    pointer.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      (-(e.clientY - rect.top) / rect.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    raycaster.ray.intersectPlane(plane, point);
  }
  function hit() {
    return raycaster.intersectObjects([shell, front, back]).length > 0;
  }
  canvas.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || drag !== null) return;
    position(e);
    if (!hit()) return;
    e.preventDefault();
    drag = e.pointerId;
    offsetX = x - point.x;
    offsetY = y - point.y;
    vx = vy = 0;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add("dragging");
    canvas.focus({ preventScroll: true });
    schedule();
  });
  canvas.addEventListener("pointermove", (e) => {
    position(e);
    if (drag !== e.pointerId) {
      canvas.style.cursor = hit() ? "grab" : "default";
      return;
    }
    const nx = THREE.MathUtils.clamp(point.x + offsetX, -maxX, maxX),
      ny = THREE.MathUtils.clamp(point.y + offsetY, -1.2, 1.3);
    vx = (nx - x) * 12;
    vy = (ny - y) * 12;
    x = nx;
    y = ny;
    schedule();
  });
  function release(e: PointerEvent) {
    if (drag !== e.pointerId) return;
    drag = null;
    canvas.classList.remove("dragging");
    if (canvas.hasPointerCapture(e.pointerId))
      canvas.releasePointerCapture(e.pointerId);
    schedule();
  }
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);
  canvas.addEventListener("lostpointercapture", release);
  // Only touches beginning on the badge capture scrolling; the surrounding page still scrolls.
  canvas.addEventListener(
    "touchmove",
    (e) => {
      if (drag !== null) e.preventDefault();
    },
    { passive: false },
  );
  const flip = () => {
    targetTurn = targetTurn === 0 ? Math.PI : 0;
    flipButton.setAttribute("aria-pressed", String(targetTurn !== 0));
    status.textContent = targetTurn
      ? "Reverse: product strategy, system design, and hands-on engineering."
      : "Front: Arief Gusti, Technical Product Manager and AI Engineer.";
    schedule();
  };
  const reset = () => {
    drag = null;
    canvas.classList.remove("dragging");
    x = 0;
    y = -0.15;
    vx = vy = rotation = 0;
    targetTurn = turn = 0;
    flipButton.setAttribute("aria-pressed", "false");
    status.textContent = "Badge reset to the front.";
    schedule();
  };
  flipButton.addEventListener("click", flip);
  resetButton.addEventListener("click", reset);
  canvas.addEventListener("keydown", (e) => {
    if (
      ![
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "Enter",
        " ",
        "Escape",
      ].includes(e.key)
    )
      return;
    e.preventDefault();
    if (e.key === "Enter" || e.key === " ") flip();
    else if (e.key === "Escape") reset();
    else {
      x = THREE.MathUtils.clamp(
        x + (e.key === "ArrowLeft" ? -0.5 : e.key === "ArrowRight" ? 0.5 : 0),
        -maxX,
        maxX,
      );
      y = THREE.MathUtils.clamp(
        y + (e.key === "ArrowUp" ? 0.35 : e.key === "ArrowDown" ? -0.35 : 0),
        -1.2,
        1.3,
      );
      schedule();
    }
  });
  function resize() {
    const { width, height } = stage.getBoundingClientRect();
    camera.aspect = width / height;
    camera.position.z = width < 650 ? 17 : 14.5;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    maxX = Math.max(
      0.25,
      Math.tan(THREE.MathUtils.degToRad(17.5)) *
        camera.position.z *
        camera.aspect -
        1.7,
    );
    schedule();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  const intersection = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) schedule();
    else {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  });
  intersection.observe(stage);
  reduced.addEventListener("change", reset);
  surface.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    destroyed = true;
    cancelAnimationFrame(frame);
    canvas.hidden = true;
    surface.hidden = true;
    fallback.hidden = false;
    controls.hidden = true;
  });
  fallback.hidden = true;
  controls.hidden = false;
  stage.append(surface, canvas);
  resize();
  window.addEventListener("pagehide", (event) => {
    if (event.persisted) {
      cancelAnimationFrame(frame);
      frame = 0;
      return;
    }
    destroyed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    intersection.disconnect();
    reduced.removeEventListener("change", reset);
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        materials.forEach((material) => {
          if ("map" in material)
            (material.map as THREE.Texture | null)?.dispose();
          material.dispose();
        });
      }
    });
    renderer.dispose();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) schedule();
  });
}
