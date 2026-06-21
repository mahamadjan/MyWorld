const fs = require('fs');
const files = fs.readdirSync('C:/Users/NoutSpace/OneDrive/Desktop/MyWorld/public/garden1').filter(f => f.endsWith('.glb'));
const items = files.map(f => {
    const name = f.replace('.glb', '');
    const id = 'garden_' + name.toLowerCase().replace(/[^a-z0-9]/g, '_');
    return `    {
      id: '${id}',
      name: '${name}',
      category: 'nature',
      type: 'nature',
      cost: 10,
      modelUrl: '/garden1/${f}',
      scale: 1.0,
      thumbnail: '/garden1/image1/${name}.png'
    }`;
});
const replacement = items.join(',\n');
fs.writeFileSync('C:/Users/NoutSpace/OneDrive/Desktop/MyWorld/scratch_replacement.txt', replacement);
