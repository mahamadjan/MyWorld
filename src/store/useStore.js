import { create } from 'zustand';

export const getItemPrice = (type) => {
  if (type === 'building') return 5000;
  if (type === 'vehicle') return 2000;
  if (type === 'road') return 100;
  return 500; // decoration
};


const generateMiniCity = () => {
  const items = [];
  let idCounter = 0;
  
  const add = (id, originalInventoryId, type, name, modelUrl, x, y, z, rotY) => {
    items.push({
      id: `${id}_${idCounter++}`,
      originalInventoryId,
      type,
      name,
      modelUrl,
      position: [x, y, z],
      rotationY: rotY
    });
  };

  // CROSSROADS
  add('cross1', 'road_crossroad', 'road', 'Перекресток', '/run1/road-crossroad.glb', 0, 0.015, 0, 0);
  add('cross2', 'road_crossroad', 'road', 'Перекресток', '/run1/road-crossroad.glb', 0, 0.015, 6, 0);

  // BENDS
  add('bend_tr', 'road_bend', 'road', 'Поворот', '/run1/road-bend.glb', 6, 0.015, 0, Math.PI); 
  add('bend_br', 'road_bend', 'road', 'Поворот', '/run1/road-bend.glb', 6, 0.015, 6, -Math.PI/2); 
  add('bend_tl', 'road_bend', 'road', 'Поворот', '/run1/road-bend.glb', -6, 0.015, 0, Math.PI/2); 
  add('bend_bl', 'road_bend', 'road', 'Поворот', '/run1/road-bend.glb', -6, 0.015, 6, 0); 

  // STRAIGHT HORIZONTAL (rotation 0)
  // Top horizontal branches
  add('h1', 'road_straight', 'road', 'Дорога', '/run1/road-straight.glb', 2, 0.015, 0, 0);
  add('h2', 'road_straight', 'road', 'Дорога', '/run1/road-straight.glb', 4, 0.015, 0, 0);
  add('h3', 'road_straight', 'road', 'Дорога', '/run1/road-straight.glb', -2, 0.015, 0, 0);
  add('h4', 'road_straight', 'road', 'Дорога', '/run1/road-straight.glb', -4, 0.015, 0, 0);
  // Bottom horizontal branches
  add('h5', 'road_straight', 'road', 'Дорога', '/run1/road-straight.glb', 2, 0.015, 6, 0);
  add('h6', 'road_straight', 'road', 'Дорога', '/run1/road-straight.glb', 4, 0.015, 6, 0);
  add('h7', 'road_straight', 'road', 'Дорога', '/run1/road-straight.glb', -2, 0.015, 6, 0);
  add('h8', 'road_straight', 'road', 'Дорога', '/run1/road-straight.glb', -4, 0.015, 6, 0);

  // STRAIGHT VERTICAL (rotation Math.PI/2)
  // Central spine
  add('v1', 'road_straight', 'road', 'Дорога', '/run1/road-straight.glb', 0, 0.015, 2, Math.PI/2);
  add('v2', 'road_straight', 'road', 'Дорога', '/run1/road-straight.glb', 0, 0.015, 4, Math.PI/2);
  // Right edge
  add('v3', 'road_straight', 'road', 'Дорога', '/run1/road-straight.glb', 6, 0.015, 2, Math.PI/2);
  add('v4', 'road_straight', 'road', 'Дорога', '/run1/road-straight.glb', 6, 0.015, 4, Math.PI/2);
  // Left edge
  add('v5', 'road_straight', 'road', 'Дорога', '/run1/road-straight.glb', -6, 0.015, 2, Math.PI/2);
  add('v6', 'road_straight', 'road', 'Дорога', '/run1/road-straight.glb', -6, 0.015, 4, Math.PI/2);

  // BUILDINGS
  // Let's place houses inside the loops!
  add('house1', 'city1_building_green', 'building', 'Зеленое здание', '/models/city1/Building Green.glb', 3, 0, 3, 0);
  add('house2', 'city1_brown_building', 'building', 'Коричневое здание', '/models/city1/Brown Building.glb', -3, 0, 3, 0);

  // Outside buildings
  add('house3', 'city1_building_red', 'building', 'Красное здание', '/models/city1/Building Red.glb', 0, 0, -4, Math.PI);
  add('house4', 'city1_big_building', 'building', 'Офисное здание', '/models/city1/Big Building.glb', 0, 0, 10, 0);

  // NATURE
  // Trees scattered around
  add('tree1', 'garden_tree', 'nature', 'Дерево', '/garden1/Tree.glb', -8, 0, 0, 0);
  add('tree2', 'garden_tree', 'nature', 'Дерево', '/garden1/Tree.glb', 8, 0, 0, 0);
  add('tree3', 'garden_tree', 'nature', 'Дерево', '/garden1/Tree.glb', -8, 0, 6, 0);
  add('tree4', 'garden_tree', 'nature', 'Дерево', '/garden1/Tree.glb', 8, 0, 6, 0);

  return items;
};


