'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

// ─────────────────────────────────────────────
//  Types
// ─────────────────────────────────────────────

interface Tool {
  id: string;
  label: string;
  plans: string[];
  defaultPricePerSeat: Record<string, number>; // plan → $/seat for autofill hint
}

interface ToolState {
  plan: string;
  monthlySpend: string; // string for controlled input, parsed before submit
  seats: string;
}

type ToolStateMap = Record<string, ToolState>;

// ─────────────────────────────────────────────
//  Static data
// ─────────────────────────────────────────────

const TOOLS: Tool[] = [
  {
    id: 'cursor',
    label: 'Cursor',
    plans: ['Hobby', 'Pro', 'Business', 'Enterprise'],
    defaultPricePerSeat: { Hobby: 0, Pro: 20, Business: 40, Enterprise: 40 },
  },
  {
    id: 'github_copilot',
    label: 'GitHub Copilot',
    plans: ['Individual', 'Business', 'Enterprise'],
    defaultPricePerSeat: { Individual: 10, Business: 19, Enterprise: 39 },
  },
  {
    id: 'claude',
    label: 'Claude',
    plans: ['Free', 'Pro', 'Max', 'Team', 'Enterprise', 'API direct'],
    defaultPricePerSeat: { Free: 0, Pro: 20, Max: 100, Team: 30, Enterprise: 60, 'API direct': 0 },
  },
  {
    id: 'chatgpt',
    label: 'ChatGPT',
    plans: ['Plus', 'Team', 'Enterprise', 'API direct'],
    defaultPricePerSeat: { Plus: 20, Team: 30, Enterprise: 60, 'API direct': 0 },
  },
  {
    id: 'anthropic_api',
    label: 'Anthropic API',
    plans: ['Pay-as-you-go'],
    defaultPricePerSeat: { 'Pay-as-you-go': 0 },
  },
  {
    id: 'openai_api',
    label: 'OpenAI API',
    plans: ['Pay-as-you-go'],
    defaultPricePerSeat: { 'Pay-as-you-go': 0 },
  },
  {
    id: 'gemini',
    label: 'Gemini',
    plans: ['Free', 'Pro', 'Ultra', 'API'],
    defaultPricePerSeat: { Free: 0, Pro: 20, Ultra: 30, API: 0 },
  },
  {
    id: 'windsurf',
    label: 'Windsurf',
    plans: ['Free', 'Pro', 'Team'],
    defaultPricePerSeat: { Free: 0, Pro: 15, Team: 35 },
  },
];

const USE_CASES = [
  { value: 'coding', label: 'Coding / Engineering' },
  { value: 'writing', label: 'Writing / Content' },
  { value: 'data', label: 'Data / Analytics' },
  { value: 'research', label: 'Research' },
  { value: 'mixed', label: 'Mixed / Multiple' },
];

const STORAGE_KEY = 'quantify_ai_form_state';

// ─────────────────────────────────────────────
//  Helpers
// ─────────────────────────────────────────────

function defaultToolState(tool: Tool): ToolState {
  const plan = tool.plans[0];
  return { plan, monthlySpend: '', seats: '1' };
}

function buildInitialToolStates(ids: string[]): ToolStateMap {
  const map: ToolStateMap = {};
  ids.forEach((id) => {
    const tool = TOOLS.find((t) => t.id === id);
    if (tool) map[id] = defaultToolState(tool);
  });
  return map;
}

// ─────────────────────────────────────────────
//  Component
// ─────────────────────────────────────────────

