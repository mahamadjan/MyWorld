const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const modelsDir = 'C:/Users/NoutSpace/OneDrive/Desktop/MyWorld/public/models/city1';
const outputDir = path.join(modelsDir, 'image1');

if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
}

const files = fs.readdirSync(modelsDir).filter(f => f.endsWith('.glb'));

(async () => {
    console.log('Starting photo studio for city1...');
    const browser = await puppeteer.launch({ executablePath: 'C:\\\\Program Files (x86)\\\\Microsoft\\\\Edge\\\\Application\\\\msedge.exe' });
    const page = await browser.newPage();
    
    // We use the running http-server on port 8080 (which serves the public directory)
    await page.goto('http://127.0.0.1:8080/photo_studio.html');
    
    await page.waitForFunction('window.studioReady === true');
    console.log('Studio ready! Taking photos of ' + files.length + ' models...');
    
    for (const file of files) {
        // Models are in /models/city1/ according to the http-server root which is /public
        const url = 'http://127.0.0.1:8080/models/city1/' + encodeURIComponent(file);
        try {
            console.log('Photographing ' + file + '...');
            const dataUrl = await page.evaluate(async (url) => {
                return await window.renderModel(url);
            }, url);
            
            const base64Data = dataUrl.replace(/^data:image\/png;base64,/, "");
            const outPath = path.join(outputDir, file.replace('.glb', '.png'));
            fs.writeFileSync(outPath, base64Data, 'base64');
        } catch(e) {
            console.log('Failed to photograph ' + file + ':', e.message);
        }
    }
    
    await browser.close();
    console.log('Done!');
})();
