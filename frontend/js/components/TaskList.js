
/**
 * Autor: Roger Daniel Altamirano Ruiz
 * Archivo: TaskList.js
 * Descripción: Componente que muestra las tareas del equipo y sus acciones.
 * Fecha: 13/12/2026
 */

import { el } from '../dom.js';
import { STATUS_LABELS } from '../constants.js';

// Construye la lista de tareas y sus botones de acción.
export function TaskList({ tasks, loading, onEdit, onComplete, onDelete }) {

    // Mostramos un mensaje si todavía estamos cargando las tareas.
    if (loading) {
        return el('p', { class: 'empty' }, 'Cargando tareas…');
    }

    // Mostramos un mensaje si el equipo no tiene tareas.
    if (!tasks.length) {
        return el('p', { class: 'empty' },
            'Este equipo aún no tiene tareas. Crea la primera con el formulario.');
    }

    // Construimos una lista HTML con una tarjeta por cada tarea.
    return el('ul', { class: 'tasks' }, tasks.map((t) =>
        el('li', { class: `task status-${t.status}` },

            el('div', { class: 'task-head' },
                el('h3', {}, t.title),
                el('span', { class: 'badge' },
                    STATUS_LABELS[t.status] ?? t.status)
            ),

            t.description ? el('p', {}, t.description) : null,

            el('p', { class: 'meta' },
                `Asignada a: ${t.assigned_name ?? 'nadie'}`),

            el('div', { class: 'actions' },

                el('button', {
                    type: 'button',
                    onClick: () => onEdit(t)
                }, 'Editar'),

                // Las tareas completadas no muestran este botón.
                t.status !== 'hecha'
                    ? el('button', {
                        type: 'button',
                        onClick: () => onComplete(t)
                    }, 'Completar')
                    : null,

                el('button', {
                    type: 'button',
                    class: 'danger',
                    onClick: () => {
                        if (confirm(`¿Eliminar la tarea «${t.title}»?`)) {
                            onDelete(t);
                        }
                    }
                }, 'Eliminar')
            )
        )
    ));
}
