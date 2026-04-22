# Video Walkthrough Script

Use this as your speaking guide for the demo video.

## 1. Intro

Hi, this is my Developer Productivity Dashboard MVP for the internship assignment.
The main idea is to help a developer not only see their metrics, but also understand what those metrics mean and what they should do next.

## 2. Problem Statement

Raw metrics like lead time or bug rate are useful, but they do not explain the story behind the numbers.
So I built a small product that moves from metrics to interpretation to action.

## 3. Data Source

I used the company support-pack Excel workbook as the source of truth.
I specifically used the developer, Jira issue, PR, deployment, and bug sheets.

## 4. Product Scope

I followed the recommended IC-first MVP from the assignment.
The main flow is:

- select a month
- select a developer
- view metrics
- see interpretation
- see next steps

I also added a lightweight manager summary because the PDF mentioned it as an optional extension.

## 5. Demo Flow

Show the month selector.

Show the developer selector.

Explain the team overview section.

Open the developer view and explain:

- the interpretation summary
- supporting stats
- metric cards with insight, problem, and action

Open the manager summary and explain how it gives a lightweight team signal.

## 6. Backend Explanation

The backend reads the workbook, filters data by month, calculates the five metrics, and then passes them through a rule-based insight engine.

## 7. Insight Logic

For example:

- if review wait time is high, the app suggests improving review turnaround
- if PR size is too large, it suggests smaller PRs
- if bug rate is high, it suggests stronger testing or release checks

## 8. Closing

This MVP is intentionally simple, focused, and easy to explain.
I optimized for product clarity and decision usefulness rather than building a very large system.
