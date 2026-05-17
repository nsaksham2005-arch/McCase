import json

with open("colleges_data.json", "r") as f:
    colleges_data_str = f.read()

with open("/Users/saksham/Downloads/McCase/resources.html", "r") as f:
    html = f.read()

# Find start of colleges-list
start_idx = html.find('<div class="colleges-list"')
# Find end of colleges-list
# It's right before <!-- Right side: Selection detail -->
end_idx = html.find('<!-- Right side: Selection detail -->')

new_html = html[:start_idx] + '<div id="collegesContainer" class="colleges-list" style="display: flex; flex-direction: column; gap: 16px;"></div>\n            </div>\n\n            ' + html[end_idx:]

# Now replace the script block
script_start = new_html.find('<script>\n      document.addEventListener(\'DOMContentLoaded\', () => {')
if script_start == -1:
    script_start = new_html.find('<script>\n      document.addEventListener("DOMContentLoaded"')

if script_start != -1:
    script_end = new_html.find('</script>\n  </body>', script_start)
    
    script_content = f"""<script>
      const COLLEGES_DATA = {colleges_data_str};

      const container = document.getElementById('collegesContainer');

      const activeStyle = '1px solid rgba(29, 143, 82, 0.4)';
      const activeBg = 'white';
      const activeColor = 'var(--accent-deep)';

      const inactiveStyle = '1.5px dashed rgba(16, 19, 17, 0.15)';
      const inactiveBg = 'transparent';
      const inactiveColor = 'var(--muted)';

      function createYearButton(college, year, fileObj) {{
          const btn = document.createElement('button');
          btn.className = 'year-button';
          btn.textContent = year;
          
          btn.style.width = '56px';
          btn.style.height = '56px';
          btn.style.borderRadius = '50%';
          btn.style.border = inactiveStyle;
          btn.style.background = inactiveBg;
          btn.style.color = inactiveColor;
          btn.style.fontWeight = '500';
          btn.style.fontSize = '1rem';
          btn.style.cursor = 'pointer';
          btn.style.display = 'flex';
          btn.style.alignItems = 'center';
          btn.style.justifyContent = 'center';
          btn.style.fontFamily = 'inherit';
          btn.style.transition = 'all 0.2s ease';
          btn.style.position = 'relative';

          btn.dataset.college = college;
          btn.dataset.year = year;
          
          if (typeof fileObj === 'object') {{
              btn.dataset.fileObj = JSON.stringify(fileObj);
          }} else {{
              btn.dataset.file = fileObj || 'dummy.pdf';
          }}

          return btn;
      }}

      function renderColleges() {{
          container.innerHTML = '';
          
          COLLEGES_DATA.forEach(collegeData => {{
              const card = document.createElement('div');
              card.className = 'college-card glass-card';
              card.style.padding = '32px';
              card.style.borderRadius = 'var(--radius-xl)';
              card.style.display = 'grid';
              card.style.gridTemplateColumns = 'auto 1fr auto';
              card.style.gap = '32px';
              card.style.alignItems = 'center';
              card.style.background = 'white';
              
              const leftDiv = document.createElement('div');
              leftDiv.style.display = 'flex';
              leftDiv.style.flexDirection = 'column';
              leftDiv.style.gap = '12px';
              leftDiv.style.minWidth = '120px';
              
              const badge1 = document.createElement('span');
              badge1.style.background = 'var(--accent-soft)';
              badge1.style.color = 'var(--accent-deep)';
              badge1.style.padding = '8px 16px';
              badge1.style.borderRadius = '99px';
              badge1.style.fontSize = '0.85rem';
              badge1.style.fontWeight = '600';
              badge1.style.textAlign = 'center';
              badge1.textContent = collegeData.name;
              
              const badge2 = document.createElement('span');
              badge2.style.background = 'var(--accent-soft)';
              badge2.style.color = 'var(--accent-deep)';
              badge2.style.padding = '8px 16px';
              badge2.style.borderRadius = '99px';
              badge2.style.fontSize = '0.85rem';
              badge2.style.fontWeight = '600';
              badge2.style.textAlign = 'center';
              badge2.textContent = `${{collegeData.years.length}} year view`;
              
              leftDiv.appendChild(badge1);
              leftDiv.appendChild(badge2);
              
              const midDiv = document.createElement('div');
              midDiv.style.paddingRight = '16px';
              
              const title = document.createElement('h3');
              title.style.margin = '0 0 8px 0';
              title.style.fontSize = '1.4rem';
              title.style.fontFamily = "'Space Grotesk', sans-serif";
              title.style.fontWeight = '700';
              title.textContent = collegeData.name;
              
              const desc = document.createElement('p');
              desc.style.margin = '0';
              desc.style.color = 'var(--muted)';
              desc.style.fontSize = '1.05rem';
              desc.style.maxWidth = '320px';
              desc.style.lineHeight = '1.6';
              desc.textContent = `Browse available case books from ${{collegeData.name}} by clicking a year on the right.`;
              
              midDiv.appendChild(title);
              midDiv.appendChild(desc);
              
              const yearsDiv = document.createElement('div');
              yearsDiv.className = 'years-row';
              yearsDiv.style.display = 'flex';
              yearsDiv.style.gap = '12px';
              yearsDiv.style.alignItems = 'center';
              
              const maxVisible = 5;
              const visibleYears = collegeData.years.slice(0, maxVisible);
              const hiddenYears = collegeData.years.slice(maxVisible);
              
              visibleYears.forEach(year => {{
                  const btn = createYearButton(collegeData.name, year, collegeData.files[year]);
                  yearsDiv.appendChild(btn);
              }});
              
              if (hiddenYears.length > 0) {{
                  const moreWrapper = document.createElement('div');
                  moreWrapper.style.position = 'relative';
                  
                  const moreBtn = document.createElement('button');
                  moreBtn.className = 'more-btn';
                  moreBtn.style.padding = '0 16px';
                  moreBtn.style.height = '56px';
                  moreBtn.style.borderRadius = '99px';
                  moreBtn.style.border = inactiveStyle;
                  moreBtn.style.background = 'transparent';
                  moreBtn.style.color = 'var(--muted)';
                  moreBtn.style.fontWeight = '500';
                  moreBtn.style.fontSize = '0.9rem';
                  moreBtn.style.cursor = 'pointer';
                  moreBtn.style.fontFamily = 'inherit';
                  moreBtn.textContent = `+${{hiddenYears.length}} more`;
                  
                  const dropdown = document.createElement('div');
                  dropdown.className = 'years-dropdown hidden';
                  dropdown.style.position = 'absolute';
                  dropdown.style.top = 'calc(100% + 8px)';
                  dropdown.style.right = '0';
                  dropdown.style.background = 'rgba(255, 255, 255, 0.9)';
                  dropdown.style.backdropFilter = 'blur(12px)';
                  dropdown.style.border = '1px solid rgba(255, 255, 255, 0.3)';
                  dropdown.style.borderRadius = 'var(--radius-lg)';
                  dropdown.style.padding = '12px';
                  dropdown.style.display = 'grid';
                  dropdown.style.gridTemplateColumns = 'repeat(3, 1fr)';
                  dropdown.style.gap = '8px';
                  dropdown.style.boxShadow = '0 10px 40px rgba(0,0,0,0.08)';
                  dropdown.style.zIndex = '100';
                  dropdown.style.minWidth = '200px';
                  
                  hiddenYears.forEach(year => {{
                      const btn = createYearButton(collegeData.name, year, collegeData.files[year]);
                      dropdown.appendChild(btn);
                  }});
                  
                  moreWrapper.appendChild(moreBtn);
                  moreWrapper.appendChild(dropdown);
                  yearsDiv.appendChild(moreWrapper);
              }}
              
              card.appendChild(leftDiv);
              card.appendChild(midDiv);
              card.appendChild(yearsDiv);
              
              container.appendChild(card);
          }});
      }}

      function updateSelection(college, yearLabel, file) {{
          const selTitle = document.getElementById('selTitle');
          const selDesc = document.getElementById('selDesc');
          const selPill = document.getElementById('selPill');
          const selMeta = document.getElementById('selMeta');
          const selBtn = document.getElementById('selBtn');

          selTitle.textContent = `${{college}} ${{yearLabel}}`;
          selDesc.textContent = `Consulting Case Book from ${{college}} for the year ${{yearLabel}}.`;
          selPill.style.display = 'inline-block';
          selPill.textContent = `${{college}} • ${{yearLabel}}`;
          
          if (file && file !== 'dummy.pdf') {{
              selMeta.textContent = `PDF • 3.4 MB`;
              selBtn.className = 'button button-primary open-pdf-btn';
              selBtn.style.background = 'var(--accent)';
              selBtn.style.cursor = 'pointer';
              selBtn.style.pointerEvents = 'auto';
              
              selBtn.setAttribute('data-file', file);
              selBtn.setAttribute('data-title', `${{college}} Consulting Case Book`);
              selBtn.setAttribute('data-meta', `${{college}} • ${{yearLabel}}`);
          }} else {{
              selMeta.textContent = `PDF • File Missing`;
              selBtn.className = 'button';
              selBtn.style.background = '#95c8a7';
              selBtn.style.cursor = 'default';
              selBtn.style.pointerEvents = 'none';
              selBtn.removeAttribute('data-file');
          }}
      }}

      function activateButton(btn) {{
          document.querySelectorAll('.year-button:not(.ab-option)').forEach(b => {{
              b.style.border = inactiveStyle;
              b.style.background = inactiveBg;
              b.style.color = inactiveColor;
          }});
          btn.style.border = activeStyle;
          btn.style.background = activeBg;
          btn.style.color = activeColor;
      }}

      document.addEventListener('DOMContentLoaded', () => {{
          renderColleges();
      }});

      document.addEventListener('click', (e) => {{
          if (!e.target.closest('.more-btn') && !e.target.closest('.year-button')) {{
              document.querySelectorAll('.years-dropdown:not(.hidden), .ab-dropdown:not(.hidden)').forEach(d => {{
                  d.classList.add('hidden');
              }});
          }}

          const moreBtn = e.target.closest('.more-btn');
          if (moreBtn) {{
              e.stopPropagation();
              const dropdown = moreBtn.nextElementSibling;
              document.querySelectorAll('.years-dropdown:not(.hidden), .ab-dropdown:not(.hidden)').forEach(d => {{
                  if (d !== dropdown) d.classList.add('hidden');
              }});
              if (dropdown) dropdown.classList.toggle('hidden');
              return;
          }}

          const yearBtn = e.target.closest('.year-button');
          if (yearBtn) {{
              if (yearBtn.classList.contains('ab-option')) {{
                  const college = yearBtn.dataset.college;
                  const year = yearBtn.dataset.year;
                  const version = yearBtn.dataset.version;
                  const file = yearBtn.dataset.file;
                  
                  const parentRow = yearBtn.closest('.years-row') || yearBtn.closest('.years-dropdown');
                  if (parentRow) {{
                      const parentBtn = parentRow.querySelector(`.year-button[data-year="${{year}}"]`);
                      if (parentBtn) activateButton(parentBtn);
                  }}
                  
                  updateSelection(college, `${{year}} Option ${{version}}`, file);
                  
                  const abDropdown = yearBtn.closest('.ab-dropdown');
                  if (abDropdown) abDropdown.classList.add('hidden');
                  
                  return;
              }}

              const fileObjStr = yearBtn.dataset.fileObj;
              if (fileObjStr) {{
                  let abDropdown = yearBtn.querySelector('.ab-dropdown');
                  if (!abDropdown) {{
                      const fileObj = JSON.parse(fileObjStr);
                      abDropdown = document.createElement('div');
                      abDropdown.className = 'ab-dropdown';
                      abDropdown.style.position = 'absolute';
                      abDropdown.style.top = 'calc(100% + 8px)';
                      abDropdown.style.left = '50%';
                      abDropdown.style.transform = 'translateX(-50%)';
                      abDropdown.style.background = 'rgba(255, 255, 255, 0.9)';
                      abDropdown.style.backdropFilter = 'blur(12px)';
                      abDropdown.style.border = '1px solid rgba(255, 255, 255, 0.3)';
                      abDropdown.style.borderRadius = 'var(--radius-lg)';
                      abDropdown.style.padding = '8px';
                      abDropdown.style.display = 'flex';
                      abDropdown.style.flexDirection = 'column';
                      abDropdown.style.gap = '4px';
                      abDropdown.style.boxShadow = '0 10px 40px rgba(0,0,0,0.08)';
                      abDropdown.style.zIndex = '100';
                      abDropdown.style.minWidth = '120px';
                      
                      Object.keys(fileObj).forEach(version => {{
                          const optBtn = document.createElement('button');
                          optBtn.className = 'year-button ab-option';
                          optBtn.textContent = `Option ${{version}}`;
                          optBtn.style.padding = '8px 16px';
                          optBtn.style.borderRadius = 'var(--radius-md)';
                          optBtn.style.border = 'none';
                          optBtn.style.background = 'transparent';
                          optBtn.style.cursor = 'pointer';
                          optBtn.style.fontSize = '0.9rem';
                          optBtn.style.color = 'var(--text)';
                          optBtn.style.textAlign = 'left';
                          optBtn.style.transition = 'background 0.2s';
                          optBtn.onmouseover = () => optBtn.style.background = 'rgba(0,0,0,0.05)';
                          optBtn.onmouseout = () => optBtn.style.background = 'transparent';
                          
                          optBtn.dataset.college = yearBtn.dataset.college;
                          optBtn.dataset.year = yearBtn.dataset.year;
                          optBtn.dataset.version = version;
                          optBtn.dataset.file = fileObj[version];
                          
                          abDropdown.appendChild(optBtn);
                      }});
                      yearBtn.appendChild(abDropdown);
                  }}
                  
                  document.querySelectorAll('.years-dropdown:not(.hidden), .ab-dropdown:not(.hidden)').forEach(d => {{
                      if (d !== abDropdown) d.classList.add('hidden');
                  }});
                  abDropdown.classList.toggle('hidden');
              }} else {{
                  activateButton(yearBtn);
                  updateSelection(yearBtn.dataset.college, yearBtn.dataset.year, yearBtn.dataset.file);
              }}
          }}
      }});
"""

    new_html = new_html[:script_start] + script_content + new_html[script_end:]

with open("/Users/saksham/Downloads/McCase/resources.html", "w") as f:
    f.write(new_html)

