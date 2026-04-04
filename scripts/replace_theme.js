const fs = require('fs');
const path = require('path');

const DIRECTORIES = [
  'app',
  'components'
];

function getRelativeHookPath(filePath) {
  const fileDepth = filePath.split('/').length - 1; // Relative to 'recipie' root
  // e.g. 'app/login.tsx' -> depth 1 -> '../hooks/useAppTheme'
  // 'app/(tabs)/index.tsx' -> depth 2 -> '../../hooks/useAppTheme'
  // 'components/Home/Header.tsx' -> depth 2 -> '../../hooks/useAppTheme'
  if (fileDepth === 1) return '../hooks/useAppTheme';
  if (fileDepth === 2) return '../../hooks/useAppTheme';
  if (fileDepth === 3) return '../../../hooks/useAppTheme';
  return '../hooks/useAppTheme';
}

function processDirectory(dirPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  for (let entry of entries) {
    const fullPath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      processDirectory(fullPath);
    } else if (entry.isFile() && (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts'))) {
      if (fullPath.includes('useAppTheme.ts') || fullPath.includes('_layout.ts')) {
        // Skip hook itself
      }
      
      let content = fs.readFileSync(fullPath, 'utf8');

      // Check if it imports 'useColorScheme' from 'react-native'
      const matchReactNativeImport = content.match(/import\s+{([^}]*useColorScheme[^}]*)}\s+from\s+['"]react-native['"]/);
      
      if (matchReactNativeImport) {
        // Remove 'useColorScheme' from react-native import
        let newImportStatement = matchReactNativeImport[1].replace(/useColorScheme,?\s*/, '').trim();
        // Edge cases like ", useColorScheme" or "useColorScheme, "
        newImportStatement = newImportStatement.replace(/^,\s*/, '').replace(/,\s*$/, '');

        if (newImportStatement.length > 0) {
           content = content.replace(matchReactNativeImport[0], `import { ${newImportStatement} } from 'react-native'`);
        } else {
           // Completely empty import block
           content = content.replace(matchReactNativeImport[0], '');
        }

        // Add our custom import to the top of the file
        const customImportPath = getRelativeHookPath(fullPath);
        content = `import { useColorScheme } from '${customImportPath}';\n` + content;
        
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}

DIRECTORIES.forEach(dir => processDirectory(dir));
console.log('Theme hooks dynamically re-mapped!');
