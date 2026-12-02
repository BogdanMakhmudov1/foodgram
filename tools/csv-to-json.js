// tools/csv-to-json.js
const fs   = require('fs');
const path = require('path');

// Маппинг: единица из CSV → массив допустимых единиц
const UNIT_MAP = {
  'г':      ['г', 'кг', 'мг'],
  'мл':     ['мл', 'л'],
  'шт.':    ['шт.'],
  'ч. л.':  ['ч. л.', 'ст. л.'],
  'ст. л.': ['ст. л.', 'ч. л.'],
  'банка':  ['банка'],
  'кусок':  ['кусок'],
  'стакан': ['стакан'],
  'горсть': ['горсть'],
  'веточка':['веточка'],
  'щепотка':['щепотка'],
  'капля':  ['капля'],
  'батон':  ['батон'],
};

// CSV-парсер с поддержкой кавычек
function parseCSV(text) {
  const rows = [];
  let cur = '', row = [], inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++; }
        else inQuotes = false;
      } else cur += c;
    } else {
      if (c === '"') inQuotes = true;
      else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n' || c === '\r') {
        if (cur || row.length) { row.push(cur); rows.push(row); row = []; cur = ''; }
      } else cur += c;
    }
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(r => r.length >= 2 && r[0].trim());
}

const csvPath  = path.join(__dirname, '..', 'data', 'ingredients.csv');
const jsonPath = path.join(__dirname, '..', 'data', 'ingredients.json');

const csv  = fs.readFileSync(csvPath, 'utf-8').replace(/^\uFEFF/, '');
const rows = parseCSV(csv);

const result = rows.map(([name, unit]) => {
  const n = name.trim().toLowerCase();
  const u = unit.trim();
  const units = UNIT_MAP[u] || [u];
  return {
    name: n,
    units,
    type: (units.includes('л') || units.includes('мл')) ? 'liquid' : 'solid'
  };
});

fs.writeFileSync(jsonPath, JSON.stringify(result, null, 2), 'utf-8');
console.log(`Готово: ${result.length} ингредиентов → data/ingredients.json`);
