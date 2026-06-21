const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const modelsDir = 'C:/Users/NoutSpace/OneDrive/Desktop/MyWorld/public/garden1';
const outputDir = path.join(modelsDir, 'image1');

if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
}

const files = fs.readdirSync(modelsDir).filter(f => f.endsWith('.glb'));

(async () => {
    console.log('Starting photo studio...');
    const browser = await puppeteer.launch({ executablePath: 'C:\\\\Program Files (x86)\\\\Microsoft\\\\Edge\\\\Application\\\\msedge.exe' });
    const page = await browser.newPage();
    
    // Serve from Vite dev server which is running
    await page.goto('http://127.0.0.1:8085/public/photo_studio.html');
    
    // Wait for three.js to load
    await page.waitForFunction('window.studioReady === true');
    console.log('Studio ready! Taking photos of ' + files.length + ' models...');
    
    for (const file of files) {
        const url = 'http://127.0.0.1:8085/public/garden1/' + encodeURIComponent(file);
        try {
            console.log('Photographing ' + file + '...');
            const dataUrl = await page.evaluate(async (url) => {
                return await window.renderModel(url);
            }, url);
            
            const base64Data = dataUrl.replace(/^data:image\/png;base64,/, "");
            const outPath = path.join(outputDir, file.replace('.glb', '.png'));
            fs.writeFileSync(outPath, base64Data, 'base64');
            console.log('Saved ' + outPath);
        } catch (e) {
            console.error('Failed to photograph ' + file, e);
        }
    }
    
    await browser.close();
    console.log('Photo session complete!');
})();
