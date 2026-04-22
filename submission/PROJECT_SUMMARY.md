# Project Summary

## What I Built

A small full-stack Developer Productivity Dashboard MVP using React and Node.js.

The app reads the company support-pack workbook and shows:

- lead time
- cycle time
- bug rate
- deployment frequency
- PR throughput

For each metric, it also shows:

- insight
- possible problem
- suggested action

## Why This Scope

I followed the assignment recommendation to focus on one Individual Contributor journey first.

The final product supports:

- team overview
- developer drill-down
- lightweight manager summary

## Main Product Decision

I chose to make the app month-based because the workbook sample views and manager examples are all organized by month.

That makes the analysis clearer and keeps the MVP aligned with the assignment material.

## How It Works

1. Backend loads the workbook
2. Relevant sheets are normalized into simple JavaScript objects
3. Data is filtered by selected month and selected developer or manager
4. Metrics are calculated
5. A rule-based insight engine adds interpretation and suggestions
6. Frontend renders the results in a simple dashboard

## Why This Is Interview-Friendly

- small scope
- clear architecture
- direct link between workbook tables and calculations
- easy-to-explain rules for insights
- practical UI focused on action, not only charts
