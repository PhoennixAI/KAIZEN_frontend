const fs = require('fs');
const file = '/Users/mac/Documents/GitHub/KAIZEN/KAIZEN_frontend/src/components/dashboards/DashboardShell.tsx';
let code = fs.readFileSync(file, 'utf8');

// Add states
const statesToAdd = `
  const [showTeamDropdown, setShowTeamDropdown] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const formattedDate = new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
`;

if (!code.includes('showTeamDropdown')) {
  code = code.replace(/const \[openStaffSections.*?\n/s, match => statesToAdd + '\n' + match);
}

// Ensure Search results and mock data
const mockDataToAdd = `
  const mockTeamMembers = [
    { initials: 'MS', name: 'Mayah Shobooye', role: 'Designer', bg: 'bg-slate' },
    { initials: 'LM', name: 'Lena Marsh', role: 'Developer', bg: 'bg-slate-light' },
    { initials: 'VW', name: 'Valerie Wilcox', role: 'Manager', bg: 'bg-olive-dark' },
    { initials: 'GB', name: 'George B', role: 'Engineer', bg: 'bg-stone' },
    { initials: 'JD', name: 'John Doe', role: 'Support', bg: 'bg-slate-dark' },
    { initials: 'AS', name: 'Alice S', role: 'HR', bg: 'bg-emerald-600' },
  ];
`;

if (!code.includes('mockTeamMembers')) {
  code = code.replace(/const \[openStaffSections.*?\n/s, match => mockDataToAdd + '\n' + match);
}

// Replace the Date
code = code.replace(/<span className="text-ink-4">Sunday, 5 July 2026<\/span>/g, '<span className="text-ink-4">{formattedDate}</span>');

// We will do the rest of the replacements via multi_replace tool to be safe and clean.
fs.writeFileSync(file, code);
