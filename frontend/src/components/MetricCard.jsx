const statusLabelMap = {
  healthy: "Healthy",
  watch: "Needs Watching",
  risk: "Needs Attention"
};

export default function MetricCard({ metric }) {
  return (
    <article className={`metric-card metric-card--${metric.status}`}>
      <div className="metric-card__top">
        <div>
          <p className="metric-card__label">{metric.label}</p>
          <h3 className="metric-card__value">{metric.formattedValue}</h3>
        </div>
        <span className={`status-pill status-pill--${metric.status}`}>
          {statusLabelMap[metric.status]}
        </span>
      </div>

      <div className="metric-card__body">
        <div>
          <p className="metric-card__section">Insight</p>
          <p>{metric.insight}</p>
        </div>

        <div>
          <p className="metric-card__section">Possible Problem</p>
          <p>{metric.possibleProblem}</p>
        </div>

        <div>
          <p className="metric-card__section">Suggested Action</p>
          <p>{metric.suggestedAction}</p>
        </div>
      </div>
    </article>
  );
}
