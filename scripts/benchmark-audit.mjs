/**
 * Reproducible benchmark for POST /api/audit.
 *
 * Run: npm run benchmark:audit
 * Optional: AUDIT_BASE_URL=http://localhost:3000 AUDIT_RUNS=10 npm run benchmark:audit
 *
 * Uses synthetic sample subscription data. Savings are model estimates, not verified
 * real-world savings. Results are written to audit-benchmark-results.json.
 */
import { writeFile } from "node:fs/promises";
import { performance } from "node:perf_hooks";

const baseUrl = (process.env.AUDIT_BASE_URL || "http://localhost:3000").replace(/\\/$/, "");
const runs = Math.max(1, Math.min(100, Number.parseInt(process.env.AUDIT_RUNS || "10", 10) || 10));
const timeoutMs = Math.max(1000, Number.parseInt(process.env.AUDIT_TIMEOUT_MS || "90000", 10) || 90000);

const payload = {
  teamSize: 8,
  primaryUseCase: "coding",
  tools: [
    { tool: "Claude", plan: "Pro", seats: 5, monthlyCost: 100 },
    { tool: "ChatGPT", plan: "Plus", seats: 3, monthlyCost: 60 },
    { tool: "Cursor", plan: "Pro", seats: 2, monthlyCost: 40 },
    { tool: "Gemini", plan: "Pro", seats: 2, monthlyCost: 40 },
  ],
};

const percentile = (values, p) => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return Number(sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)].toFixed(2));
};
const avg = (values) => values.length
  ? Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(2))
  : null;
const isFiniteNumber = (v) => typeof v === "number" && Number.isFinite(v);

function validateAudit(body) {
  const a = body?.audit;
  const o = a?.overview;
  const errors = [];
  if (body?.success !== true) errors.push("success flag is not true");
  if (!o || !Array.isArray(a?.tools) || typeof a?.summary !== "string") {
    errors.push("missing overview, tools array, or summary");
    return errors;
  }
  for (const key of ["currentMonthlySpend", "optimizedMonthlySpend", "totalSavingsPerMonth", "totalSavingsPerYear", "toolsReviewed", "teamSize"]) {
    if (!isFiniteNumber(o[key])) errors.push(`overview.${key} is not a finite number`);
  }
  if (a.tools.length !== payload.tools.length) errors.push("returned tool count differs from submitted tool count");
  if (o.toolsReviewed !== payload.tools.length) errors.push("toolsReviewed differs from submitted tool count");
  for (const [i, tool] of a.tools.entries()) {
    for (const key of ["tool", "currentPlan", "recommendation"]) {
      if (typeof tool?.[key] !== "string") errors.push(`tools[${i}].${key} is not a string`);
    }
    for (const key of ["currentSpend", "seats", "estimatedSavings"]) {
      if (!isFiniteNumber(tool?.[key])) errors.push(`tools[${i}].${key} is not a finite number`);
    }
    if (!["save", "review"].includes(tool?.recommendationType)) errors.push(`tools[${i}].recommendationType is invalid`);
  }
  if (isFiniteNumber(o.totalSavingsPerMonth) && isFiniteNumber(o.totalSavingsPerYear)
      && Math.abs(o.totalSavingsPerYear - o.totalSavingsPerMonth * 12) > 0.02) {
    errors.push("yearly savings does not equal monthly savings × 12");
  }
  if (isFiniteNumber(o.currentMonthlySpend) && isFiniteNumber(o.optimizedMonthlySpend)
      && isFiniteNumber(o.totalSavingsPerMonth)
      && Math.abs(o.currentMonthlySpend - o.optimizedMonthlySpend - o.totalSavingsPerMonth) > 0.02) {
    errors.push("current spend - optimized spend does not equal monthly savings");
  }
  return errors;
}

const durations = [];
const successful = [];
const failures = [];
console.log(`Benchmarking ${runs} sequential audit requests at ${baseUrl}/api/audit`);
console.log("Synthetic portfolio total: $240/month; estimates are AI-generated.");
for (let i = 1; i <= runs; i++) {
  const started = performance.now();
  try {
    const response = await fetch(`${baseUrl}/api/audit`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const elapsedMs = Number((performance.now() - started).toFixed(2));
    durations.push(elapsedMs);
    const raw = await response.text();
    let data;
    try { data = JSON.parse(raw); } catch { data = null; }
    const validationErrors = response.ok ? validateAudit(data) : [];
    if (response.ok && validationErrors.length === 0) {
      const o = data.audit.overview;
      successful.push({
        run: i,
        elapsedMs,
        toolsReturned: data.audit.tools.length,
        currentMonthlySpend: o.currentMonthlySpend,
        optimizedMonthlySpend: o.optimizedMonthlySpend,
        estimatedSavingsPerMonth: o.totalSavingsPerMonth,
        estimatedSavingsPerYear: o.totalSavingsPerYear,
      });
      console.log(`[${i}/${runs}] PASS ${elapsedMs} ms | estimated savings $ ${o.totalSavingsPerMonth}/mo`);
    } else {
      failures.push({
        run: i,
        elapsedMs,
        status: response.status,
        errors: validationErrors,
        response: raw.slice(0, 1200),
      });
      console.log(`[${i}/${runs}] FAIL ${response.status} ${elapsedMs} ms`);
    }
  } catch (error) {
    const elapsedMs = Number((performance.now() - started).toFixed(2));
    durations.push(elapsedMs);
    failures.push({ run: i, elapsedMs, error: error instanceof Error ? error.message : String(error) });
    console.log(`[${i}/${runs}] ERROR ${elapsedMs} ms | ${error instanceof Error ? error.message : String(error)}`);
  }
}

const savings = successful.map((r) => r.estimatedSavingsPerMonth);
const report = {
  testedAt: new Date().toISOString(),
  endpoint: `${baseUrl}/api/audit`,
  runsRequested: runs,
  runsSuccessful: successful.length,
  runsFailed: failures.length,
  successRatePercent: Number((successful.length / runs * 100).toFixed(2)),
  latencyMs: {
    average: avg(durations),
    median: percentile(durations, 0.5),
    p95: percentile(durations, 0.95),
    min: durations.length ? Math.min(...durations) : null,
    max: durations.length ? Math.max(...durations) : null,
  },
  estimatedMonthlySavingsUsd: {
    average: avg(savings),
    min: savings.length ? Math.min(...savings) : null,
    max: savings.length ? Math.max(...savings) : null,
    note: "AI-generated estimates from the same synthetic portfolio; not verified realized savings.",
  },
  input: payload,
  successfulRuns: successful,
  failures,
};
await writeFile("audit-benchmark-results.json", JSON.stringify(report, null, 2));
console.log("\nSummary");
console.log(`Success rate: ${report.successRatePercent}% (${successful.length}/${runs})`);
console.log(`Latency: avg ${report.latencyMs.average ?? "n/a"} ms | median ${report.latencyMs.median ?? "n/a"} ms | p95 ${report.latencyMs.p95 ?? "n/a"} ms`);
console.log(`Average AI-estimated savings: $${report.estimatedMonthlySavingsUsd.average ?? "n/a"}/month`);
console.log("Detailed results: audit-benchmark-results.json");
if (failures.length) process.exitCode = 1;
