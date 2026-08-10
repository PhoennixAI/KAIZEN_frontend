const fs = require('fs');
let css = fs.readFileSync('src/app/globals.css', 'utf8');

if (!css.includes('--animate-slide-up')) {
  css = css.replace(
    /@theme inline \{/,
    `@theme inline {
  --animate-slide-up: slide-up 0.3s ease-out;
  @keyframes slide-up {
    from {
      opacity: 0;
      transform: translateY(16px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`
  );
  fs.writeFileSync('src/app/globals.css', css);
}

let tsx = fs.readFileSync('src/components/dashboards/DashboardShell.tsx', 'utf8');
tsx = tsx.replace(
  /animate-in fade-in slide-in-from-bottom-8/g,
  'animate-slide-up'
);
tsx = tsx.replace(
  /animate-in fade-in zoom-in-95/g,
  'animate-slide-up'
);
fs.writeFileSync('src/components/dashboards/DashboardShell.tsx', tsx);
