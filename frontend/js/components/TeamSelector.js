
/**
 * Autor: Roger Daniel Altamirano Ruiz
 * Archivo: TeamSelector.js
 * Descripción: Selector del equipo activo del Gestor de tareas.
 * Fecha: 13/12/2026
 */

import { el } from '../dom.js';

// Muestra los equipos y comunica cuál selecciona el usuario.
export function TeamSelector({ teams, activeTeamId, onChange }) {

    // Si no existen equipos, mostramos un mensaje.
    if (!teams.length) {
        return el('p', { class: 'empty' },
            'Todavía no perteneces a ningún equipo. Crea el primero.');
    }

    // Construimos una opción por cada equipo disponible.
    const select = el('select', { id: 'team-select' },
        teams.map((t) =>
            el('option', {
                value: t.id,
                selected: t.id === activeTeamId
            }, t.name)
        )
    );

    // Comunicamos el identificador del equipo seleccionado.
    select.addEventListener('change', () =>
        onChange(Number(select.value))
    );

    return el('label', { class: 'field' }, 'Equipo activo', select);
}
