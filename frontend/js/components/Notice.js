
/**
 * Autor: Roger Daniel Altamirano Ruiz
 * Archivo: Notice.js
 * Descripción: Componente para mostrar avisos de éxito o error.
 * Fecha: 15/12/2026
 */

import { el } from '../dom.js';

// Devuelve un aviso o null cuando no existe ninguno.
export function Notice(notice) {
    if (!notice) return null;

    return el(
        'p',
        {
            class: `notice ${notice.type}`,
            role: 'alert'
        },
        notice.text
    );
}
