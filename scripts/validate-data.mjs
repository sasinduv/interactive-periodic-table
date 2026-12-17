import fs from 'node:fs';

const dataset = JSON.parse(fs.readFileSync('src/data/elements.json', 'utf8'));
const seenZ = new Set();
const seenCells = new Set();
const errors = [];

for (const el of dataset.elements) {
  if (seenZ.has(el.atomicNumber)) errors.push(`Duplicate Z: ${el.atomicNumber}`);
  seenZ.add(el.atomicNumber);

  const cellKey = `${el.gridRow}:${el.gridColumn}`;
  if (seenCells.has(cellKey)) errors.push(`Grid overlap at ${cellKey} (${el.symbol})`);
  seenCells.add(cellKey);

  const shellSum = el.shells.reduce((acc, n) => acc + n, 0);
  if (shellSum !== el.atomicNumber) {
    errors.push(`${el.symbol} (#${el.atomicNumber}): shells sum to ${shellSum}`);
  }
}

if (errors.length > 0) {
  console.error('Data validation failed:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}
console.log(`Validated ${dataset.elements.length} element records successfully.`);