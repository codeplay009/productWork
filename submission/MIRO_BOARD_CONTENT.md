# Miro Board Content

Use the free Miro `User Journey` template and copy this content into it.

## Board Title

Developer Productivity Dashboard MVP

## 1. Problem

Developers can see raw metrics like lead time, cycle time, bug rate, deployment frequency, and PR throughput.
The real problem is that these numbers alone do not tell them why things are happening or what they should do next.

This MVP solves that by helping one developer:

- see their current metrics
- understand the likely story behind the numbers
- get one or two practical next steps

## 2. Target User

Primary user:
- Individual Contributor developer

Secondary user:
- Manager who wants a lightweight team summary

## 3. User Goal

The developer wants to answer:

- Am I shipping slowly or at a healthy pace?
- Is review delay hurting me?
- Are bugs causing rework?
- What should I improve first?

## 4. Current Pain Points

- Metrics are scattered across Jira, GitHub, and deployment tools
- Raw numbers are hard to interpret
- Developers do not know whether the issue is review delay, task size, bug rework, or release cadence
- Dashboards often show charts but not next steps

## 5. MVP Scope

In scope:

- Select one month
- Select one developer
- Show 5 metrics
- Add insight, likely problem, and suggested action
- Show supporting signals like review wait time and PR size
- Show a lightweight manager summary

Out of scope:

- Authentication
- Database
- Real-time integrations
- Complex permissions
- AI-generated natural language from an LLM

## 6. User Journey

Step 1:
Developer opens dashboard

Step 2:
Selects a month and their profile

Step 3:
Sees 5 metrics for that month

Step 4:
Reads interpretation summary

Step 5:
Checks metric cards for insight, possible problem, and suggested action

Step 6:
Uses suggested next step to improve workflow

## 7. Key Screens

Screen 1:
Team overview

- monthly metrics
- charts

Screen 2:
Developer view

- selected developer details
- interpretation summary
- supporting stats
- 5 metric cards

Screen 3:
Manager summary

- selected manager
- team signal
- direct reports
- monthly metrics

## 8. Data Sources

- `Dim_Developers`
- `Fact_Jira_Issues`
- `Fact_Pull_Requests`
- `Fact_CI_Deployments`
- `Fact_Bug_Reports`

## 9. Metric Logic

Lead Time:
Average `lead_time_days` from successful production deployments in the selected month

Cycle Time:
Average `cycle_time_days` from completed Jira issues in the selected month

Bug Rate:
`bugs in selected month / completed issues in selected month`

Deployment Frequency:
Count of successful production deployments in the selected month

PR Throughput:
Count of merged PRs in the selected month

## 10. Product Thinking

Why IC-first?

- The PDF recommends starting with one IC journey
- Smaller scope is easier to explain
- It shows product thinking, not just dashboard building

Why rule-based insights?

- Easy to explain in interview
- Easy to verify
- Uses workbook data and simple thresholds

## 11. Success Criteria

- User understands their monthly productivity metrics
- User can identify one likely cause behind poor performance
- User gets one clear next action
- MVP remains simple and explainable
