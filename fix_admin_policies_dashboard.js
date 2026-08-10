const fs = require('fs');
let code = fs.readFileSync('src/components/dashboards/AdminPoliciesDashboard.tsx', 'utf8');

// Imports
code = code.replace(
  /import \{ Plus, Shield, CheckCircle2, Trash2 \} from 'lucide-react';/,
  "import { Plus, Shield, CheckCircle2, Trash2, Eye, EyeOff, Edit3 } from 'lucide-react';"
);
code = code.replace(
  /import \{ PolicyItem, PolicyAnalyticsItem \} from '\.\/types';/,
  "import { PolicyItem, PolicyAnalyticsItem, PolicyCategory } from './types';"
);

// State
code = code.replace(
  /const \[analytics, setAnalytics\] = useState<PolicyAnalyticsItem\[\]>\(\[\]\);/,
  `const [analytics, setAnalytics] = useState<PolicyAnalyticsItem[]>([]);
  const [categories, setCategories] = useState<PolicyCategory[]>([]);`
);

// Loaders
code = code.replace(
  /const analyticsData = await analyticsRes\.json\(\);\n\s*if \(analyticsData\.success\) setAnalytics\(analyticsData\.data \|\| \[\]\);/g,
  `const analyticsData = await analyticsRes.json();
      if (analyticsData.success) setAnalytics(analyticsData.data || []);

      const catRes = await fetch(\`\${apiBase}/policies/categories\`, {
        headers: { Authorization: \`Bearer \${token}\` }
      });
      const catData = await catRes.json();
      if (catData.success) setCategories(catData.data || []);`
);

