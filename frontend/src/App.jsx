import { useEffect, useState } from "react";
import { fetchDashboard, fetchDeveloper, fetchManager } from "./api/dashboardApi";
import MetricCard from "./components/MetricCard";
import TrendChart from "./components/TrendChart";

export default function App() {
  const [dashboard, setDashboard] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedDeveloperId, setSelectedDeveloperId] = useState("");
  const [selectedManagerId, setSelectedManagerId] = useState("");
  const [developerMetrics, setDeveloperMetrics] = useState(null);
  const [managerMetrics, setManagerMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [developerLoading, setDeveloperLoading] = useState(false);
  const [managerLoading, setManagerLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const data = await fetchDashboard(selectedMonth);
        setDashboard(data);

        if (!selectedMonth) {
          setSelectedMonth(data.selectedMonth);
        }

        if (!selectedDeveloperId || !data.developers.some((developer) => developer.id === selectedDeveloperId)) {
          setSelectedDeveloperId("DEV-002");
        }

        if (!selectedManagerId || !data.managers.some((manager) => manager.id === selectedManagerId)) {
          setSelectedManagerId(data.managers[0]?.id ?? "");
        }
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [selectedMonth]);

  useEffect(() => {
    if (!selectedDeveloperId || !selectedMonth) {
      return;
    }

    async function loadDeveloper() {
      try {
        setDeveloperLoading(true);
        const data = await fetchDeveloper(selectedDeveloperId, selectedMonth);
        setDeveloperMetrics(data);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setDeveloperLoading(false);
      }
    }

    loadDeveloper();
  }, [selectedDeveloperId, selectedMonth]);

  useEffect(() => {
    if (!selectedManagerId || !selectedMonth) {
      return;
    }

    async function loadManager() {
      try {
        setManagerLoading(true);
        const data = await fetchManager(selectedManagerId, selectedMonth);
        setManagerMetrics(data);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setManagerLoading(false);
      }
    }

    loadManager();
  }, [selectedManagerId, selectedMonth]);

  if (loading || !dashboard) {
    return <div className="state-screen">Loading workbook-backed dashboard...</div>;
  }

  if (error) {
    return <div className="state-screen state-screen--error">{error}</div>;
  }

  return (
    <div className="app-shell">
      <header className="hero">
        <div className="hero__copy">
          <p className="eyebrow">Developer Productivity Dashboard</p>
          <h1>Turn company support-pack metrics into a useful IC workflow.</h1>
          <p className="hero__text">
            This version is aligned to the Excel pack from the assignment. The main
            journey follows the recommended flow: select one developer, select one
            month, read the metrics, then understand the likely causes and next steps.
          </p>
        </div>

        <div className="hero__callout">
          <p className="hero__callout-label">Workbook source</p>
          <h2>{dashboard.assignmentContext.source}</h2>
          <p>{dashboard.assignmentContext.focus}</p>
        </div>
      </header>

      <main className="content-grid">
        <section className="panel panel--filters">
          <div className="section-copy">
            <p className="eyebrow">Assignment Scope</p>
            <h2>IC-first view with month-based interpretation</h2>
            <p>
              The workbook sample view centers around one developer and one month, so
              this dashboard keeps that path front and center.
            </p>
          </div>

          <div className="filters-grid">
            <label className="select-field">
              <span>Select Month</span>
              <select value={selectedMonth} onChange={(event) => setSelectedMonth(event.target.value)}>
                {dashboard.months.map((month) => (
                  <option key={month} value={month}>
                    {month}
                  </option>
                ))}
              </select>
            </label>

            <label className="select-field">
              <span>Select Developer</span>
              <select
                value={selectedDeveloperId}
                onChange={(event) => setSelectedDeveloperId(event.target.value)}
              >
                {dashboard.developers.map((developer) => (
                  <option key={developer.id} value={developer.id}>
                    {developer.name} - {developer.teamName}
                  </option>
                ))}
              </select>
            </label>

            <label className="select-field">
              <span>Select Manager</span>
              <select value={selectedManagerId} onChange={(event) => setSelectedManagerId(event.target.value)}>
                {dashboard.managers.map((manager) => (
                  <option key={manager.id} value={manager.id}>
                    {manager.name} - {manager.teamName}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <section className="panel">
          <div className="section-copy">
            <p className="eyebrow">Team Overview</p>
            <h2>Five core metrics for {dashboard.selectedMonth}</h2>
            <p>
              These cards are calculated from the workbook's Jira, PR, deployment, and
              bug tables for the selected month.
            </p>
          </div>

          <div className="metrics-grid">
            {dashboard.summary.metrics.map((metric) => (
              <MetricCard key={metric.key} metric={metric} />
            ))}
          </div>
        </section>

        <section className="charts-grid">
          <TrendChart
            title="Lead Time Trend"
            subtitle="Average lead time across workbook months"
            data={dashboard.charts.leadTime}
            color="#0f766e"
          />
          <TrendChart
            title="PR Flow Trend"
            subtitle="Merged PR throughput across workbook months"
            data={dashboard.charts.throughput}
            color="#b45309"
          />
        </section>

        <section className="panel">
          <div className="section-copy">
            <p className="eyebrow">Manager Summary</p>
            <h2>Optional manager view for {dashboard.selectedMonth}</h2>
            <p>
              The assignment says a manager page can be lightweight, so this section
              gives a compact monthly team summary without turning the MVP into a big
              analytics product.
            </p>
          </div>

          {managerLoading || !managerMetrics ? (
            <div className="developer-state">Loading manager summary...</div>
          ) : (
            <>
              <div className="manager-overview">
                <div>
                  <p className="eyebrow">Selected Manager</p>
                  <h3>{managerMetrics.manager.name}</h3>
                  <p>
                    {managerMetrics.manager.teamName} - {managerMetrics.signal} - {managerMetrics.manager.teamSize} direct reports
                  </p>
                </div>

                <div className="manager-overview__reports">
                  {managerMetrics.directReports.map((report) => (
                    <div key={report.id} className="report-pill">
                      {report.name} - {report.level}
                    </div>
                  ))}
                </div>
              </div>

              <div className="metrics-grid">
                {managerMetrics.metrics.map((metric) => (
                  <MetricCard key={metric.key} metric={metric} />
                ))}
              </div>
            </>
          )}
        </section>

        <section className="panel panel--developer">
          <div className="developer-header">
            <div className="section-copy">
              <p className="eyebrow">Developer View</p>
              <h2>Interpretation for the selected IC</h2>
              <p>
                This section translates raw metrics into plain-English meaning, likely
                causes, and practical next steps.
              </p>
            </div>
          </div>

          {developerLoading || !developerMetrics ? (
            <div className="developer-state">Loading developer interpretation...</div>
          ) : (
            <>
              <div className="developer-summary">
                <div>
                  <p className="eyebrow">Selected Engineer</p>
                  <h3>{developerMetrics.developer.name}</h3>
                  <p>
                    {developerMetrics.developer.teamName} - {developerMetrics.developer.level} -
                    {" "}Reports to {developerMetrics.developer.managerName}
                  </p>
                </div>

                <div className="developer-summary__stats">
                  <div>
                    <strong>{developerMetrics.raw.completedIssues}</strong>
                    <span>Completed issues</span>
                  </div>
                  <div>
                    <strong>{developerMetrics.raw.bugCount}</strong>
                    <span>Bugs found</span>
                  </div>
                  <div>
                    <strong>{developerMetrics.raw.mergedPrs}</strong>
                    <span>Merged PRs</span>
                  </div>
                  <div>
                    <strong>{developerMetrics.raw.deployments}</strong>
                    <span>Prod deploys</span>
                  </div>
                </div>
              </div>

              <div className="insight-layout">
                <section className="narrative-panel">
                  <p className="eyebrow">Interpretation Summary</p>
                  <h3>{developerMetrics.overview.summary}</h3>
                  <div className="narrative-list">
                    {developerMetrics.overview.topProblems.map((problem) => (
                      <p key={problem}>{problem}</p>
                    ))}
                  </div>
                  <div className="action-list">
                    {developerMetrics.overview.nextActions.map((action) => (
                      <div key={action} className="action-chip">
                        {action}
                      </div>
                    ))}
                  </div>
                </section>

                <section className="manager-panel">
                  <p className="eyebrow">Manager Snapshot</p>
                  <h3>{developerMetrics.managerSnapshot.managerName}</h3>
                  <p>
                    {developerMetrics.managerSnapshot.teamName} - {developerMetrics.managerSnapshot.signal}
                  </p>
                  <div className="manager-stats">
                    <div>
                      <strong>{developerMetrics.managerSnapshot.metrics.leadTime.toFixed(1)}</strong>
                      <span>Lead time</span>
                    </div>
                    <div>
                      <strong>{developerMetrics.managerSnapshot.metrics.cycleTime.toFixed(1)}</strong>
                      <span>Cycle time</span>
                    </div>
                    <div>
                      <strong>{Math.round(developerMetrics.managerSnapshot.metrics.bugRate * 100)}%</strong>
                      <span>Bug rate</span>
                    </div>
                  </div>
                </section>
              </div>

              <div className="supporting-stats">
                {developerMetrics.supportingStats.map((stat) => (
                  <div key={stat.label} className="supporting-stat">
                    <span>{stat.label}</span>
                    <strong>{stat.value}</strong>
                  </div>
                ))}
              </div>

              <div className="metrics-grid">
                {developerMetrics.metrics.map((metric) => (
                  <MetricCard key={metric.key} metric={metric} />
                ))}
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
