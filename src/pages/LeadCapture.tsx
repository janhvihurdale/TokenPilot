
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowLeft, Mail, Building2, BriefcaseBusiness,
  Wallet, CheckCircle2, Sparkles, ShieldCheck, Zap, TrendingDown
} from 'lucide-react';
import './LeadCapture.css';

const API_URL = 'http://localhost:5000/api';

export default function LeadCapture() {
  const [form, setForm] = useState({
    email: '',
    company: '',
    role: '',
    monthlySpend: 'Under $1,000',
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  const update = (field: keyof typeof form, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await fetch(`${API_URL}/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Unable to submit your request.');
      }

      setSuccess(true);
      setMessage('Your demo request has been submitted successfully!');
      setForm({
        email: '',
        company: '',
        role: '',
        monthlySpend: 'Under $1,000',
      });
    } catch (error) {
      setSuccess(false);
      setMessage(error instanceof Error ? error.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lead-page">
      <header className="lead-header">
        <Link to="/" className="lead-logo">
          <span className="lead-logo-icon"><Zap size={22} /></span>
          <span>
            <strong>TokenPilot</strong>
            <small>AI COST OPTIMIZER</small>
          </span>
        </Link>

        <Link to="/" className="lead-back">
          <ArrowLeft size={17} /> Back to Home
        </Link>
      </header>

      <main className="lead-main">
        <section className="lead-intro">
          <div className="lead-eyebrow">
            <Sparkles size={15} /> SMARTER AI SPENDING STARTS HERE
          </div>

          <h1>
            Your AI costs.<br />
            <span>Under control.</span>
          </h1>

          <p className="lead-description">
            Make confident decisions about your AI infrastructure.
            Understand your usage, discover optimization opportunities
            and find ways to spend smarter with TokenPilot.
          </p>

          <div className="lead-features">
            <div className="lead-feature">
              <span className="lead-feature-icon"><TrendingDown /></span>
              <div>
                <strong>Understand your spending</strong>
                <p>Get a clearer picture of your AI usage and costs.</p>
              </div>
              <CheckCircle2 className="lead-check" />
            </div>

            <div className="lead-feature">
              <span className="lead-feature-icon"><Zap /></span>
              <div>
                <strong>Discover better opportunities</strong>
                <p>Compare models and explore optimization options.</p>
              </div>
              <CheckCircle2 className="lead-check" />
            </div>

            <div className="lead-feature">
              <span className="lead-feature-icon"><Sparkles /></span>
              <div>
                <strong>Make informed decisions</strong>
                <p>Turn complex usage data into practical insights.</p>
              </div>
              <CheckCircle2 className="lead-check" />
            </div>
          </div>

          <div className="lead-security">
            <ShieldCheck size={17} />
            Your information is handled securely.
          </div>
        </section>

        <section className="lead-form-section">
          <div className="lead-form-card">
            <div className="lead-form-top">
              <div className="lead-form-icon"><Sparkles size={23} /></div>
              <span>GET STARTED WITH TOKENPILOT</span>
              <h2>Request a Demo</h2>
              <p>
                Tell us a little about your team. Let's explore
                smarter AI cost management together.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="lead-field">
                <label>Email Address</label>
                <div className="lead-input-wrap">
                  <Mail size={18} />
                  <input
                    type="email"
                    required
                    placeholder="you@company.com"
                    value={form.email}
                    onChange={e => update('email', e.target.value)}
                  />
                </div>
              </div>

              <div className="lead-field">
                <label>Company Name</label>
                <div className="lead-input-wrap">
                  <Building2 size={18} />
                  <input
                    required
                    placeholder="Enter your company name"
                    value={form.company}
                    onChange={e => update('company', e.target.value)}
                  />
                </div>
              </div>

              <div className="lead-field">
                <label>Your Role</label>
                <div className="lead-input-wrap">
                  <BriefcaseBusiness size={18} />
                  <input
                    required
                    placeholder="e.g. Developer, Founder"
                    value={form.role}
                    onChange={e => update('role', e.target.value)}
                  />
                </div>
              </div>

              <div className="lead-field">
                <label>Monthly AI Spend</label>
                <div className="lead-input-wrap">
                  <Wallet size={18} />
                  <select
                    value={form.monthlySpend}
                    onChange={e => update('monthlySpend', e.target.value)}
                  >
                    <option>Under $1,000</option>
                    <option>$1,000 - $5,000</option>
                    <option>$5,000 - $10,000</option>
                    <option>$10,000+</option>
                    <option>Not sure yet</option>
                  </select>
                </div>
              </div>

              <button className="lead-submit" disabled={loading}>
                {loading ? 'Submitting...' : 'Request Your Demo'}
                {!loading && <ArrowRight size={19} />}
              </button>

              {message && (
                <div className={`lead-message ${success ? 'is-success' : 'is-error'}`}>
                  {success && <CheckCircle2 size={18} />}
                  {message}
                </div>
              )}
            </form>

            <div className="lead-form-note">
              No obligation. Just better AI cost insights.
            </div>
          </div>
        </section>
      </main>

      <footer className="lead-footer">
        <span>© 2026 TokenPilot. All rights reserved.</span>
        <span>Smarter AI spending starts with better insights.</span>
      </footer>
    </div>
  );
}

