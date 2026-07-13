export async function fetchJson(
    url, { headers, method = 'GET', body, signal } = {},
) {
    const res = await fetch(url, { method, headers, body, signal });

    const text = await res.text();
    let json;
    try {
        json = text ? JSON.parse(text) : {};
    } catch {
        json = {};
    }

    if (!res.ok) {
        const message = json ? .message || `Request failed with status ${res.status}`;
        const err = new Error(message);
        err.status = res.status;
        err.data = json;
        throw err;
    }

    return json;
}