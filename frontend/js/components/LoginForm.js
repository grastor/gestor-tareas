
/**
 * Autor: Roger Daniel Altamirano Ruiz
 * Archivo: LoginForm.js
 * Descripción: Componente de inicio de sesión y registro de usuarios.
 * Fecha: 13/12/2026
 */

import { el } from '../dom.js';

// Formulario que recibe las funciones de inicio de sesión y registro.
export function LoginForm({ onLogin, onRegister }) {
    let registering = false;

    const name = el('input', {
        name: 'name',
        autocomplete: 'name'
    });

    const email = el('input', {
        name: 'email',
        type: 'email',
        required: true,
        autocomplete: 'email'
    });

    const password = el('input', {
        name: 'password',
        type: 'password',
        required: true,
        autocomplete: 'current-password'
    });

    const nameField = el('label', {
        class: 'field',
        hidden: true
    }, 'Nombre', name);

    const title = el('h2', {}, 'Iniciar sesión');

    const submit = el('button', {
        type: 'submit'
    }, 'Iniciar sesión');

    const toggle = el('button', {
        type: 'button',
        class: 'link'
    }, '¿No tienes cuenta? Regístrate');

    // Alterna entre el inicio de sesión y el registro.
    function setMode(register) {
        registering = register;
        nameField.hidden = !register;
        name.required = register;
        password.minLength = register ? 8 : 0;
        password.autocomplete = register
            ? 'new-password'
            : 'current-password';

        title.textContent = register
            ? 'Crear cuenta'
            : 'Iniciar sesión';

        submit.textContent = register
            ? 'Registrarme'
            : 'Iniciar sesión';

        toggle.textContent = register
            ? '¿Ya tienes cuenta? Inicia sesión'
            : '¿No tienes cuenta? Regístrate';
    }

    toggle.addEventListener('click', () => setMode(!registering));

    const form = el('form', {},
        title,
        nameField,
        el('label', { class: 'field' }, 'Email', email),
        el('label', { class: 'field' }, 'Contraseña', password),
        submit,
        toggle
    );

    // Gestiona el envío del formulario.
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        submit.disabled = true;

        try {
            if (registering) {
                await onRegister(
                    name.value.trim(),
                    email.value.trim(),
                    password.value
                );
            } else {
                await onLogin(
                    email.value.trim(),
                    password.value
                );
            }
        } finally {
            submit.disabled = false;
        }
    });

    return form;
}
