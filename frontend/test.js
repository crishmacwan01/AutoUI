const fs = require('fs');
const code = fs.readFileSync('src/components/ui/ShufflePinnedList.tsx', 'utf8');
let cleaned = code
  .replace(/import\s+[\s\S]*?from\s+['"].*?['"];?/g, '')
  .replace(/export\s+default\s+function/g, 'function')
  .replace(/export\s+const\s+/g, 'const ')
  .replace(/export\s+function\s+/g, 'function ')
  .replace(/export\s+interface\s+/g, 'interface ')
  .replace(/export\s+type\s+/g, 'type ')
  .replace(/"use client";?/g, '')
  .trim();
console.log(cleaned.substring(0, 500));
console.log('---');
console.log(cleaned.slice(-500));
