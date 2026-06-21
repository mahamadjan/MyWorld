const fs = require('fs');
let content = fs.readFileSync('c:/Users/NoutSpace/OneDrive/Desktop/MyWorld/src/store/useStore.js', 'utf-8');
const lines = content.split('\n');
const newLines = lines.map(line => {
    if (line.includes('modelUrl: \'/models/city1/') && !line.includes('thumbnail:')) {
        const match = line.match(/modelUrl:\s*'(\/models\/city1\/([^']+)\.glb)'/);
        if (match) {
            const name = match[2];
            return line.replace('}', `, thumbnail: '/models/city1/image1/${name}.png' }`);
        }
    }
    return line;
});
fs.writeFileSync('c:/Users/NoutSpace/OneDrive/Desktop/MyWorld/src/store/useStore.js', newLines.join('\n'));
console.log('Successfully added thumbnails to useStore.js');
