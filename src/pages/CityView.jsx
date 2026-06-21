import React, { useState, useRef, Suspense, useEffect } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerspectiveCamera, OrbitControls, Sky, Environment, useGLTF, useAnimations, useTexture, BakeShadows } from '@react-three/drei';

import { Html } from '@react-three/drei';

const getEnvironmentSettings = (hour) => {
  // Keyframes for interpolation (hour, sky, fog, ambientColor, ambientInt, dirColor, dirInt, sunPos, moonPos, moonInt)
  const keyframes = [
    { hr: 0, sky: '#020617', fog: '#020617', ambientColor: '#1e1b4b', ambientInt: 0.18, dirColor: '#38bdf8', dirInt: 0.0, sunPos: [0, -30, 15], moonPos: [0, 30, -15], moonInt: 0.9 },
    { hr: 4.5, sky: '#020617', fog: '#020617', ambientColor: '#1e1b4b', ambientInt: 0.18, dirColor: '#38bdf8', dirInt: 0.0, sunPos: [0, -30, 15], moonPos: [0, 30, -15], moonInt: 0.9 },
    { hr: 5.8, sky: '#fed7aa', fog: '#fed7aa', ambientColor: '#c084fc', ambientInt: 0.5, dirColor: '#fde047', dirInt: 1.4, sunPos: [-28, 8, 10], moonPos: [28, -8, -10], moonInt: 0.0 },
    { hr: 12.0, sky: '#bae6fd', fog: '#bae6fd', ambientColor: '#e0f2fe', ambientInt: 0.8, dirColor: '#ffffff', dirInt: 2.0, sunPos: [0, 35, 5], moonPos: [0, -35, -5], moonInt: 0.0 },
    { hr: 18.0, sky: '#bae6fd', fog: '#bae6fd', ambientColor: '#e0f2fe', ambientInt: 0.8, dirColor: '#ffffff', dirInt: 2.0, sunPos: [25, 25, 5], moonPos: [-25, -25, -5], moonInt: 0.0 },
    { hr: 20.5, sky: '#fca5a5', fog: '#fca5a5', ambientColor: '#c084fc', ambientInt: 0.55, dirColor: '#f97316', dirInt: 1.5, sunPos: [28, 8, -10], moonPos: [-28, -8, 10], moonInt: 0.1 },
    { hr: 21.8, sky: '#020617', fog: '#020617', ambientColor: '#1e1b4b', ambientInt: 0.18, dirColor: '#38bdf8', dirInt: 0.0, sunPos: [0, -30, 15], moonPos: [0, 30, -15], moonInt: 0.9 },
    { hr: 24.0, sky: '#020617', fog: '#020617', ambientColor: '#1e1b4b', ambientInt: 0.18, dirColor: '#38bdf8', dirInt: 0.0, sunPos: [0, -30, 15], moonPos: [0, 30, -15], moonInt: 0.9 }
  ];
  
  let idx = 0;
  for (let i = 0; i < keyframes.length - 1; i++) {
    if (hour >= keyframes[i].hr && hour <= keyframes[i+1].hr) {
      idx = i;
      break;
    }
  }
  
  const k1 = keyframes[idx];
  const k2 = keyframes[idx+1];
  const t = (hour - k1.hr) / (k2.hr - k1.hr);
  
  const lerpColor = (c1, c2, t) => {
    const color1 = new THREE.Color(c1);
    const color2 = new THREE.Color(c2);
    return '#' + color1.lerp(color2, t).getHexString();
  };
  
  const lerpVal = (v1, v2, t) => v1 + t * (v2 - v1);
  const lerpPos = (p1, p2, t) => [
    lerpVal(p1[0], p2[0], t),
    lerpVal(p1[1], p2[1], t),
    lerpVal(p1[2], p2[2], t)
  ];

  return {
    sky: lerpColor(k1.sky, k2.sky, t),
    fog: lerpColor(k1.fog, k2.fog, t),
    ambientColor: lerpColor(k1.ambientColor, k2.ambientColor, t),
    ambientInt: lerpVal(k1.ambientInt, k2.ambientInt, t),
    dirColor: lerpColor(k1.dirColor, k2.dirColor, t),
    dirInt: lerpVal(k1.dirInt, k2.dirInt, t),
    sunPos: lerpPos(k1.sunPos, k2.sunPos, t),
    moonPos: lerpPos(k1.moonPos, k2.moonPos, t),
    moonInt: lerpVal(k1.moonInt, k2.moonInt, t),
    streetLightsOn: hour < 6.5 || hour > 19.5
  };
};

// Math-based circular loop solver for the outer road rectangle (R = 1.0 rounded corners)
const getLoopPositionAndRotation = (time, speed, offset) => {
  const L1 = 36;
  const A1 = Math.PI; // radius is 2, arc length is pi
  const L2 = 56;
  const A2 = Math.PI;
  const L3 = 36;
  const A3 = Math.PI;
  const L4 = 56;
  const A4 = Math.PI;

  const d0 = 0;
  const d1 = d0 + L1;
  const d2 = d1 + A1;
  const d3 = d2 + L2;
  const d4 = d3 + A2;
  const d5 = d4 + L3;
  const d6 = d5 + A3;
  const d7 = d6 + L4;
  const total = d7 + A4; // 196.56637

  const d = (time * speed + offset) % total;

  let x = 0, z = 0, rotationY = 0;

  if (d < d1) {
    // West straight going North (x = -24, z from -18 to 18)
    x = -24;
    z = -18 + (d - d0);
    rotationY = 0;
  } else if (d < d2) {
    // Turn 1 (Top-Left, from north to east)
    const t = (d - d1) / A1;
    const theta = Math.PI - t * (Math.PI / 2);
    x = -22 + 2.0 * Math.cos(theta);
    z = 18 + 2.0 * Math.sin(theta);
    rotationY = t * (Math.PI / 2);
  } else if (d < d3) {
    // North straight going East (z = 20, x from -22 to 34)
    x = -22 + (d - d2);
    z = 20;
    rotationY = Math.PI / 2;
  } else if (d < d4) {
    // Turn 2 (Top-Right, from east to south)
    const t = (d - d3) / A2;
    const theta = (Math.PI / 2) - t * (Math.PI / 2);
    x = 34 + 2.0 * Math.cos(theta);
    z = 18 + 2.0 * Math.sin(theta);
    rotationY = Math.PI / 2 + t * (Math.PI / 2);
  } else if (d < d5) {
    // East straight going South (x = 36, z from 18 to -18)
    x = 36;
    z = 18 - (d - d4);
    rotationY = Math.PI;
  } else if (d < d6) {
    // Turn 3 (Bottom-Right, from south to west)
    const t = (d - d5) / A3;
    const theta = 0 - t * (Math.PI / 2);
    x = 34 + 2.0 * Math.cos(theta);
    z = -18 + 2.0 * Math.sin(theta);
    rotationY = Math.PI + t * (Math.PI / 2);
  } else if (d < d7) {
    // South straight going West (z = -20, x from 34 to -22)
    x = 34 - (d - d6);
    z = -20;
    rotationY = 3 * Math.PI / 2;
  } else {
    // Turn 4 (Bottom-Left, from west to north)
    const t = (d - d7) / A4;
    const theta = (3 * Math.PI / 2) - t * (Math.PI / 2);
    x = -22 + 2.0 * Math.cos(theta);
    z = -18 + 2.0 * Math.sin(theta);
    rotationY = 3 * Math.PI / 2 + t * (Math.PI / 2);
  }

  return { x, z, rotationY };
};

