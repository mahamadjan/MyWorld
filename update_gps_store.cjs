const fs = require('fs');

let c = fs.readFileSync('c:/Users/NoutSpace/OneDrive/Desktop/MyWorld/src/store/useStore.js', 'utf-8');

const oldChest = `
  lootChest: null,
  spawnLootChest: (position) => set({ lootChest: { position, opened: false } }),
  openLootChest: () => set((state) => ({ lootChest: { ...state.lootChest, opened: true } })),
  removeLootChest: () => set({ lootChest: null }),
  isNearChest: false,
  setNearChest: (val) => { if (useStore.getState().isNearChest !== val) set({ isNearChest: val }); },
`;

const newChest = `
  userGpsPosition: null, // [lat, lng]
  setUserGpsPosition: (pos) => set({ userGpsPosition: pos }),

  lootChest: null, // { gpsPosition: [lat, lng], opened: false }
  spawnLootChest: () => set((state) => {
    if (!state.userGpsPosition) return { lootChest: null };
    
    // Spawn chest roughly 100-200 meters away
    // 1 degree latitude = ~111km, so 0.001 deg = ~111 meters
    const offsetLat = (Math.random() - 0.5) * 0.003; 
    const offsetLng = (Math.random() - 0.5) * 0.003;
    
    return {
       lootChest: {
          gpsPosition: [state.userGpsPosition[0] + offsetLat, state.userGpsPosition[1] + offsetLng],
          opened: false
       }
    };
  }),
  openLootChest: () => set((state) => ({ lootChest: { ...state.lootChest, opened: true } })),
  removeLootChest: () => set({ lootChest: null }),
  isNearChest: false,
  setNearChest: (val) => { if (useStore.getState().isNearChest !== val) set({ isNearChest: val }); },
`;

c = c.replace(oldChest.trim(), newChest.trim());
fs.writeFileSync('c:/Users/NoutSpace/OneDrive/Desktop/MyWorld/src/store/useStore.js', c);
console.log('Store updated for GPS');
