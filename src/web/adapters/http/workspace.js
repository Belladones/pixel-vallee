export async function requestWorkspace(token, body) {
  const r = await fetch("/api/v1/workspace", {
    method: body ? "PATCH" : "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(22000),
  });
  if (!r.ok)
    throw Object.assign(Error(), {
      reason: {
        401: "authentication",
        409: "conflict",
        413: "too_large",
        422: "invalid_workspace",
      }[r.status],
    });
  return r.json();
}
