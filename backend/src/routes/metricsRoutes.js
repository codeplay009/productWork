const express = require("express");
const { getDashboardData, getDeveloperMetrics, getManagerMetrics } = require("../services/metricsService");

const router = express.Router();

router.get("/metrics", (_request, response) => {
  response.json(getDashboardData(_request.query.month));
});

router.get("/developer/:id", (request, response) => {
  const developerMetrics = getDeveloperMetrics(request.params.id, request.query.month);

  if (!developerMetrics) {
    return response.status(404).json({ message: "Developer not found" });
  }

  return response.json(developerMetrics);
});

router.get("/manager/:id", (request, response) => {
  const managerMetrics = getManagerMetrics(request.params.id, request.query.month);

  if (!managerMetrics) {
    return response.status(404).json({ message: "Manager not found" });
  }

  return response.json(managerMetrics);
});

module.exports = router;
