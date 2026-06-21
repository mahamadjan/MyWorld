const fs = require('fs');
const files = fs.readdirSync('C:/Users/NoutSpace/OneDrive/Desktop/MyWorld/public/run1').filter(f => f.endsWith('.glb') && (f.startsWith('road-') || f.startsWith('light-') || f.startsWith('construction-')));
const items = files.map(f => {
    const name = f.replace('.glb', '');
    const id = name.replace(/-/g, '_');
    
    // Create a readable name
    const readableName = name.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    
    return `    { id: '${id}', type: 'road', name: '${readableName}', modelUrl: '/run1/${f}', emoji: '🛣️' }`;
});
const replacement = items.join(',\n');
fs.writeFileSync('C:/Users/NoutSpace/OneDrive/Desktop/MyWorld/scratch_roads.txt', replacement);
