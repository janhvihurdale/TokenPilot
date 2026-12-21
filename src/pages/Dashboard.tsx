
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Coins,
  Hash,
  RefreshCw,
  LayoutDashboard,
  TrendingUp,
  Database,
  ArrowUpRight,
  Cpu,
  Clock3,
  AlertCircle,
  Zap
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { Link } from 'react-router-dom';
import API from '../services/api';
import {
  calculateTotalCost,
  pricing
} from '../utils/costEngine';
import type { WorkloadInput } from '../utils/costEngine';

interface UsageRecord {
  id: number;
  model: string;
  inputTokens: number;
  outputTokens: number;
  requests: number;
  createdAt: string;
}

const formatCurrency = (value: number) =>
  `$${value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;

const formatNumber = (value: number) =>
  value.toLocaleString('en-US');

function loadSavedWorkloads(): WorkloadInput[] {
  try {
    const saved = localStorage.getItem('tokenpilot-workloads');

    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter((item): item is WorkloadInput => {
      return (
        item !== null &&
        typeof item === 'object' &&
        typeof item.id === 'number' &&
        typeof item.provider === 'string' &&
        typeof item.model === 'string' &&
        typeof item.monthlyRequests === 'string' &&
        typeof item.inputTokens === 'string' &&
        typeof item.outputTokens === 'string'
      );
    });
  } catch {
    return [];
  }
}

function calculateUsageCost(records: UsageRecord[]) {
  return records.reduce((total, item) => {
    const rate = pricing[item.model];

    if (!rate) return total;

    const inputTokens = Number(item.inputTokens) || 0;
    const outputTokens = Number(item.outputTokens) || 0;
    const requests = Number(item.requests) || 0;

    const inputCost = (inputTokens * requests * rate.input) / 1_000_000;
    const outputCost = (outputTokens * requests * rate.output) / 1_000_000;

    return total + inputCost + outputCost;
  }, 0);
}

function Dashboard() {
  const [records, setRecords] = useState<UsageRecord[]>([]);
  const [workloads, setWorkloads] = useState<WorkloadInput[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadWorkloads = useCallback(() => {
    const saved = loadSavedWorkloads();
    setWorkloads(saved);
  }, []);

  const fetchDashboard = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError('');

      const response = await API.get('/usage');

      const data = response.data?.data;

      setRecords(Array.isArray(data) ? data : []);
    } catch {
      setError(
        'Backend usage history is currently unavailable. Your saved workloads are still accessible.'
      );
      setRecords([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const refreshDashboard = useCallback(() => {
    loadWorkloads();
    void fetchDashboard(true);
  }, [fetchDashboard, loadWorkloads]);

  useEffect(() => {
    loadWorkloads();
    void fetchDashboard();
  }, [fetchDashboard, loadWorkloads]);

  const totalTokens = useMemo(
    () =>
      records.reduce(
        (sum, item) =>
          sum +
          (Number(item.inputTokens) || 0) +
          (Number(item.outputTokens) || 0),
        0
      ),
    [records]
  );

  const totalRequests = useMemo(
    () =>
      records.reduce(
        (sum, item) => sum + (Number(item.requests) || 0),
        0
      ),
    [records]
  );

  const totalCost = useMemo(
    () => calculateUsageCost(records),
    [records]
  );

  const workloadSummary = useMemo(() => {
    if (workloads.length === 0) {
      return { monthlyCost: 0, annualCost: 0 };
    }

    try {
      const result = calculateTotalCost(workloads);

      return {
        monthlyCost: result.monthlyCost,
        annualCost: result.annualCost
      };
    } catch {
      return { monthlyCost: 0, annualCost: 0 };
    }
  }, [workloads]);

  const modelData = useMemo(() => {
    const grouped: Record<
      string,
      { model: string; tokens: number; requests: number }
    > = {};

    records.forEach(item => {
      if (!grouped[item.model]) {
        grouped[item.model] = {
          model: item.model,
          tokens: 0,
          requests: 0
        };
      }

      grouped[item.model].tokens +=
        (Number(item.inputTokens) || 0) +
        (Number(item.outputTokens) || 0);

      grouped[item.model].requests += Number(item.requests) || 0;
    });

    return Object.values(grouped).sort(
      (a, b) => b.tokens - a.tokens
    );
  }, [records]);

  const recentRecords = useMemo(
    () =>
      [...records]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        )
        .slice(0, 5),
    [records]
  );

  const metrics = [
    {
      label: 'Total Tokens',
      value: formatNumber(totalTokens),
      icon: <Activity size={21} />,
      description: 'Tokens processed',
      color: '#7c8cff'
    },
    {
      label: 'Total Requests',
      value: formatNumber(totalRequests),
      icon: <Hash size={21} />,
      description: 'Recorded API requests',
      color: '#31c9a0'
    },
    {
      label: 'Usage History Cost',
      value: formatCurrency(totalCost),
      icon: <Coins size={21} />,
      description: 'Estimated recorded spend',
      color: '#f2b45e'
    },
    {
      label: 'Saved Workloads',
      value: String(workloads.length),
      icon: <Database size={21} />,
      description: 'Configured workloads',
      color: '#c28cff'
    },
    {
      label: 'Monthly Estimate',
      value: formatCurrency(workloadSummary.monthlyCost),
      icon: <TrendingUp size={21} />,
      description: 'Saved workload projection',
      color: '#5bb9ff'
    }
  ];

  const cardStyle: React.CSSProperties = {
    background: 'rgba(17, 26, 48, 0.88)',
    border: '1px solid rgba(148, 163, 184, 0.13)',
    borderRadius: 18,
    padding: 22,
    boxShadow: '0 12px 35px rgba(0,0,0,0.12)'
  };

  const mutedText: React.CSSProperties = {
    color: '#8997b2',
    fontSize: 13
  };

  return (
    <main
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(circle at 10% 0%, #17264a 0%, transparent 32%), #080e1d',
        color: '#edf2ff',
        fontFamily: 'Inter, sans-serif',
        padding: '38px 6%',
        boxSizing: 'border-box'
      }}
    >
      {/* Header */}
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 20,
          marginBottom: 32
        }}
      >
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              color: '#66dfba',
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: 2,
              marginBottom: 12
            }}
          >
            <LayoutDashboard size={17} />
            TOKENPILOT / OVERVIEW
          </div>

          <h1
            style={{
              fontSize: 'clamp(28px, 4vw, 38px)',
              margin: 0,
              fontWeight: 800,
              letterSpacing: '-1.5px'
            }}
          >
            Dashboard
          </h1>

          <p style={{ ...mutedText, marginTop: 9, fontSize: 14 }}>
            Monitor your LLM usage, workloads and estimated spending.
          </p>
        </div>

        <button
          onClick={refreshDashboard}
          disabled={refreshing}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 9,
            background: '#1bb98b',
            color: '#061b19',
            border: 'none',
            borderRadius: 11,
            padding: '12px 18px',
            cursor: refreshing ? 'wait' : 'pointer',
            fontWeight: 800,
            opacity: refreshing ? 0.7 : 1
          }}
        >
          <RefreshCw
            size={16}
            style={{
              animation: refreshing ? 'spin 1s linear infinite' : 'none'
            }}
          />
          {refreshing ? 'Refreshing...' : 'Refresh Data'}
        </button>
      </header>

      {/* Navigation */}
      <nav
        style={{
          display: 'flex',
          gap: 10,
          flexWrap: 'wrap',
          marginBottom: 30
        }}
      >
        {[
          { label: 'Cost Analyzer', to: '/analyzer' },
          { label: 'Model Comparison', to: '/comparison' },
          { label: 'Usage History', to: '/history' }
        ].map(item => (
          <Link
            key={item.to}
            to={item.to}
            style={{
              color: '#c5d2e9',
              textDecoration: 'none',
              padding: '10px 15px',
              background: '#111c32',
              border: '1px solid #263650',
              borderRadius: 9,
              fontSize: 13,
              fontWeight: 600
            }}
          >
            {item.label} <ArrowUpRight size={13} />
          </Link>
        ))}
      </nav>

      {error && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: 15,
            marginBottom: 22,
            background: 'rgba(245,158,11,0.08)',
            border: '1px solid rgba(245,158,11,0.25)',
            borderRadius: 12,
            color: '#f6c778',
            fontSize: 13
          }}
        >
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {loading ? (
        <div
          style={{
            ...cardStyle,
            padding: 45,
            textAlign: 'center',
            color: '#aab8d0'
          }}
        >
          <RefreshCw size={25} />
          <p>Loading your dashboard...</p>
        </div>
      ) : (
        <>
          {/* Metric cards */}
          <section
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
              gap: 16,
              marginBottom: 24
            }}
          >
            {metrics.map(item => (
              <div
                key={item.label}
                style={{
                  ...cardStyle,
                  padding: 20,
                  minWidth: 0
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 42,
                    display: 'grid',
                    placeItems: 'center',
                    borderRadius: 12,
                    color: item.color,
                    background: `${item.color}18`,
                    marginBottom: 18
                  }}
                >
                  {item.icon}
                </div>

                <p style={{ ...mutedText, margin: '0 0 8px' }}>
                  {item.label}
                </p>

                <h2
                  style={{
                    margin: 0,
                    fontSize: 25,
                    fontWeight: 800,
                    letterSpacing: '-0.7px',
                    overflowWrap: 'anywhere'
                  }}
                >
                  {item.value}
                </h2>

                <p
                  style={{
                    ...mutedText,
                    margin: '9px 0 0',
                    fontSize: 11
                  }}
                >
                  {item.description}
                </p>
              </div>
            ))}
          </section>

          {/* Projection */}
          <section
            style={{
              ...cardStyle,
              marginBottom: 24,
              background:
                'linear-gradient(115deg, rgba(21,49,68,0.96), rgba(22,35,66,0.96))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 20
            }}
          >
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 9,
                  color: '#6ee7c0',
                  fontWeight: 700,
                  fontSize: 12,
                  letterSpacing: 1
                }}
              >
                <Zap size={16} />
                WORKLOAD PROJECTION
              </div>

              <h2 style={{ fontSize: 23, margin: '13px 0 7px' }}>
                Your estimated annual spend
              </h2>

              <p style={{ ...mutedText, margin: 0 }}>
                Based on the workloads saved in Cost Analyzer.
              </p>
            </div>

            <div>
              <div
                style={{
                  fontSize: 30,
                  fontWeight: 800,
                  color: '#72e7bd'
                }}
              >
                {formatCurrency(workloadSummary.annualCost)}
              </div>
              <p style={{ ...mutedText, margin: '5px 0 0' }}>
                Estimated yearly cost
              </p>
            </div>
          </section>

          {/* Chart */}
          <section
            style={{
              ...cardStyle,
              marginBottom: 24
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 20
              }}
            >
              <div>
                <h2 style={{ fontSize: 18, margin: 0 }}>
                  Model-wise Token Usage
                </h2>
                <p style={{ ...mutedText, margin: '7px 0 0' }}>
                  Token distribution across recorded models
                </p>
              </div>

              <span
                style={{
                  color: '#70dcb8',
                  fontSize: 12,
                  fontWeight: 700
                }}
              >
                <Activity size={14} /> Usage Analytics
              </span>
            </div>

            {modelData.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '45px 15px',
                  color: '#8997b2'
                }}
              >
                <Cpu size={30} />
                <p>No usage history available yet.</p>
                <p style={{ fontSize: 12 }}>
                  Record usage through your application to see analytics here.
                </p>
              </div>
            ) : (
              <div style={{ width: '100%', height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={modelData}
                    margin={{ top: 10, right: 10, left: 5, bottom: 45 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#26344b"
                    />
                    <XAxis
                      dataKey="model"
                      angle={-20}
                      textAnchor="end"
                      interval={0}
                      tick={{ fill: '#a8b5cc', fontSize: 11 }}
                      axisLine={{ stroke: '#34425a' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#8997b2', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: '#111c32',
                        border: '1px solid #34425a',
                        borderRadius: 10,
                        color: '#fff'
                      }}
                    />
                    <Bar
                      dataKey="tokens"
                      name="Total Tokens"
                      fill="#36cba0"
                      radius={[7, 7, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          {/* Saved workloads */}
          <section
            style={{
              ...cardStyle,
              marginBottom: 24
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 12
              }}
            >
              <div>
                <h2 style={{ fontSize: 18, margin: 0 }}>
                  Saved Workloads
                </h2>
                <p style={{ ...mutedText, margin: '7px 0 0' }}>
                  Your saved cost analysis configurations
                </p>
              </div>

              <Link
                to="/analyzer"
                style={{
                  color: '#70e0bd',
                  fontSize: 13,
                  textDecoration: 'none',
                  fontWeight: 700
                }}
              >
                Open Analyzer →
              </Link>
            </div>

            {workloads.length === 0 ? (
              <div
                style={{
                  padding: '30px 12px',
                  textAlign: 'center',
                  color: '#8997b2'
                }}
              >
                <Database size={28} />
                <p>No saved workloads yet.</p>
                <Link
                  to="/analyzer"
                  style={{ color: '#70e0bd', fontSize: 13 }}
                >
                  Create your first workload
                </Link>
              </div>
            ) : (
              workloads.map(item => {
                let monthlyCost: number | null = null;

                try {
                  monthlyCost = calculateTotalCost([item]).monthlyCost;
                } catch {
                  monthlyCost = null;
                }

                return (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 14,
                      padding: '17px 0',
                      borderBottom: '1px solid #253149'
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: 14 }}>
                        {item.model}
                      </strong>

                      <p
                        style={{
                          ...mutedText,
                          margin: '7px 0 0'
                        }}
                      >
                        {item.provider} ·{' '}
                        {formatNumber(Number(item.monthlyRequests) || 0)}{' '}
                        requests/month
                      </p>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div
                        style={{
                          color: '#70e0bd',
                          fontWeight: 800,
                          fontSize: 14
                        }}
                      >
                        {monthlyCost === null
                          ? 'Pricing unavailable'
                          : `${formatCurrency(monthlyCost)} / month`}
                      </div>

                      <span style={{ ...mutedText, fontSize: 11 }}>
                        Estimated cost
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </section>

          {/* Recent usage */}
          <section style={cardStyle}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 15
              }}
            >
              <Clock3 size={19} color="#70e0bd" />
              <h2 style={{ fontSize: 18, margin: 0 }}>
                Recent Usage History
              </h2>
            </div>

            {recentRecords.length === 0 ? (
              <p style={{ ...mutedText, padding: '20px 0' }}>
                No recent activity found.
              </p>
            ) : (
              recentRecords.map(item => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 12,
                    padding: '16px 0',
                    borderBottom: '1px solid #253149'
                  }}
                >
                  <div>
                    <strong style={{ fontSize: 14 }}>
                      {item.model}
                    </strong>

                    <p style={{ ...mutedText, margin: '6px 0 0' }}>
                      {formatNumber(
                        (Number(item.inputTokens) || 0) +
                        (Number(item.outputTokens) || 0)
                      )}{' '}
                      tokens · {formatNumber(Number(item.requests) || 0)}{' '}
                      requests
                    </p>
                  </div>

                  <span style={{ ...mutedText, fontSize: 12 }}>
                    {item.createdAt &&
                    !Number.isNaN(new Date(item.createdAt).getTime())
                      ? new Date(item.createdAt).toLocaleString()
                      : 'Date unavailable'}
                  </span>
                </div>
              ))
            )}

            {records.length > 5 && (
              <Link
                to="/history"
                style={{
                  display: 'inline-block',
                  color: '#70e0bd',
                  textDecoration: 'none',
                  fontSize: 13,
                  fontWeight: 700,
                  marginTop: 17
                }}
              >
                View all usage history →
              </Link>
            )}
          </section>

          <footer
            style={{
              textAlign: 'center',
              color: '#71809b',
              fontSize: 11,
              marginTop: 25
            }}
          >
            TokenPilot · Usage history and saved workload projections are
            separate estimates. Actual provider charges may vary.
          </footer>
        </>
      )}

      <style>
        {`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }

          @media (max-width: 600px) {
            main {
              padding: 24px 16px !important;
            }
          }
        `}
      </style>
    </main>
  );
}

export default Dashboard;
