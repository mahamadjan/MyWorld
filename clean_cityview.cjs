const fs = require('fs');
let c = fs.readFileSync('c:/Users/NoutSpace/OneDrive/Desktop/MyWorld/src/pages/CityView.jsx', 'utf-8');

const strToRemove1 = `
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
c = c.replace(strToRemove1.trim(), '');

const strToRemove2 = `
         const store = useStore.getState();
         if (store.lootChest && !store.lootChest.opened) {
            const chestPos = new THREE.Vector3(store.lootChest.position[0], 0, store.lootChest.position[2]);
            if (nextPos.distanceTo(chestPos) >= 2.5) {
               store.setNearChest(false);
            }
         }
`;
c = c.replace(strToRemove2.trim(), '');

// Also remove LootChest 3D rendering since it's on the 2D map now
const lootChestRegex = /const LootChest = \(\) => \{[\s\S]*?\/\/\s*--- END RPG SYSTEM ---/;
c = c.replace(lootChestRegex, '// --- END RPG SYSTEM ---');

c = c.replace('<LootChest />', '');

fs.writeFileSync('c:/Users/NoutSpace/OneDrive/Desktop/MyWorld/src/pages/CityView.jsx', c);
console.log('Cleaned up 3D chest logic!');
