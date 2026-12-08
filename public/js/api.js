async function getCsrfToken() {
    const response = await fetch('/api/auth/csrf', { credentials: 'same-origin' });
    if (!response.ok) {
        throw new Error('Could not initialize request protection');
    }

    const json = await response.json();
    if (!json.success || !json.csrfToken) {
        throw new Error('Could not initialize request protection');
    }

    return json.csrfToken;
}

async function apiFetch(url, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const headers = new Headers(options.headers || {});
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
        headers.set('X-CSRF-Token', await getCsrfToken());
    }

    return fetch(url, {
        ...options,
        headers,
        credentials: 'same-origin',
    });
}
