"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import { Predictions } from "./Predictions";

export default function GLBViewer() {
  const mountRef = useRef(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111111);

    // Camera
    const camera = new THREE.PerspectiveCamera(
      60,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );

    camera.position.set(0, 10, 50);
    camera.rotation.x = Math.PI / 2; // rotar 45° en X
    camera.rotation.y = Math.PI / 2; // rotar 90° en Y
    camera.rotation.z = 20;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

    renderer.setClearColor(0x000000, 0);

    renderer.setSize(
      mountRef.current.clientWidth,
      mountRef.current.clientHeight
    );
    mountRef.current.appendChild(renderer.domElement);

    // Light
    const light = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
    scene.add(light);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    // Loader
    const loader = new GLTFLoader();
    loader.load(
      "/models/parking.glb", // coloca aquí tu archivo
      (gltf) => {
        const model = gltf.scene;
        model.scale.set(1, 1, 1);
        model.position.set(-5, 5, 0);
        scene.add(model);
      },
      undefined,
      (error) => console.error("Error cargando GLB", error)
    );

    loader.load("/models/car1.glb", (gltf) => {
      const car = gltf.scene;
      car.scale.set(1, 1, 1);
      car.position.set(-6.5, 5.2, 10.2); // desplazar para que no se superponga
      car.rotation.set(0, 80, 0);
      scene.add(car);
    });

    // Responsiveness
    const handleResize = () => {
      renderer.setSize(
        mountRef.current.clientWidth,
        mountRef.current.clientHeight
      );
      camera.aspect =
        mountRef.current.clientWidth / mountRef.current.clientHeight;
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", handleResize);

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.removeEventListener("resize", handleResize);
      mountRef.current.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="relative w-full h-[100vh] rounded-2xl shadow-xl overflow-hidden">
      <div
        ref={mountRef}
        className="absolute top-0 left-0 w-full h-full bg-transparent"
      />

      {/* Panel overlay */}
      <div className="absolute top-2 left-2 bg-black bg-opacity-50 text-white p-2 rounded-md font-mono text-sm">
        <div>Objetos en escena:</div>
        <div>Cámara: x: 1, y:1</div>
      </div>
    </div>
  );
}
