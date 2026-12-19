
/**
 * Autor: Roger Daniel Altamirano Ruiz
 * Archivo: app.js
 * Descripción: Punto de entrada de la SPA.
 * Gestiona las sesiones y las vistas protegidas.
 * Fecha de creación: 13/12/2026
 */

import * as api from './api.js';
import { getState, setState, subscribe, loadSession } from './store.js';
import { loadTeams, logout, notify } from './actions.js';
import { loginView } from './views/loginView.js';
import { dashboardView } from './views/dashboardView.js';

const root = document.getElementById('app');

let current = null;
let unmount = null;

// Selecciona la vista correspondiente al estado actual.
function route(s) {
    const view = s.booting ? 'boot' : s.user ? 'dashboard' : 'login';

    if (view === current) return;

    unmount?.();
    root.replaceChildren();
    current = view;

    if (view === 'boot') {
        unmount = null;
        root.textContent = 'Cargando…';
    } else {
        unmount = (view === 'dashboard' ? dashboardView : loginView)(root);
    }
}

// Gestiona los errores de autenticación con sesión abierta.
api.setUnauthorizedHandler(() => {
    logout();
    notify('error', 'Tu sesión ha caducado. Inicia sesión de nuevo.');
});

// Inicializa la aplicación y comprueba la sesión guardada.
async function init() {
    subscribe(route);
    route(getState());

    const saved = loadSession();

    if (!saved) {
        return setState({ booting: false });
    }

    setState({ token: saved.token });

    try {
        const res = await api.me();

        setState({
            user: res.user ?? res,
            booting: false
        });
    } catch {
        if (getState().token) logout();
        return;
    }

    try {
        await loadTeams();
    } catch (err) {
        if (getState().token) {
            notify('error', err.message);
        }
    }
}

init();
