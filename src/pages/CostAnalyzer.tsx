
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
  background: '#102236',
  color: '#edf4fa',
  border: '1px solid #263f55',
  borderRadius: '18px',
  padding: '26px',
  marginBottom: '24px',
  boxShadow: '0 12px 35px rgba(0,0,0,0.16)'
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '13px 14px',
  border: '1px solid #344d63',
  borderRadius: '9px',
  marginTop: '8px',
  background: '#0a1929',
  color: '#edf4fa',
  boxSizing: 'border-box',
  outline: 'none',
  fontSize: '14px'
};

const primaryButton: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '9px',
  padding: '13px 20px',
  background: 'linear-gradient(135deg, #25c9a2, #149b85)',
  color: '#061722',
  border: 0,
  borderRadius: '10px',
  cursor: 'pointer',
  fontWeight: 700,
  fontSize: '14px'
};

const secondaryButton: React.CSSProperties = {
  ...primaryButton,
  background: '#19374a',
  color: '#55dfbd',
  border: '1px solid #286052'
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

  const handleCalculate = async () => {
    if (calculating) return;

    try {
      setCalculating(true);
      setError('');
      setAiMessage('');

      const total = calculateTotalCost(workloads);
      const optimization = calculateOptimizedCost(workloads);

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

  const labelStyle: React.CSSProperties = {
    display: 'block',
    color: '#dce8f1',
    fontSize: '13px',
    fontWeight: 600
  };

  return (
    <main
      style={{
        minHeight: '100vh',
        background: 'radial-gradient(ellipse at top right, #12344a 0%, #091827 42%, #060e19 100%)',
        color: '#edf4fa',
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
          color: '#4ed9b8',
          textDecoration: 'none',
          marginBottom: '28px',
          fontWeight: 600
        }}
      >
        <ArrowLeft size={18} />
        Back to Home
      </Link>

      <header style={{ marginBottom: '34px' }}>
        <p style={{
          color: '#40d5b2',
          fontWeight: 700,
          fontSize: '12px',
          letterSpacing: '2px'
        }}>
          TOKENPILOT / COST INTELLIGENCE
        </p>

        <h1 style={{
          fontSize: 'clamp(30px, 5vw, 42px)',
          margin: '10px 0',
          color: '#f0f7fc',
          letterSpacing: '-1.2px'
        }}>
          LLM Cost Analyzer
        </h1>

        <p style={{
          color: '#a8bacb',
          fontSize: '15px',
          lineHeight: 1.7
        }}>
          Understand your AI spending and discover optimization opportunities.
        </p>
      </header>

      <section style={cardStyle}>
        <h2 style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '21px'
        }}>
          <Sparkles size={21} color="#42d9b5" />
          AI Workload Assistant
        </h2>

        <p style={{ color: '#a8bacb', fontSize: '14px' }}>
          Describe your AI usage in simple English.
        </p>

        <textarea
          value={description}
          onChange={event => setDescription(event.target.value)}
          placeholder="Example: I use AI for 50000 monthly customer support requests..."
          rows={4}
          style={{
            ...inputStyle,
            resize: 'vertical',
            fontFamily: 'inherit',
            lineHeight: 1.6
          }}
        />

        <button
          onClick={analyzeWithAI}
          disabled={aiLoading}
          style={{
            ...primaryButton,
            marginTop: '15px',
            opacity: aiLoading ? 0.65 : 1
          }}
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
          gap: '15px'
        }}>
          <div>
            <h2 style={{ fontSize: '21px', margin: '0 0 8px' }}>
              Workload Configuration
            </h2>
            <p style={{ color: '#a8bacb', fontSize: '14px', margin: 0 }}>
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
          gap: '9px',
          marginTop: '20px'
        }}>
          {Object.keys(providerCatalog).map(provider => (
            <span
              key={provider}
              style={{
                padding: '8px 14px',
                background: '#153b42',
                color: '#5ce0bf',
                border: '1px solid #286052',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 700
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
                border: '1px solid #29445a',
                padding: '22px',
                borderRadius: '14px',
                marginTop: '22px',
                background: '#0b1b2b'
              }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px'
              }}>
                <h3 style={{
                  margin: 0,
                  color: '#f0f7fc',
                  fontSize: '17px'
                }}>
                  Workload {index + 1}
                </h3>

                <button
                  onClick={() => removeWorkload(item.id)}
                  aria-label={`Remove workload ${index + 1}`}
                  style={{
                    border: '1px solid #613b47',
                    background: '#321e2b',
                    color: '#ff8b9a',
                    borderRadius: '8px',
                    padding: '8px',
                    cursor: 'pointer'
                  }}
                >
                  <Trash2 size={17} />
                </button>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                gap: '20px'
              }}>
                <label style={labelStyle}>
                  Provider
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

                <label style={labelStyle}>
                  Model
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

                <label style={labelStyle}>
                  Task Type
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

                <label style={labelStyle}>
                  Quality Requirement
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
                  <label key={field} style={labelStyle}>
                    {label}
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
                  marginTop: '20px',
                  padding: '15px',
                  borderRadius: '10px',
                  background: '#112b38',
                  border: '1px solid #244b53',
                  fontSize: '13px',
                  color: '#d2e5ed'
                }}>
                  <Database size={17} color="#4ed9b8" />
                  <span>Input: ${selectedPricing.input} / 1M tokens</span>
                  <span>Output: ${selectedPricing.output} / 1M tokens</span>
                  <span style={{
                    color: selectedPricing.verified ? '#55dfbd' : '#f0bd69',
                    fontWeight: 700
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
          marginTop: '26px'
        }}>
          <button
            onClick={handleCalculate}
            disabled={calculating}
            style={{
              ...primaryButton,
              opacity: calculating ? 0.65 : 1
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
          <p style={{
            color: '#5ce0bf',
            marginTop: '16px',
            fontSize: '14px'
          }}>
            {aiMessage}
          </p>
        )}

        {error && (
          <p style={{
            color: '#ff8b9a',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginTop: '14px'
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
            gap: '10px'
          }}>
            <TrendingDown size={22} color="#4ed9b8" />
            Cost Analysis Results
          </h2>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: '16px',
            marginTop: '22px'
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
                  padding: '21px',
                  background: '#0b1b2b',
                  border: '1px solid #29445a',
                  borderRadius: '13px'
                }}
              >
                <p style={{
                  color: '#a8bacb',
                  fontSize: '13px',
                  margin: '0 0 10px'
                }}>
                  {label}
                </p>
                <h2 style={{
                  color: '#55dfbd',
                  margin: 0,
                  fontSize: '25px'
                }}>
                  {value}
                </h2>
              </div>
            ))}
          </div>

          <h3 style={{ marginTop: '28px' }}>
            Optimization Breakdown
          </h3>

          <p style={{ color: '#c7d6e2' }}>
            Caching savings: {money(result.optimization.cachingSavings)}
          </p>
          <p style={{ color: '#c7d6e2' }}>
            Batch processing savings: {money(result.optimization.batchSavings)}
          </p>
          <p style={{ color: '#c7d6e2' }}>
            Monthly savings: {money(result.optimization.monthlySavings)}
          </p>
          <p style={{ color: '#c7d6e2' }}>
            Estimated savings percentage: {result.optimization.savingsPercentage.toFixed(2)}%
          </p>

          <p style={{
            color: '#a8bacb',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <Zap size={15} color="#4ed9b8" />
            Optimization figures are estimates, not guaranteed discounts.
          </p>

          <p style={{
            color: '#55dfbd',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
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


