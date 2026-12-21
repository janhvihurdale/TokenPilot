
import { useState } from 'react';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Sparkles,
  Loader2,
  Calculator,
  Save,
  TrendingDown,
  Zap,
  Database,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';

import {
  calculateTotalCost,
  calculateOptimizedCost,
  providerCatalog,
  pricing
} from '../utils/costEngine';

import type { WorkloadInput } from '../utils/costEngine';

type Workload = WorkloadInput;
type Provider = keyof typeof providerCatalog;

const STORAGE_KEY = 'tokenpilot-workloads';
const API_URL = 'http://localhost:5000/api';

const taskTypes = [
  'General chat',
  'Customer support',
  'Content generation',
  'Code generation',
  'Data analysis',
  'Summarization',
  'Translation'
];

const qualityOptions = ['Low', 'Balanced', 'High'];

const getProviderModels = (provider: Provider) => {
  const catalog = providerCatalog[provider];

  return Object.entries(catalog).flatMap(([tier, models]) =>
    models.map(model => ({ name: model, tier }))
  );
};

const isProvider = (value: string): value is Provider =>
  Object.prototype.hasOwnProperty.call(providerCatalog, value);

const createWorkload = (id: number): Workload => ({
  id,
  provider: 'OpenAI',
  model: 'GPT-6.2 Sol',
  monthlyRequests: '10000',
  inputTokens: '1000',
  outputTokens: '500',
  taskType: 'General chat',
  quality: 'Balanced',
  cacheable: '20',
  batchEligible: '30'
});

const loadSavedWorkloads = (): Workload[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [createWorkload(1)];

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [createWorkload(1)];
    }

    const valid = parsed.every(item =>
      item &&
      typeof item.id === 'number' &&
      typeof item.provider === 'string' &&
      typeof item.model === 'string' &&
      typeof item.monthlyRequests === 'string' &&
      typeof item.inputTokens === 'string' &&
      typeof item.outputTokens === 'string' &&
      typeof item.cacheable === 'string' &&
      typeof item.batchEligible === 'string'
    );

    return valid ? parsed as Workload[] : [createWorkload(1)];
  } catch {
    return [createWorkload(1)];
  }
};

