
"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function HeroScene() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Scene
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      45,
      1,
      0.1,
      100
    );
    camera.position.z = 8;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 2)
    );

    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Main particle sculpture
    const particleCount = 2200;
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const radius = 1.8 + Math.random() * 0.7;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] =
        radius * Math.sin(phi) * Math.cos(theta);

      positions[i * 3 + 1] =
        radius * Math.sin(phi) * Math.sin(theta);

      positions[i * 3 + 2] =
        radius * Math.cos(phi);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    const material = new THREE.PointsMaterial({
      color: 0x92977a,
      size: 0.025,
      transparent: true,
      opacity: 0.85,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(
      geometry,
      material
    );

    const sculpture = new THREE.Group();
    sculpture.add(particles);
    scene.add(sculpture);

    // Central 3D wireframe
    const coreGeometry = new THREE.IcosahedronGeometry(
      1.15,
      2
    );

    const coreMaterial = new THREE.MeshBasicMaterial({
      color: 0xb2b59c,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });

    const core = new THREE.Mesh(
      coreGeometry,
      coreMaterial
    );

    sculpture.add(core);

    // Orbit rings
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0x999d80,
      transparent: true,
      opacity: 0.45,
      wireframe: true,
    });

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.25, 0.006, 8, 120),
      ringMaterial
    );

    ring1.rotation.x = 1.1;
    ring1.rotation.y = 0.5;
    sculpture.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.5, 0.004, 8, 120),
      ringMaterial.clone()
    );

    ring2.rotation.x = -0.8;
    ring2.rotation.y = 0.8;
    sculpture.add(ring2);

    // Floating accent particles
    const accentGeometry = new THREE.SphereGeometry(
      0.045,
      12,
      12
    );

    const accentMaterial = new THREE.MeshBasicMaterial({
      color: 0xb5a987,
    });

    const accents = [];

    for (let i = 0; i < 7; i++) {
      const dot = new THREE.Mesh(
        accentGeometry,
        accentMaterial
      );

      const angle = (i / 7) * Math.PI * 2;
      const radius = 2.7;

      dot.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        (Math.random() - 0.5) * 1.5
      );

      sculpture.add(dot);
      accents.push(dot);
    }

    // Mouse interaction
    const mouse = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };

    const handleMouseMove = (event) => {
      const rect = container.getBoundingClientRect();

      mouse.x =
        ((event.clientX - rect.left) / rect.width) * 2 - 1;

      mouse.y =
        -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };

    container.addEventListener(
      "pointermove",
      handleMouseMove
    );

    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;

      if (!width || !height) return;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();

    // Animation loop
    const clock = new THREE.Clock();
    let animationId;

    const animate = () => {
      animationId = requestAnimationFrame(animate);

      const time = clock.getElapsedTime();

      target.x += (mouse.y * 0.35 - target.x) * 0.035;
      target.y += (mouse.x * 0.5 - target.y) * 0.035;

      sculpture.rotation.x = target.x + Math.sin(time * 0.3) * 0.08;
      sculpture.rotation.y = time * 0.12 + target.y;

      particles.rotation.y = time * 0.04;

      ring1.rotation.z = time * 0.12;
      ring2.rotation.z = -time * 0.09;

      core.rotation.x = time * 0.1;
      core.rotation.y = time * 0.15;

      accents.forEach((dot, index) => {
        dot.position.y +=
          Math.sin(time * 1.2 + index) * 0.0015;
      });

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationId);
      observer.disconnect();

      container.removeEventListener(
        "pointermove",
        handleMouseMove
      );

      geometry.dispose();
      material.dispose();
      coreGeometry.dispose();
      coreMaterial.dispose();
      ringMaterial.dispose();
      ring2.material.dispose();
      ring1.geometry.dispose();
      ring2.geometry.dispose();
      accentGeometry.dispose();
      accentMaterial.dispose();

      renderer.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="hero-scene"
      aria-label="Interactive rotating 3D particle sculpture"
    >
      <div className="scene-label">
        <span className="scene-dot"></span>
        INTERACTIVE 3D EXPERIENCE
      </div>

      <div className="scene-caption">
        <span>CREATIVITY × TECHNOLOGY</span>
        <span>01 — 03</span>
      </div>
    </div>
  );
}
