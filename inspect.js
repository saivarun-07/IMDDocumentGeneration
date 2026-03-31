const xlsx = require('xlsx');
const wb = xlsx.readFile('MULTI HAZARD NEW.xlsx');
const ws = wb.Sheets[wb.SheetNames[0]];
const data = xlsx.utils.sheet_to_json(ws, {defval: ''});

console.log('=== ALL DATA (first 15 rows) ===');
data.slice(0, 15).forEach((row, idx) => {
  console.log(`\nRow ${idx}:`);
  Object.keys(row).forEach(k => {
    const val = row[k];
    if(val && String(val).trim()) console.log(`  ${k}: ${val}`);
  });
});

console.log('\n\n=== SAMPLE DATA ROWS ===');
const nonEmpty = data.filter(r => Object.values(r).some(v => String(v).trim()));
console.log(`Total non-empty rows: ${nonEmpty.length}`);
nonEmpty.slice(-3).forEach((row, idx) => {
  console.log(`\nRow ${nonEmpty.length - 3 + idx} (last sample):`);
  console.log(JSON.stringify(row, null, 2));
});