const AuditForm = () => {
  const router = useRouter();

  // ── form state ──────────────────────────────
  const [selectedTools, setSelectedTools] = useState<string[]>(['claude', 'chatgpt']);
  const [toolStates, setToolStates] = useState<ToolStateMap>(() =>
    buildInitialToolStates(['claude', 'chatgpt'])
  );
  const [teamSize, setTeamSize] = useState('');
  const [useCase, setUseCase] = useState('coding');

  // ── ui state ────────────────────────────────
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ─── persist form state across page reloads ──
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.selectedTools) setSelectedTools(parsed.selectedTools);
        if (parsed.toolStates) setToolStates(parsed.toolStates);
        if (parsed.teamSize) setTeamSize(parsed.teamSize);
        if (parsed.useCase) setUseCase(parsed.useCase);
      }
    } catch {
      // ignore corrupt storage
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ selectedTools, toolStates, teamSize, useCase })
      );
    } catch {
      // ignore quota errors
    }
  }, [selectedTools, toolStates, teamSize, useCase]);

  // ─── checkbox toggle ─────────────────────────
  const handleCheckboxChange = useCallback((toolId: string) => {
    setSelectedTools((prev) => {
      const next = prev.includes(toolId)
        ? prev.filter((id) => id !== toolId)
        : [...prev, toolId];
      return next;
    });

    setToolStates((prev) => {
      if (prev[toolId]) {
        // already has state — deselecting, keep state so re-check restores it
        return prev;
      }
      const tool = TOOLS.find((t) => t.id === toolId);
      if (!tool) return prev;
      return { ...prev, [toolId]: defaultToolState(tool) };
    });
  }, []);

  // ─── per-tool field changes ───────────────────
  const handlePlanChange = (toolId: string, plan: string) => {
    setToolStates((prev) => {
      const tool = TOOLS.find((t) => t.id === toolId);
      const seats = parseInt(prev[toolId]?.seats || '1', 10) || 1;
      const price = tool?.defaultPricePerSeat[plan] ?? 0;
      const spend = price > 0 ? String(price * seats) : prev[toolId]?.monthlySpend ?? '';
      return { ...prev, [toolId]: { ...prev[toolId], plan, monthlySpend: spend } };
    });
  };

  const handleSeatsChange = (toolId: string, seats: string) => {
    setToolStates((prev) => {
      const tool = TOOLS.find((t) => t.id === toolId);
      const plan = prev[toolId]?.plan ?? tool?.plans[0] ?? '';
      const price = tool?.defaultPricePerSeat[plan] ?? 0;
      const spend = price > 0 ? String(price * (parseInt(seats, 10) || 1)) : prev[toolId]?.monthlySpend ?? '';
      return { ...prev, [toolId]: { ...prev[toolId], seats, monthlySpend: spend } };
    });
  };

  const handleSpendChange = (toolId: string, monthlySpend: string) => {
    setToolStates((prev) => ({ ...prev, [toolId]: { ...prev[toolId], monthlySpend } }));
  };

  // ─── submission ──────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (selectedTools.length === 0) {
      setError('Please select at least one tool.');
      return;
    }
    if (!teamSize || parseInt(teamSize, 10) < 1) {
      setError('Please enter a valid team size.');
      return;
    }

    // Validate every selected tool has a spend value
    for (const id of selectedTools) {
      const state = toolStates[id];
      if (!state?.monthlySpend || parseFloat(state.monthlySpend) < 0) {
        const tool = TOOLS.find((t) => t.id === id);
        setError(`Please enter monthly spend for ${tool?.label ?? id}.`);
        return;
      }
    }

    const tools = selectedTools.map((id) => {
      const state = toolStates[id];
      const tool = TOOLS.find((t) => t.id === id)!;

      return {
        tool: tool.label,
        plan: state.plan,
        seats: Number(state.seats),
        monthlyCost: Number(state.monthlySpend),
      };
    });

    setLoading(true);

    try {
      const requestBody = {
        teamSize: Number(teamSize),
        primaryUseCase: useCase,
        tools,
      };

      const res = await fetch("/api/audit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Audit failed. Please try again.');
      }

      const data = await res.json();

      // Clear persisted state after successful submission

      sessionStorage.setItem(
        "audit-result",
        JSON.stringify(data.audit)
      );

      router.push("/results");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  // ─────────────────────────────────────────────
  //  Render
  // ─────────────────────────────────────────────

  return (
    <div className="min-h-[calc(100vh-80px)] w-full flex items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col xl:flex-row w-full rounded-2xl bg-white/5 border border-white/10 overflow-hidden"
      >
        {/* ── Step 1: Select tools ────────────────── */}
        <div className="w-full xl:w-1/4 p-4 bg-white/5 backdrop-blur-[6.7px] shadow-[0_4px_30px_rgba(0,0,0,0.1)] xl:rounded-l-2xl flex flex-col">
          <h2 className="text-lg font-medium text-white mb-4">
            Step 1: Which tools do you pay for?
          </h2>
          <hr className="border-b-0 border-zinc-600 mb-5" />

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-3">
            {TOOLS.map((tool) => {
              const isChecked = selectedTools.includes(tool.id);
              return (
                <label
                  key={tool.id}
                  className="flex items-center gap-2 cursor-pointer select-none group text-sm text-white"
                >
                  <div className="relative flex items-center justify-center">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleCheckboxChange(tool.id)}
                      className="peer appearance-none w-4 h-4 border border-gray-300 rounded bg-white checked:bg-purple-600 checked:border-purple-600 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                    />
                    <svg
                      className="absolute w-2.5 h-2.5 text-white pointer-events-none hidden peer-checked:block"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="4"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="group-hover:text-gray-300 transition-colors">
                    {tool.label}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* ── Step 2: Configure each tool ─────────── */}
        <div className="w-full xl:w-1/4 p-4 bg-white/5 backdrop-blur-[6.7px] shadow-[0_4px_30px_rgba(0,0,0,0.1)] xl:border-l border-t xl:border-t-0 border-white/10 max-h-[500px] xl:max-h-none overflow-y-auto">
          <h2 className="text-lg font-medium text-white mb-4">
            Step 2: Plan &amp; spend per tool
          </h2>
          <hr className="border-b-0 border-zinc-600 mb-5" />

          {selectedTools.length === 0 ? (
            <p className="text-sm font-medium text-gray-400 italic mt-4 bg-amber-200/10 p-3 rounded text-center border border-dashed border-amber-400/40">
              Select at least one tool first
            </p>
          ) : (
            selectedTools.map((id) => {
              const tool = TOOLS.find((t) => t.id === id);
              const state = toolStates[id];
              if (!tool || !state) return null;

              return (
                <div
                  key={id}
                  className="mb-4 p-3 border border-white/10 rounded-lg bg-white/5"
                >
                  <h3 className="text-base font-bold text-gray-100 mb-3">
                    {tool.label}
                  </h3>

                  {/* Plan */}
                  <label className="text-xs text-gray-400 block mb-1">
                    Plan
                  </label>
                  <select
                    value={state.plan}
                    onChange={(e) => handlePlanChange(id, e.target.value)}
                    className="w-full p-1.5 rounded border border-white/10 bg-zinc-800 text-sm text-gray-100 mb-3 focus:outline-none focus:ring-1 focus:ring-purple-500"
                  >
                    {tool.plans.map((plan) => (
                      <option key={plan} value={plan}>
                        {plan}
                      </option>
                    ))}
                  </select>

                  {/* Seats + Spend side by side */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs text-gray-400 block mb-1">
                        Seats
                      </label>
                      <input
                        type="number"
                        min="1"
                        
                        value={state.seats}
                        onChange={(e) => handleSeatsChange(id, e.target.value)}
                        placeholder="1"
                        className="w-full p-1.5 rounded border border-white/10 bg-zinc-800 text-sm text-gray-100 focus:outline-none focus:ring-1 focus:ring-purple-500"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 block mb-1">
                        $/mo
                      </label>
                      <input
                        disabled={state.plan === "Free"}
                        type="number"
                        min="0"
                        step="0.01"
                        value={state.plan === "Free" ? 0 :state.monthlySpend}
                        onChange={(e) => handleSpendChange(id, e.target.value)}
                        placeholder="0"
                        required
                        className="w-full p-1.5 rounded border border-white/10 bg-zinc-800 text-sm text-gray-100 focus:outline-none focus:ring-1 focus:ring-purple-500"
                      />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* ── Step 3: Team info ───────────────────── */}
        <div className="w-full xl:w-1/4 p-4 bg-white/5 backdrop-blur-[6.7px] shadow-[0_4px_30px_rgba(0,0,0,0.1)] xl:border-l border-t xl:border-t-0 border-white/10">
          <h2 className="text-lg font-medium text-white mb-4">
            Step 3: About your team
          </h2>
          <hr className="border-b-0 border-zinc-600 mb-5" />

          <label htmlFor="teamsize" className="text-sm text-gray-400 block mb-1">
            Team Size
          </label>
          <input
            required
            type="number"
            id="teamsize"
            min="1"
            value={teamSize}
            onChange={(e) => setTeamSize(e.target.value)}
            placeholder="Enter team size"
            className="w-full border border-white/10 rounded-lg p-2 mt-1 mb-4 bg-zinc-800 text-white text-sm placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
          />

          <label htmlFor="usecase" className="text-sm text-gray-400 block mb-1">
            Primary use case
          </label>
          <select
            id="usecase"
            value={useCase}
            onChange={(e) => setUseCase(e.target.value)}
            required
            className="w-full border border-white/10 rounded-lg p-2 mt-1 bg-zinc-800 text-white text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
          >
            {USE_CASES.map((uc) => (
              <option key={uc.value} value={uc.value}>
                {uc.label}
              </option>
            ))}
          </select>
        </div>

        {/* ── Step 4: Submit ──────────────────────── */}
        <div className="w-full xl:w-1/4 p-4 xl:border-l border-t xl:border-t-0 border-white/10 bg-white/5 backdrop-blur-[6.7px] shadow-[0_4px_30px_rgba(0,0,0,0.1)] xl:rounded-r-2xl flex flex-col">
          <h2 className="text-lg font-medium text-white mb-4">
            Step 4: Get your audit
          </h2>
          <hr className="border-b-0 border-zinc-600 mb-5" />

          {/* Live cost summary */}
          {selectedTools.length > 0 && (
            <div className="mb-6 p-3 rounded-lg bg-white/5 border border-white/10">
              <p className="text-xs text-gray-400 mb-1">Current monthly spend</p>
              <p className="text-2xl font-bold text-white">
                ${selectedTools
                  .reduce((sum, id) => sum + (parseFloat(toolStates[id]?.monthlySpend || '0') || 0), 0)
                  .toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                <span className="text-sm font-normal text-gray-400">/mo</span>
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {selectedTools.length} tool{selectedTools.length !== 1 ? 's' : ''} · {teamSize || '—'} seats
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || selectedTools.length === 0}
            className="w-full bg-purple-700 hover:bg-purple-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors p-3 sm:p-4 rounded-2xl text-white font-semibold text-base mt-6 xl:mt-auto"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Analysing…
              </span>
            ) : (
              'Get My Free Audit'
            )}
          </button>

          <p className="text-xs text-gray-500 text-center mt-3">
            No sign-up required. Results shown instantly.
          </p>
        </div>
      </form>
    </div>
  );
};

export default AuditForm;