// Read-only modular static road mesh with raycasting ignored
const GLTFRoad = ({ url, position, rotationY = 0 }) => {
  const { scene } = useGLTF(url);
  const { scale, offsetY } = React.useMemo(() => {
    if (!scene) return { scale: 1, offsetY: 0 };
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.z) || 1;
    const computedScale = 2.0 / maxDim; // Snap to 2x2 cell
    const lowestPoint = box.min.y * computedScale;
    return { scale: computedScale, offsetY: -lowestPoint };
  }, [scene, url]);

  const clone = React.useMemo(() => {
    const c = scene.clone();
    c.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = false; // Roads are flat, they don't cast shadows
        child.receiveShadow = true;
      }
    });
    return c;
  }, [scene]);

  return (
    <group position={[position[0], position[1] + offsetY, position[2]]} rotation={[0, rotationY, 0]} raycast={() => null}>
      <primitive object={clone} scale={[scale, scale, scale]} />
    </group>
  );
};

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, errorMsg: error.message || String(error) };
  }
  componentDidCatch(error, errorInfo) {
    console.error("3D Error caught:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <Html center>
          <div style={{ background: 'white', padding: 20, color: 'red', width: 300, borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.2)' }}>
            <h3>3D Error:</h3>
            <p>{this.state.errorMsg}</p>
          
          <div style={{ marginTop: 20, display: 'flex', gap: '10px' }}>
            <button 
              onClick={() => {
                const x = (Math.floor(Math.random() * 10) - 5) * 2;
                const z = (Math.floor(Math.random() * 10) - 5) * 2;
                useStore.getState().spawnLootChest([x, 0, z]);
              }}
              className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded-xl shadow-lg border-2 border-yellow-700 flex items-center gap-2 transition-transform active:scale-95"
            >
              🎁 Сбросить Сундук!
            </button>
            <button 
              onClick={() => {
                localStorage.removeItem('my-world-storage');
                window.location.reload();
              }}
              className="px-4 py-2 bg-red-500 hover:bg-red-400 text-white font-bold rounded-xl shadow-lg border-2 border-red-700 flex items-center gap-2 transition-transform active:scale-95"
            >
              🔄 Сбросить ГОРОД!
            </button>
          </div>
        </div>
        </Html>
      );
    }
    return this.props.children; 
  }
}

// Component to show either the model image (from image1/public/images) or fallback to emoji
const ItemThumbnail = ({ item, size = 40 }) => {
  const isRun1 = item.modelUrl && item.modelUrl.startsWith('/run1/');
  const defaultSrc = item.thumbnail || (isRun1 
    ? `${item.modelUrl.substring(0, item.modelUrl.lastIndexOf('/'))}/image1/${item.modelUrl.substring(item.modelUrl.lastIndexOf('/') + 1, item.modelUrl.lastIndexOf('.'))}.png`
    : `/images/${encodeURIComponent(item.name)}.webp`);

  const [imgSrc, setImgSrc] = useState(defaultSrc);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    setImgSrc(defaultSrc);
    setHasError(false);
    setRetryCount(0);
  }, [defaultSrc]);

  const handleError = () => {
    if (item.thumbnail || isRun1) {
      setHasError(true);
      return;
    }
    if (retryCount === 0) {
      const name = encodeURIComponent(item.name);
      setImgSrc(`/images/${name}.png`);
      setRetryCount(1);
    } else if (retryCount === 1) {
      const name = encodeURIComponent(item.name);
      setImgSrc(`/images/${name}.jpg`);
      setRetryCount(2);
    } else {
      setHasError(true);
    }
  };

  if (hasError) {
    return <span style={{ fontSize: `${size * 0.7}px`, lineHeight: 1 }}>{item.emoji || '🛣️'}</span>;
  }

  return (
    <img 
      src={imgSrc} 
      onError={handleError}
      alt={item.name}
      style={{ width: `${size}px`, height: `${size}px`, objectFit: 'contain' }}
    />
  );
};

// Dynamic 3D model component for placed buildings, vehicles, and props
const GLTFBuilding = ({ url, position, rotationY = 0, isSelected = false, onClick, opacity, isGhost = false }) => {
  const { scene, animations } = useGLTF(url);
  const { actions } = useAnimations(animations, scene);

  // Auto-calculate scale, vertical offset, and targetSize based on bounding box size
  const { scale, offsetY, targetSize } = React.useMemo(() => {
    if (!scene) return { scale: 1, offsetY: 0, targetSize: 1.5 };
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    box.getSize(size);

    // Determine category and target size
    const lowerUrl = url.toLowerCase();
    let targetSize = 1.5; // default medium size
    let maxDim = Math.max(size.x, size.y, size.z) || 1;
    
    if (lowerUrl.includes('road-roundabout')) {
      targetSize = 6.0; // Roundabout is massive (6x6)
      maxDim = Math.max(size.x, size.z) || 1;
    } else if (lowerUrl.includes('road') || lowerUrl.includes('tile') || lowerUrl.includes('bridge') || lowerUrl.includes('light-') || lowerUrl.includes('sign-')) {
      targetSize = 2.2; // Чуть больше стандарта (2.0), чтобы дорога казалась шире, но не ломалась
      maxDim = Math.max(size.x, size.z) || 1; // scale based on horizontal max dimension
    } else if (lowerUrl.includes('building') || lowerUrl.includes('pizza') || lowerUrl.includes('greenhouse')) {
      targetSize = 4.0; // Buildings are large (4x4)
      maxDim = Math.max(size.x, size.z) || 1;
    } else if (lowerUrl.includes('car') || lowerUrl.includes('suv') || lowerUrl.includes('van') || lowerUrl.includes('pickup') || lowerUrl.includes('police') || lowerUrl.includes('bus') || lowerUrl.includes('truck') || lowerUrl.includes('bicycle') || lowerUrl.includes('motorcycle')) {
      targetSize = 1.0; // Сделали машины чуть побольше (было 0.8)
    } else if (lowerUrl.includes('bench') || lowerUrl.includes('hydrant') || lowerUrl.includes('can') || lowerUrl.includes('pot') || lowerUrl.includes('sign') || lowerUrl.includes('light') || lowerUrl.includes('mailbox') || lowerUrl.includes('debris') || lowerUrl.includes('cone') || lowerUrl.includes('papers') || lowerUrl.includes('poster') || lowerUrl.includes('box') || lowerUrl.includes('exit') || lowerUrl.includes('hole') || lowerUrl.includes('line') || lowerUrl.includes('post-it')) {
      targetSize = 0.7; // Small props
    } else if (lowerUrl.includes('littlesttokyo')) {
      targetSize = 6.0; // The diorama is very large!
    }
    
    const computedScale = targetSize / maxDim;
    const lowestPoint = box.min.y * computedScale;
    return { scale: computedScale, offsetY: -lowestPoint, targetSize };
  }, [scene, url]);

  useEffect(() => {
    if (actions && Object.keys(actions).length > 0) {
      const actionName = Object.keys(actions)[0];
      if (actions[actionName]) actions[actionName].play();
    }
  }, [actions]);

  // Clone scene for multiple placements and apply opacity
  const clone = React.useMemo(() => {
    const c = scene.clone();
    c.traverse((child) => {
      if (child.isMesh) {
        // Only cast shadows for large objects (targetSize > 1.8), avoiding shadow overload for bushes/flowers
        child.castShadow = targetSize >= 1.8 && !url.toLowerCase().includes('road');
        child.receiveShadow = true;
        if (opacity !== undefined) {
          child.material = child.material.clone();
          child.material.transparent = true;
          child.material.opacity = opacity;
        }
      }
    });
    return c;
  }, [scene, opacity, targetSize, url]);

  return (
    <group 
      position={[position[0], position[1] + offsetY, position[2]]}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        if (onClick) onClick();
      }}
    >
      <primitive object={clone} scale={[scale, scale, scale]} />

      {/* Invisible Click Hitbox Mesh to guarantee easy clicking on flat items like roads */}
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[targetSize, 0.3, targetSize]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Selected Indicator Ring (Dynamically Sized to outline model) */}
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <ringGeometry args={[targetSize * 0.5 + 0.05, targetSize * 0.5 + 0.2, 32]} />
          <meshBasicMaterial color="#6366f1" side={THREE.DoubleSide} transparent opacity={0.8} />
        </mesh>
      )}
    </group>
  );
};

const isDrivableRoad = (b) => {
  if (b.type !== 'road') return false;
  const id = b.originalInventoryId || b.id;
  if (id.includes('light') || id.includes('barrier') || id.includes('cone')) {
    return false;
  }
  return true;
};

