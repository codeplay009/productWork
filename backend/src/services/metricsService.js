const { buildMetricInsight } = require("./insightEngine");
const { loadWorkbookData } = require("./workbookLoader");

function average(values) {
  if (!values.length) {
    return 0;
  }

  return values.reduce((total, value) => total + value, 0) / values.length;
}

function round(value, decimals = 2) {
  return Number(value.toFixed(decimals));
}

function countBy(items, keySelector) {
  return items.reduce((accumulator, item) => {
    const key = keySelector(item);
    accumulator[key] = (accumulator[key] || 0) + 1;
    return accumulator;
  }, {});
}

function monthLabel(monthKey) {
  const [year, month] = monthKey.split("-");
  return new Date(`${year}-${month}-01T00:00:00Z`).toLocaleString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC"
  });
}

function formatMetricValue(metricKey, value) {
  if (metricKey === "bugRate") {
    return `${round(value * 100, 1)}%`;
  }

  if (metricKey === "deploymentFrequency") {
    return `${round(value, 1)} deploys`;
  }

  if (metricKey === "prThroughput") {
    return `${round(value, 1)} PRs`;
  }

  return `${round(value, 1)} days`;
}

function getSelectedMonth(month, availableMonths) {
  if (month && availableMonths.includes(month)) {
    return month;
  }

  return availableMonths[availableMonths.length - 1];
}

function buildSignals({ issues, pullRequests, deployments, bugs }) {
  const causeCounts = countBy(
    bugs.filter((bug) => bug.escapedToProd === "Yes"),
    (bug) => bug.rootCauseBucket
  );

  const topBugCause = Object.entries(causeCounts)
    .sort((left, right) => right[1] - left[1])[0]?.[0] || "";

  return {
    avgReviewWaitHours: average(pullRequests.map((pr) => pr.reviewWaitHours)),
    avgMergeTimeHours: average(pullRequests.map((pr) => pr.mergeTimeHours)),
    avgLinesChanged: average(pullRequests.map((pr) => pr.linesChanged)),
    avgReviewRounds: average(pullRequests.map((pr) => pr.reviewRounds)),
    avgStoryPoints: average(issues.map((issue) => issue.storyPoints)),
    hotfixRate: deployments.length
      ? deployments.filter((deployment) => deployment.releaseType === "hotfix").length / deployments.length
      : 0,
    escapedBugCount: bugs.filter((bug) => bug.escapedToProd === "Yes").length,
    openBugCount: bugs.filter((bug) => bug.status === "Open").length,
    topBugCause
  };
}

function buildMetricCard({ key, label, value, context, signals }) {
  return {
    key,
    label,
    value: round(value),
    formattedValue: formatMetricValue(key, value),
    ...buildMetricInsight(key, value, context, signals)
  };
}

function buildTrendSeries(months, source, monthField, reducer) {
  return months.map((month) => ({
    month,
    label: monthLabel(month),
    value: round(reducer(source.filter((item) => item[monthField] === month)))
  }));
}

function buildSummaryNarrative(scopeLabel, month, metrics) {
  const flaggedMetrics = metrics.filter((metric) => metric.status !== "healthy");
  const primaryMetric = flaggedMetrics[0] || metrics[0];
  const secondaryMetric = flaggedMetrics[1];

  const summary = flaggedMetrics.length
    ? `${scopeLabel} in ${monthLabel(month)} shows the clearest friction in ${primaryMetric.label.toLowerCase()}.`
    : `${scopeLabel} in ${monthLabel(month)} looks healthy across the core flow metrics.`;

  const topProblems = flaggedMetrics.length
    ? flaggedMetrics.slice(0, 2).map((metric) => `${metric.label}: ${metric.possibleProblem}`)
    : ["No urgent problem stands out in the selected month. The main job is to preserve the current habits."];

  const nextActions = secondaryMetric
    ? [primaryMetric.suggestedAction, secondaryMetric.suggestedAction]
    : [primaryMetric.suggestedAction];

  return {
    summary,
    topProblems,
    nextActions
  };
}

