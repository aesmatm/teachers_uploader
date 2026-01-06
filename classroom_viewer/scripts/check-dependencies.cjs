#!/usr/bin/env node

/**
 * Pre-build dependency checker
 * Ensures all required dependencies are installed before building
 * Note: Using .cjs extension because package.json has "type": "module"
 */

const fs = require('fs');
const path = require('path');

const requiredDeps = [
  'fabric',
  'react-pdf',
  'react',
  'react-dom',
  'react-router-dom',
  'i18next',
  'react-i18next',
];

const requiredDevDeps = [
  '@types/fabric',
  '@types/react',
  '@types/react-dom',
  '@vitejs/plugin-react',
  'electron',
  'electron-builder',
  'vite',
  'typescript',
  'tailwindcss',
  'postcss',
  'autoprefixer',
];

function checkDependency(packageJson, depName, isDev = false) {
  const deps = isDev ? packageJson.devDependencies : packageJson.dependencies;
  if (!deps || !deps[depName]) {
    console.error(`❌ Missing ${isDev ? 'dev ' : ''}dependency: ${depName}`);
    return false;
  }
  return true;
}

function main() {
  console.log('🔍 Checking dependencies...\n');

  const packageJsonPath = path.join(__dirname, '..', 'package.json');
  
  if (!fs.existsSync(packageJsonPath)) {
    console.error('❌ package.json not found');
    process.exit(1);
  }

  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));
  let allOk = true;

  // Check required dependencies
  console.log('Checking production dependencies...');
  for (const dep of requiredDeps) {
    if (!checkDependency(packageJson, dep, false)) {
      allOk = false;
    }
  }

  // Check required dev dependencies
  console.log('\nChecking dev dependencies...');
  for (const dep of requiredDevDeps) {
    if (!checkDependency(packageJson, dep, true)) {
      allOk = false;
    }
  }

  // Check node_modules exists
  const nodeModulesPath = path.join(__dirname, '..', 'node_modules');
  if (!fs.existsSync(nodeModulesPath)) {
    console.error('\n❌ node_modules directory not found. Run: npm install');
    allOk = false;
  }

  if (allOk) {
    console.log('\n✅ All dependencies are present');
    process.exit(0);
  } else {
    console.error('\n❌ Missing dependencies detected. Please run: npm install');
    process.exit(1);
  }
}

main();

