const fs = require('fs');

const files = [
  '/Users/mac/Documents/GitHub/KAIZEN/KAIZEN_frontend/src/components/dashboards/AdminInboxDashboard.tsx',
  '/Users/mac/Documents/GitHub/KAIZEN/KAIZEN_frontend/src/components/dashboards/AdminRitualDashboard.tsx',
  '/Users/mac/Documents/GitHub/KAIZEN/KAIZEN_frontend/src/components/dashboards/AdminKairosDashboard.tsx'
];

files.forEach(file => {
  if (fs.existsSync(file)) {
    let code = fs.readFileSync(file, 'utf8');
    // Replace \` with `
    code = code.replace(/\\`/g, '`');
    // Also replace \$\{ with ${
    code = code.replace(/\\\$\\\{/g, '${');
    code = code.replace(/\\\$\{/g, '${');
    fs.writeFileSync(file, code);
  }
});
