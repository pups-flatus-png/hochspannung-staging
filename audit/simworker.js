/* Worker for batch simulation and benchmarks: jobs are plain data, results are plain data. No network except same-origin map files. */
import { makeAudit } from './boot.js';
const A = makeAudit();
onmessage = async ({ data: { id, job, keep } }) => {
  try { const a = await A, r = await a.playGame(job, { keep }); postMessage({ id, res: { ...r, who: job.who, pair: job.pair } }); }
  catch (e) { postMessage({ id, res: { map: job.map, n: job.players, seed: job.seed, over: false, error: String(e?.message || e), aiMs: { total: 0, moves: 0, worst: 0, perSeat: {} }, who: job.who, pair: job.pair } }); }
};
