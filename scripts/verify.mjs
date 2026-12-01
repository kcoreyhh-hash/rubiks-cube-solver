// Verify solutions with the kit's own checker (copied contract: replays the
// moves on the scrambled cube; solved = 200 + 800 * min(1, par/moves)^2).
// Usage:
//   node scripts/verify.mjs <input-dir> <output-dir> <pars-json>
// e.g. node scripts/verify.mjs /tmp/kit/practice/input out '{"i001":14,...}'
// The kit practice pars are: i001:14 i002:15 i003:14 i004:14 i005:16 i006:14
// i007:14 i008:15 i009:16 i010:15.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, parseMoves } from '../cube.mjs';

const [inputDir, outputDir, parsJson] = process.argv.slice(2);
const pars = JSON.parse(parsJson);
let total = 0;
let solvedCount = 0;
for (const id of readdirSync(inputDir).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(inputDir, id, 'cube.txt'), 'utf8').trim());
  const text = readFileSync(join(outputDir, id, 'solution.txt'), 'utf8');
  const moves = parseMoves(text);
  const solved = moves !== null && cube.clone().apply(moves).isSolved();
  const par = pars[id];
  const pts = solved ? 200 + 800 * Math.min(1, par / moves.length) ** 2 : 0;
  total += pts;
  if (solved) solvedCount++;
  console.log(id, 'moves', moves === null ? 'INVALID' : moves.length, 'solved', solved, 'pts', pts.toFixed(1));
}
console.log('solved', solvedCount + '/10', 'avg pts', (total / 10).toFixed(1), 'score', Math.round((total / 10) * 1000));
