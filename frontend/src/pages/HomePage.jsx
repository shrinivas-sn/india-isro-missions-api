import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import snapshot from '../generated/snapshot.json';
import CodeSnippet from '../components/CodeSnippet';
import CustomSelect from '../components/CustomSelect';
import StatusBadge from '../components/StatusBadge';
import { useSiteOrigin } from '../lib/site';

export default function HomePage() {
  const origin = useSiteOrigin();
  const [queryText, setQueryText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [spacecraft, setSpacecraft] = useState(snapshot.spacecraft);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function runFilter(e) {
    e.preventDefault();
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    if (queryText.trim()) params.set('q', queryText.trim());
    if (categoryFilter) params.set('category', categoryFilter);
    if (yearFilter.trim()) params.set('year', yearFilter.trim());
    params.set('limit', '12');

    try {
      const res = await fetch(`/v1/spacecraft?${params.toString()}`, { signal: ctrl.signal });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error?.message || `HTTP ${res.status}`);
      } else {
        setSpacecraft(json.data);
      }
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message);
    } finally {
      if (abortRef.current === ctrl) setLoading(false);
    }
  }

  return (
    <div className="page-stack">
      <section className="card">
        <h1>ISRO API: launches, satellites and launch vehicles</h1>
        <p className="hero-lead">
          Keyless JSON REST API indexing ISRO spacecraft, orbital launches, and launch vehicles from {snapshot.meta.first_year} through {snapshot.meta.last_year} — including 2025–2026 missions such as NISAR and ANVESHA (EOS-N1).
        </p>

        <div className="metric-grid">
          <div className="metric-cell">
            <span className="metric-num">{snapshot.meta.counts.spacecraft}</span>
            <span className="metric-label">Spacecraft Indexed</span>
          </div>
          <div className="metric-cell">
            <span className="metric-num">{snapshot.meta.counts.launches}</span>
            <span className="metric-label">Launch Missions</span>
          </div>
          <div className="metric-cell">
            <span className="metric-num">{snapshot.meta.counts.vehicles}</span>
            <span className="metric-label">Launcher Designations</span>
          </div>
          <div className="metric-cell">
            <span className="metric-num">
              {snapshot.meta.first_year}–{snapshot.meta.last_year}
            </span>
            <span className="metric-label">Mission Span</span>
          </div>
        </div>

        <div className="hero-actions">
          <Link to="/isro-launch-list" className="btn-primary">
            ISRO launch list and satellites list
          </Link>
          <Link to="/playground" className="btn-secondary">
            Open Playground
          </Link>
          <Link to="/docs" className="btn-secondary">
            Read API Docs
          </Link>
        </div>
      </section>

      <section className="card">
        <h2>Spacecraft Mission Catalog</h2>
        <p className="section-sub">
          Filter recent and historical ISRO spacecraft live via <code>GET /v1/spacecraft</code>.
        </p>

        <form className="lookup-form" onSubmit={runFilter}>
          <div className="field-group">
            <label htmlFor="home-query">Mission or Vehicle Search</label>
            <input
              id="home-query"
              type="text"
              placeholder="e.g. NISAR, Chandrayaan, LVM3"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
            />
          </div>

          <CustomSelect
            id="home-category"
            label="Orbit / Category"
            value={categoryFilter}
            onChange={setCategoryFilter}
            options={snapshot.categories}
            placeholder="All categories"
          />

          <div className="field-group">
            <label htmlFor="home-year">Launch Year</label>
            <input
              id="home-year"
              type="number"
              min="1975"
              max="2026"
              placeholder="Any year"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
            />
          </div>

          <div className="lookup-submit">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Querying...' : 'Filter Missions'}
            </button>
          </div>
        </form>

        {error ? <p className="inline-error">{error}</p> : null}

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Spacecraft</th>
                <th>Launch Date</th>
                <th>Vehicle</th>
                <th>Category</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {spacecraft.length === 0 ? (
                <tr>
                  <td colSpan={5}>No spacecraft matched those filters. Clear a field and filter again.</td>
                </tr>
              ) : (
                spacecraft.slice(0, 12).map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.name}</strong>
                      <div className="mono">{item.id}</div>
                    </td>
                    <td className="mono">{item.launch_date || '—'}</td>
                    <td>{item.launch_vehicle || '—'}</td>
                    <td>{item.category || '—'}</td>
                    <td>
                      <StatusBadge value={item.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="split-grid">
        <div className="card">
          <h2>Launch Vehicle Families</h2>
          <p className="section-sub">
            Launcher families counted by <code>/v1/vehicles</code>.
          </p>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Family</th>
                  <th>Launches</th>
                  <th>Spacecraft</th>
                </tr>
              </thead>
              <tbody>
                {snapshot.vehicles.slice(0, 6).map((v) => (
                  <tr key={v.vehicle}>
                    <td className="mono">{v.vehicle}</td>
                    <td className="mono">{v.launches}</td>
                    <td className="mono">{v.spacecraft}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h2>Quickstart Request</h2>
          <p className="section-sub">
            Retrieve normalized ISRO spacecraft and launch logs over HTTPS without authentication.
          </p>
          <CodeSnippet language="bash" code={`curl -s "${origin}/v1/spacecraft/49-nisar"`} />
          <p className="section-sub">
            Browse <Link to="/guides/filtering-isro-spacecraft-by-vehicle-and-year">filtering guides</Link> or check <Link to="/status">dataset status</Link>.
          </p>
        </div>
      </section>
    </div>
  );
}
