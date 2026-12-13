
/**
 * Autor: Roger Daniel Altamirano Ruiz
 * Archivo: app.js
 * Descripción: Punto de entrada temporal para probar LoginForm.
 * Fecha: 13/12/2026
 */

import { el } from './dom.js';
import { LoginForm } from './components/LoginForm.js';

// Obtenemos el contenedor principal de la aplicación.
const root = document.getElementById('app');

// Montamos el formulario para comprobar su funcionamiento.
root.append(
    el('main', { class: 'login' },
        el('h1', {}, 'Gestor de tareas'),
        LoginForm({
            onLogin: async (email, password) =>
                console.log('LOGIN', email, password),

            onRegister: async (name, email, password) =>
                console.log('REGISTRO', name, email, password),
        })
    )
);
