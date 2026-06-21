const fs = require('fs');

const playerAndChestCode = `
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
         const lootChest = useStore.getState().lootChest;
         if (lootChest && !lootChest.opened) {
            const chestPos = new THREE.Vector3(lootChest.position[0], 0, lootChest.position[2]);
            if (targetPos.distanceTo(chestPos) < 2.0) {
               useStore.getState().openLootChest();
               // Spawn Lambo!
               const store = useStore.getState();
               // We add lambo to buildings array
               store.city.buildings.push({
                  id: 'lambo_' + Date.now(),
                  type: 'vehicle',
                  name: 'Lambo',
                  modelUrl: '/models/city1/Sports Car.glb',
                  position: [chestPos.x, 0, chestPos.z],
                  rotationY: player.rotation
               });
               setTimeout(() => {
                 useStore.getState().removeLootChest();
               }, 2000); // Remove chest after 2 seconds
            }
         }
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

const LootChest = () => {
  const lootChest = useStore(state => state.lootChest);
  const chestRef = useRef();
  
  useFrame((state, delta) => {
     if (chestRef.current) {
        if (lootChest.opened) {
           chestRef.current.scale.lerp(new THREE.Vector3(0,0,0), 10 * delta);
           chestRef.current.rotation.y += 20 * delta;
        } else {
           // Idle hover
           chestRef.current.position.y = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.2;
           chestRef.current.rotation.y += 1 * delta;
        }
     }
  });

  if (!lootChest) return null;

  return (
    <group position={lootChest.position}>
       <mesh ref={chestRef} castShadow>
          <boxGeometry args={[1.5, 1.5, 1.5]} />
          <meshStandardMaterial color={lootChest.opened ? "#ffffff" : "#ffd700"} emissive={lootChest.opened ? "#ffffff" : "#ffaa00"} emissiveIntensity={0.5} />
       </mesh>
       {!lootChest.opened && (
         <pointLight position={[0,0,0]} color="#ffdd00" intensity={5} distance={10} />
       )}
    </group>
  );
};
// --- END RPG SYSTEM ---
`;

let content = fs.readFileSync('c:/Users/NoutSpace/OneDrive/Desktop/MyWorld/src/pages/CityView.jsx', 'utf-8');

// Inject components right before CityView definition
const cityViewIdx = content.indexOf('const CityView = () => {');
content = content.substring(0, cityViewIdx) + playerAndChestCode + '\n' + content.substring(cityViewIdx);

// Inject into render loop
const renderIdx = content.indexOf('{/* Render Traffic');
content = content.substring(0, renderIdx) + '{/* RPG System */}\n            <PlayerCharacter />\n            <LootChest />\n\n            ' + content.substring(renderIdx);

// Modify handleGridClick to move player
const gridClickIdx = content.indexOf('const handleGridClick = (position) => {');
const endGridClickIdx = content.indexOf('};', gridClickIdx) + 2;

const newHandleGridClick = `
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
`;
content = content.substring(0, gridClickIdx) + newHandleGridClick.trim() + '\n' + content.substring(endGridClickIdx);

// Modify UI to add Spawn Chest button
const topBarIdx = content.indexOf('</div>', content.indexOf('<div className="flex gap-4">'));
const spawnChestBtn = `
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
`;
content = content.substring(0, topBarIdx) + spawnChestBtn + content.substring(topBarIdx);

fs.writeFileSync('c:/Users/NoutSpace/OneDrive/Desktop/MyWorld/src/pages/CityView.jsx', content);
console.log('RPG features injected!');