const money = (value: number) =>
  `$${value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;

const cardStyle: React.CSSProperties = {
  background: '#ffffff',
  border: '1px solid #e5ebe6',
  borderRadius: '16px',
  padding: '24px',
  marginBottom: '22px'
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px',
  border: '1px solid #dce5de',
  borderRadius: '8px',
  marginTop: '7px',
  background: '#ffffff',
  color: '#17231d',
  boxSizing: 'border-box'
};

const primaryButton: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  padding: '12px 18px',
  background: '#23794c',
  color: '#ffffff',
  border: 0,
  borderRadius: '9px',
  cursor: 'pointer',
  fontWeight: 600
};

const secondaryButton: React.CSSProperties = {
  ...primaryButton,
  background: '#e9f5ed',
  color: '#23794c'
};

function CostAnalyzer() {
  const [workloads, setWorkloads] = useState<Workload[]>(
    loadSavedWorkloads
  );

  const [description, setDescription] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [aiMessage, setAiMessage] = useState('');
  const [error, setError] = useState('');

  const [result, setResult] = useState<{
    monthlyCost: number;
    annualCost: number;
    optimization: ReturnType<typeof calculateOptimizedCost>;
  } | null>(null);

  const updateWorkload = (
    id: number,
    field: keyof Workload,
    value: string
  ) => {
    setWorkloads(previous =>
      previous.map(item => {
        if (item.id !== id) return item;

        if (field === 'provider' && isProvider(value)) {
          return {
            ...item,
            provider: value,
            model: getProviderModels(value)[0]?.name ?? ''
          };
        }

        return { ...item, [field]: value };
      })
    );

    setResult(null);
    setError('');
  };

  const addWorkload = () => {
    const nextId =
      Math.max(0, ...workloads.map(item => item.id)) + 1;

    setWorkloads(previous => [
      ...previous,
      createWorkload(nextId)
    ]);

    setResult(null);
    setError('');
  };

  const removeWorkload = (id: number) => {
    if (workloads.length === 1) {
      setError('At least one workload is required.');
      return;
    }

    setWorkloads(previous =>
      previous.filter(item => item.id !== id)
    );

    setResult(null);
    setError('');
  };

  // Calculate cost and automatically save usage history
  const handleCalculate = async () => {
    if (calculating) return;

    try {
      setCalculating(true);
      setError('');
      setAiMessage('');

      const total = calculateTotalCost(workloads);
      const optimization = calculateOptimizedCost(workloads);

      // Validate all workload inputs before saving
      const usageRecords = workloads.map(item => {
        const requests = Number(item.monthlyRequests);
        const inputTokens = Number(item.inputTokens) * requests;
        const outputTokens = Number(item.outputTokens) * requests;

        if (
          !item.model ||
          !Number.isSafeInteger(requests) ||
          requests < 1 ||
          !Number.isSafeInteger(inputTokens) ||
          !Number.isSafeInteger(outputTokens) ||
          inputTokens < 0 ||
          outputTokens < 0
        ) {
          throw new Error(
            'Invalid workload values. Please review your inputs.'
          );
        }

        return {
          model: item.model,
          inputTokens,
          outputTokens,
          requests
        };
      });

      // Save each workload to backend
      for (const record of usageRecords) {
        const response = await fetch(`${API_URL}/usage`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(record),
          signal: AbortSignal.timeout(15000)
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || 'Unable to save usage history.'
          );
        }
      }

      setResult({
        monthlyCost: total.monthlyCost,
        annualCost: total.annualCost,
        optimization
      });

      setAiMessage(
        'Cost calculated and usage history saved successfully!'
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to calculate or save usage.'
      );
    } finally {
      setCalculating(false);
    }
  };

  const saveWorkloads = () => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(workloads)
      );

      setAiMessage('Workloads saved successfully!');
      setError('');
    } catch {
      setError('Unable to save workloads in this browser.');
    }
  };

  const analyzeWithAI = async () => {
    if (description.trim().length < 10) {
      setAiMessage(
        'Please enter a more detailed workload description.'
      );
      return;
    }

    try {
      setAiLoading(true);
      setAiMessage('');
      setError('');

      const response = await fetch(
        `${API_URL}/ai/parse-workload`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            description: description.trim()
          }),
          signal: AbortSignal.timeout(30000)
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success || !data.data) {
        throw new Error(data.message || 'AI analysis failed.');
      }

      const parsed = data.data as Record<string, unknown>;

      const provider =
        typeof parsed.provider === 'string' &&
        isProvider(parsed.provider)
          ? parsed.provider
          : 'OpenAI';

      const availableModels = getProviderModels(provider);

      const requestedModel =
        typeof parsed.model === 'string' ? parsed.model : '';

      const model = availableModels.some(
        item => item.name === requestedModel
      )
        ? requestedModel
        : availableModels[0].name;

      const nextId =
        Math.max(0, ...workloads.map(item => item.id)) + 1;

      const stringValue = (
        value: unknown,
        fallback: string
      ) =>
        value === undefined || value === null
          ? fallback
          : String(value);

      const requestedTask = stringValue(
        parsed.taskType,
        'General chat'
      );

      const requestedQuality = stringValue(
        parsed.qualityRequirement,
        'Balanced'
      );

      const newWorkload: Workload = {
        id: nextId,
        provider,
        model,
        monthlyRequests: stringValue(
          parsed.monthlyRequests,
          '10000'
        ),
        inputTokens: stringValue(
          parsed.averageInputTokens,
          '1000'
        ),
        outputTokens: stringValue(
          parsed.averageOutputTokens,
          '500'
        ),
        taskType: taskTypes.includes(requestedTask)
          ? requestedTask
          : 'General chat',
        quality: qualityOptions.includes(requestedQuality)
          ? requestedQuality
          : 'Balanced',
        cacheable: stringValue(
          parsed.repeatedPromptPrefixPercent,
          '20'
        ),
        batchEligible: stringValue(
          parsed.batchEligiblePercent,
          '30'
        )
      };

      setWorkloads(previous => [
        ...previous,
        newWorkload
      ]);

      setDescription('');
      setResult(null);

      setAiMessage(
        'AI workload added. Review the inferred values before calculating.'
      );
    } catch (err) {
      setAiMessage(
        err instanceof Error
          ? err.name === 'TimeoutError'
            ? 'AI request timed out. Please try again.'
            : err.message
          : 'Something went wrong.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#f6f8f6',
        color: '#17231d',
        padding: '35px 6%',
        fontFamily: 'Inter, Arial, sans-serif'
      }}
    >
      <Link
        to="/"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          color: '#347b56',
          textDecoration: 'none',
          marginBottom: '28px'
        }}
      >
        <ArrowLeft size={18} />
        Back to Home
      </Link>

      <header style={{ marginBottom: '30px' }}>
        <p style={{ color: '#36835a', fontWeight: 700 }}>
          TOKENPILOT / COST INTELLIGENCE
        </p>
        <h1 style={{ fontSize: '36px', margin: '8px 0' }}>
          LLM Cost Analyzer
        </h1>
        <p style={{ color: '#68766d' }}>
          Understand your AI spending and discover optimization opportunities.
        </p>
      </header>

      <section style={cardStyle}>
        <h2>
          <Sparkles size={20} color="#23794c" /> AI Workload Assistant
        </h2>

        <p style={{ color: '#68766d' }}>
          Describe your AI usage in simple English.
        </p>

        <textarea
          value={description}
          onChange={event => setDescription(event.target.value)}
          placeholder="Example: I use AI for 50000 monthly customer support requests..."
          rows={4}
          style={{ ...inputStyle, resize: 'vertical' }}
        />

        <button
          onClick={analyzeWithAI}
          disabled={aiLoading}
          style={{ ...primaryButton, marginTop: '14px' }}
        >
          {aiLoading ? <Loader2 size={16} /> : <Sparkles size={16} />}
          {aiLoading ? 'Analyzing...' : 'Analyze with AI'}
        </button>
      </section>

      <section style={cardStyle}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div>
            <h2>Workload Configuration</h2>
            <p style={{ color: '#68766d' }}>
              Configure providers, models and monthly token usage.
            </p>
          </div>

          <button onClick={addWorkload} style={secondaryButton}>
            <Plus size={16} /> Add Workload
          </button>
        </div>

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          marginTop: '16px'
        }}>
          {Object.keys(providerCatalog).map(provider => (
            <span
              key={provider}
              style={{
                padding: '7px 12px',
                background: '#edf5ef',
                color: '#23794c',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 600
              }}
            >
              {provider}
            </span>
          ))}
        </div>

        {workloads.map((item, index) => {
          const provider = isProvider(item.provider)
            ? item.provider
            : 'OpenAI';

          const models = getProviderModels(provider);
          const selectedPricing = pricing[item.model];

          return (
            <div
              key={item.id}
              style={{
                border: '1px solid #e5ebe6',
                padding: '20px',
                borderRadius: '12px',
                marginTop: '20px',
                background: '#ffffff'
              }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <h3>Workload {index + 1}</h3>

                <button
                  onClick={() => removeWorkload(item.id)}
                  aria-label={`Remove workload ${index + 1}`}
                  style={{
                    border: 0,
                    background: 'transparent',
                    color: '#d04b4b',
                    cursor: 'pointer'
                  }}
                >
                  <Trash2 size={18} />
                </button>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                gap: '16px'
              }}>
                <label>
                  <strong>Provider</strong>
                  <select
                    value={provider}
                    onChange={event => updateWorkload(item.id, 'provider', event.target.value)}
                    style={inputStyle}
                  >
                    {Object.keys(providerCatalog).map(name => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </label>

                <label>
                  <strong>Model</strong>
                  <select
                    value={item.model}
                    onChange={event => updateWorkload(item.id, 'model', event.target.value)}
                    style={inputStyle}
                  >
                    {models.map(model => (
                      <option key={model.name} value={model.name}>
                        {model.name} ({model.tier})
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <strong>Task Type</strong>
                  <select
                    value={item.taskType}
                    onChange={event => updateWorkload(item.id, 'taskType', event.target.value)}
                    style={inputStyle}
                  >
                    {taskTypes.map(task => (
                      <option key={task} value={task}>{task}</option>
                    ))}
                  </select>
                </label>

                <label>
                  <strong>Quality Requirement</strong>
                  <select
                    value={item.quality}
                    onChange={event => updateWorkload(item.id, 'quality', event.target.value)}
                    style={inputStyle}
                  >
                    {qualityOptions.map(quality => (
                      <option key={quality} value={quality}>{quality}</option>
                    ))}
                  </select>
                </label>

                {[
                  ['Monthly Requests', 'monthlyRequests'],
                  ['Input Tokens / Request', 'inputTokens'],
                  ['Output Tokens / Request', 'outputTokens'],
                  ['Cacheable Usage (%)', 'cacheable'],
                  ['Batch Eligible (%)', 'batchEligible']
                ].map(([label, field]) => (
                  <label key={field}>
                    <strong>{label}</strong>
                    <input
                      type="number"
                      min={field === 'monthlyRequests' ? 1 : 0}
                      max={
                        field === 'cacheable' || field === 'batchEligible'
                          ? 100
                          : undefined
                      }
                      step="1"
                      value={item[field as keyof Workload] as string}
                      onChange={event => updateWorkload(item.id, field as keyof Workload, event.target.value)}
                      style={inputStyle}
                    />
                  </label>
                ))}
              </div>

              {selectedPricing && (
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: '12px',
                  marginTop: '18px',
                  padding: '13px',
                  borderRadius: '9px',
                  background: '#f4f8f5',
                  fontSize: '13px'
                }}>
                  <Database size={17} color="#23794c" />
                  <span>Input: ${selectedPricing.input} / 1M tokens</span>
                  <span>Output: ${selectedPricing.output} / 1M tokens</span>
                  <span style={{
                    color: selectedPricing.verified ? '#23794c' : '#b7791f',
                    fontWeight: 600
                  }}>
                    {selectedPricing.verified ? 'Verified pricing' : 'Estimated pricing'}
                  </span>
                </div>
              )}
            </div>
          );
        })}

        <div style={{
          display: 'flex',
          gap: '12px',
          flexWrap: 'wrap',
          marginTop: '24px'
        }}>
          <button
            onClick={handleCalculate}
            disabled={calculating}
            style={{
              ...primaryButton,
              opacity: calculating ? 0.7 : 1
            }}
          >
            {calculating ? <Loader2 size={17} /> : <Calculator size={17} />}
            {calculating ? 'Calculating & Saving...' : 'Calculate Cost'}
          </button>

          <button onClick={saveWorkloads} style={secondaryButton}>
            <Save size={17} /> Save Workloads
          </button>
        </div>

        {aiMessage && (
          <p style={{ color: '#23794c', marginTop: '12px' }}>
            {aiMessage}
          </p>
        )}

        {error && (
          <p style={{
            color: '#d04444',
            display: 'flex',
            alignItems: 'center',
            gap: '7px'
          }}>
            <AlertCircle size={17} /> {error}
          </p>
        )}
      </section>

      {result && (
        <section style={cardStyle}>
          <h2 style={{
            display: 'flex',
            alignItems: 'center',
            gap: '9px'
          }}>
            <TrendingDown size={21} color="#23794c" />
            Cost Analysis Results
          </h2>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: '16px',
            marginTop: '20px'
          }}>
            {[
              ['Current Monthly Cost', money(result.monthlyCost)],
              ['Current Annual Cost', money(result.annualCost)],
              ['Optimized Monthly Cost', money(result.optimization.optimizedMonthlyCost)],
              ['Potential Annual Savings', money(result.optimization.annualSavings)]
            ].map(([label, value]) => (
              <div
                key={label}
                style={{
                  padding: '20px',
                  background: '#f4f8f5',
                  borderRadius: '12px'
                }}
              >
                <p style={{ color: '#68766d' }}>{label}</p>
                <h2 style={{ color: '#23794c' }}>{value}</h2>
              </div>
            ))}
          </div>

          <h3 style={{ marginTop: '26px' }}>Optimization Breakdown</h3>
          <p>Caching savings: {money(result.optimization.cachingSavings)}</p>
          <p>Batch processing savings: {money(result.optimization.batchSavings)}</p>
          <p>Monthly savings: {money(result.optimization.monthlySavings)}</p>
          <p>
            Estimated savings percentage:{' '}
            {result.optimization.savingsPercentage.toFixed(2)}%
          </p>

          <p style={{
            color: '#68766d',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '7px'
          }}>
            <Zap size={15} />
            Optimization figures are estimates, not guaranteed discounts.
          </p>

          <p style={{
            color: '#23794c',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '7px'
          }}>
            <CheckCircle2 size={15} />
            Calculation completed successfully.
          </p>
        </section>
      )}
    </main>
  );
}

export default CostAnalyzer;

