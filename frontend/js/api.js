
/**
 * Autor: Roger Daniel Altamirano Ruiz
 * Archivo: api.js
 * Descripción: Cliente HTTP para comunicar el frontend con la API Express.
 * Fecha: 15/12/2026
 */

const API_URL = 'http://localhost:3000/api';

// Error personalizado de la API.
export class ApiError extends Error {
    constructor(message, status, data) {
        super(message);
        this.status = status;
        this.data = data;
    }
}

// Recupera el token de la sesión.
function getToken() {
    try {
        return JSON.parse(sessionStorage.getItem('session'))?.token ?? null;
    } catch {
        return null;
    }
}

// Función que se ejecuta ante un 401 con una sesión abierta.
let onUnauthorized = () => {};

export const setUnauthorizedHandler = (fn) => {
    onUnauthorized = fn;
};

// Mensajes de error predeterminados.
const DEFAULT_MESSAGES = {
    400: 'Datos invalidos. Revisa el formulario.',
    401: 'Credenciales incorrectas o sesion caducada.',
    403: 'No tienes permiso para hacer esto.',
    404: 'No se ha encontrado lo que buscabas.',
    409: 'Ya existe un registro con esos datos.',
    413: 'Los datos enviados son demasiado grandes.',
    429: 'Demasiados intentos. Espera unos minutos.',
    500: 'Error interno del servidor. Intentalo mas tarde.',
};

// Convierte los errores HTTP en mensajes comprensibles.
function describeError(status, data) {
    let text = data?.error || DEFAULT_MESSAGES[status] || `Error ${status}`;

    const details = data?.details ?? data?.errors;

    if (Array.isArray(details) && details.length) {
        const list = details
            .map((d) =>
                typeof d === 'string' ? d : d.message || d.field
            )
            .filter(Boolean);

        if (list.length) {
            text += `: ${list.join('; ')}`;
        }
    }

    return text;
}

// Función centralizada para realizar peticiones HTTP.
async function request(path, { method = 'GET', body } = {}) {
    const token = getToken();

    const headers = {};

    if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    let res;

    try {
        res = await fetch(API_URL + path, {
            method,
            headers,
            body: body !== undefined
                ? JSON.stringify(body)
                : undefined
        });
    } catch {
        throw new ApiError(
            'No se puede conectar con el servidor. Comprueba que la API esta en marcha.',
            0
        );
    }

    if (res.status === 204) {
        return null;
    }

    const data = await res.json().catch(() => null);

    if (!res.ok) {
        if (res.status === 401 && token) {
            onUnauthorized();
        }

        throw new ApiError(
            describeError(res.status, data),
            res.status,
            data
        );
    }

    return data;
}

// AUTENTICACIÓN
export const login = (email, password) =>
    request('/auth/login', {
        method: 'POST',
        body: { email, password }
    });

export const register = (data) =>
    request('/auth/register', {
        method: 'POST',
        body: data
    });

export const me = () =>
    request('/auth/me');

// EQUIPOS
export const getTeams = () =>
    request('/teams');

export const createTeam = (data) =>
    request('/teams', {
        method: 'POST',
        body: data
    });

export const getMembers = (teamId) =>
    request(`/teams/${teamId}/members`);

export const addMember = (teamId, data) =>
    request(`/teams/${teamId}/members`, {
        method: 'POST',
        body: data
    });

// TAREAS
export const getTasks = (teamId) =>
    request(`/teams/${teamId}/tasks`);

export const createTask = (teamId, data) =>
    request(`/teams/${teamId}/tasks`, {
        method: 'POST',
        body: data
    });

export const updateTask = (teamId, id, data) =>
    request(`/teams/${teamId}/tasks/${id}`, {
        method: 'PUT',
        body: data
    });

export const completeTask = (teamId, id) =>
    request(`/teams/${teamId}/tasks/${id}/complete`, {
        method: 'PATCH'
    });

export const deleteTask = (teamId, id) =>
    request(`/teams/${teamId}/tasks/${id}`, {
        method: 'DELETE'
    });
