"use server";

import fs from 'fs';
import path from 'path';

export async function getComponentCode(filename: string): Promise<string> {
  try {
    const filePath = path.join(process.cwd(), 'src', 'components', 'ui', filename);
    return fs.readFileSync(filePath, 'utf8');
  } catch (err) {
    return `// Error: Could not load component source code.\n// Ensure the component file exists at src/components/ui/${filename}`;
  }
}

export async function saveComponentAsTSX(filename: string, code: string): Promise<{ success: boolean; message: string }> {
  try {
    let cleanFilename = filename.trim();
    if (!cleanFilename.endsWith('.tsx') && !cleanFilename.endsWith('.ts')) {
      cleanFilename += '.tsx';
    }
    
    const dirPath = path.join(process.cwd(), 'src', 'components', 'ui');
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
    
    const filePath = path.join(dirPath, cleanFilename);
    fs.writeFileSync(filePath, code, 'utf8');
    return { success: true, message: `Successfully saved to src/components/ui/${cleanFilename}` };
  } catch (err: any) {
    return { success: false, message: `Failed to save file: ${err.message}` };
  }
}
