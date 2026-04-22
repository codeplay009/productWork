function buildUrl(path, params = {}) {
  const url = new URL(path, window.location.origin);

  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      url.searchParams.set(key, value);
    }
  });

  return `${url.pathname}${url.search}`;
}

export async function fetchDashboard(month) {
  const response = await fetch(buildUrl("/metrics", { month }));

  if (!response.ok) {
    throw new Error("Failed to load dashboard metrics");
  }

  return response.json();
}

export async function fetchDeveloper(id, month) {
  const response = await fetch(buildUrl(`/developer/${id}`, { month }));

  if (!response.ok) {
    throw new Error("Failed to load developer metrics");
  }

  return response.json();
}

export async function fetchManager(id, month) {
  const response = await fetch(buildUrl(`/manager/${id}`, { month }));

  if (!response.ok) {
    throw new Error("Failed to load manager metrics");
  }

  return response.json();
}
