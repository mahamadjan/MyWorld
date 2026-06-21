const fs = require('fs');

const generateMinimalCityStr = `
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

  // Ring Road Corners (road-bend needs specific rotations to form a loop)
  // top-left
  add('corner', 'road_bend', 'road', 'Road Bend', '/run1/road-bend.glb', -4, 0.015, -4, Math.PI/2); 
  // top-right
  add('corner', 'road_bend', 'road', 'Road Bend', '/run1/road-bend.glb', 4, 0.015, -4, Math.PI); 
  // bottom-right
  add('corner', 'road_bend', 'road', 'Road Bend', '/run1/road-bend.glb', 4, 0.015, 4, -Math.PI/2); 
  // bottom-left
  add('corner', 'road_bend', 'road', 'Road Bend', '/run1/road-bend.glb', -4, 0.015, 4, 0); 

  // Top and bottom edges (straight roads running horizontally)
  for (let x of [-2, 0, 2]) {
    add('horiz', 'road_straight', 'road', 'Road Straight', '/run1/road-straight.glb', x, 0.015, -4, 0); // top
    add('horiz', 'road_straight', 'road', 'Road Straight', '/run1/road-straight.glb', x, 0.015, 4, 0); // bottom
  }
  
  // Left and right edges (straight roads running vertically)
  for (let z of [-2, 0, 2]) {
    add('vert', 'road_straight', 'road', 'Road Straight', '/run1/road-straight.glb', -4, 0.015, z, Math.PI/2); // left
    add('vert', 'road_straight', 'road', 'Road Straight', '/run1/road-straight.glb', 4, 0.015, z, Math.PI/2); // right
  }

  // 1 House inside the loop


  // A single beautiful tree next to it
  add('tree', 'garden_tree', 'nature', 'Tree', '/garden1/Tree.glb', -1.5, 0, -1.5, 0);

  return items;
};
`;

const lines = fs.readFileSync('c:/Users/NoutSpace/OneDrive/Desktop/MyWorld/src/store/useStore.js', 'utf-8').split('\n');

const startIdx = lines.findIndex(l => l.includes('const generateMiniCity = () => {'));
const endIdx = lines.findIndex((l, i) => i > startIdx && l.includes('return items;')) + 2;

const newLines = [
  ...lines.slice(0, startIdx),
  generateMinimalCityStr.trim(),
  ...lines.slice(endIdx)
];

fs.writeFileSync('c:/Users/NoutSpace/OneDrive/Desktop/MyWorld/src/store/useStore.js', newLines.join('\n'));
console.log('Successfully injected Minimal City generator!');
