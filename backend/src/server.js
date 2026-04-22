const express = require("express");
const cors = require("cors");
const metricsRoutes = require("./routes/metricsRoutes");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.use("/", metricsRoutes);

app.listen(PORT, () => {
  console.log(`Backend API listening on http://localhost:${PORT}`);
});
