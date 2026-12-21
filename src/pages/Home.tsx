

import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BrainCircuit,
  Check,
  CircleDollarSign,
  Cpu,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  Zap,
} from 'lucide-react';

import API from '../services/api';
import './Home.css';

const features = [
  {
    icon: BarChart3,
    title: 'Spending analytics',
    description: 'Understand token usage, model costs and spending patterns through clear analytics.',
  },
  {
    icon: BrainCircuit,
    title: 'Intelligent model selection',
    description: 'Compare model alternatives and find the right balance between cost and quality.',
  },
  {
    icon: ShieldCheck,
    title: 'Smarter optimization',
    description: 'Discover caching, batching and routing opportunities to reduce unnecessary costs.',
  },
];

const savings = [
  { name: 'Model optimization', value: '35%', width: '82%' },
  { name: 'Prompt caching', value: '28%', width: '66%' },
  { name: 'Batch processing', value: '22%', width: '52%' },
];

function Home() {
  const [apiStatus, setApiStatus] = useState('Checking...');

  useEffect(() => {
    API.get('/health')
      .then(() => setApiStatus('Connected'))
      .catch(() => setApiStatus('Disconnected'));
  }, []);

  return (
    <main className="tp-page">
      <div className="tp-glow tp-glow-one" />
      <div className="tp-glow tp-glow-two" />

      <header className="tp-header">
        <nav className="tp-nav">
          <a href="/" className="tp-brand">
            <span className="tp-brand-icon"><Zap size={20} /></span>
            <span>Token<span>Pilot</span></span>
          </a>

          <div className="tp-nav-links">
            <a href="#features">Features</a>
            <a href="#workflow">How it works</a>
            <a href="/dashboard">Dashboard</a>
            <a href="/analyzer">Cost Analyzer</a>
            <a href="/comparison">Comparison</a>
            <a href="/history">Usage History</a>
          </div>

          <a href="/request-demo" className="tp-nav-button">
            Request Demo <ArrowUpRight size={16} />
          </a>
        </nav>
      </header>

      <div style={{
        textAlign: 'center',
        padding: '10px',
        fontSize: '13px',
        fontWeight: 600,
        color: apiStatus === 'Connected' ? '#15803d' :
          apiStatus === 'Disconnected' ? '#dc2626' : '#64748b'
      }}>
        ● Backend Status: {apiStatus}
      </div>

      <section className="tp-hero">
        <div className="tp-hero-copy">
          <div className="tp-eyebrow">
            <Sparkles size={14} />
            AI COST INTELLIGENCE PLATFORM
          </div>

          <h1>
            Make every
            <span className="tp-heading-accent"> AI token count.</span>
          </h1>

          <p className="tp-hero-description">
            Take control of your LLM spending. Analyze usage, compare model
            costs and uncover smarter ways to run your AI applications.
          </p>

          <div className="tp-hero-actions">
            <a href="/analyzer" className="tp-primary-button">
              Explore the platform <ArrowRight size={17} />
            </a>
            <a href="/request-demo" className="tp-secondary-button">
              Request a Demo <ArrowUpRight size={17} />
            </a>
          </div>

          <div className="tp-trust-line">
            <span><Check size={15} /> Clear cost insights</span>
            <span><Check size={15} /> Smarter decisions</span>
          </div>
        </div>

        <div className="tp-hero-visual" id="preview">
          <div className="tp-dashboard">
            <div className="tp-dashboard-top">
              <div>
                <span className="tp-dashboard-kicker">OVERVIEW</span>
                <h3>Cost intelligence</h3>
              </div>
              <span className="tp-live"><span /> Sample report</span>
            </div>

            <div className="tp-spend-card">
              <div className="tp-spend-heading">
                <span>Estimated monthly spend</span>
                <CircleDollarSign size={19} />
              </div>
              <div className="tp-spend-value">$2,450.00</div>
              <div className="tp-spend-change">
                <TrendingDown size={15} /> 18.4% potential reduction
              </div>
              <div className="tp-chart">
                {[36, 52, 43, 67, 54, 76, 60, 88, 68, 78, 58, 94].map(
                  (height, index) => (
                    <span key={index} style={{ height: `${height}%` }} />
                  ),
                )}
              </div>
              <div className="tp-chart-labels">
                <span>Week 1</span>
                <span>Week 2</span>
                <span>Week 3</span>
                <span>Week 4</span>
              </div>
            </div>

            <div className="tp-mini-metrics">
              <div>
                <span className="tp-mini-icon green"><TrendingDown size={17} /></span>
                <small>Potential savings</small>
                <strong>$980</strong>
              </div>
              <div>
                <span className="tp-mini-icon blue"><Cpu size={17} /></span>
                <small>Models analyzed</small>
                <strong>08</strong>
              </div>
            </div>

            <div className="tp-opportunities">
              <div className="tp-opportunities-heading">
                <strong>Optimization opportunities</strong>
                <span>View report <ArrowUpRight size={13} /></span>
              </div>

              {savings.map((item) => (
                <div className="tp-progress-item" key={item.name}>
                  <div>
                    <span>{item.name}</span>
                    <strong>{item.value}</strong>
                  </div>
                  <div className="tp-progress-track">
                    <span style={{ width: item.width }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="tp-floating-note">
            <span><Sparkles size={16} /></span>
            <div>
              <strong>Optimization insight</strong>
              <small>Find opportunities to save more</small>
            </div>
          </div>
        </div>
      </section>

      <section className="tp-stats">
        <div><strong>01</strong><span>Analyze usage</span></div>
        <div><strong>02</strong><span>Compare model costs</span></div>
        <div><strong>03</strong><span>Optimize spending</span></div>
        <div><strong>04</strong><span>Track savings</span></div>
      </section>

      <section className="tp-features" id="features">
        <div className="tp-section-heading">
          <span className="tp-section-label">BUILT FOR BETTER AI ECONOMICS</span>
          <h2>Clarity for every <span>token you spend.</span></h2>
          <p>Everything you need to understand, manage and optimize your LLM costs.</p>
        </div>

        <div className="tp-feature-grid">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <article className="tp-feature-card" key={feature.title}>
                <div className="tp-feature-icon"><Icon size={22} /></div>
                <span className="tp-feature-number">0{index + 1}</span>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <a href="#workflow">
                  Explore feature <ArrowUpRight size={15} />
                </a>
              </article>
            );
          })}
        </div>
      </section>

      <section className="tp-workflow" id="workflow">
        <div className="tp-workflow-copy">
          <span className="tp-section-label">A SIMPLER WAY TO OPTIMIZE</span>
          <h2>From complex usage to <span>clear decisions.</span></h2>
          <p>
            Turn your AI usage data into practical insights with a simple,
            structured cost analysis workflow.
          </p>
        </div>

        <div className="tp-workflow-list">
          <div>
            <span>01</span>
            <div>
              <strong>Enter your usage</strong>
              <p>Add model details, token volume and request estimates.</p>
            </div>
          </div>
          <div>
            <span>02</span>
            <div>
              <strong>Analyze your costs</strong>
              <p>Compare pricing and identify where your budget goes.</p>
            </div>
          </div>
          <div>
            <span>03</span>
            <div>
              <strong>Review recommendations</strong>
              <p>Explore optimization opportunities and estimated savings.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="tp-footer">
        <a href="/" className="tp-brand">
          <span className="tp-brand-icon"><Zap size={18} /></span>
          <span>Token<span>Pilot</span></span>
        </a>
        <p>Smarter AI spending starts with better insights.</p>
        <span>© 2026 TokenPilot</span>
      </footer>
    </main>
  );
}

export default Home;
