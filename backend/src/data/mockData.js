const developers = [
  { id: "dev-1", name: "Ava Patel", team: "Platform" },
  { id: "dev-2", name: "Noah Kim", team: "Frontend" },
  { id: "dev-3", name: "Mia Chen", team: "Backend" }
];

const deployments = [
  { id: "dep-1", environment: "production", deployedAt: "2026-01-18", developerIds: ["dev-1", "dev-3"] },
  { id: "dep-2", environment: "production", deployedAt: "2026-02-02", developerIds: ["dev-2"] },
  { id: "dep-3", environment: "production", deployedAt: "2026-02-19", developerIds: ["dev-1", "dev-2"] },
  { id: "dep-4", environment: "production", deployedAt: "2026-03-06", developerIds: ["dev-3"] },
  { id: "dep-5", environment: "production", deployedAt: "2026-03-25", developerIds: ["dev-1", "dev-2", "dev-3"] },
  { id: "dep-6", environment: "production", deployedAt: "2026-04-10", developerIds: ["dev-1"] }
];

const pullRequests = [
  { id: "pr-101", title: "Add deployment audit logs", authorId: "dev-1", openedAt: "2026-01-10", mergedAt: "2026-01-13", deploymentId: "dep-1" },
  { id: "pr-102", title: "Improve dashboard filters", authorId: "dev-2", openedAt: "2026-01-26", mergedAt: "2026-01-30", deploymentId: "dep-2" },
  { id: "pr-103", title: "Optimize queue worker", authorId: "dev-3", openedAt: "2026-01-28", mergedAt: "2026-02-01", deploymentId: "dep-1" },
  { id: "pr-104", title: "Refactor auth screens", authorId: "dev-2", openedAt: "2026-02-08", mergedAt: "2026-02-15", deploymentId: "dep-3" },
  { id: "pr-105", title: "Add retry support", authorId: "dev-1", openedAt: "2026-02-09", mergedAt: "2026-02-16", deploymentId: "dep-3" },
  { id: "pr-106", title: "Fix billing webhook timeout", authorId: "dev-3", openedAt: "2026-02-20", mergedAt: "2026-03-02", deploymentId: "dep-4" },
  { id: "pr-107", title: "Polish release checklist UI", authorId: "dev-2", openedAt: "2026-03-03", mergedAt: "2026-03-08", deploymentId: "dep-5" },
  { id: "pr-108", title: "Support batched imports", authorId: "dev-1", openedAt: "2026-03-09", mergedAt: "2026-03-15", deploymentId: "dep-5" },
  { id: "pr-109", title: "Add cache invalidation hook", authorId: "dev-3", openedAt: "2026-03-17", mergedAt: "2026-03-21", deploymentId: "dep-5" },
  { id: "pr-110", title: "Improve deployment status cards", authorId: "dev-1", openedAt: "2026-03-29", mergedAt: "2026-04-03", deploymentId: "dep-6" },
  { id: "pr-111", title: "Fix flaky report export", authorId: "dev-2", openedAt: "2026-04-01", mergedAt: "2026-04-05", deploymentId: "dep-6" },
  { id: "pr-112", title: "Stabilize queue retries", authorId: "dev-3", openedAt: "2026-04-06", mergedAt: "2026-04-09", deploymentId: "dep-6" }
];

const issues = [
  { id: "iss-201", title: "Create release timeline widget", assigneeId: "dev-2", type: "feature", startedAt: "2026-01-08", doneAt: "2026-01-14", status: "done" },
  { id: "iss-202", title: "Add deployment metadata API", assigneeId: "dev-1", type: "feature", startedAt: "2026-01-09", doneAt: "2026-01-17", status: "done" },
  { id: "iss-203", title: "Improve queue visibility", assigneeId: "dev-3", type: "feature", startedAt: "2026-01-15", doneAt: "2026-01-23", status: "done" },
  { id: "iss-204", title: "Fix missing chart labels", assigneeId: "dev-2", type: "bug", startedAt: "2026-01-21", doneAt: "2026-01-22", status: "done" },
  { id: "iss-205", title: "Support audit trail filtering", assigneeId: "dev-1", type: "feature", startedAt: "2026-02-04", doneAt: "2026-02-12", status: "done" },
  { id: "iss-206", title: "Tune slow database query", assigneeId: "dev-3", type: "bug", startedAt: "2026-02-10", doneAt: "2026-02-13", status: "done" },
  { id: "iss-207", title: "Ship release health page", assigneeId: "dev-2", type: "feature", startedAt: "2026-02-14", doneAt: "2026-02-25", status: "done" },
  { id: "iss-208", title: "Reduce webhook retries", assigneeId: "dev-3", type: "feature", startedAt: "2026-02-18", doneAt: "2026-03-03", status: "done" },
  { id: "iss-209", title: "Add import summary panel", assigneeId: "dev-1", type: "feature", startedAt: "2026-03-05", doneAt: "2026-03-14", status: "done" },
  { id: "iss-210", title: "Fix pagination regression", assigneeId: "dev-2", type: "bug", startedAt: "2026-03-08", doneAt: "2026-03-10", status: "done" },
  { id: "iss-211", title: "Improve retry observability", assigneeId: "dev-3", type: "feature", startedAt: "2026-03-11", doneAt: "2026-03-19", status: "done" },
  { id: "iss-212", title: "Ship release confidence banner", assigneeId: "dev-1", type: "feature", startedAt: "2026-03-22", doneAt: "2026-04-01", status: "done" },
  { id: "iss-213", title: "Fix export timeout edge case", assigneeId: "dev-2", type: "bug", startedAt: "2026-04-02", doneAt: "2026-04-04", status: "done" },
  { id: "iss-214", title: "Harden retry backoff strategy", assigneeId: "dev-3", type: "feature", startedAt: "2026-04-05", doneAt: "2026-04-11", status: "done" },
  { id: "iss-215", title: "Polish deployment summary copy", assigneeId: "dev-1", type: "feature", startedAt: "2026-04-06", doneAt: "2026-04-09", status: "done" }
];

module.exports = {
  developers,
  deployments,
  pullRequests,
  issues
};
