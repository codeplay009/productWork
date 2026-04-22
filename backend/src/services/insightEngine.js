function pickStatus(metricKey, value, context) {
  const thresholds = {
    leadTime: context === "developer"
      ? { healthy: 3.2, watch: 4.1 }
      : { healthy: 3.1, watch: 3.8 },
    cycleTime: context === "developer"
      ? { healthy: 4.4, watch: 5.4 }
      : { healthy: 4.3, watch: 5.1 },
    bugRate: { healthy: 0.12, watch: 0.25 },
    deploymentFrequency: context === "developer"
      ? { healthy: 2, watch: 1 }
      : { healthy: 8, watch: 6 },
    prThroughput: context === "developer"
      ? { healthy: 2, watch: 1 }
      : { healthy: 8, watch: 6 }
  };

  if (metricKey === "deploymentFrequency" || metricKey === "prThroughput") {
    if (value >= thresholds[metricKey].healthy) {
      return "healthy";
    }

    if (value >= thresholds[metricKey].watch) {
      return "watch";
    }

    return "risk";
  }

  if (value <= thresholds[metricKey].healthy) {
    return "healthy";
  }

  if (value <= thresholds[metricKey].watch) {
    return "watch";
  }

  return "risk";
}

function describeReviewSignal(signals) {
  if (signals.avgReviewWaitHours >= 20) {
    return {
      problem: "PRs are spending too long waiting for the first review.",
      action: "Set a simple review SLA and ask for review earlier with smaller PRs."
    };
  }

  if (signals.avgLinesChanged >= 500) {
    return {
      problem: "PRs look large, which makes review and merge slower.",
      action: "Split work into thinner PRs so feedback arrives faster."
    };
  }

  if (signals.hotfixRate >= 0.5) {
    return {
      problem: "A high share of releases are hotfixes, so the team may be operating reactively.",
      action: "Stabilize release planning and reserve hotfixes for true urgency."
    };
  }

  return {
    problem: "Small handoff delays are likely adding friction between coding, review, and release.",
    action: "Track where work waits the longest and remove one bottleneck at a time."
  };
}

function describeExecutionSignal(signals) {
  if (signals.avgStoryPoints >= 5.5) {
    return {
      problem: "The selected work looks large, so issues may be taking too long to finish.",
      action: "Break tickets into smaller slices with clearer acceptance criteria."
    };
  }

  if (signals.openBugCount > 0) {
    return {
      problem: "Open bugs suggest some capacity is being pulled into rework.",
      action: "Protect time for bug fixing so new work does not compete with unresolved quality issues."
    };
  }

  return {
    problem: "Execution is likely slowed by task scope or hidden blockers rather than coding speed alone.",
    action: "Reduce work in progress and surface blockers earlier in standups or async updates."
  };
}

function describeQualitySignal(signals) {
  if (signals.escapedBugCount > 0 && signals.topBugCause) {
    return {
      problem: `Escaped bugs are clustering around ${signals.topBugCause}.`,
      action: `Add one targeted safeguard for ${signals.topBugCause}, such as a regression test or release check.`
    };
  }

  return {
    problem: "Quality issues are reaching users and creating avoidable rework.",
    action: "Tighten testing around high-risk paths before the next release."
  };
}

function buildMetricInsight(metricKey, value, context = "team", signals = {}) {
  const status = pickStatus(metricKey, value, context);

  const metricCopy = {
    leadTime: {
      healthy: "Changes are moving from PR to production in a healthy amount of time.",
      watch: "Code is reaching production, but the release path is starting to slow down.",
      risk: "Lead time is slower than ideal, so value is reaching production late."
    },
    cycleTime: {
      healthy: "Work is closing at a sustainable pace.",
      watch: "Cycle time is trending slower than ideal for a focused MVP flow.",
      risk: "Work is taking too long to move from active development to done."
    },
    bugRate: {
      healthy: "Bug rate is low, which points to stable delivery quality.",
      watch: "Some quality problems are visible and should be watched.",
      risk: "Bug rate is high enough to slow delivery through rework."
    },
    deploymentFrequency: {
      healthy: "Releases are happening often enough to keep feedback loops short.",
      watch: "Release cadence is acceptable, but it could be more consistent.",
      risk: "Deployments are too infrequent for a fast feedback loop."
    },
    prThroughput: {
      healthy: "Merged PR volume suggests work is flowing steadily.",
      watch: "PR throughput is okay, but review and merge flow could be tighter.",
      risk: "Merged PR volume is low, so work may be getting stuck before delivery."
    }
  };

  const signalHandlers = {
    leadTime: describeReviewSignal,
    cycleTime: describeExecutionSignal,
    bugRate: describeQualitySignal,
    deploymentFrequency: () => ({
      problem: signals.hotfixRate >= 0.5
        ? "Many releases are hotfixes, which hints at reactive delivery."
        : "Release work may still depend on manual coordination or larger batches.",
      action: signals.hotfixRate >= 0.5
        ? "Reduce repeat hotfixes by strengthening pre-release checks."
        : "Ship smaller increments so deployments can happen more regularly."
    }),
    prThroughput: () => ({
      problem: signals.avgLinesChanged >= 500
        ? "Large PR size is probably reducing review throughput."
        : "Review bandwidth or task bundling may be limiting merge volume.",
      action: signals.avgLinesChanged >= 500
        ? "Aim for smaller, reviewable PRs instead of bundling multiple concerns together."
        : "Create a lightweight habit for clearing review queues daily."
    })
  };

  const supportingSignal = signalHandlers[metricKey](signals);

  return {
    status,
    insight: metricCopy[metricKey][status],
    possibleProblem: supportingSignal.problem,
    suggestedAction: supportingSignal.action
  };
}

module.exports = {
  buildMetricInsight
};
