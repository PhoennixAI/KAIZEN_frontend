const fs = require('fs');
let code = fs.readFileSync('src/components/dashboards/DashboardShell.tsx', 'utf8');

code = code.replace(
  /\{\/\* Avatar Drawer Pop-up \*\/\}\n\s*\{showAvatarDrawer && \(\n\s*<>\n\s*<div \n\s*className="fixed inset-0 z-40" \n\s*onClick=\{([^}]+)\} \n\s*\/>\n\s*<div className="fixed bottom-\[72px\] left-4 w-\[270px\] bg-\[#50646A\] text-white rounded-\[22px\] p-5 shadow-2xl border border-white\/15 z-50 transform transition-all duration-200 origin-bottom-left animate-slide-up">/,
  `{/* Avatar Drawer Pop-up */}
          <>
            {showAvatarDrawer && (
              <div 
                className="fixed inset-0 z-40" 
                onClick={$1} 
              />
            )}
            <div className={\`fixed bottom-[72px] left-4 w-[270px] bg-[#50646A] text-white rounded-[22px] p-5 shadow-2xl border border-white/15 z-50 transform transition-all duration-300 origin-bottom-left \${showAvatarDrawer ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto' : 'opacity-0 translate-y-8 scale-95 pointer-events-none'}\`}>`
);
fs.writeFileSync('src/components/dashboards/DashboardShell.tsx', code);
