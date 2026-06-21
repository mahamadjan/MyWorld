const fs = require('fs');

let c = fs.readFileSync('c:/Users/NoutSpace/OneDrive/Desktop/MyWorld/src/pages/CityView.jsx', 'utf-8');

// 1. Update PlayerCharacter to NOT auto-open chest
const playerCharOld = `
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
`;

const playerCharNew = `
         const store = useStore.getState();
         if (store.lootChest && !store.lootChest.opened) {
            const chestPos = new THREE.Vector3(store.lootChest.position[0], 0, store.lootChest.position[2]);
            if (targetPos.distanceTo(chestPos) < 2.5) {
               store.setNearChest(true);
            } else {
               store.setNearChest(false);
            }
         } else {
            store.setNearChest(false);
         }
`;
c = c.replace(playerCharOld.trim(), playerCharNew.trim());

// Also if walking, check if moving away from chest to hide button
const walkingLogicOld = `
         updatePlayerCharacter({ position: [nextPos.x, 0, nextPos.z], rotation: angle });
`;
const walkingLogicNew = `
         updatePlayerCharacter({ position: [nextPos.x, 0, nextPos.z], rotation: angle });
         const store = useStore.getState();
         if (store.lootChest && !store.lootChest.opened) {
            const chestPos = new THREE.Vector3(store.lootChest.position[0], 0, store.lootChest.position[2]);
            if (nextPos.distanceTo(chestPos) >= 2.5) {
               store.setNearChest(false);
            }
         }
`;
c = c.replace(walkingLogicOld.trim(), walkingLogicNew.trim());

// 2. Add 'isNearChest' to CityView destructured store variables
c = c.replace('const {\n    player,', 'const {\n    player,\n    isNearChest,\n    lootChest,');

// 3. Add handleOpenChest function inside CityView
const cityViewStart = c.indexOf('const { t } = useTranslation();');
const handleOpenChestLogic = `
  const handleOpenChest = () => {
    useStore.getState().openLootChest();
    useStore.getState().setNearChest(false);
    
    // Pick random item from superbag depending on level
    // For now we just pick between Sports Car and Police Car
    const superbagItems = ['Sports Car.glb', 'Police Car.glb'];
    const randomItem = superbagItems[Math.floor(Math.random() * superbagItems.length)];
    const itemName = randomItem.replace('.glb', '');
    
    const chestPos = useStore.getState().lootChest.position;
    
    useStore.getState().city.buildings.push({
      id: 'superbag_' + Date.now(),
      type: 'vehicle',
      name: itemName,
      modelUrl: '/superbag/' + randomItem,
      position: [chestPos[0], 0, chestPos[2]],
      rotationY: player.rotation
    });
    
    setTimeout(() => {
      useStore.getState().removeLootChest();
    }, 2000);
  };
`;
c = c.substring(0, cityViewStart + 31) + '\n' + handleOpenChestLogic + c.substring(cityViewStart + 31);


// 4. Inject the "Открыть сундук" UI button
const uiOverlayIdx = c.indexOf('{/* Overlay UI */}');
const openChestBtn = `
      {/* RPG Chest Interaction */}
      {isNearChest && lootChest && !lootChest.opened && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50">
          <button 
            onClick={handleOpenChest}
            className="px-8 py-4 bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-300 hover:to-yellow-500 text-white text-2xl font-black rounded-3xl shadow-[0_0_30px_rgba(255,215,0,0.8)] border-4 border-yellow-200 animate-bounce transition-transform active:scale-95"
          >
            🔓 ОТКРЫТЬ СУНДУК!
          </button>
        </div>
      )}
`;
c = c.substring(0, uiOverlayIdx) + openChestBtn + '\n      ' + c.substring(uiOverlayIdx);

fs.writeFileSync('c:/Users/NoutSpace/OneDrive/Desktop/MyWorld/src/pages/CityView.jsx', c);
console.log('Successfully updated RPG chest mechanic!');
