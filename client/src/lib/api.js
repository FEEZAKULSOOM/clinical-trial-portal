const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

/**
 * Standardized Fetch Wrapper with Diagnostic Telemetry & HTTP Status Error Metadata
 */
export async function auraFetch(endpoint, options = {}) {
  const targetUrl = `${API_BASE}${endpoint}`;
  const method = options.method || "GET";

  console.log(`[AURA-CLIENT] [HTTP-REQ] ${method} -> ${targetUrl}`);

  try {
    const res = await fetch(targetUrl, {
      ...options,
      credentials: "include", // Ensures HTTP-only JWT cookies are sent and received
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });

    console.log(`[AURA-CLIENT] [HTTP-RES] ${method} ${targetUrl} [Status: ${res.status}]`);

    const contentType = res.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
      const textPreview = await res.text();
      console.error(
        `[AURA-CLIENT] [PARSE-ERROR] Expected JSON from ${targetUrl}, received: ${contentType}. Payload snippet:`,
        textPreview.slice(0, 150)
      );
      const err = new Error(`Server returned non-JSON response (${res.status})`);
      err.status = res.status;
      throw err;
    }

    const data = await res.json();

    if (!res.ok) {
      console.warn(`[AURA-CLIENT] [API-REJECT] ${targetUrl}:`, data.message || "Request rejected");
      const err = new Error(data.message || `Request failed with status ${res.status}`);
      err.status = res.status;
      err.code = data.error || null;
      throw err;
    }

    console.log(`[AURA-CLIENT] [DATA-OK] ${endpoint} received payload successfully:`, data);
    return data;
  } catch (error) {
    if (!error.status) {
      error.status = 0;
    }
    console.error(`[AURA-CLIENT] [NETWORK-FAIL] ${method} ${targetUrl} -> Reason:`, error.message);
    throw error;
  }
}