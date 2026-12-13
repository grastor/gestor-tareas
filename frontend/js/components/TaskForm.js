
/**
 * Autor: Roger Daniel Altamirano Ruiz
 * Archivo: TaskForm.js
 * Descripción: Formulario para crear y editar las tareas del equipo.
 * Fecha: 13/12/2026
 */

import { el } from '../dom.js';
import { STATUS_LABELS } from '../constants.js';

// Crea el formulario en modo creación o edición.
// onSubmit debe devolver true cuando la operación termine bien.
export function TaskForm({ task, members, onSubmit, onCancel }) {
    const editing = Boolean(task);

    const title = el('input', {
        name: 'title',
        required: true,
        value: task?.title ?? ''
    });

    const description = el('textarea', {
        name: 'description',
        rows: 3
    }, task?.description ?? '');

    const status = el('select', { name: 'status' },
        Object.entries(STATUS_LABELS).map(([value, label]) =>
            el('option', { value }, label)
        )
    );

    status.value = task?.status ?? 'pendiente';

    // Solo se puede asignar a miembros del equipo.
    const assigned = el('select', { name: 'assigned_to' },
        el('option', { value: '' }, 'Sin asignar'),
        members.map((m) =>
            el('option', { value: m.id }, m.name ?? m.email)
        )
    );

    assigned.value = String(task?.assigned_to ?? '');

    const submit = el('button', { type: 'submit' },
        editing ? 'Guardar cambios' : 'Crear tarea'
    );

    const form = el('form', { class: 'form' },
        el('label', { class: 'field' }, 'Título', title),
        el('label', { class: 'field' }, 'Descripción', description),
        el('label', { class: 'field' }, 'Estado', status),
        el('label', { class: 'field' }, 'Asignada a', assigned),
        el('div', { class: 'actions' },
            submit,
            editing
                ? el('button', {
                    type: 'button',
                    onClick: onCancel
                }, 'Cancelar')
                : null
        )
    );

    // Recoge los datos y los entrega a la función recibida.
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        submit.disabled = true;

        try {
            const ok = await onSubmit({
                title: title.value.trim(),
                description: description.value.trim(),
                status: status.value,
                assigned_to: assigned.value
                    ? Number(assigned.value)
                    : null
            });

            // Si se ha creado correctamente, limpiamos el formulario.
            if (ok && !editing) {
                form.reset();
            }
        } finally {
            submit.disabled = false;
        }
    });

    return form;
}