function buildSupportingStats(signals) {
  return [
    {
      label: "Avg review wait",
      value: `${round(signals.avgReviewWaitHours, 1)} hrs`
    },
    {
      label: "Avg PR size",
      value: `${Math.round(signals.avgLinesChanged)} lines`
    },
    {
      label: "Avg review rounds",
      value: `${round(signals.avgReviewRounds, 1)}`
    },
    {
      label: "Hotfix share",
      value: `${round(signals.hotfixRate * 100, 0)}%`
    }
  ];
}

function getSignalLabel(metrics) {
  return metrics.some((metric) => metric.status === "risk")
    ? "Needs attention"
    : metrics.some((metric) => metric.status === "watch")
      ? "Watch bottlenecks"
      : "Healthy flow";
}

function buildManagerSnapshot(managerProfile, month, managerMetrics) {
  if (!managerProfile) {
    return null;
  }

  return {
    managerId: managerProfile.managerId,
    managerName: managerProfile.managerName,
    teamName: managerProfile.teamName,
    month,
    signal: getSignalLabel(managerMetrics.metrics),
    metrics: {
      leadTime: managerMetrics.metrics.find((metric) => metric.key === "leadTime")?.value ?? 0,
      cycleTime: managerMetrics.metrics.find((metric) => metric.key === "cycleTime")?.value ?? 0,
      bugRate: managerMetrics.metrics.find((metric) => metric.key === "bugRate")?.value ?? 0
    }
  };
}

function calculateScopedMetrics({ developerId = null, managerId = null, month }) {
  const data = loadWorkbookData();
  const selectedMonth = getSelectedMonth(month, data.months);
  const context = developerId ? "developer" : "team";

  const monthIssues = data.issues.filter((issue) => issue.monthDone === selectedMonth && issue.status === "Done");
  const monthPrs = data.pullRequests.filter((pr) => pr.monthMerged === selectedMonth && pr.status === "merged");
  const monthDeployments = data.deployments.filter(
    (deployment) =>
      deployment.monthDeployed === selectedMonth &&
      deployment.status === "success" &&
      deployment.environment === "prod"
  );
  const monthBugs = data.bugs.filter((bug) => bug.monthFound === selectedMonth);

  const scopedIssues = monthIssues.filter((issue) => {
    if (developerId) {
      return issue.developerId === developerId;
    }

    if (managerId) {
      return issue.managerId === managerId;
    }

    return true;
  });

  const scopedPrs = monthPrs.filter((pr) => {
    if (developerId) {
      return pr.developerId === developerId;
    }

    if (managerId) {
      return pr.managerId === managerId;
    }

    return true;
  });

  const scopedDeployments = monthDeployments.filter((deployment) => {
    if (developerId) {
      return deployment.developerId === developerId;
    }

    if (managerId) {
      return deployment.managerId === managerId;
    }

    return true;
  });

  const scopedBugs = monthBugs.filter((bug) => {
    if (developerId) {
      return bug.developerId === developerId;
    }

    if (managerId) {
      return bug.managerId === managerId;
    }

    return true;
  });

  const signals = buildSignals({
    issues: scopedIssues,
    pullRequests: scopedPrs,
    deployments: scopedDeployments,
    bugs: scopedBugs
  });

  const bugRate = scopedIssues.length ? scopedBugs.length / scopedIssues.length : 0;

  const metrics = [
    buildMetricCard({
      key: "leadTime",
      label: "Lead Time",
      value: average(scopedDeployments.map((deployment) => deployment.leadTimeDays)),
      context,
      signals
    }),
    buildMetricCard({
      key: "cycleTime",
      label: "Cycle Time",
      value: average(scopedIssues.map((issue) => issue.cycleTimeDays)),
      context,
      signals
    }),
    buildMetricCard({
      key: "bugRate",
      label: "Bug Rate",
      value: bugRate,
      context,
      signals
    }),
    buildMetricCard({
      key: "deploymentFrequency",
      label: "Deployment Frequency",
      value: scopedDeployments.length,
      context,
      signals
    }),
    buildMetricCard({
      key: "prThroughput",
      label: "PR Throughput",
      value: scopedPrs.length,
      context,
      signals
    })
  ];

  return {
    selectedMonth,
    metrics,
    overview: buildSummaryNarrative(
      developerId ? "This developer" : managerId ? "This manager group" : "The team",
      selectedMonth,
      metrics
    ),
    supportingStats: buildSupportingStats(signals),
    raw: {
      completedIssues: scopedIssues.length,
      bugCount: scopedBugs.length,
      mergedPrs: scopedPrs.length,
      deployments: scopedDeployments.length
    }
  };
}

