#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const distElectronPath = path.join(__dirname, '..', 'dist-electron');
const electronPath = path.join(distElectronPath, 'electron');

if (!fs.existsSync(electronPath)) {
  console.error('❌ electron folder not found in dist-electron/');
  process.exit(1);
}

const mainSrc = path.join(electronPath, 'main.js');
const preloadSrc = path.join(electronPath, 'preload.js');
const mainDest = path.join(distElectronPath, 'main.js');
const preloadDest = path.join(distElectronPath, 'preload.js');

if (!fs.existsSync(mainSrc)) {
  console.error('❌ main.js not found in dist-electron/electron/');
  process.exit(1);
}

if (!fs.existsSync(preloadSrc)) {
  console.error('❌ preload.js not found in dist-electron/electron/');
  process.exit(1);
}

fs.copyFileSync(mainSrc, mainDest);
console.log('✅ Copied main.js to dist-electron/');

fs.copyFileSync(preloadSrc, preloadDest);
console.log('✅ Copied preload.js to dist-electron/');


