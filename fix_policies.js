const fs = require('fs');
const file = '/Users/mac/Documents/GitHub/KAIZEN/KAIZEN_frontend/src/components/dashboards/AdminPoliciesDashboard.tsx';
let code = fs.readFileSync(file, 'utf8');

// 1. Add formIsPublished state
code = code.replace(
  'const [formSignature, setFormSignature] = useState(true);',
  'const [formSignature, setFormSignature] = useState(true);\n  const [formIsPublished, setFormIsPublished] = useState(false);'
);

// 2. Update handleOpenCreate
code = code.replace(
  'setFormSignature(true);\n    setShowModal(true);',
  'setFormSignature(true);\n    setFormIsPublished(false);\n    setShowModal(true);'
);

// 3. Update handleOpenEdit
code = code.replace(
  'setFormSignature(p.requires_signature);\n    setShowModal(true);',
  'setFormSignature(p.requires_signature);\n    setFormIsPublished(p.is_published || false);\n    setShowModal(true);'
);

// 4. Update payload
code = code.replace(
  'requires_signature: formSignature\n    };',
  'requires_signature: formSignature,\n      is_published: formIsPublished\n    };'
);

// 5. Update signature percentage in table
code = code.replace(
  /{stat \? `\$\{stat.total_signatures\} \/ \$\{stat.total_users\}` : '0 \/ 1'}/,
  '{stat ? `${Math.round((stat.total_signatures / (stat.total_users || 1)) * 100)}%` : \'0%\'}'
);

// 6. Add status column header
code = code.replace(
  '<th className="py-3 px-4">Read Time</th>',
  '<th className="py-3 px-4">Read Time</th>\n                  <th className="py-3 px-4">Status</th>'
);

// 7. Add status column data
code = code.replace(
  '<td className="py-3.5 px-4 font-mono text-[10px] text-ink-4">{p.read_time_minutes} min</td>',
  '<td className="py-3.5 px-4 font-mono text-[10px] text-ink-4">{p.read_time_minutes} min</td>\n                          <td className="py-3.5 px-4">\n                            <span className={`font-mono text-[9px] uppercase px-2 py-0.5 rounded font-semibold ${p.is_published ? \'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400\' : \'bg-stone/20 text-ink-4\'}`}>\n                              {p.is_published ? \'PUBLISHED\' : \'DRAFT\'}\n                            </span>\n                          </td>'
);

// 8. Add publish button in actions
code = code.replace(
  /<button\s+onClick=\{\(\) => handleOpenEdit\(p\)\}/,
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
                                className="px-2 py-1 bg-stone/10 hover:bg-stone/20 dark:hover:bg-stone/5 text-[10px] font-mono rounded text-ink-4 uppercase"
                              >
                                {p.is_published ? 'Unpublish' : 'Publish'}
                              </button>\n                              <button\n                                onClick={() => handleOpenEdit(p)}`
);

// 9. Update Category to Split Button
const splitButtonCategory = `
                  <div className="flex">
                    <input
                      type="text"
                      value={formCategory}
                      onChange={e => setFormCategory(e.target.value.toUpperCase())}
                      className="flex-1 bg-fog/50 dark:bg-ink border border-stone/60 dark:border-stone/20 border-r-0 rounded-l-lg p-2.5 text-ink dark:text-off-white outline-none focus:border-slate-dark dark:focus:border-olive"
                    />
                    <select
                      value={formCategory}
                      onChange={e => setFormCategory(e.target.value)}
                      className="w-8 bg-stone/10 dark:bg-stone/5 border border-stone/60 dark:border-stone/20 rounded-r-lg text-transparent outline-none cursor-pointer"
                      style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none', backgroundPosition: 'center', backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns=\\'http://www.w3.org/2000/svg\\' viewBox=\\'0 0 24 24\\' fill=\\'none\\' stroke=\\'currentColor\\' stroke-width=\\'2\\' stroke-linecap=\\'round\\' stroke-linejoin=\\'round\\'%3e%3cpolyline points=\\'6 9 12 15 18 9\\'%3e%3c/polyline%3e%3c/svg%3e")', backgroundRepeat: 'no-repeat', backgroundSize: '16px' }}
                    >
                      <option value="HANDBOOK">COMPANY HANDBOOK</option>
                      <option value="CODE OF CONDUCT">CODE OF CONDUCT & ETHICS</option>
                      <option value="IT & SECURITY">IT & SECURITY</option>
                      <option value="BENEFITS">BENEFITS & LEAVE</option>
                    </select>
                  </div>`;

code = code.replace(
  /<select\s+value=\{formCategory\}.*?<\/select>/s,
  splitButtonCategory.trim()
);

// 10. Add Publish Checkbox in Form
code = code.replace(
  /<label className="flex items-center gap-2 cursor-pointer">\s*<input\s*type="checkbox"\s*checked=\{formMandatory\}/s,
  `<label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formIsPublished}
                    onChange={e => setFormIsPublished(e.target.checked)}
                    className="accent-slate-dark dark:accent-olive w-3.5 h-3.5"
                  />
                  <span className="text-ink dark:text-off-white">Publish immediately</span>
                </label>\n                <label className="flex items-center gap-2 cursor-pointer">\n                  <input\n                    type="checkbox"\n                    checked={formMandatory}`
);

fs.writeFileSync(file, code);
