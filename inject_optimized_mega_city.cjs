const fs = require('fs');

const generateMegaCityStr = `
const generateMiniCity = () => {
  const items = [];
  let idCounter = 0;
  
  const add = (id, originalInventoryId, type, name, modelUrl, x, y, z, rotY) => {
    items.push({
      id: \`\${id}_\${idCounter++}\`,
      originalInventoryId,
      type,
      name,
      modelUrl,
      position: [x, y, z],
      rotationY: rotY
    });
  };

  // 1. OPTIMIZED ROAD GRID (5x5 lines = 16 blocks)
  const gridSpacing = 24;
  const gridLines = [-48, -24, 0, 24, 48];

  for (let x = -48; x <= 48; x += 2) {
    for (let z = -48; z <= 48; z += 2) {
      const isRoadX = gridLines.includes(x);
      const isRoadZ = gridLines.includes(z);
      
      if (isRoadX && isRoadZ) {
        add('cross', 'road_crossroad', 'road', 'Road Crossroad', '/run1/road-crossroad.glb', x, 0.015, z, 0);
      } else if (isRoadX) {
        add('vert', 'road_straight', 'road', 'Road Straight', '/run1/road-straight.glb', x, 0.015, z, Math.PI / 2);
      } else if (isRoadZ) {
        add('horiz', 'road_straight', 'road', 'Road Straight', '/run1/road-straight.glb', x, 0.015, z, 0);
      }
    }
  }

  // Assets
  const parkTrees = [
    { id: 'garden_tree', url: '/garden1/Tree.glb', name: 'Tree' },
    { id: 'garden_pine', url: '/garden1/Pine.glb', name: 'Pine' },
    { id: 'garden_twisted_tree', url: '/garden1/Twisted Tree.glb', name: 'Twisted Tree' }
  ];
  const parkPlants = [
    { id: 'garden_bush_with_flowers', url: '/garden1/Bush with Flowers.glb', name: 'Bush with Flowers' },
    { id: 'garden_bush', url: '/garden1/Bush.glb', name: 'Bush' },
    { id: 'garden_mushroom', url: '/garden1/Mushroom.glb', name: 'Mushroom' },
    { id: 'garden_rock_medium', url: '/garden1/Rock Medium.glb', name: 'Rock Medium' },
    { id: 'garden_flower_group', url: '/garden1/Flower Group.glb', name: 'Flower Group' },
    { id: 'garden_grass_wispy', url: '/garden1/Grass Wispy.glb', name: 'Grass Wispy' },
    { id: 'garden_plant_big', url: '/garden1/Plant Big.glb', name: 'Plant Big' }
  ];
  
  const buildings = [
    { id: 'city1_pizza_corner', url: '/models/city1/Pizza Corner.glb', name: 'Pizza Corner' },
    { id: 'start_house_0', url: '/models/LittlestTokyo.glb', name: 'Starter House' },
    { id: 'city1_bus_stop', url: '/models/city1/Bus Stop.glb', name: 'Bus Stop' },
    { id: 'city1_big_building', url: '/models/city1/Big Building.glb', name: 'Big Building' },
    { id: 'city1_building_green', url: '/models/city1/Building Green.glb', name: 'Building Green' },
    { id: 'city1_brown_building', url: '/models/city1/Brown Building.glb', name: 'Brown Building' },
    { id: 'city1_building_red', url: '/models/city1/Building Red.glb', name: 'Building Red' },
    { id: 'city1_building_red_corner', url: '/models/city1/Building Red Corner.glb', name: 'Building Red Corner' },
    { id: 'city1_greenhouse', url: '/models/city1/Greenhouse.glb', name: 'Greenhouse' }
  ];

  // 2. FILL BLOCKS WITH OPTIMIZED DENSITY
  for (let bx = 0; bx < gridLines.length - 1; bx++) {
    for (let bz = 0; bz < gridLines.length - 1; bz++) {
      const startX = gridLines[bx] + 4;
      const endX = gridLines[bx+1] - 4;
      const startZ = gridLines[bz] + 4;
      const endZ = gridLines[bz+1] - 4;
      
      const blockType = Math.random(); 

      if (blockType < 0.35) {
         // --- PARK BLOCK ---
         // 2-4 Big Trees (Optimized)
         const numTrees = 2 + Math.floor(Math.random() * 3);
         for (let i = 0; i < numTrees; i++) {
           const px = startX + Math.random() * (endX - startX);
           const pz = startZ + Math.random() * (endZ - startZ);
           const t = parkTrees[Math.floor(Math.random() * parkTrees.length)];
           add('tree', t.id, 'nature', t.name, t.url, px, 0, pz, Math.random() * Math.PI * 2);
         }
         // 10-20 Plants and bushes (Low polygon)
         const numPlants = 10 + Math.floor(Math.random() * 11);
         for(let i = 0; i < numPlants; i++) {
           const px = startX + Math.random() * (endX - startX);
           const pz = startZ + Math.random() * (endZ - startZ);
           const p = parkPlants[Math.floor(Math.random() * parkPlants.length)];
           add('plant', p.id, 'nature', p.name, p.url, px, 0, pz, Math.random() * Math.PI * 2);
         }
      } else {
         // --- RESIDENTIAL/COMMERCIAL BLOCK ---
         // 3-5 Buildings per block
         const numBuildings = 3 + Math.floor(Math.random() * 3);
         for (let i = 0; i < numBuildings; i++) {
           const px = startX + 2 + Math.random() * (endX - startX - 4);
           const pz = startZ + 2 + Math.random() * (endZ - startZ - 4);
           const b = buildings[Math.floor(Math.random() * buildings.length)];
           const rot = (Math.floor(Math.random() * 4) * Math.PI) / 2;
           add('building', b.id, 'building', b.name, b.url, px, 0, pz, rot);
         }
         
         // 5 small bushes filling the gaps
         const numBushes = 5 + Math.floor(Math.random() * 3);
         for(let i = 0; i < numBushes; i++) {
           const px = startX + Math.random() * (endX - startX);
           const pz = startZ + Math.random() * (endZ - startZ);
           const p = parkPlants[Math.floor(Math.random() * parkPlants.length)];
           add('plant', p.id, 'nature', p.name, p.url, px, 0, pz, Math.random() * Math.PI * 2);
         }
      }
    }
  }

  return items;
};
`;

const lines = fs.readFileSync('c:/Users/NoutSpace/OneDrive/Desktop/MyWorld/src/store/useStore.js', 'utf-8').split('\n');

const startIdx = lines.findIndex(l => l.includes('const generateMiniCity = () => {'));
const endIdx = lines.findIndex((l, i) => i > startIdx && l.includes('return items;')) + 2;

const newLines = [
  ...lines.slice(0, startIdx),
  generateMegaCityStr.trim(),
  ...lines.slice(endIdx)
];

fs.writeFileSync('c:/Users/NoutSpace/OneDrive/Desktop/MyWorld/src/store/useStore.js', newLines.join('\n'));
console.log('Successfully injected OPTIMIZED Mega City generator!');
