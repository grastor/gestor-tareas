/**
 * Autor: Roger Daniel Altamirano Ruiz
 * Archivo: store.js
 * Descripción: Gestión del estado compartido del Gestor de tareas.
 * Fecha: 13/12/2026
 */

// Clave utilizada para guardar la sesión en el navegador.
const SESSION_KEY = 'session';

// Define los valores iniciales del estado.
export const initialState = () => ({
    booting: true,
    user: null,
    token: null,
    teams: [],
    activeTeamId: null,
    tasks: [],
    members: [],
    editingTask: null,
    loading: false,
    notice: null
});

// Creamos el estado inicial de la aplicación.
let state = initialState();

// Conjunto de funciones que recibirán avisos cuando cambie el estado.
const subscribers = new Set();

// Devuelve el estado actual de la aplicación.
export const getState = () => state;

// Actualiza el estado y avisa a los suscriptores.
export function setState(patch) {
    state = { ...state, ...patch };
    subscribers.forEach((fn) => fn(state));
}

// Registra una función para avisarla cuando cambie el estado.
// Devuelve otra función que permite cancelar la suscripción.
export function subscribe(fn, immediate = false) {
    subscribers.add(fn);

    if (immediate) fn(state);

    return () => subscribers.delete(fn);
}

// Guarda el token y los datos del usuario en la sesión del navegador.
export function saveSession(token, user) {
    sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ token, user })
    );
}

// Recupera la sesión almacenada, si existe.
export function loadSession() {
    try {
        return JSON.parse(sessionStorage.getItem(SESSION_KEY));
    } catch {
        return null;
    }
}

// Elimina la sesión almacenada en el navegador.
export function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
}