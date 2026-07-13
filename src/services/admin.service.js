import { fetchJson } from './api';
import { endpoints } from '../constants/apiEndpoints';

export async function listAdmins({ token, signal } = {}) {
    return fetchJson(endpoints.admins, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        signal,
    });
}

export async function createAdmin({ token, username, password } = {}) {
    return fetchJson(endpoints.admins, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
    });
}

export async function updateAdminUsername({ token, adminId, newusername } = {}) {
    return fetchJson(`${endpoints.admins}/${adminId}`, {
        method: 'PUT',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ newusername }),
    });
}

export async function deleteAdmin({ token, adminId } = {}) {
    return fetchJson(`${endpoints.admins}/${adminId}`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });
}

export async function toggleAdminStatus({ token, adminId, action } = {}) {
    return fetchJson(`${endpoints.admins}/${adminId}/${action}`, {
        method: 'PUT',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });
}

export async function updateAdminPassword({
    token,
    adminId,
    newpassword,
    oldpassword,
    confirmpassword,
} = {}) {
    return fetchJson(`${endpoints.admins}/${adminId}/password`, {
        method: 'PUT',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ newpassword, oldpassword, confirmpassword }),
    });
}

export async function getMe({ token, signal } = {}) {
    return fetchJson(`${endpoints.admins}/me`, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        signal,
    });
}

export async function updateMeUsername({ token, adminId, newusername } = {}) {
    return fetchJson(`${endpoints.admins}/${adminId}`, {
        method: 'PUT',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ newusername }),
    });
}

export async function updateMePassword({
    token,
    adminId,
    newpassword,
    oldpassword,
    confirmpassword,
} = {}) {
    return fetchJson(`${endpoints.admins}/${adminId}/password`, {
        method: 'PUT',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ newpassword, oldpassword, confirmpassword }),
    });
}