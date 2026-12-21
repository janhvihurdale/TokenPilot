
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  History,
  RefreshCw,
  Activity,
  Hash,
  CalendarDays,
  Search,
  ArrowUpDown,
  Database,
  Cpu,
  Layers3
} from 'lucide-react';
import { Link } from 'react-router-dom';
import API from '../services/api';

interface UsageRecord {
  id: number;
  model: string;
  inputTokens: number;
  outputTokens: number;
  requests: number;
  createdAt: string;
}

type SortOrder = 'newest' | 'oldest';

const formatNumber = (value: number) =>
  value.toLocaleString('en-US');

const formatDate = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return 'Unknown date';

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

function UsageHistory() {
  const [records, setRecords] = useState<UsageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await API.get('/usage');
      const data = response.data?.data;

      if (!Array.isArray(data)) {
        throw new Error('Invalid usage response');
      }

      const validRecords = data.filter(
        (item): item is UsageRecord =>
          item &&
          typeof item.model === 'string' &&
          Number.isFinite(Number(item.inputTokens)) &&
          Number.isFinite(Number(item.outputTokens)) &&
          Number.isFinite(Number(item.requests))
      ).map((item, index) => ({
        id: Number(item.id) || index,
        model: item.model,
        inputTokens: Math.max(0, Number(item.inputTokens)),
        outputTokens: Math.max(0, Number(item.outputTokens)),
        requests: Math.max(0, Number(item.requests)),
        createdAt: item.createdAt || ''
      }));

      setRecords(validRecords);
    } catch {
      setError('Unable to load usage history. Please check your backend connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchHistory();
  }, [fetchHistory]);

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...records]
      .filter((record) =>
        record.model.toLowerCase().includes(query)
      )
      .sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime() || 0;
        const dateB = new Date(b.createdAt).getTime() || 0;

        return sortOrder === 'newest'
          ? dateB - dateA
          : dateA - dateB;
      });
  }, [records, search, sortOrder]);

  const totalTokens = records.reduce(
    (sum, item) => sum + item.inputTokens + item.outputTokens,
    0
  );

  const totalInputTokens = records.reduce(
    (sum, item) => sum + item.inputTokens,
    0
  );

  const totalOutputTokens = records.reduce(
    (sum, item) => sum + item.outputTokens,
    0
  );

  const totalRequests = records.reduce(
    (sum, item) => sum + item.requests,
    0
  );

  const cardStyle: React.CSSProperties = {
    background: 'linear-gradient(145deg, #111e32, #0c1728)',
    border: '1px solid #23344a',
    borderRadius: 18,
    padding: 23
  };

  const iconStyle: React.CSSProperties = {
    width: 43,
    height: 43,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    background: 'rgba(45, 212, 191, 0.10)',
    color: '#2dd4bf',
    marginBottom: 17
  };

  return (
    <main style={{
      minHeight: '100vh',
      background: '#07111f',
      color: '#edf4fc',
      fontFamily: 'Inter, sans-serif',
      padding: '38px 6%',
      boxSizing: 'border-box'
    }}>
      <div style={{ maxWidth: 1250, margin: '0 auto' }}>
        <Link to="/dashboard" style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          color: '#91a5bc',
          textDecoration: 'none',
          marginBottom: 34,
          fontSize: 14
        }}>
          <ArrowLeft size={17} /> Back to Dashboard
        </Link>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 20,
          marginBottom: 32
        }}>
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              color: '#2dd4bf',
              fontSize: 12,
              fontWeight: 750,
              letterSpacing: 1.5,
              marginBottom: 12
            }}>
              <Activity size={16} />
              TOKENPILOT / ACTIVITY CENTER
            </div>

            <h1 style={{
              fontSize: 'clamp(30px, 4vw, 42px)',
              margin: 0,
              fontWeight: 800,
              letterSpacing: '-1.5px'
            }}>
              Usage History
            </h1>

            <p style={{
              color: '#8da1b8',
              marginTop: 11,
              fontSize: 15,
              lineHeight: 1.6
            }}>
              Monitor your LLM usage activity and token consumption.
            </p>
          </div>

          <button
            onClick={() => void fetchHistory()}
            disabled={loading}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              background: '#14b8a6',
              color: '#06211f',
              border: 'none',
              borderRadius: 11,
              padding: '13px 19px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontWeight: 750,
              opacity: loading ? 0.65 : 1
            }}
          >
            <RefreshCw size={16} />
            {loading ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>

        <section style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: 17,
          marginBottom: 22
        }}>
          {[
            {
              label: 'Total Records',
              value: formatNumber(records.length),
              icon: <Database size={21} />,
              note: 'Saved usage entries'
            },
            {
              label: 'Total Tokens',
              value: formatNumber(totalTokens),
              icon: <Activity size={21} />,
              note: 'Input + output tokens'
            },
            {
              label: 'Total Requests',
              value: formatNumber(totalRequests),
              icon: <Hash size={21} />,
              note: 'Recorded API requests'
            },
            {
              label: 'Models Used',
              value: formatNumber(new Set(records.map(r => r.model)).size),
              icon: <Cpu size={21} />,
              note: 'Unique model names'
            }
          ].map((item) => (
            <div key={item.label} style={cardStyle}>
              <div style={iconStyle}>{item.icon}</div>
              <p style={{
                color: '#91a5bc',
                fontSize: 13,
                margin: '0 0 8px'
              }}>
                {item.label}
              </p>
              <h2 style={{
                margin: 0,
                fontSize: 28,
                fontWeight: 800,
                letterSpacing: '-0.7px'
              }}>
                {item.value}
              </h2>
              <p style={{
                color: '#667d96',
                fontSize: 12,
                margin: '9px 0 0'
              }}>
                {item.note}
              </p>
            </div>
          ))}
        </section>

        <section style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16,
          marginBottom: 25
        }}>
          <div style={{
            ...cardStyle,
            padding: 19,
            display: 'flex',
            alignItems: 'center',
            gap: 14
          }}>
            <div style={iconStyle}>
              <Layers3 size={20} />
            </div>
            <div>
              <p style={{ color: '#91a5bc', fontSize: 12, margin: '0 0 6px' }}>
                Input Tokens
              </p>
              <h3 style={{ margin: 0, fontSize: 21 }}>
                {formatNumber(totalInputTokens)}
              </h3>
            </div>
          </div>

          <div style={{
            ...cardStyle,
            padding: 19,
            display: 'flex',
            alignItems: 'center',
            gap: 14
          }}>
            <div style={iconStyle}>
              <Activity size={20} />
            </div>
            <div>
              <p style={{ color: '#91a5bc', fontSize: 12, margin: '0 0 6px' }}>
                Output Tokens
              </p>
              <h3 style={{ margin: 0, fontSize: 21 }}>
                {formatNumber(totalOutputTokens)}
              </h3>
            </div>
          </div>
        </section>

        <section style={{
          background: '#101d30',
          border: '1px solid #24354b',
          borderRadius: 19,
          padding: '25px 24px',
          boxShadow: '0 15px 40px rgba(0,0,0,0.15)'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 15,
            marginBottom: 23
          }}>
            <div>
              <h2 style={{
                fontSize: 20,
                margin: 0,
                fontWeight: 750
              }}>
                Recent Activity
              </h2>
              <p style={{
                color: '#8297ae',
                fontSize: 13,
                margin: '7px 0 0'
              }}>
                {filteredRecords.length} of {records.length} records
              </p>
            </div>

            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 10
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                background: '#091526',
                border: '1px solid #293c53',
                borderRadius: 10,
                padding: '0 12px'
              }}>
                <Search size={16} color="#8297ae" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search model..."
                  style={{
                    width: 155,
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: '#edf4fc',
                    padding: '12px 0',
                    fontSize: 13
                  }}
                />
              </div>

              <button
                onClick={() =>
                  setSortOrder(current =>
                    current === 'newest' ? 'oldest' : 'newest'
                  )
                }
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  background: '#091526',
                  border: '1px solid #293c53',
                  color: '#c1d0df',
                  borderRadius: 10,
                  padding: '11px 13px',
                  cursor: 'pointer',
                  fontSize: 12
                }}
              >
                <ArrowUpDown size={15} />
                {sortOrder === 'newest' ? 'Newest first' : 'Oldest first'}
              </button>
            </div>
          </div>

          {loading ? (
            <div style={{
              textAlign: 'center',
              padding: '55px 15px',
              color: '#91a5bc'
            }}>
              <RefreshCw size={27} />
              <p>Loading usage history...</p>
            </div>
          ) : error ? (
            <div style={{
              textAlign: 'center',
              padding: '40px 15px',
              color: '#fca5a5'
            }}>
              <Activity size={30} />
              <p>{error}</p>
              <button
                onClick={() => void fetchHistory()}
                style={{
                  marginTop: 10,
                  background: '#14b8a6',
                  color: '#06211f',
                  border: 0,
                  borderRadius: 9,
                  padding: '10px 17px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Try Again
              </button>
            </div>
          ) : filteredRecords.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '55px 15px',
              color: '#8297ae'
            }}>
              <History size={38} />
              <h3 style={{ color: '#e5edf6', marginBottom: 8 }}>
                {search ? 'No matching records' : 'No usage records yet'}
              </h3>
              <p style={{ fontSize: 13 }}>
                {search
                  ? 'Try searching with another model name.'
                  : 'Calculate a model cost to see your activity here.'}
              </p>
              {!search && (
                <Link to="/analyzer" style={{
                  display: 'inline-block',
                  marginTop: 12,
                  color: '#2dd4bf',
                  textDecoration: 'none',
                  fontWeight: 650
                }}>
                  Go to Cost Analyzer →
                </Link>
              )}
            </div>
          ) : (
            <div style={{
              overflowX: 'auto',
              border: '1px solid #25364b',
              borderRadius: 12
            }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                minWidth: 720,
                textAlign: 'left'
              }}>
                <thead>
                  <tr style={{
                    background: '#0a1627',
                    color: '#8297ae',
                    fontSize: 11,
                    textTransform: 'uppercase',
                    letterSpacing: 0.8
                  }}>
                    <th style={{ padding: 16 }}>Model</th>
                    <th style={{ padding: 16 }}>Input Tokens</th>
                    <th style={{ padding: 16 }}>Output Tokens</th>
                    <th style={{ padding: 16 }}>Total Tokens</th>
                    <th style={{ padding: 16 }}>Requests</th>
                    <th style={{ padding: 16 }}>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRecords.map((record) => (
                    <tr key={record.id} style={{
                      borderBottom: '1px solid #223248',
                      fontSize: 13,
                      color: '#cbd7e5'
                    }}>
                      <td style={{
                        padding: 16,
                        fontWeight: 700,
                        color: '#edf4fc'
                      }}>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 9
                        }}>
                          <div style={{
                            width: 30,
                            height: 30,
                            borderRadius: 8,
                            background: 'rgba(45,212,191,0.10)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#2dd4bf'
                          }}>
                            <Cpu size={15} />
                          </div>
                          {record.model}
                        </div>
                      </td>

                      <td style={{ padding: 16 }}>
                        {formatNumber(record.inputTokens)}
                      </td>

                      <td style={{ padding: 16 }}>
                        {formatNumber(record.outputTokens)}
                      </td>

                      <td style={{
                        padding: 16,
                        color: '#2dd4bf',
                        fontWeight: 700
                      }}>
                        {formatNumber(record.inputTokens + record.outputTokens)}
                      </td>

                      <td style={{ padding: 16 }}>
                        {formatNumber(record.requests)}
                      </td>

                      <td style={{
                        padding: 16,
                        color: '#91a5bc',
                        whiteSpace: 'nowrap'
                      }}>
                        <CalendarDays
                          size={14}
                          style={{
                            display: 'inline',
                            verticalAlign: 'middle',
                            marginRight: 7
                          }}
                        />
                        {formatDate(record.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p style={{
          color: '#60758c',
          textAlign: 'center',
          fontSize: 12,
          marginTop: 25
        }}>
          TokenPilot · LLM Usage Monitoring
        </p>
      </div>
    </main>
  );
}

export default UsageHistory;