// Animated Red Sports Car driving along the loop
// Custom hook to make vehicles dynamically follow the road network (random-walk road follower)
const useRoadFollower = (speed = 3.0, offsetY = 0.0, initialPos = null) => {
  const { city } = useStore();
  const ref = useRef();
  const stateRef = useRef({
    current: initialPos ? { x: initialPos[0], z: initialPos[2] } : null, // {x, z}
    target: null,  // {x, z}
    progress: 0,
    angle: 0,
    lastDir: { x: 0, z: 1 }
  });

  useFrame((state, delta) => {
    const roads = city.buildings.filter(isDrivableRoad);
    if (roads.length === 0) {
      if (ref.current) {
        // Hide car offscreen if there are no roads
        ref.current.position.set(0, -999, 0);
      }
      return;
    }

    const roadsMap = new Map();
    roads.forEach(r => {
      roadsMap.set(`${r.position[0]},${r.position[2]}`, r);
      // Map all subtiles for massive roundabouts so cars don't see dead ends!
      if (r.originalInventoryId === 'road_roundabout' || (r.modelUrl && r.modelUrl.includes('road-roundabout'))) {
        const offsets = [-2, 0, 2];
        offsets.forEach(dx => {
          offsets.forEach(dz => {
            roadsMap.set(`${r.position[0] + dx},${r.position[2] + dz}`, r);
          });
        });
      }
    });
    const s = stateRef.current;

    // Helper to check if a key exists
    const hasRoad = (x, z) => roadsMap.has(`${x},${z}`);

    // If car is lost, road is deleted, OR target is uninitialized
    const currentKey = s.current ? `${s.current.x},${s.current.z}` : '';
    const targetKey = s.target ? `${s.target.x},${s.target.z}` : '';
    if (!s.current || !roadsMap.has(currentKey) || !s.target || !roadsMap.has(targetKey)) {
      if (!s.current || !roadsMap.has(currentKey)) {
        // Only pick a random road if we don't already have a valid current road
        const startRoad = roads[Math.floor(Math.random() * roads.length)];
        s.current = { x: startRoad.position[0], z: startRoad.position[2] };
      }
      s.progress = 0;
      
      // Find initial direction from current road
      const dirs = [
        { x: 2, z: 0 }, { x: -2, z: 0 }, { x: 0, z: 2 }, { x: 0, z: -2 }
      ];
      const validDirs = dirs.filter(d => hasRoad(s.current.x + d.x, s.current.z + d.z));
      if (validDirs.length > 0) {
        const d = validDirs[Math.floor(Math.random() * validDirs.length)];
        s.target = { x: s.current.x + d.x, z: s.current.z + d.z };
        s.lastDir = { x: d.x / 2, z: d.z / 2 };
        s.angle = Math.atan2(d.x, d.z);
      } else {
        s.target = { ...s.current };
        s.lastDir = { x: 0, z: 1 };
      }
    }

    // Move along path
    if (s.current && s.target) {
      const dx = s.target.x - s.current.x;
      const dz = s.target.z - s.current.z;
      const distance = Math.hypot(dx, dz);
      
      if (distance > 0) {
        // progress step based on distance and delta
        s.progress += (delta * speed) / distance;
        
        if (s.progress >= 1.0) {
          s.progress -= 1.0;
          s.current = { ...s.target };
          
          // Find next target
          const dirs = [
            { x: 2, z: 0 }, { x: -2, z: 0 }, { x: 0, z: 2 }, { x: 0, z: -2 }
          ];
          // Get all valid roads around current position
          const neighbors = dirs
            .filter(d => hasRoad(s.current.x + d.x, s.current.z + d.z))
            .map(d => ({ x: s.current.x + d.x, z: s.current.z + d.z, dir: { x: d.x / 2, z: d.z / 2 } }));
          
          if (neighbors.length > 0) {
            // Avoid U-turns (opposite of lastDir)
            const forwardNeighbors = neighbors.filter(n => !(n.dir.x === -s.lastDir.x && n.dir.z === -s.lastDir.z));
            
            let next;
            if (forwardNeighbors.length > 0) {
              // Try to go straight if possible
              const currentRoad = roadsMap.get(`${s.current.x},${s.current.z}`);
              const isRoundabout = currentRoad && (currentRoad.originalInventoryId === 'road_roundabout' || (currentRoad.modelUrl && currentRoad.modelUrl.includes('road-roundabout')));
              const straightChance = isRoundabout ? 1.0 : 0.5; // 100% straight on roundabouts to avoid weaving, 50% random turns on normal roads
              
              const straightNeighbor = forwardNeighbors.find(n => n.dir.x === s.lastDir.x && n.dir.z === s.lastDir.z);
              if (straightNeighbor && Math.random() < straightChance) {
                next = straightNeighbor;
              } else {
                next = forwardNeighbors[Math.floor(Math.random() * forwardNeighbors.length)];
              }
            } else {
              // Dead end: must reverse
              next = neighbors[0];
            }
            
            s.target = { x: next.x, z: next.z };
            s.lastDir = next.dir;
          } else {
            // Stranded
            s.target = { ...s.current };
          }
        }
      } else {
        // s.current === s.target, try to find a target again
        s.progress = 0;
        const dirs = [
          { x: 2, z: 0 }, { x: -2, z: 0 }, { x: 0, z: 2 }, { x: 0, z: -2 }
        ];
        const valid = dirs
          .filter(d => hasRoad(s.current.x + d.x, s.current.z + d.z))
          .map(d => ({ x: s.current.x + d.x, z: s.current.z + d.z, dir: { x: d.x / 2, z: d.z / 2 } }));
        if (valid.length > 0) {
          const next = valid[Math.floor(Math.random() * valid.length)];
          s.target = { x: next.x, z: next.z };
          s.lastDir = next.dir;
        }
      }

      // Compute current position
      const px = s.current.x + s.progress * (s.target.x - s.current.x);
      const pz = s.current.z + s.progress * (s.target.z - s.current.z);
      
      // Interpolate rotation angle smoothly
      const targetAngle = Math.atan2(s.target.x - s.current.x, s.target.z - s.current.z);
      
      // Handle wrap around for smooth rotation interpolation
      let diff = targetAngle - s.angle;
      while (diff < -Math.PI) diff += Math.PI * 2;
      while (diff > Math.PI) diff -= Math.PI * 2;
      s.angle += diff * 0.12; // Lerp factor

      if (ref.current) {
        ref.current.position.set(px, 0.05 + offsetY, pz);
        ref.current.rotation.set(0, s.angle, 0);
      }
    }
  });

  return ref;
};

// Animated Red Sports Car driving along the loop
const AnimatedCar = () => {
  const { scene } = useGLTF('/models/car_model.glb');
  
  const { scale, offsetY } = React.useMemo(() => {
    if (!scene) return { scale: 1, offsetY: 0 };
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const targetSize = 1.0; // Увеличен с 0.8 до 1.0
    const computedScale = targetSize / maxDim;
    const lowestPoint = box.min.y * computedScale;
    return { scale: computedScale, offsetY: -lowestPoint };
  }, [scene]);

  const clone = React.useMemo(() => {
    const c = scene.clone();
    c.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return c;
  }, [scene]);

  const ref = useRoadFollower(4.5, offsetY);

  return <primitive ref={ref} object={clone} scale={[scale, scale, scale]} raycast={() => null} />;
};

// Animated Police Car driving along the loop
const AnimatedPoliceCar = () => {
  const { scene } = useGLTF('/models/car_model.glb');
  
  const { scale, offsetY } = React.useMemo(() => {
    if (!scene) return { scale: 1, offsetY: 0 };
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const targetSize = 1.0; // Увеличен с 0.8 до 1.0
    const computedScale = targetSize / maxDim;
    const lowestPoint = box.min.y * computedScale;
    return { scale: computedScale, offsetY: -lowestPoint };
  }, [scene]);

  const clone = React.useMemo(() => {
    const c = scene.clone();
    c.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          child.material = child.material.clone();
          child.material.color.set('#1d4ed8'); // blue
        }
      }
    });
    return c;
  }, [scene]);

  const ref = useRoadFollower(4.8, offsetY);

  return <primitive ref={ref} object={clone} scale={[scale, scale, scale]} raycast={() => null} />;
};

// Animated Taxi driving along the loop
const AnimatedHorizontalCar = () => {
  const { scene } = useGLTF('/models/car_model.glb');
  
  const { scale, offsetY } = React.useMemo(() => {
    if (!scene) return { scale: 1, offsetY: 0 };
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const targetSize = 1.0; // Увеличен с 0.8 до 1.0
    const computedScale = targetSize / maxDim;
    const lowestPoint = box.min.y * computedScale;
    return { scale: computedScale, offsetY: -lowestPoint };
  }, [scene]);

  const clone = React.useMemo(() => {
    const c = scene.clone();
    c.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          child.material = child.material.clone();
          child.material.color.set('#eab308'); // yellow
        }
      }
    });
    return c;
  }, [scene]);

  const ref = useRoadFollower(3.5, offsetY);

  return <primitive ref={ref} object={clone} scale={[scale, scale, scale]} raycast={() => null} />;
};

// Animated White Delivery Truck driving along the loop
const AnimatedHorizontalTruck = () => {
  const { scene } = useGLTF('/models/car_model.glb');
  
  const { scale, offsetY } = React.useMemo(() => {
    if (!scene) return { scale: 1, offsetY: 0 };
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const targetSize = 1.1; // Грузовик чуть больше (1.1 вместо 1.0)
    const computedScale = targetSize / maxDim;
    const lowestPoint = box.min.y * computedScale;
    return { scale: computedScale, offsetY: -lowestPoint };
  }, [scene]);

  const clone = React.useMemo(() => {
    const c = scene.clone();
    c.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          child.material = child.material.clone();
          child.material.color.set('#f8fafc'); // white
        }
      }
    });
    return c;
  }, [scene]);

  const ref = useRoadFollower(3.0, offsetY);

  return <primitive ref={ref} object={clone} scale={[scale, scale, scale]} raycast={() => null} />;
};

