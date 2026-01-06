#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔍 Debugging EXE Structure...\n');

const distPath = path.join(__dirname, '..', 'dist');
const winUnpackedPath = path.join(distPath, 'win-unpacked');
const resourcesPath = path.join(winUnpackedPath, 'resources');
const appAsarPath = path.join(resourcesPath, 'app.asar');

console.log('Checking paths:');
console.log('  dist:', distPath, fs.existsSync(distPath) ? '✅' : '❌');
console.log('  win-unpacked:', winUnpackedPath, fs.existsSync(winUnpackedPath) ? '✅' : '❌');
console.log('  resources:', resourcesPath, fs.existsSync(resourcesPath) ? '✅' : '❌');
console.log('  app.asar:', appAsarPath, fs.existsSync(appAsarPath) ? '✅' : '❌');

if (fs.existsSync(resourcesPath)) {
    console.log('\n📁 Contents of resources/:');
    try {
        const resourcesContents = fs.readdirSync(resourcesPath);
        resourcesContents.forEach(item => {
            const itemPath = path.join(resourcesPath, item);
            const stats = fs.statSync(itemPath);
            console.log(`  ${item} (${stats.isDirectory() ? 'dir' : 'file'})`);
        });
    } catch (e) {
        console.error('  Error reading resources:', e.message);
    }
}

if (fs.existsSync(winUnpackedPath)) {
    console.log('\n📁 Contents of win-unpacked/:');
    try {
        const unpackedContents = fs.readdirSync(winUnpackedPath);
        unpackedContents.forEach(item => {
            const itemPath = path.join(winUnpackedPath, item);
            const stats = fs.statSync(itemPath);
            console.log(`  ${item} (${stats.isDirectory() ? 'dir' : 'file'})`);
        });
    } catch (e) {
        console.error('  Error reading win-unpacked:', e.message);
    }
}

// Check for EXE
const exePath = path.join(winUnpackedPath, 'Teachers Classroom Viewer.exe');
console.log('\n📄 EXE file:', exePath, fs.existsSync(exePath) ? '✅' : '❌');

// Check for installer
const installerPath = path.join(distPath, 'Teachers Classroom Viewer Setup 1.0.0.exe');
console.log('📦 Installer:', installerPath, fs.existsSync(installerPath) ? '✅' : '❌');

console.log('\n💡 To extract and inspect app.asar:');
console.log('   npx asar extract dist/win-unpacked/resources/app.asar dist/win-unpacked/resources/app-extracted');