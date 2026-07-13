import { fetchJson } from './api';
import { endpoints } from '../constants/apiEndpoints';

export async function listAuditLogs({ token, query, signal } = {}) {
    return fetchJson(`${endpoints.audit}?${query}`, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        signal,
    });
}