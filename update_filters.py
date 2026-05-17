import re

with open("/Users/saksham/Downloads/McCase/resources.html", "r") as f:
    html = f.read()

# 1. Remove filter-chips
html = re.sub(r'<div class="filter-chips".*?</div>', '', html, flags=re.DOTALL)

# 2. Update search input
html = html.replace('<input type="text" placeholder="Search by college, year, title, or topic">',
                    '<input type="text" id="searchInput" placeholder="Search by college, year, title, or topic">')

# 3. Update College Dropdown
html = html.replace('<div class="custom-dropdown">\n              <label class="filter-label" style="margin-left: 8px;">College</label>',
                    '<div class="custom-dropdown" id="collegeDropdownWrap" style="position: relative;">\n              <label class="filter-label" style="margin-left: 8px;">College</label>')

html = html.replace('<button class="dropdown-trigger" style="border-radius: 16px;">',
                    '<button class="dropdown-trigger" id="collegeDropdownBtn" style="border-radius: 16px;">', 1)

html = html.replace('<span class="dropdown-value" style="font-size: 0.95rem;">All colleges</span>',
                    '<span class="dropdown-value" id="collegeFilterVal" style="font-size: 0.95rem;">All colleges</span>')

# Add the college dropdown menu right after the college button
col_btn_end = html.find('</button>', html.find('id="collegeDropdownBtn"')) + 9
col_menu = """
              <div id="collegeFilterMenu" class="filter-dropdown-menu hidden-dropdown" style="position: absolute; top: calc(100% + 8px); left: 0; background: #ffffff; border: 1px solid rgba(0, 0, 0, 0.08); border-radius: var(--radius-lg); padding: 8px; display: none; flex-direction: column; gap: 4px; box-shadow: 0 10px 40px rgba(0,0,0,0.08); z-index: 200; min-width: 200px; max-height: 300px; overflow-y: auto;"></div>"""
html = html[:col_btn_end] + col_menu + html[col_btn_end:]

# 4. Update Year Dropdown
# Note: Since we modified the first one, the second one is still just custom-dropdown
html = html.replace('<div class="custom-dropdown">\n              <label class="filter-label" style="margin-left: 8px;">Year</label>',
                    '<div class="custom-dropdown" id="yearDropdownWrap" style="position: relative;">\n              <label class="filter-label" style="margin-left: 8px;">Year</label>')

html = html.replace('<button class="dropdown-trigger" style="border-radius: 16px;">',
                    '<button class="dropdown-trigger" id="yearDropdownBtn" style="border-radius: 16px;">', 1)

html = html.replace('<span class="dropdown-value" style="font-size: 0.95rem;">All years</span>',
                    '<span class="dropdown-value" id="yearFilterVal" style="font-size: 0.95rem;">All years</span>')

year_btn_end = html.find('</button>', html.find('id="yearDropdownBtn"')) + 9
year_menu = """
              <div id="yearFilterMenu" class="filter-dropdown-menu hidden-dropdown" style="position: absolute; top: calc(100% + 8px); left: 0; background: #ffffff; border: 1px solid rgba(0, 0, 0, 0.08); border-radius: var(--radius-lg); padding: 8px; display: none; flex-direction: column; gap: 4px; box-shadow: 0 10px 40px rgba(0,0,0,0.08); z-index: 200; min-width: 150px; max-height: 300px; overflow-y: auto;"></div>"""
html = html[:year_btn_end] + year_menu + html[year_btn_end:]


