import React, { useEffect, useRef, useState } from 'react';
import snapshot from '../generated/snapshot.json';
import CodeSnippet from '../components/CodeSnippet';
import CustomSelect from '../components/CustomSelect';
import JsonViewer from '../components/JsonViewer';
import { useSiteOrigin } from '../lib/site';

const ENDPOINTS = [
  { value: '/v1/spacecraft', label: 'GET /v1/spacecraft' },
  { value: '/v1/spacecraft/49-nisar', label: 'GET /v1/spacecraft/49-nisar (NISAR)' },
  { value: '/v1/spacecraft/50-anvesha-eos-n1', label: 'GET /v1/spacecraft/50-anvesha-eos-n1 (ANVESHA)' },
  { value: '/v1/launches', label: 'GET /v1/launches' },
  { value: '/v1/launches/98-pslv-c59-proba-3-mission', label: 'GET /v1/launches/98-pslv-c59-proba-3-mission' },
  { value: '/v1/vehicles', label: 'GET /v1/vehicles' },
  { value: '/v1/meta', label: 'GET /v1/meta' },
  { value: '/health', label: 'GET /health' },
];

const OUTCOMES = ['successful', 'unsuccessful', 'other'];

export default function PlaygroundPage() {
  const origin = useSiteOrigin();
  const [endpoint, setEndpoint] = useState('/v1/spacecraft');
  const [qVal, setQVal] = useState('');
  const [categoryVal, setCategoryVal] = useState('');
  const [outcomeVal, setOutcomeVal] = useState('');
  const [yearVal, setYearVal] = useState('');
  const [limitVal, setLimitVal] = useState('5');
  const [statusCode, setStatusCode] = useState(null);
  const [responseBody, setResponseBody] = useState(null);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  function buildPath() {
    if (endpoint !== '/v1/spacecraft' && endpoint !== '/v1/launches') {
      return endpoint;
    }
    const params = new URLSearchParams();
    if (qVal.trim()) params.set('q', qVal.trim());
    if (endpoint === '/v1/spacecraft' && categoryVal) params.set('category', categoryVal);
    if (endpoint === '/v1/launches' && outcomeVal) params.set('outcome', outcomeVal);
    if (yearVal.trim()) params.set('year', yearVal.trim());
    if (limitVal.trim()) params.set('limit', limitVal.trim());
    const qs = params.toString();
    return qs ? `${endpoint}?${qs}` : endpoint;
  }

  const requestPath = buildPath();

  async function executeQuery(e) {
    e?.preventDefault();
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setLoading(true);
    try {
      const res = await fetch(requestPath, { signal: ctrl.signal });
      setStatusCode(res.status);
      setResponseBody(await res.json());
    } catch (err) {
      if (err.name !== 'AbortError') {
        setStatusCode(null);
        setResponseBody({ success: false, error: { code: 'NETWORK_ERROR', message: err.message } });
      }
    } finally {
      if (abortRef.current === ctrl) setLoading(false);
    }
  }

  const supportsListFilters = endpoint === '/v1/spacecraft' || endpoint === '/v1/launches';

  return (
    <div className="page-stack">
      <section className="card">
        <h1>Interactive API Playground</h1>
        <p className="hero-lead">
          Query ISRO spacecraft missions, launch records, vehicle tallies, and metadata directly in your browser.
        </p>

        <form className="playground-form" onSubmit={executeQuery}>
          <CustomSelect
            id="pg-endpoint"
            label="Endpoint"
            value={endpoint}
            onChange={setEndpoint}
            options={ENDPOINTS}
            placeholder="Select endpoint"
          />

          {supportsListFilters ? (
            <>
              <div className="field-group">
                <label htmlFor="pg-q">Search (q)</label>
                <input
                  id="pg-q"
                  type="text"
                  placeholder="e.g. NISAR"
                  value={qVal}
                  onChange={(e) => setQVal(e.target.value)}
                />
              </div>

              {endpoint === '/v1/spacecraft' ? (
                <CustomSelect
                  id="pg-category"
                  label="Category"
                  value={categoryVal}
                  onChange={setCategoryVal}
                  options={snapshot.categories}
                  placeholder="Any category"
                />
              ) : (
                <CustomSelect
                  id="pg-outcome"
                  label="Outcome"
                  value={outcomeVal}
                  onChange={setOutcomeVal}
                  options={OUTCOMES}
                  placeholder="Any outcome"
                />
              )}

              <div className="field-group">
                <label htmlFor="pg-year">Year</label>
                <input
                  id="pg-year"
                  type="number"
                  min="1975"
                  max="2026"
                  placeholder="Any"
                  value={yearVal}
                  onChange={(e) => setYearVal(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="pg-limit">Limit</label>
                <input
                  id="pg-limit"
                  type="number"
                  min="1"
                  max="100"
                  value={limitVal}
                  onChange={(e) => setLimitVal(e.target.value)}
                />
              </div>
            </>
          ) : null}

          <div className="lookup-submit">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Sending...' : 'Send Request'}
            </button>
          </div>
        </form>

        <CodeSnippet language="bash" code={`curl -s "${origin}${requestPath}"`} />

        {responseBody ? (
          <div className="response-panel">
            <div className="response-head">
              <strong>Response</strong>
              {statusCode ? <span className="mono">{`HTTP ${statusCode}`}</span> : null}
            </div>
            <JsonViewer data={responseBody} />
          </div>
        ) : (
          <p className="section-sub">Click Send Request to inspect the live JSON response.</p>
        )}
      </section>
    </div>
  );
}
