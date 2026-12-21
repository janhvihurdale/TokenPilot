

import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  TrendingDown,
  Trophy,
  Zap,
  CheckCircle2,
  AlertCircle,
  Cpu
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { pricing } from '../utils/costEngine';

type ComparisonResult = {
  name: string;
  input: number;
  output: number;
  cost: number;
  tier: string;
  source: string;
  verified: boolean;
};

const formatCurrency = (value: number) =>
  `$${value.toLocaleString('en-US', {
    minimumFractionDigits: 6,
    maximumFractionDigits: 6
  })}`;

const providerFor = (model: string) => {
  if (/gpt|openai/i.test(model)) return 'OpenAI';
  if (/claude/i.test(model)) return 'Anthropic';
  if (/gemini/i.test(model)) return 'Google';
  if (/mistral/i.test(model)) return 'Mistral';
  if (/deepseek/i.test(model)) return 'DeepSeek';
  if (/groq/i.test(model)) return 'Groq';
  return 'Other';
};

function ModelComparison() {
  const [inputTokens, setInputTokens] = useState('10000');
  const [outputTokens, setOutputTokens] = useState('5000');
  const [requests, setRequests] = useState('1');
  const [providerFilter, setProviderFilter] = useState('All');
  const [results, setResults] = useState<ComparisonResult[] | null>(null);
  const [error, setError] = useState('');

  const modelList = useMemo(() => {
    return Object.entries(pricing).map(([name, rate]) => ({
      name,
      provider: providerFor(name),
      input: rate.input,
      output: rate.output,
      tier: rate.tier || 'mid',
      source: rate.source,
      verified: rate.verified
    }));
  }, []);

  const providers = useMemo(
    () => ['All', ...new Set(modelList.map(item => item.provider))],
    [modelList]
  );

  const filteredModels = useMemo(
    () =>
      providerFilter === 'All'
        ? modelList
        : modelList.filter(item => item.provider === providerFilter),
    [modelList, providerFilter]
  );

  const compareModels = () => {
    const input = Number(inputTokens);
    const output = Number(outputTokens);
    const count = Number(requests);

    if (
      !inputTokens.trim() ||
      !outputTokens.trim() ||
      !requests.trim() ||
      !Number.isSafeInteger(input) ||
      !Number.isSafeInteger(output) ||
      !Number.isSafeInteger(count) ||
      input < 0 ||
      output < 0 ||
      count < 1
    ) {
      setError('Enter valid non-negative token counts and at least one request.');
      setResults(null);
      return;
    }

    if (filteredModels.length === 0) {
      setError('No models available for this provider.');
      setResults(null);
      return;
    }

    const comparison = filteredModels.map(model => ({
      name: model.name,
      input: model.input,
      output: model.output,
      tier: model.tier,
      source: model.source,
      verified: model.verified,
      cost:
        ((input * model.input + output * model.output) / 1_000_000) *
        count
    }));

    comparison.sort((a, b) => a.cost - b.cost);

    setResults(comparison);
    setError('');
  };

  const cheapestCost = results?.[0]?.cost ?? 0;
  const highestCost = results?.[results.length - 1]?.cost ?? 0;

  const fieldStyle: React.CSSProperties = {
    width: '100%',
    padding: '13px 14px',
    border: '1px solid #293852',
    borderRadius: 10,
    background: '#0b1427',
    color: '#edf2ff',
    fontSize: 14,
    outline: 'none',
    boxSizing: 'border-box'
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    marginBottom: 8,
    color: '#b9c6dc',
    fontSize: 13,
    fontWeight: 600
  };

  const cardStyle: React.CSSProperties = {
    background: 'rgba(17, 27, 49, 0.92)',
    border: '1px solid rgba(148, 163, 184, 0.14)',
    borderRadius: 17,
    padding: 24
  };

  return (
    <main
      style={{
        minHeight: '100vh',
        padding: '38px 6%',
        background:
          'radial-gradient(circle at 10% 0%, #17264a 0%, transparent 32%), #080e1d',
        color: '#edf2ff',
        fontFamily: 'Inter, sans-serif',
        boxSizing: 'border-box'
      }}
    >
      <Link
        to="/"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          color: '#74dfbd',
          textDecoration: 'none',
          fontSize: 13,
          fontWeight: 700
        }}
      >
        <ArrowLeft size={17} />
        Back to Home
      </Link>

      <div style={{ maxWidth: 1100, margin: '45px auto' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 9,
            color: '#69dfb9',
            fontWeight: 800,
            letterSpacing: 1.5,
            fontSize: 12
          }}
        >
          <Zap size={18} />
          TOKENPILOT / MODEL COMPARISON
        </div>

        <h1
          style={{
            fontSize: 'clamp(29px, 4vw, 42px)',
            margin: '18px 0 10px',
            letterSpacing: '-1.5px'
          }}
        >
          Compare AI Model Costs
        </h1>

        <p
          style={{
            color: '#91a0ba',
            lineHeight: 1.7,
            maxWidth: 650,
            fontSize: 14
          }}
        >
          Compare model pricing across providers and discover which models
          offer the lowest estimated API cost for your workload.
        </p>

        <section
          style={{
            ...cardStyle,
            marginTop: 30
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              marginBottom: 22
            }}
          >
            <BarChart3 color="#6ee0bb" size={22} />
            <h2 style={{ fontSize: 19, margin: 0 }}>
              Usage Information
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
              gap: 18
            }}
          >
            <div>
              <label style={labelStyle}>Input Tokens / Request</label>
              <input
                type="number"
                min="0"
                step="1"
                value={inputTokens}
                onChange={e => setInputTokens(e.target.value)}
                style={fieldStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Output Tokens / Request</label>
              <input
                type="number"
                min="0"
                step="1"
                value={outputTokens}
                onChange={e => setOutputTokens(e.target.value)}
                style={fieldStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Number of Requests</label>
              <input
                type="number"
                min="1"
                step="1"
                value={requests}
                onChange={e => setRequests(e.target.value)}
                style={fieldStyle}
              />
            </div>
          </div>

          <div style={{ marginTop: 22 }}>
            <label style={labelStyle}>Filter by Provider</label>
            <select
              value={providerFilter}
              onChange={e => {
                setProviderFilter(e.target.value);
                setResults(null);
              }}
              style={fieldStyle}
            >
              {providers.map(provider => (
                <option key={provider} value={provider}>
                  {provider}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 9,
                marginTop: 17,
                color: '#ff9999',
                fontSize: 13
              }}
            >
              <AlertCircle size={17} />
              {error}
            </div>
          )}

          <button
            onClick={compareModels}
            style={{
              marginTop: 24,
              width: '100%',
              padding: 15,
              border: 'none',
              borderRadius: 11,
              background: 'linear-gradient(110deg, #20bd91, #55d6ad)',
              color: '#061b19',
              fontSize: 14,
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 9
            }}
          >
            <BarChart3 size={19} />
            Compare Models
          </button>

          <p
            style={{
              color: '#71819c',
              fontSize: 11,
              margin: '13px 0 0',
              textAlign: 'center'
            }}
          >
            Pricing is read from the shared TokenPilot Cost Engine.
          </p>
        </section>

        {results && (
          <section style={{ marginTop: 27 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 18
              }}
            >
              <TrendingDown color="#6ee0bb" size={23} />
              <h2 style={{ fontSize: 22, margin: 0 }}>
                Comparison Results
              </h2>
            </div>

            <div
              style={{
                ...cardStyle,
                background:
                  'linear-gradient(115deg, rgba(20,57,62,0.95), rgba(19,39,62,0.95))',
                marginBottom: 20
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
                <Trophy color="#6ee0bb" size={30} />
                <div>
                  <p
                    style={{
                      color: '#75d9bd',
                      fontSize: 11,
                      fontWeight: 800,
                      letterSpacing: 1,
                      margin: 0
                    }}
                  >
                    LOWEST ESTIMATED COST
                  </p>
                  <h3 style={{ margin: '7px 0', fontSize: 21 }}>
                    {results[0].name}
                  </h3>
                  <strong style={{ color: '#75e4bf', fontSize: 23 }}>
                    {formatCurrency(results[0].cost)}
                  </strong>
                </div>
              </div>

              <p style={{ color: '#a1b8c5', fontSize: 12, marginBottom: 0 }}>
                Estimated cost for {Number(requests).toLocaleString()} requests.
                Lowest price does not necessarily mean best output quality.
              </p>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 15,
                marginBottom: 20
              }}
            >
              <div style={cardStyle}>
                <p style={{ color: '#91a0ba', fontSize: 12 }}>
                  Models Compared
                </p>
                <h2 style={{ fontSize: 27, margin: '8px 0' }}>
                  {results.length}
                </h2>
                <span style={{ color: '#6ee0bb', fontSize: 12 }}>
                  Available pricing entries
                </span>
              </div>

              <div style={cardStyle}>
                <p style={{ color: '#91a0ba', fontSize: 12 }}>
                  Highest Estimated Cost
                </p>
                <h2 style={{ fontSize: 27, margin: '8px 0' }}>
                  {formatCurrency(highestCost)}
                </h2>
                <span style={{ color: '#f3bb72', fontSize: 12 }}>
                  Most expensive option
                </span>
              </div>

              <div style={cardStyle}>
                <p style={{ color: '#91a0ba', fontSize: 12 }}>
                  Potential Price Difference
                </p>
                <h2 style={{ fontSize: 27, margin: '8px 0' }}>
                  {formatCurrency(highestCost - cheapestCost)}
                </h2>
                <span style={{ color: '#6ee0bb', fontSize: 12 }}>
                  Highest minus lowest
                </span>
              </div>
            </div>

            <div style={cardStyle}>
              <h3 style={{ fontSize: 18, marginTop: 0 }}>
                Model Cost Ranking
              </h3>

              {results.map((result, index) => {
                const barWidth =
                  highestCost > 0
                    ? (result.cost / highestCost) * 100
                    : 0;

                return (
                  <div
                    key={result.name}
                    style={{
                      padding: '18px 0',
                      borderBottom:
                        index === results.length - 1
                          ? 'none'
                          : '1px solid #26344c'
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 12
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: 14 }}>
                          {index + 1}. {result.name}
                        </strong>

                        {index === 0 && (
                          <span
                            style={{
                              marginLeft: 9,
                              color: '#6ee0bb',
                              fontSize: 10,
                              fontWeight: 800
                            }}
                          >
                            LOWEST COST
                          </span>
                        )}

                        <p
                          style={{
                            color: '#8999b4',
                            fontSize: 11,
                            margin: '7px 0 0'
                          }}
                        >
                          {providerFor(result.name)} · {result.tier} tier
                        </p>
                      </div>

                      <strong
                        style={{
                          color: '#6ee0bb',
                          fontSize: 17
                        }}
                      >
                        {formatCurrency(result.cost)}
                      </strong>
                    </div>

                    <div
                      style={{
                        height: 7,
                        background: '#26344c',
                        borderRadius: 20,
                        overflow: 'hidden',
                        marginTop: 13
                      }}
                    >
                      <div
                        style={{
                          width: `${barWidth}%`,
                          height: '100%',
                          background:
                            index === 0
                              ? '#54d9ad'
                              : '#6485bc',
                          borderRadius: 20
                        }}
                      />
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 10,
                        flexWrap: 'wrap',
                        marginTop: 10,
                        color: '#8190aa',
                        fontSize: 11
                      }}
                    >
                      <span>
                        Input: ${result.input} / 1M · Output: ${result.output} / 1M
                      </span>

                      <span
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 5,
                          color: result.verified ? '#6ee0bb' : '#e8b56f'
                        }}
                      >
                        {result.verified ? (
                          <CheckCircle2 size={12} />
                        ) : (
                          <AlertCircle size={12} />
                        )}
                        {result.verified ? 'Marked verified' : 'Estimated pricing'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <section style={{ ...cardStyle, marginTop: 24 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <Cpu color="#6ee0bb" size={20} />
            <h3 style={{ margin: 0, fontSize: 17 }}>
              Available Model Pricing
            </h3>
          </div>

          <p style={{ color: '#8999b4', fontSize: 12, lineHeight: 1.6 }}>
            {filteredModels.length} models available in the selected provider
            filter. Rates are expressed in USD per one million tokens.
          </p>

          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                textAlign: 'left',
                fontSize: 12,
                minWidth: 550
              }}
            >
              <thead>
                <tr style={{ color: '#8190aa' }}>
                  <th style={{ padding: 12 }}>Model</th>
                  <th style={{ padding: 12 }}>Provider</th>
                  <th style={{ padding: 12 }}>Tier</th>
                  <th style={{ padding: 12 }}>Input / 1M</th>
                  <th style={{ padding: 12 }}>Output / 1M</th>
                </tr>
              </thead>
              <tbody>
                {filteredModels.map(model => (
                  <tr
                    key={model.name}
                    style={{
                      borderTop: '1px solid #26344c',
                      color: '#dce5f5'
                    }}
                  >
                    <td style={{ padding: 12, fontWeight: 700 }}>
                      {model.name}
                    </td>
                    <td style={{ padding: 12 }}>{model.provider}</td>
                    <td style={{ padding: 12, textTransform: 'capitalize' }}>
                      {model.tier}
                    </td>
                    <td style={{ padding: 12 }}>${model.input}</td>
                    <td style={{ padding: 12 }}>${model.output}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <p
          style={{
            color: '#71819c',
            fontSize: 11,
            lineHeight: 1.7,
            marginTop: 22
          }}
        >
          Cost estimates use the configured TokenPilot pricing catalog.
          Provider prices, model availability, caching rates and discounts can
          change. Verify rates against the provider's official pricing page
          before making production purchasing decisions. This comparison
          estimates cost only; it does not measure model quality.
        </p>
      </div>
    </main>
  );
}

export default ModelComparison;
