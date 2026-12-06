import { writeFileSync } from "fs";
import { runSimulation } from "../lib/sim";
const res = runSimulation();
for (const r of res) console.log(`${r.label.padEnd(40)} Gini=${r.gini.toFixed(3)}  zero-job=${(r.zeroJobPct * 100).toFixed(1)}%  meanKm=${r.meanKm.toFixed(2)}  accept=${(r.acceptRate * 100).toFixed(1)}%  unfilled=${(r.unfilledPct * 100).toFixed(1)}%`);
writeFileSync(new URL("./results.json", import.meta.url), JSON.stringify(res.map(({ jobsPerWorker, ...r }) => ({ ...r, jobsPerWorker })), null, 2));
console.log("wrote sim/results.json");
