#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const exePath = path.join(__dirname, '..', 'dist', 'win-unpacked', 'Teachers Classroom Viewer.exe');

console.log('🔍 Checking EXE file...\n');

if (!fs.existsSync(exePath)) {
  console.error('❌ EXE file not found at:', exePath);
  console.log('\nPlease run: npm run dist');
  process.exit(1);
}

const stats = fs.statSync(exePath);
console.log('✅ EXE file found');
console.log('   Path:', exePath);
console.log('   Size:', (stats.size / 1024 / 1024).toFixed(2), 'MB');
console.log('   Modified:', stats.mtime.toLocaleString());
console.log('\n📋 Checking required files...\n');

// Check if dist/index.html exists
const indexPath = path.join(__dirname, '..', 'dist', 'index.html');
if (fs.existsSync(indexPath)) {
  console.log('✅ dist/index.html exists');
} else {
  console.error('❌ dist/index.html not found');
  console.log('   Please run: npm run build');
}

// Check if dist-electron/main.js exists
const mainPath = path.join(__dirname, '..', 'dist-electron', 'main.js');
if (fs.existsSync(mainPath)) {
  console.log('✅ dist-electron/main.js exists');
} else {
  console.error('❌ dist-electron/main.js not found');
  console.log('   Please run: npm run build:electron');
}

// Check if config.json exists
const configPath = path.join(__dirname, '..', 'config.json');
if (fs.existsSync(configPath)) {
  console.log('✅ config.json exists');
  try {
    const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    if (config.viewer_token === 'YOUR_VIEWER_TOKEN_HERE') {
      console.log('⚠️  Warning: config.json has default token value');
    }
    if (config.classroom_code === 'CLASS_A') {
      console.log('⚠️  Warning: config.json has default classroom code');
    }
  } catch (e) {
    console.error('❌ config.json is invalid JSON');
  }
} else {
  console.error('❌ config.json not found');
}

console.log('\n💡 To test the EXE:');
console.log('   1. Double-click:', exePath);
console.log('   2. Or run from command line:', exePath);
console.log('\n💡 If EXE doesn\'t work:');
console.log('   1. Check Windows Event Viewer for errors');
console.log('   2. Run from command line to see console output');
console.log('   3. Check that config.json is in resources folder');


