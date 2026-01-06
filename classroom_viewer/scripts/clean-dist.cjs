#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const distPath = path.join(__dirname, '..', 'dist');

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function deleteFolderRecursive(folderPath, retries = 3) {
  if (!fs.existsSync(folderPath)) {
    return true;
  }

  for (let i = 0; i < retries; i++) {
    try {
      // Try to delete files first
      const files = fs.readdirSync(folderPath);
      for (const file of files) {
        const curPath = path.join(folderPath, file);
        const stat = fs.statSync(curPath);
        
        if (stat.isDirectory()) {
          await deleteFolderRecursive(curPath, retries);
        } else {
          try {
            fs.unlinkSync(curPath);
          } catch (err) {
            if (i === retries - 1) {
              console.error(`⚠️  Cannot delete file: ${curPath}`);
              console.error(`   Error: ${err.message}`);
              return false;
            }
            // Wait a bit before retry
            await sleep(1000);
          }
        }
      }
      
      // Try to remove directory
      fs.rmdirSync(folderPath);
      console.log(`✅ Deleted: ${folderPath}`);
      return true;
    } catch (err) {
      if (i === retries - 1) {
        console.error(`⚠️  Cannot delete folder: ${folderPath}`);
        console.error(`   Error: ${err.message}`);
        console.error(`   Please close any running application windows and try again.`);
        return false;
      }
      // Wait before retry
      await sleep(1000);
    }
  }
  return false;
}

// Use fs.rmSync if available (Node 14.14.0+)
(async () => {
  if (!fs.existsSync(distPath)) {
    console.log('ℹ️  dist/ folder does not exist');
    return;
  }

  // Try to delete specific problematic files/folders first
  const winUnpackedPath = path.join(distPath, 'win-unpacked');
  if (fs.existsSync(winUnpackedPath)) {
    console.log('🗑️  Attempting to delete win-unpacked/...');
    try {
      // Try to delete app.asar first
      const appAsarPath = path.join(winUnpackedPath, 'resources', 'app.asar');
      if (fs.existsSync(appAsarPath)) {
        try {
          fs.unlinkSync(appAsarPath);
          console.log('✅ Deleted app.asar');
        } catch (err) {
          console.log('⚠️  Cannot delete app.asar (may be locked):', err.message);
          console.log('   This is usually okay - electron-builder will overwrite it');
        }
      }
      
      // Try to delete the whole win-unpacked folder
      if (fs.rmSync) {
        try {
          fs.rmSync(winUnpackedPath, { recursive: true, force: true, maxRetries: 3, retryDelay: 1000 });
          console.log('✅ Deleted win-unpacked/');
        } catch (err) {
          console.log('⚠️  Cannot delete win-unpacked/ (may be locked):', err.message);
          console.log('   This is usually okay - electron-builder will overwrite it');
        }
      }
    } catch (err) {
      console.log('⚠️  Error deleting win-unpacked/:', err.message);
    }
  }

  // Delete other files in dist/ (like builder config files)
  try {
    const files = fs.readdirSync(distPath);
    for (const file of files) {
      if (file !== 'win-unpacked') {
        const filePath = path.join(distPath, file);
        try {
          const stat = fs.statSync(filePath);
          if (stat.isDirectory()) {
            if (fs.rmSync) {
              fs.rmSync(filePath, { recursive: true, force: true });
            }
          } else {
            fs.unlinkSync(filePath);
          }
        } catch (err) {
          // Ignore errors for individual files
        }
      }
    }
  } catch (err) {
    // Ignore
  }

  console.log('✅ Cleanup attempt complete');
  console.log('ℹ️  If win-unpacked/ still exists, electron-builder will overwrite it');
})();

