
/**
 * Autor: Roger Daniel Altamirano Ruiz
 * Archivo: loginView.js
 * Descripción: Vista pública de acceso y registro de usuarios.
 * Fecha: 15/12/2026
 */

import { el } from '../dom.js';
import { subscribe } from '../store.js';
import * as actions from '../actions.js';
import { LoginForm } from '../components/LoginForm.js';
import { Notice } from '../components/Notice.js';

// Construye la vista y devuelve la función para desmontarla.
export function loginView(root) {
    const notice = el('div');

    root.append(
        el('main', { class: 'login' },
            el('h1', {}, 'Gestor de tareas'),
            notice,
            LoginForm({
                onLogin: actions.login,
                onRegister: actions.register
            })
        )
    );

    // Solo actualizamos el aviso cuando cambia.
    let last;

    return subscribe((s) => {
        if (s.notice === last) return;

        last = s.notice;

        notice.replaceChildren(
            ...[Notice(s.notice)].filter(Boolean)
        );
    }, true);
}