// Helper function to create realistic curved and tapered 3D grass geometry
const createGrassGeometry = () => {
  const geom = new THREE.BufferGeometry();
  const w = 0.05;
  const h = 0.45;
  
  // Curved and tapered blade of grass:
  // Row 0 (bottom): [-w/2, 0, 0], [w/2, 0, 0]
  // Row 1 (middle): [-w/3.5, h/2, 0.02], [w/3.5, h/2, 0.02] (tapered & slightly curved)
  // Row 2 (top tip): [0, h, 0.08] (fully tapered tip & curved)
  
  const vertices = new Float32Array([
    // Blade 1 (Z-curve)
    // Bottom
    -w/2, 0, 0,
     w/2, 0, 0,
    // Middle
    -w/3.5, h/2, 0.02,
     w/3.5, h/2, 0.02,
    // Top Tip
     0, h, 0.08,
     
    // Blade 2 (X-curve, rotated 90 degrees around Y)
    // Bottom
    0, 0, -w/2,
    0, 0,  w/2,
    // Middle
    0.02, h/2, -w/3.5,
    0.02, h/2,  w/3.5,
    // Top Tip
    0.08, h, 0
  ]);
  
  const indices = new Uint16Array([
    // Blade 1
    0, 1, 2,
    2, 1, 3,
    2, 3, 4,
    
    // Blade 2
    5, 6, 7,
    7, 6, 8,
    7, 8, 9
  ]);
  
  const uvs = new Float32Array([
    // Blade 1
    0.0, 0.0,
    1.0, 0.0,
    0.15, 0.5,
    0.85, 0.5,
    0.5, 1.0,
    
    // Blade 2
    0.0, 0.0,
    1.0, 0.0,
    0.15, 0.5,
    0.85, 0.5,
    0.5, 1.0,
  ]);
  
  // Height color gradient: bright lush-green base, vibrant lime-green top
  const colors = new Float32Array([
    // Blade 1
    0.28, 0.65, 0.12,
    0.28, 0.65, 0.12,
    0.45, 0.82, 0.16,
    0.45, 0.82, 0.16,
    0.65, 0.95, 0.20,
    
    // Blade 2
    0.28, 0.65, 0.12,
    0.28, 0.65, 0.12,
    0.45, 0.82, 0.16,
    0.45, 0.82, 0.16,
    0.65, 0.95, 0.20,
  ]);
  
  geom.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geom.setIndex(new THREE.BufferAttribute(indices, 1));
  geom.computeVertexNormals();
  
  return geom;
};

// 3D Swaying Grass component with realistic curved blades and texture mapping
const InstancedGrass = ({ count = 8000 }) => {
  const meshRef = useRef();
  const tempObject = new THREE.Object3D();
  const geom = React.useMemo(() => createGrassGeometry(), []);
  
  const grassTexture = useTexture('/models/grass.jpg');
  grassTexture.wrapS = grassTexture.wrapT = THREE.RepeatWrapping;

  useEffect(() => {
    if (!meshRef.current) return;
    
    const grassPositions = [];
    const clusterCount = 400;
    const bladesPerCluster = 24;
    
    const isRoadOrRiver = (x, z) => {
      // Avoid vertical roads x = -24 ([-26.5, -21.5]), x = 0 ([-2.5, 2.5]), x = 36 ([33.5, 38.5])
      const isOnVerticalRoad = (x >= -26.5 && x <= -21.5) || (x >= -2.5 && x <= 2.5) || (x >= 33.5 && x <= 38.5);
      // Avoid horizontal roads z = -20 ([-22.5, -17.5]), z = 20 ([17.5, 22.5])
      const isOnHorizontalRoad = (z >= -22.5 && z <= -17.5) || (z >= 17.5 && z <= 22.5);
      // Avoid river x = 24 ([20.5, 27.5])
      const isOnRiver = x >= 20.5 && x <= 27.5;
      return isOnVerticalRoad || isOnHorizontalRoad || isOnRiver;
    };

    for (let c = 0; c < clusterCount; c++) {
      let cx = (Math.random() - 0.5) * 290;
      let cz = (Math.random() - 0.5) * 290;
      while (isRoadOrRiver(cx, cz)) {
        cx = (Math.random() - 0.5) * 290;
        cz = (Math.random() - 0.5) * 290;
      }
      
      for (let b = 0; b < bladesPerCluster; b++) {
        const r = Math.random() * 2.5;
        const theta = Math.random() * Math.PI * 2;
        const x = cx + r * Math.cos(theta);
        const z = cz + r * Math.sin(theta);
        
        if (Math.abs(x) < 147 && Math.abs(z) < 147 && !isRoadOrRiver(x, z)) {
          grassPositions.push({ x, z });
        }
      }
    }
    
    const totalCount = Math.min(count, grassPositions.length);
    for (let i = 0; i < totalCount; i++) {
      const pos = grassPositions[i];
      tempObject.position.set(pos.x, 0.01, pos.z);
      tempObject.rotation.set(
        (Math.random() - 0.5) * 0.15,
        Math.random() * Math.PI,
        (Math.random() - 0.5) * 0.15
      );
      const scale = 0.8 + Math.random() * 0.65;
      tempObject.scale.set(scale, scale, scale);
      tempObject.updateMatrix();
      meshRef.current.setMatrixAt(i, tempObject.matrix);
    }
    
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [count]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const mesh = meshRef.current;
    if (mesh) {
      const matrix = new THREE.Matrix4();
      const position = new THREE.Vector3();
      const rotation = new THREE.Quaternion();
      const scale = new THREE.Vector3();

      for (let i = 0; i < count; i++) {
        mesh.getMatrixAt(i, matrix);
        matrix.decompose(position, rotation, scale);

        // Wind sway - rotates around the base since base vertices are at y = 0
        const sway = Math.sin(time * 1.8 + position.x * 0.25 + position.z * 0.25) * 0.07;
        const euler = new THREE.Euler(sway, 0, sway);
        const swayQuat = new THREE.Quaternion().setFromEuler(euler);

        // Retain initial random Y rotation
        const baseRotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, (position.x + position.z) * 10, 0));
        baseRotation.multiply(swayQuat);

        tempObject.position.copy(position);
        tempObject.rotation.setFromQuaternion(baseRotation);
        tempObject.scale.copy(scale);
        tempObject.updateMatrix();
        mesh.setMatrixAt(i, tempObject.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[geom, null, count]} castShadow receiveShadow raycast={() => null}>
      <meshStandardMaterial map={grassTexture} vertexColors roughness={0.8} side={THREE.DoubleSide} />
    </instancedMesh>
  );
};

// Vast flat textured high-quality grass field fading into horizon
const Landscape = ({ buildMode }) => {
  const grassTexture = useTexture('/models/grass.jpg');
  grassTexture.wrapS = grassTexture.wrapT = THREE.RepeatWrapping;
  grassTexture.repeat.set(200, 200);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow raycast={() => null}>
      <planeGeometry args={[800, 800]} />
      <meshStandardMaterial map={grassTexture} color={buildMode ? "#86efac" : "#4ade80"} roughness={0.9} />
    </mesh>
  );
};

import { useStore, getItemPrice } from '../store/useStore';
import { useTranslation } from 'react-i18next';
import { Hammer, X } from 'lucide-react';

const Resident = () => {
  const ref = useRef();
  const { scene, animations } = useGLTF('/models/CesiumMan.glb');
  const { actions } = useAnimations(animations, ref);

  useEffect(() => {
    if (actions && Object.keys(actions).length > 0) {
      const walkAction = actions['Walk'] || Object.values(actions)[0];
      if (walkAction) walkAction.play();
    }
  }, [actions]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    ref.current.position.x = Math.sin(time * 0.2) * 5;
    ref.current.position.z = Math.cos(time * 0.2) * 5;
    ref.current.rotation.y = Math.atan2(Math.cos(time * 0.2), -Math.sin(time * 0.2));
  });

  return <primitive ref={ref} object={scene} scale={[1.5, 1.5, 1.5]} position={[0, 0, 0]} castShadow raycast={() => null} />;
};