# 5. Inject JS logic into the script block
script_start = html.find("function renderColleges() {")
js_code = """
      let currentCollegeFilter = 'All colleges';
      let currentYearFilter = 'All years';
      let currentSearchQuery = '';

      function populateFilters() {
          const collMenu = document.getElementById('collegeFilterMenu');
          const yearMenu = document.getElementById('yearFilterMenu');
          
          let cHTML = `<button class="year-button filter-option" style="padding: 8px 16px; border: none; background: transparent; text-align: left; cursor: pointer; border-radius: var(--radius-md); font-size: 0.95rem; font-family: inherit; transition: background 0.2s;" data-type="college" data-val="All colleges">All colleges</button>`;
          COLLEGES_DATA.forEach(c => {
              cHTML += `<button class="year-button filter-option" style="padding: 8px 16px; border: none; background: transparent; text-align: left; cursor: pointer; border-radius: var(--radius-md); font-size: 0.95rem; font-family: inherit; transition: background 0.2s;" data-type="college" data-val="${c.name}">${c.name}</button>`;
          });
          collMenu.innerHTML = cHTML;
          
          let yHTML = `<button class="year-button filter-option" style="padding: 8px 16px; border: none; background: transparent; text-align: left; cursor: pointer; border-radius: var(--radius-md); font-size: 0.95rem; font-family: inherit; transition: background 0.2s;" data-type="year" data-val="All years">All years</button>`;
          const allYears = new Set();
          COLLEGES_DATA.forEach(c => c.years.forEach(y => allYears.add(y)));
          const sortedYears = Array.from(allYears).sort((a,b)=>b-a);
          sortedYears.forEach(y => {
              yHTML += `<button class="year-button filter-option" style="padding: 8px 16px; border: none; background: transparent; text-align: left; cursor: pointer; border-radius: var(--radius-md); font-size: 0.95rem; font-family: inherit; transition: background 0.2s;" data-type="year" data-val="${y}">${y}</button>`;
          });
          yearMenu.innerHTML = yHTML;
      }

      function applyFilters() {
          const cards = document.querySelectorAll('.college-card');
          let visibleCount = 0;
          
          cards.forEach((card, index) => {
              const cData = COLLEGES_DATA[index];
              
              let matchSearch = currentSearchQuery === '' || cData.name.toLowerCase().includes(currentSearchQuery);
              let matchCollege = currentCollegeFilter === 'All colleges' || cData.name === currentCollegeFilter;
              let matchYear = currentYearFilter === 'All years' || cData.years.includes(currentYearFilter);
              
              if (matchSearch && matchCollege && matchYear) {
                  card.style.display = 'grid';
                  visibleCount++;
              } else {
                  card.style.display = 'none';
              }
          });
          
          const summaryP = document.querySelector('.repository-header p');
          if (summaryP) {
              summaryP.textContent = `${visibleCount} college${visibleCount !== 1 ? 's' : ''} shown.`;
          }
      }

"""

html = html[:script_start] + js_code + html[script_start:]

# Inject initialization and event listeners
init_idx = html.find("renderColleges();")
html = html[:init_idx] + "populateFilters();\n          " + html[init_idx:]
init_idx2 = html.find("renderColleges();") + len("renderColleges();")
html = html[:init_idx2] + "\n          applyFilters();\n          \n          document.getElementById('searchInput').addEventListener('input', (e) => {\n              currentSearchQuery = e.target.value.toLowerCase();\n              applyFilters();\n          });" + html[init_idx2:]

# Inject click handling for dropdowns in document click listener
click_idx = html.find("document.addEventListener('click', (e) => {") + 45
click_code = """
          // Handle Filter Dropdowns
          const collBtn = e.target.closest('#collegeDropdownBtn');
          if (collBtn) {
              e.stopPropagation();
              const menu = document.getElementById('collegeFilterMenu');
              const isHidden = menu.style.display === 'none';
              closeAllDropdowns();
              if (isHidden) menu.style.display = 'flex';
              return;
          }
          const yearBtn = e.target.closest('#yearDropdownBtn');
          if (yearBtn) {
              e.stopPropagation();
              const menu = document.getElementById('yearFilterMenu');
              const isHidden = menu.style.display === 'none';
              closeAllDropdowns();
              if (isHidden) menu.style.display = 'flex';
              return;
          }
          
          const filterOpt = e.target.closest('.filter-option');
          if (filterOpt) {
              const type = filterOpt.dataset.type;
              const val = filterOpt.dataset.val;
              if (type === 'college') {
                  currentCollegeFilter = val;
                  document.getElementById('collegeFilterVal').textContent = val;
              } else if (type === 'year') {
                  currentYearFilter = val;
                  document.getElementById('yearFilterVal').textContent = val;
              }
              applyFilters();
              closeAllDropdowns();
              return;
          }
"""

html = html[:click_idx] + click_code + html[click_idx:]

with open("/Users/saksham/Downloads/McCase/resources.html", "w") as f:
    f.write(html)

