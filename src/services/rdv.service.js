import { fetchJson } from './api';
import { endpoints } from '../constants/apiEndpoints';

export async function listRdvs({
    token,
    page,
    limit,
    sort,
    status,
    service_id,
    search,
    signal,
} = {}) {
    const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sort,
    });

    if (status) params.set('status', status);
    if (service_id) params.set('service_id', service_id);
    if (search) params.set('search', search);

    return fetchJson(`${endpoints.rdv}?${params.toString()}`, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        signal,
    });
}

export async function getDashboardStats({ token } = {}) {
    return fetchJson(endpoints.dashboard, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });
}

export async function updateRdvStatus({ token, rdvId, status } = {}) {
    return fetchJson(`${endpoints.rdv}/${rdvId}/status`, {
        method: 'PUT',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
    });
}

export async function updateRdv({ token, rdvId, payload } = {}) {
    return fetchJson(`${endpoints.rdv}/${rdvId}`, {
        method: 'PUT',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
    });
}

export async function deleteRdv({ token, rdvId } = {}) {
    return fetchJson(`${endpoints.rdv}/${rdvId}`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });
}