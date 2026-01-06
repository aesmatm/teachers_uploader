#!/usr/bin/env node

const { execSync } = require('child_process');

console.log('🔍 Searching for Electron processes...');

try {
  // Windows: taskkill
  if (process.platform === 'win32') {
    try {
      execSync('taskkill /F /IM "Teachers Classroom Viewer.exe" /T 2>nul', { stdio: 'ignore' });
      console.log('✅ Killed "Teachers Classroom Viewer.exe"');
    } catch (e) {
      // Process not found, that's okay
    }
    
    try {
      execSync('taskkill /F /IM electron.exe /T 2>nul', { stdio: 'ignore' });
      console.log('✅ Killed electron.exe processes');
    } catch (e) {
      // Process not found, that's okay
    }
  } else {
    // Unix/Linux/Mac
    try {
      execSync('pkill -f "Teachers Classroom Viewer" 2>/dev/null', { stdio: 'ignore' });
      console.log('✅ Killed "Teachers Classroom Viewer" processes');
    } catch (e) {
      // Process not found, that's okay
    }
    
    try {
      execSync('pkill -f electron 2>/dev/null', { stdio: 'ignore' });
      console.log('✅ Killed electron processes');
    } catch (e) {
      // Process not found, that's okay
    }
  }
  
  // Wait a bit for processes to fully terminate
  setTimeout(() => {
    console.log('✅ Process cleanup complete');
  }, 1000);
} catch (err) {
  console.error('⚠️  Error killing processes:', err.message);
}


