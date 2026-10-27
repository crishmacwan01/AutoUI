const fs = require('fs');
const path = require('path');

const COMPONENTS_DIR = path.join(__dirname, 'src/data/components');

if (!fs.existsSync(COMPONENTS_DIR)) {
  fs.mkdirSync(COMPONENTS_DIR, { recursive: true });
}

const componentsMeta = [
  {
    id: "glass-auth-form",
    name: "Glassmorphic Auth Form",
    category: "Authentication",
    desc: "A stunning glassmorphic login/signup form with animated background orbs.",
    filename: "GlassAuthForm.tsx"
  },
  {
    id: "saas-sidebar",
    name: "SaaS Application Sidebar",
    category: "Navigation",
    desc: "A sleek, collapsible sidebar perfect for modern SaaS applications with nested routes.",
    filename: "SaaSSidebar.tsx"
  },
  {
    id: "shuffle-pinned-list",
    name: "Shuffle Pinned Cards",
    category: "Lists & Grids",
    desc: "An interactive grid of cards that shuffles cleanly when interacting with pins.",
    filename: "ShufflePinnedList.tsx"
  }
];

componentsMeta.forEach(meta => {
  const filePath = path.join(__dirname, 'src/components/ui', meta.filename);
  if (fs.existsSync(filePath)) {
    const code = fs.readFileSync(filePath, 'utf-8');
    const data = {
      id: meta.id,
      name: meta.name,
      description: meta.desc,
      category: meta.category,
      filename: meta.filename,
      code: code,
      tags: [meta.category.toLowerCase()]
    };
    
    fs.writeFileSync(
      path.join(COMPONENTS_DIR, `${meta.id}.json`),
      JSON.stringify(data, null, 2),
      'utf-8'
    );
    console.log(`Migrated ${meta.id}`);
  } else {
    console.log(`Could not find ${filePath}`);
  }
});
