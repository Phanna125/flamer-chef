import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp, ChevronDown } from 'lucide-react';
import confetti from 'canvas-confetti';
import './InteractiveScrollGuide.css';

export default function InteractiveScrollGuide({ targetSelector, position = 'right' }) {
  const mountRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [speech, setSpeech] = useState({ 
    left: "Hey! I'm Chef Burger! 👋", 
    right: "And I'm better than him! 🍔" 
  });

  // Track window scroll progress for friendly contextual messages
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = Math.min(Math.max(window.scrollY / totalHeight, 0), 1);
      setScrollProgress(progress);

      if (progress < 0.2) {
        setSpeech({ left: "Hey! I'm Chef Burger! 👋", right: "And I'm better than him! 🍔" });
      } else if (progress < 0.55) {
        setSpeech({ left: "Toss ingredients in the pot! 🍳", right: "Don't toss me in there!! 😱" });
      } else if (progress < 0.8) {
        setSpeech({ left: "Cooking is an art form! 👨‍🍳", right: "You're literally fast food! 🍟" });
      } else {
        setSpeech({ left: "You're ready! Let's explore! 🚀", right: "Finally, my legs are tired! 🏃‍♂️" });
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer = null;
    let animationFrameId = null;
    let particleGeo = null;
    let particleMat = null;
    let handleMouseMove = null;

    try {
      const width = 120;
      const height = 120;

      // 1. Scene, Camera, Renderer
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
      camera.position.z = 3.5;

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.appendChild(renderer.domElement);

      // 2. Load 3D Cheeseburger GLTF Model
      let burgerMesh = null;
      const loader = new GLTFLoader();
      
      loader.load(
        '/cheeseburger.glb',
        (gltf) => {
          burgerMesh = gltf.scene;

          const box = new THREE.Box3().setFromObject(burgerMesh);
          const center = box.getCenter(new THREE.Vector3());
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z);
          const scale = 2.2 / maxDim;

          burgerMesh.scale.set(scale, scale, scale);
          burgerMesh.position.x = -center.x * scale;
          burgerMesh.position.y = -center.y * scale;
          burgerMesh.position.z = -center.z * scale;

          // Slight rotation to face the center
          burgerMesh.rotation.y = position === 'left' ? 0.3 : -0.3;

          scene.add(burgerMesh);
        },
        undefined,
        (error) => {
          console.warn('GLTF loading fallback:', error);
          const geo = new THREE.TorusKnotGeometry(0.7, 0.22, 80, 16);
          const mat = new THREE.MeshStandardMaterial({ color: 0xFFCC00, metalness: 0.5 });
          burgerMesh = new THREE.Mesh(geo, mat);
          scene.add(burgerMesh);
        }
      );

      // 3. Cheerful particle sparkles
      particleGeo = new THREE.BufferGeometry();
      const particleCount = 40;
      const posArray = new Float32Array(particleCount * 3);

      for (let i = 0; i < particleCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 4;
      }

      particleGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
      particleMat = new THREE.PointsMaterial({
        size: 0.06,
        color: 0xFFD166,
        transparent: true,
        opacity: 0.85,
      });
      const particles = new THREE.Points(particleGeo, particleMat);
      scene.add(particles);

      // 4. Warm Soft Lighting
      const ambientLight = new THREE.AmbientLight(0xffffff, 2.0);
      scene.add(ambientLight);

      const dirLight = new THREE.DirectionalLight(0xffffff, 2.2);
      dirLight.position.set(3, 4, 5);
      scene.add(dirLight);

      const warmLight = new THREE.PointLight(0xffaa00, 2, 8);
      warmLight.position.set(-2, 2, 3);
      scene.add(warmLight);

      // 5. Mouse tracking & Lerp variables
      let mouseX = 0;
      let mouseY = 0;
      let targetX = 0;
      let targetY = 0;

      handleMouseMove = (e) => {
        const rect = container.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        targetX = (e.clientX - centerX) * 0.005;
        targetY = (e.clientY - centerY) * 0.005;
      };

      window.addEventListener('mousemove', handleMouseMove);

      // 6. Animation loop with playful bobbing
      const animate = () => {
        animationFrameId = requestAnimationFrame(animate);

        mouseX += (targetX - mouseX) * 0.08;
        mouseY += (targetY - mouseY) * 0.08;

        if (burgerMesh) {
          const scrollFactor = window.scrollY * 0.004;
          
          burgerMesh.rotation.y = scrollFactor + mouseX * 0.25 + (position === 'left' ? 0.3 : -0.3);
          burgerMesh.rotation.x = Math.sin(scrollFactor + (position === 'right' ? 0.5 : 0)) * 0.2 + mouseY * 0.25;
          burgerMesh.position.y = Math.sin(Date.now() * (position === 'left' ? 0.004 : 0.0035)) * 0.15;
        }
        particles.rotation.y -= 0.006;

        if (renderer) {
          renderer.render(scene, camera);
        }
      };

      animate();
    } catch (err) {
      console.warn('WebGL 3D guide disabled:', err);
    }

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (handleMouseMove) window.removeEventListener('mousemove', handleMouseMove);
      if (container && renderer && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      if (particleGeo) particleGeo.dispose();
      if (particleMat) particleMat.dispose();
      if (renderer) renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);



  const handleClick = () => {
    setIsClicked(true);
    setTimeout(() => setIsClicked(false), 600);

    confetti({
      particleCount: 50,
      spread: 80,
      origin: { x: position === 'right' ? 0.9 : 0.1, y: 0.85 },
      colors: ['#FFCC00', '#FF9F1C', '#FF4D6D', '#22C55E', '#3B82F6']
    });

    if (scrollProgress > 0.85) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (targetSelector) {
      document.querySelector(targetSelector)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <motion.div 
      className={`playful-3d-scroll-guide floating-mascot friendly-mode pos-${position}`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ 
        opacity: 1, 
        scale: isClicked ? [1, 1.25, 1] : 1,
        rotate: isHovered ? [0, -8, 8, -4, 4, 0] : 0
      }}
      transition={{ duration: 0.5 }}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="speech-bubble-wrapper">
        <AnimatePresence mode="wait">
          <motion.div 
            key={position === 'left' ? speech.left : speech.right}
            className={`friendly-speech-bubble ${position}-bubble`}
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.9 }}
            transition={{ duration: 0.3 }}
          >
            <span>{isHovered ? (position === 'left' ? "Click to jump down!" : "Ready! ❤️") : (position === 'left' ? speech.left : speech.right)}</span>
            <div className="bubble-tail"></div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="canvas-and-eyes-wrapper">
        <div className="three-canvas-container" ref={mountRef} />
        
        {/* Cute Animated Googly Eyes Overlay */}
        <div className="mascot-face">
          <div className="mascot-eye left">
            <div className="pupil"></div>
          </div>
          <div className="mascot-eye right">
            <div className="pupil"></div>
          </div>
        </div>
      </div>

      <div className="friendly-action-pill">
        {scrollProgress > 0.85 ? (
          <>
            <span className="action-text">Back to Top 🚀</span>
            <ArrowUp size={14} className="action-icon" />
          </>
        ) : (
          <>
            <span className="action-text">Let's Explore 💛</span>
            <ChevronDown size={14} className="action-icon" />
          </>
        )}
      </div>
    </motion.div>
  );
}