export const useStore = create((set) => ({
  // Player Data
  player: {
    name: '',
    level: 1,
    xp: 0,
    nextLevelXp: 1000,
    coins: 100000,
    diamonds: 0,
    happiness: 100,
    // 3D Character state
    position: [0, 0, 0],
    targetPosition: null,
    rotation: 0,
    state: 'idle',
  },
  setPlayerTarget: (target) => set((state) => ({ player: { ...state.player, targetPosition: target, state: 'walking' }})),
  updatePlayerCharacter: (data) => set((state) => ({ player: { ...state.player, ...data }})),
  
  userGpsPosition: null,
  setUserGpsPosition: (pos) => set({ userGpsPosition: pos }),
  // Loot Chest Logic
  lootChest: null,
  chestsOpenedToday: 0,
  lastChestDate: null,

  spawnLootChest: () => set((state) => {
    if (!state.userGpsPosition) return { lootChest: null };
    
    const today = new Date().toDateString();
    if (state.lastChestDate === today && state.chestsOpenedToday >= 5) {
      return { lootChest: null }; // Limit reached
    }
    
    // 200m is roughly 0.0018 degrees, 1.5 km is roughly 0.0135 degrees
    const minDist = 0.0018; 
    const maxDist = 0.0135; 
    const dist = minDist + Math.random() * (maxDist - minDist);
    const angle = Math.random() * 2 * Math.PI;
    
    const offsetLat = dist * Math.cos(angle);
    // Adjust longitude offset based on current latitude to maintain circular radius
    const offsetLng = (dist * Math.sin(angle)) / Math.cos(state.userGpsPosition[0] * Math.PI / 180);
    
    return {
       lootChest: {
          gpsPosition: [state.userGpsPosition[0] + offsetLat, state.userGpsPosition[1] + offsetLng],
          opened: false,
          expiresAt: Date.now() + 60 * 60 * 1000 // 1 hour from now
       }
    };
  }),
  openLootChest: () => set((state) => {
    const today = new Date().toDateString();
    const isNewDay = state.lastChestDate !== today;
    const newCount = isNewDay ? 1 : state.chestsOpenedToday + 1;
    
    return { 
      lootChest: { ...state.lootChest, opened: true },
      chestsOpenedToday: newCount,
      lastChestDate: today
    };
  }),
  removeLootChest: () => set({ lootChest: null }),
  isNearChest: false,
  setNearChest: (val) => { if (useStore.getState().isNearChest !== val) set({ isNearChest: val }); },
  
  // City Stats (Start with 1 resident and 1 house)
  city: {
    population: 1,
    buildings: [
      ...generateMiniCity()
    ],
    vehicles: [],
  },

  // Manipulation State
  selectedPlacedBuildingId: null,
  isMovingBuilding: false,

  // Inventory (Items ready to be placed)
  inventory: [
    {
      id: 'garden_bush_with_flowers',
      name: 'Bush with Flowers',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Bush with Flowers.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Bush with Flowers.png'
    },
    {
      id: 'garden_bush',
      name: 'Bush',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Bush.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Bush.png'
    },
    {
      id: 'garden_clover_u5sogbfiut',
      name: 'Clover-u5SOgBFiut',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Clover-u5SOgBFiut.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Clover-u5SOgBFiut.png'
    },
    {
      id: 'garden_clover',
      name: 'Clover',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Clover.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Clover.png'
    },
    {
      id: 'garden_dead_tree_cd4edbpsgm',
      name: 'Dead Tree-CD4edbPSGm',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Dead Tree-CD4edbPSGm.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Dead Tree-CD4edbPSGm.png'
    },
    {
      id: 'garden_dead_tree_mcd2zyqyww',
      name: 'Dead Tree-Mcd2zYqyww',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Dead Tree-Mcd2zYqyww.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Dead Tree-Mcd2zYqyww.png'
    },
    {
      id: 'garden_dead_tree_mlmk5488ou',
      name: 'Dead Tree-MlmK5488ou',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Dead Tree-MlmK5488ou.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Dead Tree-MlmK5488ou.png'
    },
    {
      id: 'garden_dead_tree_n8fhmgmldd',
      name: 'Dead Tree-n8FhMgMldD',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Dead Tree-n8FhMgMldD.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Dead Tree-n8FhMgMldD.png'
    },
    {
      id: 'garden_dead_tree',
      name: 'Dead Tree',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Dead Tree.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Dead Tree.png'
    },
    {
      id: 'garden_fern',
      name: 'Fern',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Fern.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Fern.png'
    },
    {
      id: 'garden_flower_group_lqtljn6wg2',
      name: 'Flower Group-LqTljN6Wg2',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Flower Group-LqTljN6Wg2.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Flower Group-LqTljN6Wg2.png'
    },
    {
      id: 'garden_flower_group',
      name: 'Flower Group',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Flower Group.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Flower Group.png'
    },
    {
      id: 'garden_flower_petal_eve0j49ux9',
      name: 'Flower Petal-eVE0j49ux9',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Flower Petal-eVE0j49ux9.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Flower Petal-eVE0j49ux9.png'
    },
    {
      id: 'garden_flower_petal_lqvxg9obou',
      name: 'Flower Petal-LqvxG9OBOU',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Flower Petal-LqvxG9OBOU.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Flower Petal-LqvxG9OBOU.png'
    },
    {
      id: 'garden_flower_petal_niubuejdvm',
      name: 'Flower Petal-niuBUEJdvM',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Flower Petal-niuBUEJdvM.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Flower Petal-niuBUEJdvM.png'
    },
    {
      id: 'garden_flower_petal_tzg4jcqyws',
      name: 'Flower Petal-tzG4JcqYWs',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Flower Petal-tzG4JcqYWs.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Flower Petal-tzG4JcqYWs.png'
    },
    {
      id: 'garden_flower_petal',
      name: 'Flower Petal',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Flower Petal.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Flower Petal.png'
    },
    {
      id: 'garden_flower_single_gvfho0roi3',
      name: 'Flower Single-GvfHo0roi3',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Flower Single-GvfHo0roi3.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Flower Single-GvfHo0roi3.png'
    },
    {
      id: 'garden_flower_single',
      name: 'Flower Single',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Flower Single.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Flower Single.png'
    },
    {
      id: 'garden_grass_wispy_msr9zx66vu',
      name: 'Grass Wispy-Msr9zx66VU',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Grass Wispy-Msr9zx66VU.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Grass Wispy-Msr9zx66VU.png'
    },
    {
      id: 'garden_grass_wispy',
      name: 'Grass Wispy',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Grass Wispy.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Grass Wispy.png'
    },
    {
      id: 'garden_grass',
      name: 'Grass',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Grass.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Grass.png'
    },
    {
      id: 'garden_mushroom_laetiporus',
      name: 'Mushroom Laetiporus',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Mushroom Laetiporus.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Mushroom Laetiporus.png'
    },
    {
      id: 'garden_mushroom',
      name: 'Mushroom',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Mushroom.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Mushroom.png'
    },
    {
      id: 'garden_pebble_round_icvsn3lmvy',
      name: 'Pebble Round-icVsN3lmVy',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Pebble Round-icVsN3lmVy.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Pebble Round-icVsN3lmVy.png'
    },
    {
      id: 'garden_pebble_round_kamfq1ujuy',
      name: 'Pebble Round-kAMfq1uJUY',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Pebble Round-kAMfq1uJUY.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Pebble Round-kAMfq1uJUY.png'
    },
    {
      id: 'garden_pebble_round_kytj6jnxh2',
      name: 'Pebble Round-KYtJ6JNXh2',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Pebble Round-KYtJ6JNXh2.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Pebble Round-KYtJ6JNXh2.png'
    },
    {
      id: 'garden_pebble_round_nmf8lhosbm',
      name: 'Pebble Round-nMf8LHOsbM',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Pebble Round-nMf8LHOsbM.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Pebble Round-nMf8LHOsbM.png'
    },
    {
      id: 'garden_pebble_round',
      name: 'Pebble Round',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Pebble Round.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Pebble Round.png'
    },
    {
      id: 'garden_pebble_square_2ytlzwgswp',
      name: 'Pebble Square-2YtLzwgsWp',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Pebble Square-2YtLzwgsWp.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Pebble Square-2YtLzwgsWp.png'
    },
    {
      id: 'garden_pebble_square_6jux57slhe',
      name: 'Pebble Square-6juX57sLHe',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Pebble Square-6juX57sLHe.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Pebble Square-6juX57sLHe.png'
    },
    {
      id: 'garden_pebble_square_l5xiyqj1od',
      name: 'Pebble Square-l5XiYQj1oD',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Pebble Square-l5XiYQj1oD.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Pebble Square-l5XiYQj1oD.png'
    },
    {
      id: 'garden_pebble_square_mm4rmgwno8',
      name: 'Pebble Square-Mm4RMgwNO8',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Pebble Square-Mm4RMgwNO8.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Pebble Square-Mm4RMgwNO8.png'
    },
    {
      id: 'garden_pebble_square_s71l3q1nxn',
      name: 'Pebble Square-s71L3q1nXN',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Pebble Square-s71L3q1nXN.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Pebble Square-s71L3q1nXN.png'
    },
    {
      id: 'garden_pebble_square',
      name: 'Pebble Square',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Pebble Square.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Pebble Square.png'
    },
    {
      id: 'garden_pine_699sfulcn2',
      name: 'Pine-699sFuLCN2',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Pine-699sFuLCN2.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Pine-699sFuLCN2.png'
    },
    {
      id: 'garden_pine_79gmllnweb',
      name: 'Pine-79gmlLnweB',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Pine-79gmlLnweB.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Pine-79gmlLnweB.png'
    },
    {
      id: 'garden_pine_rfnxjv0rqa',
      name: 'Pine-rfnxJv0Rqa',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Pine-rfnxJv0Rqa.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Pine-rfnxJv0Rqa.png'
    },
    {
      id: 'garden_pine_zt62gcekxz',
      name: 'Pine-Zt62gceKXZ',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Pine-Zt62gceKXZ.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Pine-Zt62gceKXZ.png'
    },
    {
      id: 'garden_pine',
      name: 'Pine',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Pine.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Pine.png'
    },
    {
      id: 'garden_plant_big_mbhbp7jrti',
      name: 'Plant Big-MbhbP7JrTI',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Plant Big-MbhbP7JrTI.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Plant Big-MbhbP7JrTI.png'
    },
    {
      id: 'garden_plant_big',
      name: 'Plant Big',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Plant Big.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Plant Big.png'
    },
    {
      id: 'garden_plant_xh5gnlqxaz',
      name: 'Plant-xH5gNlQxAZ',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Plant-xH5gNlQxAZ.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Plant-xH5gNlQxAZ.png'
    },
    {
      id: 'garden_plant',
      name: 'Plant',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Plant.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Plant.png'
    },
    {
      id: 'garden_rock_medium_jqxf95498b',
      name: 'Rock Medium-JQxF95498B',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Rock Medium-JQxF95498B.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Rock Medium-JQxF95498B.png'
    },
    {
      id: 'garden_rock_medium_s1oj3bbzqc',
      name: 'Rock Medium-s1OJ3bBzqc',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Rock Medium-s1OJ3bBzqc.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Rock Medium-s1OJ3bBzqc.png'
    },
    {
      id: 'garden_rock_medium',
      name: 'Rock Medium',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Rock Medium.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Rock Medium.png'
    },
    {
      id: 'garden_rock_path_round_small_gmttpoefkt',
      name: 'Rock Path Round Small-GMttpOEFKT',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Rock Path Round Small-GMttpOEFKT.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Rock Path Round Small-GMttpOEFKT.png'
    },
    {
      id: 'garden_rock_path_round_small_yhedadj5i0',
      name: 'Rock Path Round Small-yHEdadj5I0',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Rock Path Round Small-yHEdadj5I0.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Rock Path Round Small-yHEdadj5I0.png'
    },
    {
      id: 'garden_rock_path_round_small',
      name: 'Rock Path Round Small',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Rock Path Round Small.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Rock Path Round Small.png'
    },
    {
      id: 'garden_rock_path_round_thin',
      name: 'Rock Path Round Thin',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Rock Path Round Thin.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Rock Path Round Thin.png'
    },
    {
      id: 'garden_rock_path_round_wide',
      name: 'Rock Path Round Wide',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Rock Path Round Wide.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Rock Path Round Wide.png'
    },
    {
      id: 'garden_rock_path_square_smal_ci9xbpvijv',
      name: 'Rock Path Square Smal-cI9XBpVijV',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Rock Path Square Smal-cI9XBpVijV.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Rock Path Square Smal-cI9XBpVijV.png'
    },
    {
      id: 'garden_rock_path_square_smal_w4tkzmjjcw',
      name: 'Rock Path Square Smal-w4TKZMjjcw',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Rock Path Square Smal-w4TKZMjjcw.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Rock Path Square Smal-w4TKZMjjcw.png'
    },
    {
      id: 'garden_rock_path_square_smal',
      name: 'Rock Path Square Smal',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Rock Path Square Smal.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Rock Path Square Smal.png'
    },
    {
      id: 'garden_rock_path_square_thin',
      name: 'Rock Path Square Thin',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Rock Path Square Thin.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Rock Path Square Thin.png'
    },
    {
      id: 'garden_rock_path_square_wide',
      name: 'Rock Path Square Wide',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Rock Path Square Wide.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Rock Path Square Wide.png'
    },
    {
      id: 'garden_tall_grass',
      name: 'Tall Grass',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Tall Grass.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Tall Grass.png'
    },
    {
      id: 'garden_tree_avoxahrpwe',
      name: 'Tree-aVOxaHRPWe',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Tree-aVOxaHRPWe.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Tree-aVOxaHRPWe.png'
    },
    {
      id: 'garden_tree_qvoop92wmg',
      name: 'Tree-QVOop92WmG',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Tree-QVOop92WmG.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Tree-QVOop92WmG.png'
    },
    {
      id: 'garden_tree_qztx0ahhcy',
      name: 'Tree-qZtx0AHhcy',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Tree-qZtx0AHhcy.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Tree-qZtx0AHhcy.png'
    },
    {
      id: 'garden_tree_t9kbsfydxz',
      name: 'Tree-t9KbsfYdXz',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Tree-t9KbsfYdXz.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Tree-t9KbsfYdXz.png'
    },
    {
      id: 'garden_tree',
      name: 'Tree',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Tree.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Tree.png'
    },
    {
      id: 'garden_twisted_tree_7pdbpelkqr',
      name: 'Twisted Tree-7PDBpElkQr',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Twisted Tree-7PDBpElkQr.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Twisted Tree-7PDBpElkQr.png'
    },
    {
      id: 'garden_twisted_tree_8orakn9m0x',
      name: 'Twisted Tree-8oraKn9m0x',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Twisted Tree-8oraKn9m0x.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Twisted Tree-8oraKn9m0x.png'
    },
    {
      id: 'garden_twisted_tree_9awlx82xuf',
      name: 'Twisted Tree-9aWlx82xUf',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Twisted Tree-9aWlx82xUf.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Twisted Tree-9aWlx82xUf.png'
    },
    {
      id: 'garden_twisted_tree_gvtsmmuzv7',
      name: 'Twisted Tree-GVTsMmuzv7',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Twisted Tree-GVTsMmuzv7.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Twisted Tree-GVTsMmuzv7.png'
    },
    {
      id: 'garden_twisted_tree',
      name: 'Twisted Tree',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/Twisted Tree.glb',
      scale: 1.0,
      thumbnail: '/garden1/image1/Twisted Tree.png'
    },
    { id: 'construction_barrier', type: 'road', name: 'Construction Barrier', modelUrl: '/run1/construction-barrier.glb', emoji: '🛣️' },
    { id: 'construction_cone', type: 'road', name: 'Construction Cone', modelUrl: '/run1/construction-cone.glb', emoji: '🛣️' },
    { id: 'construction_light', type: 'road', name: 'Construction Light', modelUrl: '/run1/construction-light.glb', emoji: '🛣️' },
    { id: 'light_curved_cross', type: 'road', name: 'Light Curved Cross', modelUrl: '/run1/light-curved-cross.glb', emoji: '🛣️' },
    { id: 'light_curved_double', type: 'road', name: 'Light Curved Double', modelUrl: '/run1/light-curved-double.glb', emoji: '🛣️' },
    { id: 'light_curved', type: 'road', name: 'Light Curved', modelUrl: '/run1/light-curved.glb', emoji: '🛣️' },
    { id: 'light_square_cross', type: 'road', name: 'Light Square Cross', modelUrl: '/run1/light-square-cross.glb', emoji: '🛣️' },
    { id: 'light_square_double', type: 'road', name: 'Light Square Double', modelUrl: '/run1/light-square-double.glb', emoji: '🛣️' },
    { id: 'light_square', type: 'road', name: 'Light Square', modelUrl: '/run1/light-square.glb', emoji: '🛣️' },
    { id: 'road_bend_barrier', type: 'road', name: 'Road Bend Barrier', modelUrl: '/run1/road-bend-barrier.glb', emoji: '🛣️' },
    { id: 'road_bend_sidewalk', type: 'road', name: 'Road Bend Sidewalk', modelUrl: '/run1/road-bend-sidewalk.glb', emoji: '🛣️' },
    { id: 'road_bend_square_barrier', type: 'road', name: 'Road Bend Square Barrier', modelUrl: '/run1/road-bend-square-barrier.glb', emoji: '🛣️' },
    { id: 'road_bend_square', type: 'road', name: 'Road Bend Square', modelUrl: '/run1/road-bend-square.glb', emoji: '🛣️' },
    { id: 'road_bend', type: 'road', name: 'Road Bend', modelUrl: '/run1/road-bend.glb', emoji: '🛣️' },
    { id: 'road_bridge', type: 'road', name: 'Road Bridge', modelUrl: '/run1/road-bridge.glb', emoji: '🛣️' },
    { id: 'road_crossing', type: 'road', name: 'Road Crossing', modelUrl: '/run1/road-crossing.glb', emoji: '🛣️' },
    { id: 'road_crossroad_barrier', type: 'road', name: 'Road Crossroad Barrier', modelUrl: '/run1/road-crossroad-barrier.glb', emoji: '🛣️' },
    { id: 'road_crossroad_line', type: 'road', name: 'Road Crossroad Line', modelUrl: '/run1/road-crossroad-line.glb', emoji: '🛣️' },
    { id: 'road_crossroad_path', type: 'road', name: 'Road Crossroad Path', modelUrl: '/run1/road-crossroad-path.glb', emoji: '🛣️' },
    { id: 'road_crossroad', type: 'road', name: 'Road Crossroad', modelUrl: '/run1/road-crossroad.glb', emoji: '🛣️' },
    { id: 'road_curve_barrier', type: 'road', name: 'Road Curve Barrier', modelUrl: '/run1/road-curve-barrier.glb', emoji: '🛣️' },
    { id: 'road_curve_intersection_barrier', type: 'road', name: 'Road Curve Intersection Barrier', modelUrl: '/run1/road-curve-intersection-barrier.glb', emoji: '🛣️' },
    { id: 'road_curve_intersection', type: 'road', name: 'Road Curve Intersection', modelUrl: '/run1/road-curve-intersection.glb', emoji: '🛣️' },
    { id: 'road_curve_pavement', type: 'road', name: 'Road Curve Pavement', modelUrl: '/run1/road-curve-pavement.glb', emoji: '🛣️' },
    { id: 'road_curve', type: 'road', name: 'Road Curve', modelUrl: '/run1/road-curve.glb', emoji: '🛣️' },
    { id: 'road_driveway_double_barrier', type: 'road', name: 'Road Driveway Double Barrier', modelUrl: '/run1/road-driveway-double-barrier.glb', emoji: '🛣️' },
    { id: 'road_driveway_double', type: 'road', name: 'Road Driveway Double', modelUrl: '/run1/road-driveway-double.glb', emoji: '🛣️' },
    { id: 'road_driveway_single_barrier', type: 'road', name: 'Road Driveway Single Barrier', modelUrl: '/run1/road-driveway-single-barrier.glb', emoji: '🛣️' },
    { id: 'road_driveway_single', type: 'road', name: 'Road Driveway Single', modelUrl: '/run1/road-driveway-single.glb', emoji: '🛣️' },
    { id: 'road_end_barrier', type: 'road', name: 'Road End Barrier', modelUrl: '/run1/road-end-barrier.glb', emoji: '🛣️' },
    { id: 'road_end_round_barrier', type: 'road', name: 'Road End Round Barrier', modelUrl: '/run1/road-end-round-barrier.glb', emoji: '🛣️' },
    { id: 'road_end_round', type: 'road', name: 'Road End Round', modelUrl: '/run1/road-end-round.glb', emoji: '🛣️' },
    { id: 'road_end', type: 'road', name: 'Road End', modelUrl: '/run1/road-end.glb', emoji: '🛣️' },
    { id: 'road_intersection_barrier', type: 'road', name: 'Road Intersection Barrier', modelUrl: '/run1/road-intersection-barrier.glb', emoji: '🛣️' },
    { id: 'road_intersection_line', type: 'road', name: 'Road Intersection Line', modelUrl: '/run1/road-intersection-line.glb', emoji: '🛣️' },
    { id: 'road_intersection_path', type: 'road', name: 'Road Intersection Path', modelUrl: '/run1/road-intersection-path.glb', emoji: '🛣️' },
    { id: 'road_intersection', type: 'road', name: 'Road Intersection', modelUrl: '/run1/road-intersection.glb', emoji: '🛣️' },
    { id: 'road_roundabout_barrier', type: 'road', name: 'Road Roundabout Barrier', modelUrl: '/run1/road-roundabout-barrier.glb', emoji: '🛣️' },
    { id: 'road_roundabout', type: 'road', name: 'Road Roundabout', modelUrl: '/run1/road-roundabout.glb', emoji: '🛣️' },
    { id: 'road_side_barrier', type: 'road', name: 'Road Side Barrier', modelUrl: '/run1/road-side-barrier.glb', emoji: '🛣️' },
    { id: 'road_side_entry_barrier', type: 'road', name: 'Road Side Entry Barrier', modelUrl: '/run1/road-side-entry-barrier.glb', emoji: '🛣️' },
    { id: 'road_side_entry', type: 'road', name: 'Road Side Entry', modelUrl: '/run1/road-side-entry.glb', emoji: '🛣️' },
    { id: 'road_side_exit_barrier', type: 'road', name: 'Road Side Exit Barrier', modelUrl: '/run1/road-side-exit-barrier.glb', emoji: '🛣️' },
    { id: 'road_side_exit', type: 'road', name: 'Road Side Exit', modelUrl: '/run1/road-side-exit.glb', emoji: '🛣️' },
    { id: 'road_side', type: 'road', name: 'Road Side', modelUrl: '/run1/road-side.glb', emoji: '🛣️' },
    { id: 'road_slant_barrier', type: 'road', name: 'Road Slant Barrier', modelUrl: '/run1/road-slant-barrier.glb', emoji: '🛣️' },
    { id: 'road_slant_curve_barrier', type: 'road', name: 'Road Slant Curve Barrier', modelUrl: '/run1/road-slant-curve-barrier.glb', emoji: '🛣️' },
    { id: 'road_slant_curve', type: 'road', name: 'Road Slant Curve', modelUrl: '/run1/road-slant-curve.glb', emoji: '🛣️' },
    { id: 'road_slant_flat_curve', type: 'road', name: 'Road Slant Flat Curve', modelUrl: '/run1/road-slant-flat-curve.glb', emoji: '🛣️' },
    { id: 'road_slant_flat_high', type: 'road', name: 'Road Slant Flat High', modelUrl: '/run1/road-slant-flat-high.glb', emoji: '🛣️' },
    { id: 'road_slant_flat', type: 'road', name: 'Road Slant Flat', modelUrl: '/run1/road-slant-flat.glb', emoji: '🛣️' },
    { id: 'road_slant_high_barrier', type: 'road', name: 'Road Slant High Barrier', modelUrl: '/run1/road-slant-high-barrier.glb', emoji: '🛣️' },
    { id: 'road_slant_high', type: 'road', name: 'Road Slant High', modelUrl: '/run1/road-slant-high.glb', emoji: '🛣️' },
    { id: 'road_slant', type: 'road', name: 'Road Slant', modelUrl: '/run1/road-slant.glb', emoji: '🛣️' },
    { id: 'road_split_barrier', type: 'road', name: 'Road Split Barrier', modelUrl: '/run1/road-split-barrier.glb', emoji: '🛣️' },
    { id: 'road_split', type: 'road', name: 'Road Split', modelUrl: '/run1/road-split.glb', emoji: '🛣️' },
    { id: 'road_square_barrier', type: 'road', name: 'Road Square Barrier', modelUrl: '/run1/road-square-barrier.glb', emoji: '🛣️' },
    { id: 'road_square', type: 'road', name: 'Road Square', modelUrl: '/run1/road-square.glb', emoji: '🛣️' },
    { id: 'road_straight_barrier_end', type: 'road', name: 'Road Straight Barrier End', modelUrl: '/run1/road-straight-barrier-end.glb', emoji: '🛣️' },
    { id: 'road_straight_barrier_half', type: 'road', name: 'Road Straight Barrier Half', modelUrl: '/run1/road-straight-barrier-half.glb', emoji: '🛣️' },
    { id: 'road_straight_barrier', type: 'road', name: 'Road Straight Barrier', modelUrl: '/run1/road-straight-barrier.glb', emoji: '🛣️' },
    { id: 'road_straight_half', type: 'road', name: 'Road Straight Half', modelUrl: '/run1/road-straight-half.glb', emoji: '🛣️' },
    { id: 'road_straight', type: 'road', name: 'Road Straight', modelUrl: '/run1/road-straight.glb', emoji: '🛣️' },
    { id: 'city1_adventurer', type: 'decoration', name: 'Adventurer', modelUrl: '/models/city1/Adventurer.glb', emoji: '🧍' , thumbnail: '/models/city1/image1/Adventurer.png' },
    { id: 'city1_air_conditioner', type: 'decoration', name: 'Air conditioner', modelUrl: '/models/city1/Air conditioner.glb', emoji: '⚙️' , thumbnail: '/models/city1/image1/Air conditioner.png' },
    { id: 'city1_animated_woman_niitlv9nxs', type: 'decoration', name: 'Animated Woman 1', modelUrl: '/models/city1/Animated Woman-nIItLV9nxS.glb', emoji: '🧍' , thumbnail: '/models/city1/image1/Animated Woman-nIItLV9nxS.png' },
    { id: 'city1_animated_woman_qj2gstubhl', type: 'decoration', name: 'Animated Woman 2', modelUrl: '/models/city1/Animated Woman-qJ2gsTUBHL.glb', emoji: '🧍' , thumbnail: '/models/city1/image1/Animated Woman-qJ2gsTUBHL.png' },
    { id: 'city1_animated_woman', type: 'decoration', name: 'Animated Woman', modelUrl: '/models/city1/Animated Woman.glb', emoji: '🧍' , thumbnail: '/models/city1/image1/Animated Woman.png' },
    { id: 'city1_atm', type: 'decoration', name: 'ATM', modelUrl: '/models/city1/ATM.glb', emoji: '🏧' , thumbnail: '/models/city1/image1/ATM.png' },
    { id: 'city1_bench', type: 'decoration', name: 'Bench', modelUrl: '/models/city1/Bench.glb', emoji: '🪑' , thumbnail: '/models/city1/image1/Bench.png' },
    { id: 'city1_bicycle', type: 'vehicle', name: 'Bicycle', modelUrl: '/models/city1/Bicycle.glb', emoji: '🏍️' , thumbnail: '/models/city1/image1/Bicycle.png' },
    { id: 'city1_big_building', type: 'building', name: 'Big Building', modelUrl: '/models/city1/Big Building.glb', emoji: '🏢' , thumbnail: '/models/city1/image1/Big Building.png' },
    { id: 'city1_billboard', type: 'decoration', name: 'Billboard', modelUrl: '/models/city1/Billboard.glb', emoji: '🏢' , thumbnail: '/models/city1/image1/Billboard.png' },
    { id: 'city1_box', type: 'decoration', name: 'Box', modelUrl: '/models/city1/Box.glb', emoji: '🏢' , thumbnail: '/models/city1/image1/Box.png' },
    { id: 'city1_brown_building', type: 'building', name: 'Brown Building', modelUrl: '/models/city1/Brown Building.glb', emoji: '🏢' , thumbnail: '/models/city1/image1/Brown Building.png' },
    { id: 'city1_building_green', type: 'building', name: 'Building Green', modelUrl: '/models/city1/Building Green.glb', emoji: '🏢' , thumbnail: '/models/city1/image1/Building Green.png' },
    { id: 'city1_building_red_corner', type: 'building', name: 'Building Red Corner', modelUrl: '/models/city1/Building Red Corner.glb', emoji: '🏢' , thumbnail: '/models/city1/image1/Building Red Corner.png' },
    { id: 'city1_building_red', type: 'building', name: 'Building Red', modelUrl: '/models/city1/Building Red.glb', emoji: '🏢' , thumbnail: '/models/city1/image1/Building Red.png' },
    { id: 'city1_bus_stop_sign', type: 'decoration', name: 'Bus stop sign', modelUrl: '/models/city1/Bus stop sign.glb', emoji: '🚦' , thumbnail: '/models/city1/image1/Bus stop sign.png' },
    { id: 'city1_bus_stop', type: 'building', name: 'Bus Stop', modelUrl: '/models/city1/Bus Stop.glb', emoji: '🏢' , thumbnail: '/models/city1/image1/Bus Stop.png' },
    { id: 'city1_bus', type: 'vehicle', name: 'Bus', modelUrl: '/models/city1/Bus.glb', emoji: '🚗' , thumbnail: '/models/city1/image1/Bus.png' },
    { id: 'city1_car_unqqkultru', type: 'vehicle', name: 'Car 1', modelUrl: '/models/city1/Car-unqqkULtRU.glb', emoji: '🚗' , thumbnail: '/models/city1/image1/Car-unqqkULtRU.png' },
    { id: 'city1_car', type: 'vehicle', name: 'Car 2', modelUrl: '/models/city1/Car.glb', emoji: '🚗' , thumbnail: '/models/city1/image1/Car.png' },
    { id: 'city1_cone', type: 'decoration', name: 'Cone', modelUrl: '/models/city1/Cone.glb', emoji: '🚦' , thumbnail: '/models/city1/image1/Cone.png' },
    { id: 'city1_debris_papers', type: 'decoration', name: 'Debris Papers', modelUrl: '/models/city1/Debris Papers.glb', emoji: '🌳' , thumbnail: '/models/city1/image1/Debris Papers.png' },
    { id: 'city1_dumpster', type: 'decoration', name: 'Dumpster', modelUrl: '/models/city1/Dumpster.glb', emoji: '🗑️' , thumbnail: '/models/city1/image1/Dumpster.png' },
    { id: 'city1_fence_end', type: 'decoration', name: 'Fence End', modelUrl: '/models/city1/Fence End.glb', emoji: '🚧' , thumbnail: '/models/city1/image1/Fence End.png' },
    { id: 'city1_fence_piece', type: 'decoration', name: 'Fence Piece', modelUrl: '/models/city1/Fence Piece.glb', emoji: '🚧' , thumbnail: '/models/city1/image1/Fence Piece.png' },
    { id: 'city1_fence', type: 'decoration', name: 'Fence', modelUrl: '/models/city1/Fence.glb', emoji: '🚧' , thumbnail: '/models/city1/image1/Fence.png' },
    { id: 'city1_fire_exit', type: 'decoration', name: 'Fire Exit', modelUrl: '/models/city1/Fire Exit.glb', emoji: '⚙️' , thumbnail: '/models/city1/image1/Fire Exit.png' },
    { id: 'city1_fire_hydrant', type: 'decoration', name: 'Fire hydrant', modelUrl: '/models/city1/Fire hydrant.glb', emoji: '🧯' , thumbnail: '/models/city1/image1/Fire hydrant.png' },
    { id: 'city1_floor_hole', type: 'decoration', name: 'Floor Hole', modelUrl: '/models/city1/Floor Hole.glb', emoji: '⚙️' , thumbnail: '/models/city1/image1/Floor Hole.png' },
    { id: 'city1_flower_pot_kgt363wkkd', type: 'decoration', name: 'Flower Pot 1', modelUrl: '/models/city1/Flower Pot-Kgt363WkKd.glb', emoji: '🌳' , thumbnail: '/models/city1/image1/Flower Pot-Kgt363WkKd.png' },
    { id: 'city1_flower_pot', type: 'decoration', name: 'Flower Pot 2', modelUrl: '/models/city1/Flower Pot.glb', emoji: '🌳' , thumbnail: '/models/city1/image1/Flower Pot.png' },
    { id: 'city1_gb_blank', type: 'decoration', name: 'Gb Blank', modelUrl: '/models/city1/Gb Blank.glb', emoji: '🏢' , thumbnail: '/models/city1/image1/Gb Blank.png' },
    { id: 'city1_greenhouse', type: 'building', name: 'Greenhouse', modelUrl: '/models/city1/Greenhouse.glb', emoji: '🏢' , thumbnail: '/models/city1/image1/Greenhouse.png' },
    { id: 'city1_mailbox', type: 'decoration', name: 'Mailbox', modelUrl: '/models/city1/Mailbox.glb', emoji: '📬' , thumbnail: '/models/city1/image1/Mailbox.png' },
    { id: 'city1_man', type: 'decoration', name: 'Man', modelUrl: '/models/city1/Man.glb', emoji: '🧍' , thumbnail: '/models/city1/image1/Man.png' },
    { id: 'city1_manhole_cover', type: 'decoration', name: 'Manhole Cover', modelUrl: '/models/city1/Manhole Cover.glb', emoji: '🧍' , thumbnail: '/models/city1/image1/Manhole Cover.png' },
    { id: 'city1_motorcycle', type: 'vehicle', name: 'Motorcycle', modelUrl: '/models/city1/Motorcycle.glb', emoji: '🏍️' , thumbnail: '/models/city1/image1/Motorcycle.png' },
    { id: 'city1_pickup_truck', type: 'vehicle', name: 'Pickup Truck', modelUrl: '/models/city1/Pickup Truck.glb', emoji: '🚗' , thumbnail: '/models/city1/image1/Pickup Truck.png' },
    { id: 'city1_pizza_corner', type: 'building', name: 'Pizza Corner', modelUrl: '/models/city1/Pizza Corner.glb', emoji: '🍕' , thumbnail: '/models/city1/image1/Pizza Corner.png' },
    { id: 'city1_planter_&_bushes', type: 'decoration', name: 'Planter & Bushes', modelUrl: '/models/city1/Planter & Bushes.glb', emoji: '🌳' , thumbnail: '/models/city1/image1/Planter & Bushes.png' },
    { id: 'city1_police_car', type: 'vehicle', name: 'Police Car', modelUrl: '/models/city1/Police Car.glb', emoji: '🚗' , thumbnail: '/models/city1/image1/Police Car.png' },
    { id: 'city1_power_box', type: 'decoration', name: 'Power Box', modelUrl: '/models/city1/Power Box.glb', emoji: '⚙️' , thumbnail: '/models/city1/image1/Power Box.png' },
    { id: 'city1_rb_blank', type: 'decoration', name: 'RB Blank', modelUrl: '/models/city1/RB Blank.glb', emoji: '🏢' , thumbnail: '/models/city1/image1/RB Blank.png' },
    { id: 'city1_road_bits', type: 'decoration', name: 'Road Bits', modelUrl: '/models/city1/Road Bits.glb', emoji: '🏢' , thumbnail: '/models/city1/image1/Road Bits.png' },
    { id: 'city1_rock_band_poster', type: 'decoration', name: 'Rock band poster', modelUrl: '/models/city1/Rock band poster.glb', emoji: '🏢' , thumbnail: '/models/city1/image1/Rock band poster.png' },
    { id: 'city1_roof_exit', type: 'decoration', name: 'Roof Exit', modelUrl: '/models/city1/Roof Exit.glb', emoji: '⚙️' , thumbnail: '/models/city1/image1/Roof Exit.png' },
    { id: 'city1_sports_car_gzj704dxdr', type: 'vehicle', name: 'Sports Car 1', modelUrl: '/models/city1/Sports Car-Gzj704DXdr.glb', emoji: '🚗' , thumbnail: '/models/city1/image1/Sports Car-Gzj704DXdr.png' },
    { id: 'city1_sports_car', type: 'vehicle', name: 'Sports Car 2', modelUrl: '/models/city1/Sports Car.glb', emoji: '🚗' , thumbnail: '/models/city1/image1/Sports Car.png' },
    { id: 'city1_stop_sign', type: 'decoration', name: 'Stop sign', modelUrl: '/models/city1/Stop sign.glb', emoji: '🚦' , thumbnail: '/models/city1/image1/Stop sign.png' },
    { id: 'city1_suv', type: 'vehicle', name: 'SUV', modelUrl: '/models/city1/SUV.glb', emoji: '🚗' , thumbnail: '/models/city1/image1/SUV.png' },
    { id: 'city1_traffic_light', type: 'decoration', name: 'Traffic Light', modelUrl: '/models/city1/Traffic Light.glb', emoji: '🚦' , thumbnail: '/models/city1/image1/Traffic Light.png' },
    { id: 'city1_trah_bag_grey', type: 'decoration', name: 'Trash Bag Grey', modelUrl: '/models/city1/trah bag grey.glb', emoji: '🗑️' , thumbnail: '/models/city1/image1/trah bag grey.png' },
    { id: 'city1_trash_can', type: 'decoration', name: 'Trash Can', modelUrl: '/models/city1/Trash Can.glb', emoji: '🗑️' , thumbnail: '/models/city1/image1/Trash Can.png' },
    { id: 'city1_tree', type: 'decoration', name: 'Tree', modelUrl: '/models/city1/Tree.glb', emoji: '🌳' , thumbnail: '/models/city1/image1/Tree.png' },
    { id: 'city1_van', type: 'vehicle', name: 'Van', modelUrl: '/models/city1/Van.glb', emoji: '🚗' , thumbnail: '/models/city1/image1/Van.png' },
    { id: 'city1_washing_line', type: 'decoration', name: 'Washing Line', modelUrl: '/models/city1/Washing Line.glb', emoji: '🏢' , thumbnail: '/models/city1/image1/Washing Line.png' },
    { id: 'city1_yellow_post_it', type: 'decoration', name: 'Yellow Post-it', modelUrl: '/models/city1/Yellow Post-it.glb', emoji: '🚦' , thumbnail: '/models/city1/image1/Yellow Post-it.png' },
    { id: 'farm1_barn', type: 'building', name: 'Barn', modelUrl: '/farm1/Barn.glb', emoji: '🏠', thumbnail: '/farm1/image1/Barn.png' },
    { id: 'farm1_big_barn', type: 'building', name: 'Big Barn', modelUrl: '/farm1/Big Barn.glb', emoji: '🏠', thumbnail: '/farm1/image1/Big Barn.png' },
    { id: 'farm1_chickencoop', type: 'building', name: 'ChickenCoop', modelUrl: '/farm1/ChickenCoop.glb', emoji: '🏠', thumbnail: '/farm1/image1/ChickenCoop.png' },
    { id: 'farm1_fence_e02pfkkhbr', type: 'decoration', name: 'Fence-e02PFKKhbr', modelUrl: '/farm1/Fence-e02PFKKhbr.glb', emoji: '🚧', thumbnail: '/farm1/image1/Fence-e02PFKKhbr.png' },
    { id: 'farm1_fence', type: 'decoration', name: 'Fence', modelUrl: '/farm1/Fence.glb', emoji: '🚧', thumbnail: '/farm1/image1/Fence.png' },
    { id: 'farm1_open_barn', type: 'building', name: 'Open Barn', modelUrl: '/farm1/Open Barn.glb', emoji: '🏠', thumbnail: '/farm1/image1/Open Barn.png' },
    { id: 'farm1_silo_house', type: 'building', name: 'Silo House', modelUrl: '/farm1/Silo House.glb', emoji: '🏠', thumbnail: '/farm1/image1/Silo House.png' },
    { id: 'farm1_silo', type: 'building', name: 'Silo', modelUrl: '/farm1/Silo.glb', emoji: '🏭', thumbnail: '/farm1/image1/Silo.png' },
    { id: 'farm1_small_barn', type: 'building', name: 'Small Barn', modelUrl: '/farm1/Small Barn.glb', emoji: '🏠', thumbnail: '/farm1/image1/Small Barn.png' },
    { id: 'farm1_tower_windmill', type: 'building', name: 'Tower Windmill', modelUrl: '/farm1/Tower Windmill.glb', emoji: '🏭', thumbnail: '/farm1/image1/Tower Windmill.png' }
  ],
  
  // Daily Quests
  quests: [
    { id: 1, title: 'Walk 2000 steps', progress: 0, total: 2000, reward: '100 Coins', completed: false },
    { id: 2, title: 'Open 3 chests', progress: 0, total: 3, reward: '10 Diamonds', completed: false },
    { id: 3, title: 'Take a photo of a dog', progress: 0, total: 1, reward: 'Dog Pet', completed: false },
  ],
  
  // Actions
  setPlayerName: (name) => set((state) => ({
    player: { ...state.player, name }
  })),

  selectPlacedBuilding: (id) => set({ selectedPlacedBuildingId: id, isMovingBuilding: false }),

  rotatePlacedBuilding: (id) => set((state) => ({
    city: {
      ...state.city,
      buildings: state.city.buildings.map(b =>
        b.id === id ? { ...b, rotationY: (b.rotationY || 0) + Math.PI / 2 } : b
      )
    }
  })),

  movePlacedBuilding: (id, newPosition) => set((state) => ({
    isMovingBuilding: false,
    selectedPlacedBuildingId: null,
    city: {
      ...state.city,
      buildings: state.city.buildings.map(b =>
        b.id === id ? { ...b, position: newPosition } : b
      )
    }
  })),

  deletePlacedBuilding: (id) => set((state) => {
    const buildingToDelete = state.city.buildings.find(b => b.id === id);
    if (!buildingToDelete) return state;
    const price = getItemPrice(buildingToDelete.type);
    return {
      selectedPlacedBuildingId: null,
      isMovingBuilding: false,
      player: {
        ...state.player,
        coins: state.player.coins + price
      },
      city: {
        ...state.city,
        buildings: state.city.buildings.filter(b => b.id !== id)
      }
    };
  }),

  setMovingBuilding: (isMoving) => set({ isMovingBuilding: isMoving }),

  placeBuilding: (buildingId, position, rotationY = 0) => set((state) => {
    const building = state.inventory.find(b => b.id === buildingId);
    if (!building) return state;

    const price = getItemPrice(building.type);
    if (state.player.coins < price) return state;

    return {
      player: {
        ...state.player,
        coins: state.player.coins - price
      },
      city: {
        ...state.city,
        buildings: [...state.city.buildings, { 
          ...building, 
          id: `${building.id}_${Date.now()}`,
          originalInventoryId: building.id,
          position,
          rotationY
        }]
      }
    };
  }),
  
  addCoins: (amount) => set((state) => ({ 
    player: { ...state.player, coins: state.player.coins + amount } 
  })),
  
  addDiamonds: (amount) => set((state) => ({ 
    player: { ...state.player, diamonds: state.player.diamonds + amount } 
  })),
  
  updateQuest: (id, progress) => set((state) => ({
    quests: state.quests.map(q => 
      q.id === id ? { ...q, progress: Math.min(q.total, q.progress + progress), completed: q.progress + progress >= q.total } : q
    )
  })),
}));
