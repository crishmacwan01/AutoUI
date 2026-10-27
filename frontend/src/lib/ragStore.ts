// Local RAG Store for Components
// This stores essential component data locally to avoid exceeding MongoDB limits.
import fs from 'fs';
import path from 'path';

export interface ComponentData {
  id: string;
  name: string;
  description: string;
  category?: string;
  filename?: string;
  code: string;
  tags: string[];
}

const COMPONENTS_DIR = path.join(process.cwd(), 'src/data/components');

export function saveComponentLocally(component: ComponentData) {
  if (!fs.existsSync(COMPONENTS_DIR)) {
    fs.mkdirSync(COMPONENTS_DIR, { recursive: true });
  }
  
  const filePath = path.join(COMPONENTS_DIR, `${component.id}.json`);
  fs.writeFileSync(filePath, JSON.stringify(component, null, 2), 'utf-8');
}

export function getAllLocalComponents(): ComponentData[] {
  if (!fs.existsSync(COMPONENTS_DIR)) {
    return [];
  }
  
  const files = fs.readdirSync(COMPONENTS_DIR);
  return files.map(file => {
    const filePath = path.join(COMPONENTS_DIR, file);
    const content = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(content) as ComponentData;
  });
}

export function getComponentRAGContext(query?: string): string {
  const components = getAllLocalComponents();
  
  const tokenGuidelines = `Design System Tokens:
- Backgrounds: Dark aesthetic (#0a0a0c, bg-black/40, bg-white/5 for glass panels)
- Borders: border border-white/10, subtle glows, rounded-2xl or rounded-xl
- Accent Gradients: bg-gradient-to-br from-primary (#4f46e5) to-secondary (#7c03d3)
- Typography: text-white headings, text-foreground/60 secondary, text-xs/text-sm UI labels
- Icons: Lucide React icons
- Micro-interactions: hover:scale-[1.02] active:scale-[0.98] transition-all`;

  if (components.length === 0) return tokenGuidelines;

  // Pick only 1 relevant component to keep total prompt under 1,000 tokens
  const queryLower = (query || '').toLowerCase();
  const matched = components.find(c => 
    queryLower.includes(c.name.toLowerCase()) || 
    (c.category && queryLower.includes(c.category.toLowerCase())) ||
    c.tags.some(t => queryLower.includes(t.toLowerCase()))
  ) || components[0];

  const compactSample = matched.code.length > 1200 
    ? matched.code.slice(0, 1200) + '\n// ... [trimmed for token limit]' 
    : matched.code;

  return `${tokenGuidelines}

Sample Reference (${matched.name}):
\`\`\`tsx
${compactSample}
\`\`\``;
}

export function deleteLocalComponent(id: string): boolean {
  if (!fs.existsSync(COMPONENTS_DIR)) {
    return false;
  }
  
  const filePath = path.join(COMPONENTS_DIR, `${id}.json`);
  if (fs.existsSync(filePath)) {
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const component = JSON.parse(content) as ComponentData;
      if (component.filename) {
        const tsxPath = path.join(process.cwd(), 'src', 'components', 'ui', component.filename);
        if (fs.existsSync(tsxPath)) {
          fs.unlinkSync(tsxPath);
        }
      }
    } catch (e) {
      console.error("Error deleting component file:", e);
    }
    fs.unlinkSync(filePath);
    return true;
  }
  return false;
}

