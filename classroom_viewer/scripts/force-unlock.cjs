#!/usr/bin/env node

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🔍 Attempting to unlock app.asar file...\n');

const asarPath = path.join(__dirname, '..', 'dist', 'win-unpacked', 'resources', 'app.asar');

if (!fs.existsSync(asarPath)) {
  console.log('✅ app.asar does not exist, no need to unlock');
  process.exit(0);
}

// Try to find and kill processes using the file (Windows)
if (process.platform === 'win32') {
  try {
    // Use handle.exe or similar tool if available
    // For now, just try to kill all electron processes
    execSync('taskkill /F /IM "Teachers Classroom Viewer.exe" /T 2>nul', { stdio: 'ignore' });
    execSync('taskkill /F /IM electron.exe /T 2>nul', { stdio: 'ignore' });
    console.log('✅ Killed Electron processes');
  } catch (e) {
    // Ignore errors
  }
  
  // Wait a bit
  setTimeout(() => {
    console.log('⏳ Please manually close any windows that might be using the file');
    console.log('   Then run: npm run dist');
    process.exit(0);
  }, 2000);
} else {
  console.log('⏳ Please manually close any applications using the file');
  process.exit(0);
}


