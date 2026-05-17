const navButtons = document.querySelectorAll('.nav-btn');
const pages = document.querySelectorAll('.page');
const todoInput = document.getElementById('todo-input');
const todoAdd = document.getElementById('todo-add');
const todoList = document.getElementById('todo-list');
const colorInput = document.getElementById('color-input');
const paletteGenerate = document.getElementById('palette-generate');
const paletteResult = document.getElementById('palette-result');
const tableInput = document.getElementById('table-input');
const splitCount = document.getElementById('split-count');
const tableGenerate = document.getElementById('table-generate');
const tableOutput = document.getElementById('table-output');

function showPage(pageId) {
  pages.forEach(page => page.classList.toggle('active', page.id === pageId));
  navButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.page === pageId));
}

navButtons.forEach(button => {
  button.addEventListener('click', () => showPage(button.dataset.page));
});

function createTodoItem(text) {
  const li = document.createElement('li');
  li.className = 'todo-item';
  const span = document.createElement('span');
  span.textContent = text;
  const actions = document.createElement('div');
  actions.style.display = 'flex';
  actions.style.gap = '8px';

  const doneBtn = document.createElement('button');
  doneBtn.textContent = 'تم';
  doneBtn.style.background = '#10b981';
  doneBtn.addEventListener('click', () => {
    li.classList.toggle('completed');
  });

  const removeBtn = document.createElement('button');
  removeBtn.textContent = 'حذف';
  removeBtn.addEventListener('click', () => {
    li.remove();
  });

  actions.append(doneBtn, removeBtn);
  li.append(span, actions);
  return li;
}

todoAdd.addEventListener('click', () => {
  const value = todoInput.value.trim();
  if (!value) return;
  todoList.append(createTodoItem(value));
  todoInput.value = '';
});

todoInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') todoAdd.click();
});

function hexToRgb(hex) {
  const sanitized = hex.replace('#', '');
  const bigint = parseInt(sanitized, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
}

function rgbToHex(r, g, b) {
  const toHex = num => num.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function adjustColor(color, amount) {
  const rgb = hexToRgb(color);
  const clamp = value => Math.min(255, Math.max(0, value));
  return rgbToHex(
    clamp(rgb.r + amount),
    clamp(rgb.g + amount),
    clamp(rgb.b + amount)
  );
}

function generatePalette(color) {
  const palette = [color];
  const steps = [40, 20, -20, -40];
  steps.forEach(step => palette.push(adjustColor(color, step)));
  return palette;
}

function renderPalette() {
  paletteResult.innerHTML = '';
  const colors = generatePalette(colorInput.value);
  colors.forEach(code => {
    const swatch = document.createElement('div');
    swatch.className = 'palette-swatch';
    swatch.style.backgroundColor = code;
    swatch.innerHTML = `<span>${code}</span>`;
    paletteResult.appendChild(swatch);
  });
}

paletteGenerate.addEventListener('click', renderPalette);
window.addEventListener('load', renderPalette);

function parseTableText(text) {
  return text
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .map(line => line.split('|').map(cell => cell.trim()));
}

function splitRows(rows, count) {
  const result = Array.from({ length: count }, () => []);
  rows.forEach((row, index) => {
    result[index % count].push(row);
  });
  return result;
}

function createTable(rows) {
  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const tbody = document.createElement('tbody');

  const headers = rows[0] || [];
  const headerRow = document.createElement('tr');
  headers.forEach(text => {
    const th = document.createElement('th');
    th.textContent = text;
    headerRow.appendChild(th);
  });
  thead.appendChild(headerRow);

  rows.slice(1).forEach(row => {
    const tr = document.createElement('tr');
    row.forEach(cell => {
      const td = document.createElement('td');
      td.textContent = cell;
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });

  table.append(thead, tbody);
  return table;
}

function renderTables() {
  tableOutput.innerHTML = '';
  const rows = parseTableText(tableInput.value);
  if (!rows.length) {
    tableOutput.textContent = 'من فضلك أدخل بيانات الجدول في المربع أعلاه.';
    return;
  }

  const count = Number(splitCount.value) || 2;
  const groups = splitRows(rows.slice(1), count);
  const headers = rows[0];

  groups.forEach(group => {
    const card = document.createElement('div');
    card.className = 'table-card';
    const tableRows = [headers, ...group];
    card.appendChild(createTable(tableRows));
    tableOutput.appendChild(card);
  });
}

tableGenerate.addEventListener('click', renderTables);


tableInput.value = 'اسم|العمر|الوظيفة\nأحمد|28|مطور\nسارة|25|مصممة\nمنى|31|مديرة مشاريع\nكريم|22|طالب';
renderTables();
