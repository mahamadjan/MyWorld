const fs = require('fs');
let c = fs.readFileSync('c:/Users/NoutSpace/OneDrive/Desktop/MyWorld/src/pages/CityView.jsx', 'utf-8');

if (!c.includes('import GPSMap')) {
    c = c.replace('import React, ', "import GPSMap from '../components/GPSMap.jsx';\nimport React, ");
}

const renderIdx = c.lastIndexOf('</>');
if (renderIdx !== -1) {
    c = c.substring(0, renderIdx) + '      <GPSMap />\n    ' + c.substring(renderIdx);
}

fs.writeFileSync('c:/Users/NoutSpace/OneDrive/Desktop/MyWorld/src/pages/CityView.jsx', c);
console.log('GPSMap injected successfully!');