code = code.replace(
  /Promise\.all\(\[\n\s*fetch\(`\$\{apiBase\}\/policies`, \{ headers: \{ Authorization: `Bearer \$\{token\}` \} \}\)\.then\(r => r\.json\(\)\),\n\s*fetch\(`\$\{apiBase\}\/policies\/analytics`, \{ headers: \{ Authorization: `Bearer \$\{token\}` \} \}\)\.then\(r => r\.json\(\)\)\n\s*\]\)\.then\(\(\[polData, anaData\]\) => \{/g,
  `Promise.all([
      fetch(\`\${apiBase}/policies\`, { headers: { Authorization: \`Bearer \${token}\` } }).then(r => r.json()),
      fetch(\`\${apiBase}/policies/analytics\`, { headers: { Authorization: \`Bearer \${token}\` } }).then(r => r.json()),
      fetch(\`\${apiBase}/policies/categories\`, { headers: { Authorization: \`Bearer \${token}\` } }).then(r => r.json())
    ]).then(([polData, anaData, catData]) => {`
);

code = code.replace(
  /if \(polData\.success\) setPolicies\(polData\.data \|\| \[\]\);\n\s*if \(anaData\.success\) setAnalytics\(anaData\.data \|\| \[\]\);/,
  `if (polData.success) setPolicies(polData.data || []);
        if (anaData.success) setAnalytics(anaData.data || []);
        if (catData.success) setCategories(catData.data || []);`
);

// Add Create Category Handlers
code = code.replace(
  /const handleOpenCreate = \(\) => \{/g,
  `const handleCreateCategory = async () => {
    const name = prompt('Enter new category name:');
    if (!name) return;
    const token = localStorage.getItem('kaizen_access_token');
    try {
      const res = await fetch(\`\${apiBase}/policies/categories\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: \`Bearer \${token}\` },
        body: JSON.stringify({ name })
      });
      const data = await res.json();
      if (data.success && data.data) {
        setCategories(prev => [...prev, data.data]);
        setFormCategory(data.data.name);
      }
    } catch (e) {
      console.error('Failed to create category:', e);
    }
  };

  const handleOpenCreate = () => {`
);

// Filter
code = code.replace(
  /\{?\['ALL', 'HANDBOOK', 'CODE OF CONDUCT', 'IT & SECURITY', 'BENEFITS'\]\.map\(cat => \(/g,
  `{['ALL', ...categories.map(c => c.name)].map(cat => (`
);
code = code.replace(
  /\{?\['ALL', 'HANDBOOK', 'CODE OF CONDUCT', 'IT & SECURITY', 'BENEFITS'\]\n\s*\.map\(cat => \(/g,
  `{['ALL', ...categories.map(c => c.name)].map(cat => (`
);

// Create category button next to search
code = code.replace(
  /<div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">/,
  `<div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
            <button
              onClick={handleCreateCategory}
              className="px-3 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider shrink-0 transition-colors bg-fog dark:bg-slate-dark text-ink hover:bg-stone/20 dark:hover:bg-stone/5 flex items-center gap-1 border border-stone/20"
              title="Add a new policy category"
            >
              <Plus className="w-3 h-3" /> CATEGORY
            </button>`
);


// Form category dynamic
code = code.replace(
  /<select\n\s*value=\{formCategory\}\n\s*onChange=\{e => setFormCategory\(e\.target\.value\)\}\n\s*className="w-8 bg-stone\/10 dark:bg-stone\/5 border border-stone\/60 dark:border-stone\/20 rounded-r-lg text-transparent outline-none cursor-pointer"\n\s*style=\{\{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none', backgroundPosition: 'center', backgroundImage: 'url\("data:image\/svg\+xml;charset=UTF-8,%3csvg xmlns=\\'http:\/\/www\.w3\.org\/2000\/svg\\' viewBox=\\'0 0 24 24\\' fill=\\'none\\' stroke=\\'currentColor\\' stroke-width=\\'2\\' stroke-linecap=\\'round\\' stroke-linejoin=\\'round\\'%3e%3cpolyline points=\\'6 9 12 15 18 9\\'%3e%3c\/polyline%3e%3c\/svg%3e"\)', backgroundRepeat: 'no-repeat', backgroundSize: '16px' \}\}\n\s*>\n\s*<option value="HANDBOOK">COMPANY HANDBOOK<\/option>\n\s*<option value="CODE OF CONDUCT">CODE OF CONDUCT & ETHICS<\/option>\n\s*<option value="IT & SECURITY">IT & SECURITY<\/option>\n\s*<option value="BENEFITS">BENEFITS & LEAVE<\/option>\n\s*<\/select>/,
  `<select
                      value={formCategory}
                      onChange={e => {
                        if (e.target.value === 'ADD_NEW') {
                          handleCreateCategory();
                        } else {
                          setFormCategory(e.target.value);
                        }
                      }}
                      className="w-8 bg-stone/10 dark:bg-stone/5 border border-stone/60 dark:border-stone/20 rounded-r-lg text-transparent outline-none cursor-pointer"
                      style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none', backgroundPosition: 'center', backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns=\\'http://www.w3.org/2000/svg\\' viewBox=\\'0 0 24 24\\' fill=\\'none\\' stroke=\\'currentColor\\' stroke-width=\\'2\\' stroke-linecap=\\'round\\' stroke-linejoin=\\'round\\'%3e%3cpolyline points=\\'6 9 12 15 18 9\\'%3e%3c/polyline%3e%3c/svg%3e")', backgroundRepeat: 'no-repeat', backgroundSize: '16px' }}
                    >
                      {categories.map(c => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                      <option value="ADD_NEW">+ Create New Category</option>
                    </select>`
);

// Actions Icons
code = code.replace(
  /<button\n\s*onClick=\{async \(\) => \{\n\s*const token = localStorage\.getItem\('kaizen_access_token'\);\n\s*await fetch\(`\$\{apiBase\}\/policies\/\$\{p\.id\}`,\n\s*\{[\s\S]*?className="px-2 py-1 bg-stone\/10 hover:bg-stone\/20 dark:hover:bg-stone\/5 text-\[10px\] font-mono rounded text-ink-4 uppercase"\n\s*>\n\s*\{p\.is_published \? 'Unpublish' : 'Publish'\}\n\s*<\/button>/g,
  `<button
                                onClick={async () => {
                                  const token = localStorage.getItem('kaizen_access_token');
                                  await fetch(\`\${apiBase}/policies/\${p.id}\`, {
                                    method: 'PUT',
                                    headers: { 'Content-Type': 'application/json', Authorization: \`Bearer \${token}\` },
                                    body: JSON.stringify({ ...p, is_published: !p.is_published })
                                  });
                                  reloadAdminPolicies();
                                }}
                                className="p-1.5 text-ink-4 hover:text-emerald-600 transition-colors"
                                title={p.is_published ? 'Unpublish policy' : 'Publish policy'}
                              >
                                {p.is_published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>`
);

code = code.replace(
  /<UserGroup02Icon className="w-4 h-4" \/>/,
  `<Edit3 className="w-4 h-4" />`
);


fs.writeFileSync('src/components/dashboards/AdminPoliciesDashboard.tsx', code);