function buildTeamCharts(months, data) {
  return {
    leadTime: buildTrendSeries(months, data.deployments, "monthDeployed", (items) =>
      average(
        items
          .filter((deployment) => deployment.status === "success" && deployment.environment === "prod")
          .map((deployment) => deployment.leadTimeDays)
      )
    ),
    throughput: buildTrendSeries(months, data.pullRequests, "monthMerged", (items) =>
      items.filter((pr) => pr.status === "merged").length
    )
  };
}

function buildManagerCards(managerId, month) {
  const data = loadWorkbookData();
  const manager = data.managers.find((entry) => entry.id === managerId);

  if (!manager) {
    return null;
  }

  const scoped = calculateScopedMetrics({ managerId, month });
  const directReports = data.developers
    .filter((developer) => developer.managerId === managerId)
    .map((developer) => ({
      id: developer.id,
      name: developer.name,
      level: developer.level,
      serviceType: developer.serviceType
    }));

  return {
    selectedMonth: scoped.selectedMonth,
    manager: {
      id: manager.id,
      name: manager.name,
      teamName: manager.teamName,
      teamSize: manager.teamSize
    },
    signal: getSignalLabel(scoped.metrics),
    directReports,
    ...scoped
  };
}

function getDashboardData(month) {
  const data = loadWorkbookData();
  const selectedMonth = getSelectedMonth(month, data.months);
  const summary = calculateScopedMetrics({ month: selectedMonth });

  return {
    selectedMonth,
    months: data.months,
    assignmentContext: {
      source: "Company support pack workbook",
      focus: "Recommended MVP: one IC sees their metrics, gets interpretation, and sees next steps."
    },
    summary,
    developers: data.developers.map((developer) => ({
      ...developer,
      snapshot: calculateScopedMetrics({ developerId: developer.id, month: selectedMonth }).metrics
    })),
    managers: data.managers.map((manager) => {
      const scoped = calculateScopedMetrics({ managerId: manager.id, month: selectedMonth });

      return {
        id: manager.id,
        name: manager.name,
        teamName: manager.teamName,
        teamSize: manager.teamSize,
        signal: getSignalLabel(scoped.metrics),
        metrics: {
          leadTime: scoped.metrics.find((metric) => metric.key === "leadTime")?.value ?? 0,
          cycleTime: scoped.metrics.find((metric) => metric.key === "cycleTime")?.value ?? 0,
          bugRate: scoped.metrics.find((metric) => metric.key === "bugRate")?.value ?? 0
        }
      };
    }),
    charts: buildTeamCharts(data.months, data)
  };
}

function getDeveloperMetrics(developerId, month) {
  const data = loadWorkbookData();
  const developer = data.developers.find((entry) => entry.id === developerId);

  if (!developer) {
    return null;
  }

  const developerMetrics = calculateScopedMetrics({ developerId, month });
  const managerMetrics = calculateScopedMetrics({
    managerId: developer.managerId,
    month: developerMetrics.selectedMonth
  });

  return {
    selectedMonth: developerMetrics.selectedMonth,
    developer,
    managerSnapshot: buildManagerSnapshot(developer, developerMetrics.selectedMonth, managerMetrics),
    ...developerMetrics
  };
}

function getManagerMetrics(managerId, month) {
  return buildManagerCards(managerId, month);
}

module.exports = {
  getDashboardData,
  getDeveloperMetrics,
  getManagerMetrics
};
