import { useEffect, useRef } from "react";

const PIN_COUNT = 14;

export default function LandingCanvas() {
  const mountRef = useRef(null);

  useEffect(() => {
    const THREE = window.THREE;
    const mount = mountRef.current;
    if (!THREE || !mount) return undefined;

    const w = mount.clientWidth;
    const h = mount.clientHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050508, 0.028);

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 120);
    camera.position.set(0, 5.5, 14);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const amb = new THREE.AmbientLight(0x0a1628, 0.6);
    scene.add(amb);
    const key = new THREE.DirectionalLight(0x00d4aa, 0.55);
    key.position.set(6, 12, 8);
    scene.add(key);
    const rim = new THREE.PointLight(0x1a3a6b, 1.2, 40);
    rim.position.set(-8, 6, -4);
    scene.add(rim);

    const grid = new THREE.GridHelper(36, 36, 0x0d2844, 0x0a1a2e);
    grid.position.y = -2.2;
    grid.material.transparent = true;
    grid.material.opacity = 0.35;
    scene.add(grid);

    const pins = [];
    for (let i = 0; i < PIN_COUNT; i++) {
      const angle = (i / PIN_COUNT) * Math.PI * 2;
      const r = 3.5 + (i % 3) * 1.8;
      const geo = new THREE.CylinderGeometry(0.06, 0.09, 1.8 + (i % 4) * 0.4, 6);
      const mat = new THREE.MeshStandardMaterial({
        color: 0x0d1a2e,
        emissive: 0x001833,
        emissiveIntensity: 0.4,
        metalness: 0.85,
        roughness: 0.15,
      });
      const pin = new THREE.Mesh(geo, mat);
      const tx = r * Math.cos(angle);
      const tz = r * Math.sin(angle);
      pin.position.set(tx, -4, tz);
      pin.userData = { targetY: -0.6 + (i % 3) * 0.3, phase: i * 0.7 };

      const glow = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 10, 10),
        new THREE.MeshStandardMaterial({
          color: 0x00d4aa,
          emissive: 0x00d4aa,
          emissiveIntensity: 1.2,
        }),
      );
      glow.position.y = 1.1;
      pin.add(glow);

      const pl = new THREE.PointLight(0x00d4aa, 0, 6);
      pl.position.set(tx, 1.5, tz);
      scene.add(pl);
      pin.userData.light = pl;

      scene.add(pin);
      pins.push(pin);
    }

    const lines = [];
    for (let i = 0; i < 12; i++) {
      const a = Math.floor(Math.random() * PIN_COUNT);
      const b = (a + 2 + Math.floor(Math.random() * 5)) % PIN_COUNT;
      const pts = [pins[a].position.clone(), pins[b].position.clone()];
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color: 0x00d4aa,
        transparent: true,
        opacity: 0,
      });
      const line = new THREE.Line(geo, mat);
      scene.add(line);
      lines.push({ line, a, b, mat, geo });
    }

    const partCount = window.innerWidth < 768 ? 600 : 1600;
    const positions = new Float32Array(partCount * 3);
    const velocities = new Float32Array(partCount * 3);
    for (let i = 0; i < partCount; i++) {
      const radius = 8 + Math.random() * 14;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.6;
      positions[i * 3 + 2] = radius * Math.cos(phi);
      velocities[i * 3] = (Math.random() - 0.5) * 0.003;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.002;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.003;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x4db8ff,
      size: 0.035,
      transparent: true,
      opacity: 0.45,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    let mouse = { x: 0, y: 0 };
    const onMove = (e) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMove);

    let scrollT = 0;
    const onScroll = () => {
      const y = window.scrollY;
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      scrollT = Math.min(1, y / (max * 0.45));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    let raf = 0;
    let t = 0;

    const resize = () => {
      const nw = mount.clientWidth;
      const nh = mount.clientHeight;
      if (!nw || !nh) return;
      renderer.setSize(nw, nh, false);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(mount);
    resize();

    const animate = () => {
      raf = requestAnimationFrame(animate);
      t += 0.016;

      const rise = Math.min(1, scrollT * 2.2);
      const connect = Math.max(0, (scrollT - 0.25) * 2.5);
      const pulse = Math.max(0, (scrollT - 0.5) * 2);

      pins.forEach((pin, i) => {
        const delay = i * 0.04;
        const p = Math.max(0, Math.min(1, (rise - delay) * 1.8));
        pin.position.y = -4 + p * (pin.userData.targetY + 4);
        const wobble = Math.sin(t * 1.2 + pin.userData.phase) * 0.04 * pulse;
        pin.rotation.y = wobble;
        if (pin.userData.light) {
          pin.userData.light.intensity = p * (0.3 + pulse * 0.5);
        }
        pin.children[0].material.emissiveIntensity = 0.6 + pulse * 0.8;
      });

      lines.forEach(({ line, a, b, mat, geo }, i) => {
        const fade = Math.max(0, Math.min(1, (connect - i * 0.05) * 2));
        mat.opacity = fade * 0.55;
        const pts = [pins[a].position.clone(), pins[b].position.clone()];
        geo.setFromPoints(pts);
        geo.attributes.position.needsUpdate = true;
      });

      grid.material.opacity = 0.15 + rise * 0.35;
      pMat.opacity = 0.3 + pulse * 0.35;
      scene.fog.density = 0.032 - pulse * 0.012;

      const pos = pGeo.attributes.position.array;
      for (let i = 0; i < partCount; i++) {
        pos[i * 3] += velocities[i * 3];
        pos[i * 3 + 1] += velocities[i * 3 + 1];
        pos[i * 3 + 2] += velocities[i * 3 + 2];
        for (let k = 0; k < 3; k++) {
          if (Math.abs(pos[i * 3 + k]) > 20) velocities[i * 3 + k] *= -1;
        }
      }
      pGeo.attributes.position.needsUpdate = true;

      camera.position.x += (mouse.x * 1.4 - camera.position.x) * 0.025;
      camera.position.y += (mouse.y * 0.5 + 5.5 - camera.position.y) * 0.025;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", onScroll);
      ro.disconnect();
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="lp-canvas" aria-hidden="true" />;
}