// Beautiful Arched Stone Bridge spanning the canal
const StoneBridge = ({ position }) => {
  return (
    <group position={position} raycast={() => null}>
      {/* Bridge Deck */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 0.12, 2.4]} />
        <meshStandardMaterial color="#8e8a87" roughness={0.8} />
      </mesh>
      {/* Left Railing */}
      <mesh position={[0, 0.3, -1.1]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 0.3, 0.12]} />
        <meshStandardMaterial color="#78716c" roughness={0.8} />
      </mesh>
      {/* Right Railing */}
      <mesh position={[0, 0.3, 1.1]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 0.3, 0.12]} />
        <meshStandardMaterial color="#78716c" roughness={0.8} />
      </mesh>
      {/* Support pillars on banks */}
      <mesh position={[-2.9, -0.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.5, 0.18, 2.4]} />
        <meshStandardMaterial color="#57534e" roughness={0.8} />
      </mesh>
      <mesh position={[2.9, -0.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.5, 0.18, 2.4]} />
        <meshStandardMaterial color="#57534e" roughness={0.8} />
      </mesh>
    </group>
  );
};

// Beautiful concrete Road Bridge spanning the canal at the horizontal streets
const RoadBridge = ({ position }) => {
  return (
    <group position={position}>
      {/* Bridge concrete deck */}
      <mesh position={[0, 0.018, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 0.06, 4.0]} />
        <meshStandardMaterial color="#3f3f46" roughness={0.9} />
      </mesh>
      
      {/* Top Stone Wall / Railing */}
      <mesh position={[0, 0.22, 2.05]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 0.35, 0.12]} />
        <meshStandardMaterial color="#6b7280" roughness={0.8} />
      </mesh>
      {/* Bottom Stone Wall / Railing */}
      <mesh position={[0, 0.22, -2.05]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 0.35, 0.12]} />
        <meshStandardMaterial color="#6b7280" roughness={0.8} />
      </mesh>
      
      {/* Sidewalks on bridge */}
      <mesh position={[0, 0.03, 1.85]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 0.04, 0.2]} />
        <meshStandardMaterial color="#71717a" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.03, -1.85]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 0.04, 0.2]} />
        <meshStandardMaterial color="#71717a" roughness={0.8} />
      </mesh>
    </group>
  );
};

// High-fidelity physical River Canal with real flow waves and ripples
const Canal = () => {
  const waterRef = useRef();
  
  useFrame((state) => {
    if (waterRef.current && waterRef.current.material.uniforms) {
      waterRef.current.material.uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  const waterMaterial = React.useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColorWater: { value: new THREE.Color('#0f766e') }, // beautiful dark teal
        uColorFoam: { value: new THREE.Color('#2dd4bf') }   // bright turquoise foam
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vPosition;
        uniform float uTime;
        
        void main() {
          vUv = uv;
          vec3 pos = position;
          // Subtly wave the surface in 3D
          float waveX = sin(pos.x * 2.0 + uTime * 2.2) * 0.02;
          float waveY = cos(pos.y * 1.5 + uTime * 1.6) * 0.015;
          pos.z += waveX + waveY;
          vPosition = pos;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        varying vec3 vPosition;
        uniform float uTime;
        uniform vec3 uColorWater;
        uniform vec3 uColorFoam;
        
        void main() {
          float flow = uTime * 0.5;
          
          // Animate coordinate mapping along length
          vec2 uv1 = vec2(vUv.x * 12.0, vUv.y * 45.0 - flow * 3.0);
          vec2 uv2 = vec2(vUv.x * 18.0 - flow * 0.5, vUv.y * 65.0 - flow * 4.5);
          
          float n1 = sin(uv1.x + sin(uv1.y)) * 0.5 + 0.5;
          float n2 = cos(uv2.x - cos(uv2.y)) * 0.5 + 0.5;
          float foamLine = mix(n1, n2, 0.4);
          
          // Blend deep water and bright foam
          vec3 finalColor = mix(uColorWater, uColorFoam, pow(foamLine, 3.5) * 0.45);
          
          // Fake reflection highlight
          vec3 sunDir = normalize(vec3(0.5, 0.8, 0.3));
          vec3 normal = vec3(
            sin(vUv.y * 40.0 - flow * 5.0) * 0.05,
            cos(vUv.x * 40.0) * 0.05,
            1.0
          );
          normal = normalize(normal);
          float spec = pow(max(dot(normal, sunDir), 0.0), 32.0) * 0.75;
          
          gl_FragColor = vec4(finalColor + vec3(spec), 0.88);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide
    });
  }, []);

  return (
    <group raycast={() => null}>
      {/* Water Plane (recessed inside the canal, aligned to x = 24, length 300) */}
      <mesh ref={waterRef} rotation={[-Math.PI / 2, 0, 0]} position={[24, 0.05, 0]} receiveShadow raycast={() => null}>
        <planeGeometry args={[5.6, 300, 16, 150]} />
        <primitive object={waterMaterial} attach="material" />
      </mesh>

      {/* Left Concrete Bank */}
      <mesh position={[21.0, 0.1, 0]} castShadow receiveShadow raycast={() => null}>
        <boxGeometry args={[0.4, 0.24, 300]} />
        <meshStandardMaterial color="#78716c" roughness={0.8} />
      </mesh>

      {/* Right Concrete Bank */}
      <mesh position={[27.0, 0.1, 0]} castShadow receiveShadow raycast={() => null}>
        <boxGeometry args={[0.4, 0.24, 300]} />
        <meshStandardMaterial color="#78716c" roughness={0.8} />
      </mesh>

      {/* Canal Bed (underwater floor) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[24, 0.005, 0]} receiveShadow raycast={() => null}>
        <planeGeometry args={[5.6, 300]} />
        <meshStandardMaterial color="#3e3a35" roughness={1.0} />
      </mesh>

      {/* Arched Footbridges across the canal (shifted to make space for road bridges at z = -20, 20) */}
      <StoneBridge position={[24, 0.12, -35]} />
      <StoneBridge position={[24, 0.12, 0]} />
      <StoneBridge position={[24, 0.12, 35]} />
    </group>
  );
};

// Street lamp post with warm yellow Point Light glowing onto the street
const StreetLamp = ({ position, rotationY = 0, active = true }) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]} raycast={() => null}>
      {/* Lamp Pole */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.07, 3.0, 8]} />
        <meshStandardMaterial color="#1c1917" roughness={0.7} metalness={0.7} />
      </mesh>
      {/* Lamp Arm */}
      <mesh position={[0.2, 2.9, 0]} rotation={[0, 0, Math.PI / 6]}>
        <cylinderGeometry args={[0.02, 0.02, 0.7, 8]} />
        <meshStandardMaterial color="#1c1917" roughness={0.7} metalness={0.7} />
      </mesh>
      {/* Lamp Lantern */}
      <mesh position={[0.38, 2.7, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.07, 0.25, 6]} />
        <meshStandardMaterial color="#1c1917" roughness={0.7} metalness={0.7} />
      </mesh>
      {/* Glowing bulb */}
      <mesh position={[0.38, 2.55, 0]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshBasicMaterial color={active ? "#fef08a" : "#4b5563"} />
      </mesh>
      {/* Warm Point Light casting down */}
      {active && (
        <pointLight 
          position={[0.38, 2.4, 0]} 
          intensity={1.8} 
          distance={10} 
          color="#fef08a" 
        />
      )}
    </group>
  );
};

