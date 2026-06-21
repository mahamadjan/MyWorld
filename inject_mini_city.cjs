const fs = require('fs');

const generateMiniCityStr = `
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

  // 1. ROADS (Grid of 3x3 blocks)
  const xs = [-20, 0, 20];
  const zs = [-20, 0, 20];

  for (let x = -20; x <= 20; x += 2) {
    for (let z = -20; z <= 20; z += 2) {
      const isRoadX = xs.includes(x);
      const isRoadZ = zs.includes(z);
      
      if (isRoadX && isRoadZ) {
        add('cross', 'road_crossroad', 'road', 'Road Crossroad', '/run1/road-crossroad.glb', x, 0.015, z, 0);
      } else if (isRoadX) {
        add('vert', 'road_straight', 'road', 'Road Straight', '/run1/road-straight.glb', x, 0.015, z, Math.PI / 2);
      } else if (isRoadZ) {
        add('horiz', 'road_straight', 'road', 'Road Straight', '/run1/road-straight.glb', x, 0.015, z, 0);
      }
    }
  }

  // 2. CENTRAL PARK (4 inner blocks)
  const parkTrees = [
    { id: 'garden_tree', url: '/garden1/Tree.glb', name: 'Tree' },
    { id: 'garden_pine', url: '/garden1/Pine.glb', name: 'Pine' },
    { id: 'garden_twisted_tree', url: '/garden1/Twisted Tree.glb', name: 'Twisted Tree' }
  ];
  const parkPlants = [
    { id: 'garden_bush_with_flowers', url: '/garden1/Bush with Flowers.glb', name: 'Bush with Flowers' },
    { id: 'garden_mushroom', url: '/garden1/Mushroom.glb', name: 'Mushroom' },
    { id: 'garden_rock_medium', url: '/garden1/Rock Medium.glb', name: 'Rock Medium' },
    { id: 'garden_flower_group', url: '/garden1/Flower Group.glb', name: 'Flower Group' }
  ];
  
  const parkCenters = [
    [-10, -10], [10, -10], [-10, 10], [10, 10]
  ];
  
  parkCenters.forEach(([px, pz]) => {
    // 1 big tree in center of each park block
    const t = parkTrees[Math.floor(Math.random() * parkTrees.length)];
    add('tree', t.id, 'nature', t.name, t.url, px, 0, pz, Math.random() * Math.PI * 2);
    
    // Some random bushes and rocks around the tree
    for(let i=0; i<4; i++) {
       const ox = (Math.random() - 0.5) * 12;
       const oz = (Math.random() - 0.5) * 12;
       const p = parkPlants[Math.floor(Math.random() * parkPlants.length)];
       add('plant', p.id, 'nature', p.name, p.url, px + ox, 0, pz + oz, Math.random() * Math.PI * 2);
    }
  });

  // 3. BUILDINGS ON THE OUTSKIRTS
  // North side
  add('pizza', 'city1_pizza_corner', 'building', 'Pizza Corner', '/models/city1/Pizza Corner.glb', 0, 0, -24, 0);
  add('house', 'start_house_0', 'building', 'Starter House', '/models/LittlestTokyo.glb', -10, 0, -24, 0);
  add('bus', 'city1_bus_stop', 'building', 'Bus Stop', '/models/city1/Bus Stop.glb', 10, 0, -24, 0);

  // South side
  add('big', 'city1_big_building', 'building', 'Big Building', '/models/city1/Big Building.glb', 0, 0, 24, Math.PI);
  add('green', 'city1_building_green', 'building', 'Building Green', '/models/city1/Building Green.glb', -10, 0, 24, Math.PI);
  
  // East side
  add('brown', 'city1_brown_building', 'building', 'Brown Building', '/models/city1/Brown Building.glb', 24, 0, 0, -Math.PI/2);
  
  // West side
  add('red', 'city1_building_red', 'building', 'Building Red', '/models/city1/Building Red.glb', -24, 0, 0, Math.PI/2);

  // Decor
  add('bench', 'city1_bench', 'decoration', 'Bench', '/models/city1/Bench.glb', -2, 0, -18, 0);
  add('atm', 'city1_atm', 'decoration', 'ATM', '/models/city1/ATM.glb', 2, 0, -23, 0);

  return items;
};
`;

const lines = fs.readFileSync('c:/Users/NoutSpace/OneDrive/Desktop/MyWorld/src/store/useStore.js', 'utf-8').split('\n');

const startIdx = lines.findIndex(l => l.includes('const generateDefaultRoads'));
const endIdx = lines.findIndex(l => l.includes('return roads;')) + 2;

const newLines = [
  ...lines.slice(0, startIdx),
  generateMiniCityStr,
  ...lines.slice(endIdx)
];

// Replace the call in INITIAL_STATE
const callIdx = newLines.findIndex(l => l.includes('...generateDefaultRoads()'));
if (callIdx >= 0) {
  newLines[callIdx] = newLines[callIdx].replace('...generateDefaultRoads()', '...generateMiniCity()');
}

// Remove the old 'start_house_0' hardcoded in INITIAL_STATE because we added it in generateMiniCity
const houseIdxStart = newLines.findIndex(l => l.includes("id: 'start_house_0'"));
if (houseIdxStart >= 0) {
  const houseIdxEnd = newLines.findIndex((l, i) => i > houseIdxStart && l.includes('},'));
  newLines.splice(houseIdxStart - 1, houseIdxEnd - houseIdxStart + 2); // Also removes the { before it
}

fs.writeFileSync('c:/Users/NoutSpace/OneDrive/Desktop/MyWorld/src/store/useStore.js', newLines.join('\n'));
console.log('Successfully injected Mini City generator!');
