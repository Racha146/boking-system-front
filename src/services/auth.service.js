import { fetchJson } from './api';
import { endpoints } from '../constants/apiEndpoints';

export async function login({ username, password, signal } = {}) {
    return fetchJson(endpoints.login, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
        signal,
    });
}