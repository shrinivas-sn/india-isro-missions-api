import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CodeSnippet from '../components/CodeSnippet';
import StatusBadge from '../components/StatusBadge';
import launchData from '../generated/isro-launch-list.json';
import { useSiteOrigin } from '../lib/site';

export default function LaunchListPage() {
  const origin = useSiteOrigin();
  const [tab, setTab] = useState('launches');
  const [vehicle, setVehicle] = useState('ALL');
  const [year, setYear] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const vehicles = useMemo(() => {
    const src = tab === 'launches' ? launchData.launches : launchData.spacecraft;
    return [...new Set(src.map((r) => r.vehicle_family).filter(Boolean))].sort();
  }, [tab]);

  const years = useMemo(() => {
    const src = tab === 'launches' ? launchData.launches : launchData.spacecraft;
    return [...new Set(src.map((r) => r.year).filter(Boolean))].sort((a, b) => b - a);
  }, [tab]);

  const statuses = useMemo(() => {
    const src = tab === 'launches' ? launchData.launches : launchData.spacecraft;
    return [...new Set(src.map((r) => (tab === 'launches' ? r.outcome : r.status)).filter(Boolean))].sort();
  }, [tab]);

  const filteredLaunches = useMemo(
    () =>
      launchData.launches.filter((l) => {
        if (vehicle !== 'ALL' && l.vehicle_family !== vehicle) return false;
        if (year !== 'ALL' && String(l.year) !== year) return false;
        if (statusFilter !== 'ALL' && l.outcome !== statusFilter) return false;
        return true;
      }),
    [vehicle, year, statusFilter],
  );

  const filteredSpacecraft = useMemo(
    () =>
      launchData.spacecraft.filter((s) => {
        if (vehicle !== 'ALL' && s.vehicle_family !== vehicle) return false;
        if (year !== 'ALL' && String(s.year) !== year) return false;
        if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
        return true;
      }),
    [vehicle, year, statusFilter],
  );

  function switchTab(next) {
    setTab(next);
    setVehicle('ALL');
    setYear('ALL');
    setStatusFilter('ALL');
  }

  return (
    <div className="page-stack">
      <section className="card">
        <h1>ISRO launch list and satellites list</h1>
        <p className="hero-lead">
          {launchData.meta.counts.launches} orbital launches and {launchData.meta.counts.spacecraft} ISRO spacecraft from{' '}
          {launchData.meta.first_year} to {launchData.meta.last_year} ({launchData.meta.attribution}). Foreign customer
          satellites are not counted in the spacecraft list; coverage ends at {launchData.meta.last_year} per ISRO&apos;s
          published pages.
        </p>

        <div className="hero-actions" role="tablist" aria-label="ISRO mission dataset tabs">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'launches'}
            className={tab === 'launches' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => switchTab('launches')}
          >
            Launches ({launchData.launches.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'spacecraft'}
            className={tab === 'spacecraft' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => switchTab('spacecraft')}
          >
            Spacecraft ({launchData.spacecraft.length})
          </button>
        </div>

        <div className="filter-bar" style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <label>
            <span>Vehicle Family</span>
            <select value={vehicle} onChange={(e) => setVehicle(e.target.value)}>
              <option value="ALL">All Vehicles</option>
              {vehicles.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Year</span>
            <select value={year} onChange={(e) => setYear(e.target.value)}>
              <option value="ALL">All Years</option>
              {years.map((y) => (
                <option key={y} value={String(y)}>
                  {y}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>{tab === 'launches' ? 'Outcome' : 'Status'}</span>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="ALL">All</option>
              {statuses.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="card">
        {tab === 'launches' ? (
          <>
            <h2>Orbital Launch Missions ({filteredLaunches.length})</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Mission</th>
                    <th>Launch Date</th>
                    <th>Vehicle</th>
                    <th>Payload</th>
                    <th>Outcome</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLaunches.map((l) => (
                    <tr key={l.id}>
                      <td>{l.serial_no}</td>
                      <td>{l.title}</td>
                      <td>{l.launch_date}</td>
                      <td>{l.vehicle}</td>
                      <td>{l.payload || '—'}</td>
                      <td>
                        <StatusBadge status={l.outcome} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <>
            <h2>ISRO Spacecraft Catalog ({filteredSpacecraft.length})</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Spacecraft</th>
                    <th>Category</th>
                    <th>Launch Date</th>
                    <th>Launch Vehicle</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSpacecraft.map((s) => (
                    <tr key={s.id}>
                      <td>{s.serial_no}</td>
                      <td>{s.name}</td>
                      <td>{s.category}</td>
                      <td>{s.launch_date}</td>
                      <td>{s.launch_vehicle}</td>
                      <td>{s.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <section className="card">
        <h2>Use this as an API</h2>
        <p>Query ISRO launches or spacecraft over keyless JSON without an API key.</p>
        <CodeSnippet code={`curl -s "${origin}/v1/${tab}?limit=20"`} />
        <p>
          <Link to="/docs">Read /v1/launches &amp; /v1/spacecraft documentation</Link>
        </p>
      </section>
    </div>
  );
}
