const path = require("path");
const xlsx = require("xlsx");

const workbookPath = path.join(
  __dirname,
  "..",
  "..",
  "data-source",
  "intern_assignment_support_pack_dev_only_v3.xlsx"
);

let cachedWorkbookData = null;

function toNumber(value) {
  if (value === null || value === undefined || value === "") {
    return 0;
  }

  return Number(value);
}

function loadSheet(workbook, sheetName) {
  const sheet = workbook.Sheets[sheetName];

  if (!sheet) {
    throw new Error(`Missing sheet: ${sheetName}`);
  }

  return xlsx.utils.sheet_to_json(sheet, { defval: null });
}

function uniqueSorted(values) {
  return [...new Set(values.filter(Boolean))].sort();
}

function loadWorkbookData() {
  if (cachedWorkbookData) {
    return cachedWorkbookData;
  }

  const workbook = xlsx.readFile(workbookPath);

  const developers = loadSheet(workbook, "Dim_Developers").map((row) => ({
    id: row.developer_id,
    name: row.developer_name,
    managerId: row.manager_id,
    managerName: row.manager_name,
    teamName: row.team_name,
    serviceType: row.service_type,
    level: row.level
  }));

  const issues = loadSheet(workbook, "Fact_Jira_Issues").map((row) => ({
    id: row.issue_id,
    developerId: row.developer_id,
    developerName: row.developer_name,
    managerId: row.manager_id,
    teamName: row.team_name,
    serviceType: row.service_type,
    issueType: row.issue_type,
    storyPoints: toNumber(row.story_points),
    createdAt: row.created_at,
    inProgressAt: row.in_progress_at,
    codeCompleteAt: row.code_complete_at,
    doneAt: row.done_at,
    status: row.status,
    monthDone: row.month_done,
    cycleTimeDays: toNumber(row.cycle_time_days)
  }));

  const pullRequests = loadSheet(workbook, "Fact_Pull_Requests").map((row) => ({
    id: row.pr_id,
    issueId: row.issue_id,
    developerId: row.developer_id,
    developerName: row.developer_name,
    managerId: row.manager_id,
    teamName: row.team_name,
    openedAt: row.opened_at,
    firstReviewAt: row.first_review_at,
    approvedAt: row.approved_at,
    mergedAt: row.merged_at,
    status: row.status,
    monthMerged: row.month_merged,
    reviewWaitHours: toNumber(row.review_wait_hours),
    mergeTimeHours: toNumber(row.merge_time_hours),
    linesChanged: toNumber(row.lines_changed),
    reviewRounds: toNumber(row.review_rounds)
  }));

  const deployments = loadSheet(workbook, "Fact_CI_Deployments").map((row) => ({
    id: row.deployment_id,
    prId: row.pr_id,
    issueId: row.issue_id,
    developerId: row.developer_id,
    developerName: row.developer_name,
    managerId: row.manager_id,
    teamName: row.team_name,
    environment: row.environment,
    startedAt: row.started_at,
    completedAt: row.completed_at,
    status: row.status,
    monthDeployed: row.month_deployed,
    leadTimeDays: toNumber(row.lead_time_days),
    releaseType: row.release_type
  }));

  const bugs = loadSheet(workbook, "Fact_Bug_Reports").map((row) => ({
    id: row.bug_id,
    linkedIssueId: row.linked_issue_id,
    developerId: row.developer_id,
    developerName: row.developer_name,
    managerId: row.manager_id,
    teamName: row.team_name,
    foundAt: row.found_at,
    severity: row.severity,
    escapedToProd: row.escaped_to_prod,
    status: row.status,
    monthFound: row.month_found,
    rootCauseBucket: row.root_cause_bucket
  }));

  const months = uniqueSorted([
    ...issues.map((issue) => issue.monthDone),
    ...pullRequests.map((pr) => pr.monthMerged),
    ...deployments.map((deployment) => deployment.monthDeployed),
    ...bugs.map((bug) => bug.monthFound)
  ]);

  const managers = uniqueSorted(developers.map((developer) => developer.managerId)).map((managerId) => {
    const managerDevelopers = developers.filter((developer) => developer.managerId === managerId);
    const firstDeveloper = managerDevelopers[0];

    return {
      id: managerId,
      name: firstDeveloper.managerName,
      teamName: firstDeveloper.teamName,
      developerIds: managerDevelopers.map((developer) => developer.id),
      teamSize: managerDevelopers.length
    };
  });

  cachedWorkbookData = {
    workbookPath,
    developers,
    managers,
    issues,
    pullRequests,
    deployments,
    bugs,
    months
  };

  return cachedWorkbookData;
}

module.exports = {
  loadWorkbookData
};