// Dynamic color-cycling Traffic Light component
const TrafficLight = ({ position, rotationY = 0 }) => {
  const [lightState, setLightState] = useState('green'); // 'red', 'yellow', 'green'
  
  useEffect(() => {
    const interval = setInterval(() => {
      setLightState((prev) => {
        if (prev === 'green') return 'yellow';
        if (prev === 'yellow') return 'red';
        return 'green';
      });
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  return (
    <group position={position} rotation={[0, rotationY, 0]} raycast={() => null}>
      {/* Pole */}
      <mesh position={[0, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.05, 2.2, 8]} />
        <meshStandardMaterial color="#2d2d30" roughness={0.6} />
      </mesh>
      {/* Light Box */}
      <mesh position={[0, 2.1, 0.06]} castShadow>
        <boxGeometry args={[0.2, 0.55, 0.16]} />
        <meshStandardMaterial color="#1a1a1c" roughness={0.7} />
      </mesh>
      {/* Visors */}
      <mesh position={[0, 2.28, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.04, 8, 1, true]} />
        <meshStandardMaterial color="#1a1a1c" />
      </mesh>
      <mesh position={[0, 2.1, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.04, 8, 1, true]} />
        <meshStandardMaterial color="#1a1a1c" />
      </mesh>
      <mesh position={[0, 1.92, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.04, 8, 1, true]} />
        <meshStandardMaterial color="#1a1a1c" />
      </mesh>

      {/* Red Light */}
      <mesh position={[0, 2.28, 0.14]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshBasicMaterial color={lightState === 'red' ? '#ef4444' : '#3f1a1a'} />
      </mesh>
      {/* Yellow Light */}
      <mesh position={[0, 2.1, 0.14]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshBasicMaterial color={lightState === 'yellow' ? '#f59e0b' : '#3f2a0b'} />
      </mesh>
      {/* Green Light */}
      <mesh position={[0, 1.92, 0.14]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshBasicMaterial color={lightState === 'green' ? '#10b981' : '#0a3f2a'} />
      </mesh>
    </group>
  );
};

// Modular roads layout (3 vertical streets, 2 horizontal streets) built from run1 models
const PavedRoad = ({ streetLightsOn = true }) => {
  return null; // All procedurally generated street lamps and traffic lights removed by user request
};


// GroundGrid renders the central buildable plane and grid helper (300x300)
const GroundGrid = ({ onGridClick, buildMode, onDeselect, onPointerMove }) => {
  const grassTexture = useTexture('/models/grass.jpg');
  grassTexture.wrapS = grassTexture.wrapT = THREE.RepeatWrapping;
  grassTexture.repeat.set(50, 50);

  const pointerDownRef = React.useRef({ x: 0, y: 0 });

  return (
    <group>
      {/* Flat central buildable grid (lush forest green color) */}
      <mesh 
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, 0, 0]} 
        receiveShadow
        onPointerDown={(e) => {
          pointerDownRef.current = { x: e.clientX, y: e.clientY };
        }}
        onClick={(e) => {
          // If we clicked on something else that is closer (like a building/road), do nothing
          if (e.intersections && e.intersections.length > 0 && e.intersections[0].object !== e.eventObject) return;

          e.stopPropagation();
          const dx = e.clientX - pointerDownRef.current.x;
          const dy = e.clientY - pointerDownRef.current.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance > 5) return; // Prevent accidental placement on pan/drag

          if (buildMode) {
            const x = Math.round(e.point.x / 2) * 2;
            const z = Math.round(e.point.z / 2) * 2;
            onGridClick([x, 0, z]);
          } else if (onDeselect) {
            onDeselect();
          }
        }}
        onPointerMove={(e) => {
          if (buildMode && onPointerMove) {
            e.stopPropagation();
            const x = Math.round(e.point.x / 2) * 2;
            const z = Math.round(e.point.z / 2) * 2;
            onPointerMove([x, 0, z]);
          }
        }}
      >
        <planeGeometry args={[300, 300]} />
        <meshStandardMaterial map={grassTexture} color={buildMode ? "#86efac" : "#4ade80"} roughness={0.95} />
        <gridHelper args={[300, 150, 0xffffff, 0xffffff]} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.01]} material-opacity={buildMode ? 0.8 : 0.0} material-transparent />
      </mesh>
    </group>
  );
};

// Drivable vehicle wrapper for inventory-placed cars
const DrivableUserVehicle = ({ b, isSelected, opacity, onClick }) => {
  // Randomize speed slightly, pass initial position so it starts driving right where placed
  const speed = React.useMemo(() => 3.0 + Math.random() * 2.0, []);
  const ref = useRoadFollower(speed, 0.02, b.position);
  return (
    <group ref={ref}>
      <GLTFBuilding 
        url={b.modelUrl} 
        position={[0, 0, 0]} // Position handled by parent group
        rotationY={0}        // Rotation handled by parent group pathfinding
        isSelected={isSelected}
        opacity={opacity}
        onClick={onClick}
      />
    </group>
  );
};


// --- RPG SYSTEM ---
const PlayerCharacter = () => {
  const player = useStore(state => state.player);
  const updatePlayerCharacter = useStore(state => state.updatePlayerCharacter);
  
  const { scene, animations } = useGLTF('/models/city1/Adventurer.glb');
  const { actions } = useAnimations(animations, scene);
  
  const speed = 8.0; // Sprint speed
  
  useFrame((state, delta) => {
    if (!actions) return;
    
    if (player.state === 'walking' && player.targetPosition) {
      const currentPos = new THREE.Vector3(player.position[0], 0, player.position[2]);
      const targetPos = new THREE.Vector3(player.targetPosition[0], 0, player.targetPosition[2]);
      
      const distance = currentPos.distanceTo(targetPos);
      if (distance < 0.2) {
         updatePlayerCharacter({ state: 'idle', position: [targetPos.x, 0, targetPos.z] });
         // Check if loot chest is here
         
      } else {
         const direction = targetPos.clone().sub(currentPos).normalize();
         const step = direction.multiplyScalar(speed * delta);
         const nextPos = currentPos.add(step);
         const angle = Math.atan2(direction.x, direction.z);
         
         updatePlayerCharacter({ position: [nextPos.x, 0, nextPos.z], rotation: angle });
         
         
         // Play walk animation
         const walk = actions['Walk'] || actions['Run'] || Object.values(actions)[0];
         if (walk) {
            Object.values(actions).forEach(a => { if (a !== walk) a.stop(); });
            walk.play();
         }
      }
    } else {
       // Idle
       const idle = actions['Idle'] || Object.values(actions)[0];
       if (idle) {
          Object.values(actions).forEach(a => { if (a !== idle) a.stop(); });
          idle.play();
       }
    }
  });

  const clone = React.useMemo(() => scene.clone(), [scene]);
  
  // Follow camera logic
  useFrame((state) => {
    // Optional: make camera follow player if you want a true RPG feel
    // But for now, we leave camera free so user can build
  });

  return (
    <group position={player.position} rotation={[0, player.rotation, 0]}>
       <primitive object={clone} scale={[1.5, 1.5, 1.5]} />
    </group>
  );
};

// --- END RPG SYSTEM ---

const CityView = () => {
  const { t } = useTranslation();

  const { 
    player,
    isNearChest,
    lootChest,
    city, 
    inventory, 
    placeBuilding,
    selectedPlacedBuildingId,
    isMovingBuilding,
    selectPlacedBuilding,
    rotatePlacedBuilding,
    movePlacedBuilding,
    deletePlacedBuilding,
    setMovingBuilding
  } = useStore();

  const [buildMode, setBuildMode] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [hoveredGridPos, setHoveredGridPos] = useState(null);
  const [previewRotation, setPreviewRotation] = useState(0);

  const selectedPlacedBuilding = city.buildings.find(b => b.id === selectedPlacedBuildingId);

  // Reset preview rotation when selected item changes
  useEffect(() => {
    setPreviewRotation(0);
  }, [selectedItem]);

  // Keyboard handler: press [R] to rotate preview or selected building
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'r' || e.key === 'R' || e.key === 'к' || e.key === 'К') {
        if (buildMode && selectedItem) {
          setPreviewRotation((prev) => (prev + Math.PI / 2) % (Math.PI * 2));
        } else if (selectedPlacedBuildingId) {
          rotatePlacedBuilding(selectedPlacedBuildingId);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [buildMode, selectedItem, selectedPlacedBuildingId, rotatePlacedBuilding]);

  // Time of Day state (decimal hours)
  const [timeOfDay, setTimeOfDay] = useState(12.0);
  
  useEffect(() => {
    const updateTime = () => {
      const date = new Date();
      const hours = date.getHours();
      const minutes = date.getMinutes();
      const seconds = date.getSeconds();
      setTimeOfDay(hours + minutes / 60 + seconds / 3600);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Compute environmental settings
  const envSettings = React.useMemo(() => getEnvironmentSettings(timeOfDay), [timeOfDay]);



  // Position validity check: no overlaps, not on road (including horizontal road), not on river
  const checkIsValidPosition = (pos) => {
    if (!pos) return false;
    const [x, y, z] = pos;
    // Check bounds (300x300, so bounds are -150 to 150)
    if (Math.abs(x) > 149 || Math.abs(z) > 149) return false;

    // River canal center is 24, width is 6. Range: [21, 27]
    const isOnRiver = x >= 21 && x <= 27;
    if (isOnRiver) return false;

    // Check overlaps with placed buildings
    const isOverlapping = city.buildings.some(b => {
      if (isMovingBuilding && b.id === selectedPlacedBuildingId) return false;
      return b.position[0] === x && b.position[2] === z;
    });

    const isVehiclePlacement = (buildMode && selectedItem?.type === 'vehicle') || 
                               (isMovingBuilding && city.buildings.find(b => b.id === selectedPlacedBuildingId)?.type === 'vehicle');
                               
    if (isVehiclePlacement) {
      // Vehicles must be placed exactly on a drivable road tile!
      const roadUnderneath = city.buildings.find(r => 
        r.position[0] === x && r.position[2] === z && isDrivableRoad(r)
      );
      if (!roadUnderneath) return false;
      return true; // Vehicles overlap roads, that's fine!
    }

    // If we are in build mode, we CAN overlap (replace) an existing road or building!
    if (buildMode && selectedItem) {
      return true; // We can replace it!
    }

    return !isOverlapping;
  };

  const isValidPosition = checkIsValidPosition(hoveredGridPos);

  const handleGridClick = (position) => {
    if (isMovingBuilding && selectedPlacedBuildingId) {
      if (checkIsValidPosition(position)) {
        movePlacedBuilding(selectedPlacedBuildingId, position);
        setHoveredGridPos(null);
      }
    } else if (buildMode && selectedItem) {
      if (checkIsValidPosition(position)) {
        const overlapping = city.buildings.find(b => b.position[0] === position[0] && b.position[2] === position[2]);
        if (overlapping && selectedItem.type !== 'vehicle') {
          deletePlacedBuilding(overlapping.id);
        }
        placeBuilding(selectedItem.id, position, previewRotation);
        setSelectedItem(null);
        setBuildMode(false);
        setHoveredGridPos(null);
      }
    } else {
      // Walk command
      useStore.getState().setPlayerTarget(position);
    }
  };


  // Filter inventory items by category tab
  const filteredInventory = inventory.filter(item => {
    if (activeCategory === 'all') return true;
    return item.type === activeCategory;
  });

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ width: '100%', height: '100%', position: 'relative' }}
    >
      <Canvas shadows>
        <BakeShadows />
        {/* Sky Color dynamically matched to Time of Day */}
        <color attach="background" args={[envSettings.sky]} />
        {/* Fog color and distance dynamically matched to Time of Day */}
        <fog attach="fog" args={[envSettings.fog, 80, 450]} />
        
        <PerspectiveCamera makeDefault position={[36, 26, 36]} fov={45} near={0.1} far={1000} />
        <OrbitControls 
          enablePan={true} 
          enableZoom={true} 
          enableRotate={true} 
          maxPolarAngle={Math.PI / 2.05} 
          minPolarAngle={Math.PI / 6} 
          minDistance={5}
          maxDistance={400}
        />
        
        {/* Dynamic ambient fill light */}
        <ambientLight intensity={envSettings.ambientInt} color={envSettings.ambientColor} />
        
        {/* Sun Directional Light */}
        <directionalLight 
          position={envSettings.sunPos} 
          intensity={envSettings.dirInt} 
          color={envSettings.dirColor} 
          castShadow 
          shadow-mapSize={[2048, 2048]} 
        />

        {/* Moon Directional Light (active at night) */}
        {envSettings.moonInt > 0 && (
          <directionalLight 
            position={envSettings.moonPos} 
            intensity={envSettings.moonInt} 
            color="#38bdf8" 
            castShadow 
            shadow-mapSize={[1024, 1024]} 
          />
        )}

        <Environment preset="sunset" />
        <Sky sunPosition={envSettings.sunPos} />

        <ErrorBoundary fallback={
          <mesh position={[0, 1, 0]}>
            <boxGeometry args={[2, 2, 2]} />
            <meshStandardMaterial color="red" />
          </mesh>
        }>
          <Suspense fallback={null}>
            <GroundGrid 
              onGridClick={handleGridClick} 
              buildMode={buildMode || isMovingBuilding} 
              onDeselect={() => {
                if (selectedPlacedBuildingId && !isMovingBuilding) {
                  selectPlacedBuilding(null);
                }
              }}
              onPointerMove={(pos) => {
                setHoveredGridPos(pos);
              }}
            />
            
            {/* Vast Flat Landscape */}
            <Landscape buildMode={buildMode || isMovingBuilding} />

            {/* Recessed Canal, Bridges & Water Flow */}
            <Canal />

            {/* Paved Cobblestone Crossroads & Curbs & Street Lamps & Traffic Lights */}
            <PavedRoad streetLightsOn={envSettings.streetLightsOn} />

            {/* 3D Swaying Grass field */}
            <InstancedGrass />

            {/* Render Resident */}
            {/* Resident removed */}

            {/* RPG System */}
            <PlayerCharacter />
            

            {/* Render Traffic (4 animated cars) */}
            <AnimatedCar />
            <AnimatedPoliceCar />
            <AnimatedHorizontalCar />
            <AnimatedHorizontalTruck />

            {/* 3D Placement Preview / Ghost Model */}
            {(buildMode && selectedItem && hoveredGridPos) && (
              <GLTFBuilding 
                url={selectedItem.modelUrl} 
                position={hoveredGridPos} 
                rotationY={previewRotation} 
                opacity={0.6}
                isGhost={true}
                onClick={() => {
                  if (hoveredGridPos) handleGridClick(hoveredGridPos);
                }}
              />
            )}

            {/* 3D Movement Preview / Ghost Model */}
            {(isMovingBuilding && selectedPlacedBuilding && hoveredGridPos) && (
              <GLTFBuilding 
                url={selectedPlacedBuilding.modelUrl} 
                position={hoveredGridPos} 
                rotationY={selectedPlacedBuilding.rotationY || 0} 
                opacity={0.6}
                isGhost={true}
                onClick={() => {
                  if (hoveredGridPos) handleGridClick(hoveredGridPos);
                }}
              />
            )}

            {/* Glowing 3D holographic box cell placement validity indicator */}
            {((buildMode && selectedItem) || (isMovingBuilding && selectedPlacedBuilding)) && hoveredGridPos && (
              <group position={[hoveredGridPos[0], 0.05, hoveredGridPos[2]]}>
                <mesh castShadow={false} receiveShadow={false}>
                  <boxGeometry args={[1.95, 0.12, 1.95]} />
                  <meshBasicMaterial color={isValidPosition ? "#10b981" : "#ef4444"} transparent opacity={0.35} />
                </mesh>
                <mesh castShadow={false} receiveShadow={false}>
                  <boxGeometry args={[1.95, 0.12, 1.95]} />
                  <meshBasicMaterial color={isValidPosition ? "#10b981" : "#ef4444"} wireframe transparent opacity={0.7} />
                </mesh>
              </group>
            )}

            {/* Render Placed Buildings */}
            {city.buildings.map((b) => {
              const isSelected = selectedPlacedBuildingId === b.id;
              const opacity = isMovingBuilding && isSelected ? 0.0 : undefined;
              const onClick = () => {
                if (!buildMode && !isMovingBuilding) {
                  if (isSelected) {
                    rotatePlacedBuilding(b.id);
                  } else {
                    selectPlacedBuilding(b.id);
                  }
                } else if (buildMode && selectedItem) {
                  const targetPos = [b.position[0], 0, b.position[2]];
                  if (!checkIsValidPosition(targetPos)) return; // Prevent illegal placement
                  
                  if (selectedItem.type === 'vehicle') {
                    // Place vehicle ON the road, do NOT delete the road
                    placeBuilding(selectedItem.id, targetPos, previewRotation);
                  } else {
                    // Clicked on a building in build mode! Replace it!
                    deletePlacedBuilding(b.id);
                    placeBuilding(selectedItem.id, targetPos, previewRotation);
                  }
                  setSelectedItem(null);
                  setBuildMode(false);
                  setHoveredGridPos(null);
                }
              };

              if (b.type === 'vehicle') {
                return <DrivableUserVehicle key={b.id} b={b} isSelected={isSelected} opacity={opacity} onClick={onClick} />;
              }
              return (
                <GLTFBuilding 
                  key={b.id} 
                  url={b.modelUrl} 
                  position={b.position} 
                  rotationY={b.rotationY || 0}
                  isSelected={isSelected}
                  opacity={opacity}
                  onClick={onClick}
                />
              );
            })}
          </Suspense>
        </ErrorBoundary>
      </Canvas>
      
      {/* City Stats Overlay */}
      <div className="glass" style={{
        position: 'absolute',
        top: '100px',
        right: '20px',
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        zIndex: 10
      }}>
        <div style={{ fontSize: '12px', fontWeight: 'bold' }}>{t('population')}: {city.population}</div>
        <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{t('happiness')}: 100%</div>
      </div>

      {/* Placed Building Actions Overlay (Compact & Beautiful Pill) */}
      {selectedPlacedBuilding && !buildMode && !isMovingBuilding && (
        <div style={{
          position: 'absolute',
          bottom: '110px',
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '8px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          zIndex: 20,
          borderRadius: '40px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
          border: '1px solid rgba(255,255,255,0.2)',
          background: 'rgba(15, 23, 42, 0.7)',
          backdropFilter: 'blur(12px)',
          color: 'white',
          animation: 'fadeUp 0.2s ease-out'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ItemThumbnail item={selectedPlacedBuilding} size={32} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontWeight: 'bold', fontSize: '14px', lineHeight: '1.1' }}>
                {t(selectedPlacedBuilding.originalInventoryId || selectedPlacedBuilding.id, { defaultValue: selectedPlacedBuilding.name })}
              </span>
              <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)' }}>Редактирование</span>
            </div>
          </div>
          
          <div style={{ width: '1px', height: '32px', background: 'rgba(255,255,255,0.15)' }}></div>

          <div style={{ display: 'flex', gap: '6px' }}>
            <button 
              onClick={() => rotatePlacedBuilding(selectedPlacedBuildingId)} 
              className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-500/20 hover:bg-blue-500/40 text-blue-300 transition-all hover:scale-105 active:scale-95"
              title={t('ctrl_rotate')}
            >
              <span className="text-lg">🔄</span>
            </button>
            <button 
              onClick={() => setMovingBuilding(true)} 
              className="flex items-center justify-center w-10 h-10 rounded-full bg-yellow-500/20 hover:bg-yellow-500/40 text-yellow-300 transition-all hover:scale-105 active:scale-95"
              title={t('ctrl_move')}
            >
              <span className="text-lg">🚚</span>
            </button>
            <button 
              onClick={() => deletePlacedBuilding(selectedPlacedBuildingId)} 
              className="flex items-center justify-center w-10 h-10 rounded-full bg-red-500/20 hover:bg-red-500/40 text-red-300 transition-all hover:scale-105 active:scale-95"
              title={`${t('ctrl_delete')} (+${getItemPrice(selectedPlacedBuilding.type)} 🪙)`}
            >
              <span className="text-lg">🗑️</span>
            </button>
          </div>
          
          <div style={{ width: '1px', height: '32px', background: 'rgba(255,255,255,0.15)' }}></div>
          
          <button 
            onClick={() => {
              selectPlacedBuilding(null);
              setHoveredGridPos(null);
            }} 
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold transition-all hover:scale-105 active:scale-95 shadow-lg"
          >
            <span>✅</span> Применить
          </button>
        </div>
      )}

      {/* Floating movement instruction pill */}
      {isMovingBuilding && selectedPlacedBuilding && (
        <div style={{
          position: 'absolute',
          bottom: '110px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          padding: '8px 16px',
          borderRadius: '40px',
          background: 'rgba(15, 23, 42, 0.7)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          color: 'white',
          boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
          zIndex: 20,
          animation: 'fadeUp 0.2s ease-out'
        }}>
          <div className="flex items-center gap-2 font-bold text-yellow-400">
            <span className="animate-pulse text-lg">🚚</span> Укажите новое место
          </div>
          <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.2)' }}></div>
          <button 
            onClick={() => {
              setMovingBuilding(false);
              setHoveredGridPos(null);
            }} 
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/20 hover:bg-red-500/40 text-red-300 font-bold transition-colors text-sm"
          >
            ❌ Отмена
          </button>
        </div>
      )}

      {/* Floating placement instruction pill */}
      {buildMode && selectedItem && (
        <div style={{
          position: 'absolute',
          bottom: '100px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '10px 20px',
          borderRadius: '30px',
          background: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          color: 'white',
          zIndex: 100,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
          pointerEvents: 'auto',
          minWidth: '320px',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ItemThumbnail item={selectedItem} size={24} />
            <span style={{ fontSize: '13px', fontWeight: '600' }}>
              {t(selectedItem.id, { defaultValue: selectedItem.name })}
            </span>
          </div>
          <div style={{ width: '1px', height: '16px', background: 'rgba(255, 255, 255, 0.2)' }} />
          <span style={{ fontSize: '11px', color: '#94a3b8' }}>
            {t('click_to_place_r_to_rotate', { defaultValue: 'Кликните по карте для установки. [R] для вращения.' })}
          </span>
          <button
            onClick={() => {
              setPreviewRotation((prev) => (prev + Math.PI / 2) % (Math.PI * 2));
            }}
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              border: 'none',
              borderRadius: '8px',
              padding: '4px 8px',
              cursor: 'pointer',
              color: 'white',
              fontSize: '11px',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              gap: '2px',
              marginLeft: '4px'
            }}
          >
            🔄 {t('rotate', { defaultValue: 'Повернуть' })}
          </button>
          <button 
            onClick={() => {
              setSelectedItem(null);
              setBuildMode(false);
              setHoveredGridPos(null);
            }}
            style={{
              background: 'rgba(255, 255, 255, 0.15)',
              border: 'none',
              borderRadius: '50%',
              width: '24px',
              height: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'white',
              marginLeft: '4px'
            }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Build Mode Button */}
      {!buildMode && !selectedPlacedBuildingId && (
        <button 
          onClick={() => setBuildMode(true)}
          className="glass"
          style={{
            position: 'absolute',
            bottom: '100px',
            right: '20px',
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            background: 'var(--color-primary)',
            color: 'white',
            border: 'none',
            cursor: 'pointer',
            zIndex: 10,
            boxShadow: '0 4px 15px rgba(99, 102, 241, 0.4)'
          }}
        >
          <Hammer size={24} />
        </button>
      )}

      {/* Build Mode Overlay - Hides when an item is selected */}
      <AnimatePresence>
        {buildMode && !selectedItem && (
          <motion.div 
            initial={{ y: 200, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 200, opacity: 0 }}
            className="glass-panel"
            style={{
              position: 'absolute',
              bottom: '80px',
              left: 0,
              right: 0,
              padding: '20px',
              zIndex: 20,
              background: 'var(--color-surface)',
              borderTopLeftRadius: '24px',
              borderTopRightRadius: '24px',
              maxHeight: '340px',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0 }}>{t('inventory')}</h3>
              <button 
                onClick={() => {
                  setBuildMode(false);
                  setSelectedItem(null);
                  setHoveredGridPos(null);
                }} 
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text)' }}
              >
                <X size={24} />
              </button>
            </div>

            {/* Category tabs */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', overflowX: 'auto', paddingBottom: '4px' }}>
              {['all', 'building', 'road', 'vehicle', 'decoration', 'nature'].map(cat => (
                <button
                  key={cat}
                  onClick={() => {
                    setActiveCategory(cat);
                    setSelectedItem(null);
                    setHoveredGridPos(null);
                  }}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '12px',
                    border: 'none',
                    background: activeCategory === cat ? 'var(--color-primary)' : 'rgba(0,0,0,0.05)',
                    color: activeCategory === cat ? 'white' : 'var(--color-text)',
                    fontWeight: 'bold',
                    fontSize: '11px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {t(`cat_${cat}`)}
                </button>
              ))}
            </div>
            
            {filteredInventory.length === 0 ? (
              <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '20px 0', fontSize: '13px' }}>
                No items in this category.
              </p>
            ) : (
              <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px' }}>
                {filteredInventory.map(item => {
                  const price = getItemPrice(item.type);
                  const canAfford = player.coins >= price;
                  return (
                    <div 
                      key={item.id}
                      onClick={() => {
                        if (!canAfford) return;
                        setSelectedItem(item);
                        if (!hoveredGridPos) setHoveredGridPos([0, 0, 0]);
                      }}
                      style={{
                        width: '90px',
                        height: '90px',
                        borderRadius: '16px',
                        background: 'var(--color-bg)',
                        border: selectedItem?.id === item.id ? '2px solid var(--color-primary)' : '1px solid var(--color-glass-border)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        cursor: canAfford ? 'pointer' : 'not-allowed',
                        flexShrink: 0,
                        padding: '10px 6px 8px 6px',
                        opacity: canAfford ? 1.0 : 0.45
                      }}
                    >
                      <ItemThumbnail item={item} size={50} />
                      
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                        fontSize: '11px',
                        fontWeight: 'bold',
                        color: canAfford ? '#fbbf24' : '#f87171',
                        background: 'rgba(0,0,0,0.2)',
                        padding: '2px 8px',
                        borderRadius: '8px',
                        width: '100%'
                      }}>
                        <span>🪙</span>
                        <span>{price.toLocaleString()}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// Preload common models
useGLTF.preload('/models/CesiumMan.glb');
useGLTF.preload('/models/LittlestTokyo.glb');
useGLTF.preload('/models/car_model.glb');

export default CityView;
