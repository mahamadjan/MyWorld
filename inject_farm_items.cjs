const fs = require('fs');
const path = require('path');

const modelsDir = 'C:/Users/NoutSpace/OneDrive/Desktop/MyWorld/public/farm1';
const files = fs.readdirSync(modelsDir).filter(f => f.endsWith('.glb'));

const items = files.map(f => {
    const name = f.replace('.glb', '');
    const id = 'farm1_' + name.toLowerCase().replace(/[^a-z0-9]/g, '_');
    
    // Categorize based on name
    let type = 'building';
    let emoji = '🏠';
    if (name.includes('Fence')) {
        type = 'decoration';
        emoji = '🚧';
    } else if (name.includes('Barn') || name.includes('Coop') || name.includes('House')) {
        type = 'building';
        emoji = '🏠';
    } else if (name.includes('Silo') || name.includes('Windmill')) {
        type = 'building';
        emoji = '🏭';
    }
    
    return `    { id: '${id}', type: '${type}', name: '${name}', modelUrl: '/farm1/${f}', emoji: '${emoji}', thumbnail: '/farm1/image1/${name}.png' }`;
});

const lines = fs.readFileSync('c:/Users/NoutSpace/OneDrive/Desktop/MyWorld/src/store/useStore.js', 'utf-8').split('\n');
const endIdx = lines.findIndex(l => l.includes('city1_yellow_post_it'));

if (endIdx >= 0) {
    // Add comma to the last item
    lines[endIdx] = lines[endIdx] + ',';
    
    const newLines = [
        ...lines.slice(0, endIdx + 1),
        items.join(',\n'),
        ...lines.slice(endIdx + 1)
    ];
    
    fs.writeFileSync('c:/Users/NoutSpace/OneDrive/Desktop/MyWorld/src/store/useStore.js', newLines.join('\n'));
    console.log('Successfully injected Farm items into inventory!');
} else {
    console.log('Could not find the end of the inventory array!');
}
