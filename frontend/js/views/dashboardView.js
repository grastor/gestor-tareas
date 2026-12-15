
/**
 * Autor: Roger Daniel Altamirano Ruiz
 * Archivo: dashboardView.js
 * Descripción: Vista principal para gestionar equipos,
 * miembros y tareas del usuario autenticado.
 * Fecha: 15/12/2026
 */

import { el } from '../dom.js';
import { getState, subscribe } from '../store.js';
import * as actions from '../actions.js';
import { TeamSelector } from '../components/TeamSelector.js';
import { TaskList } from '../components/TaskList.js';
import { TaskForm } from '../components/TaskForm.js';
import { Notice } from '../components/Notice.js';

// Construye el panel y devuelve la función para desmontarlo.
export function dashboardView(root) {
    const { user } = getState();

    // Contenedores que se actualizarán por separado.
    const notice = el('div');
    const selectorSlot = el('div');
    const listSlot = el('section', { class: 'card' });
    const formSlot = el('section', { class: 'card' });

    // Formulario para crear equipos.
    const teamInput = el('input', {
        name: 'team',
        placeholder: 'Nombre del equipo nuevo',
        required: true
    });

    const teamForm = el(
        'form',
        { class: 'inline' },
        teamInput,
        el('button', { type: 'submit' }, 'Crear equipo')
    );

    teamForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (await actions.createTeam(teamInput.value.trim())) {
            teamForm.reset();
        }
    });

    // Formulario para añadir miembros.
    const memberInput = el('input', {
        name: 'email',
        type: 'email',
        placeholder: 'Email del miembro',
        required: true
    });

    const memberForm = el(
        'form',
        { class: 'inline', hidden: true },
        memberInput,
        el('button', { type: 'submit' }, 'Añadir miembro')
    );

    memberForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (await actions.addMember(memberInput.value.trim())) {
            memberForm.reset();
        }
    });

    // Estructura principal de la vista.
    root.append(
        el('header', { class: 'topbar' },
            el('h1', {}, 'Gestor de tareas'),
            el('span', {}, `${user.name} (${user.role})`),
            el('button', {
                type: 'button',
                onClick: actions.logout
            }, 'Cerrar sesión')
        ),
        el('main', {},
            notice,
            el('section', { class: 'card' },
                selectorSlot,
                teamForm,
                memberForm
            ),
            listSlot,
            formSlot
        )
    );

    // Repintado selectivo de los componentes.
    let last = {};

    const render = (s) => {
        // Avisos.
        if (s.notice !== last.notice) {
            notice.replaceChildren(
                ...[Notice(s.notice)].filter(Boolean)
            );
        }

        // Selector de equipos.
        if (
            s.teams !== last.teams ||
            s.activeTeamId !== last.activeTeamId
        ) {
            selectorSlot.replaceChildren(
                TeamSelector({
                    teams: s.teams,
                    activeTeamId: s.activeTeamId,
                    onChange: actions.selectTeam
                })
            );

            memberForm.hidden = s.activeTeamId === null;
        }

        // Lista de tareas.
        if (
            s.tasks !== last.tasks ||
            s.loading !== last.loading ||
            s.activeTeamId !== last.activeTeamId
        ) {
            listSlot.hidden = s.activeTeamId === null;

            listSlot.replaceChildren(
                el('h2', {}, 'Tareas'),
                TaskList({
                    tasks: s.tasks,
                    loading: s.loading,
                    onEdit: actions.startEdit,
                    onComplete: actions.completeTask,
                    onDelete: actions.deleteTask
                })
            );
        }

        // Formulario de tareas.
        if (
            s.editingTask !== last.editingTask ||
            s.members !== last.members ||
            s.activeTeamId !== last.activeTeamId
        ) {
            formSlot.replaceChildren(
                ...(s.activeTeamId === null
                    ? [
                        el('p', { class: 'empty' },
                            'Selecciona o crea un equipo para gestionar sus tareas.'
                        )
                    ]
                    : [
                        el('h2', {},
                            s.editingTask ? 'Editar tarea' : 'Nueva tarea'
                        ),
                        TaskForm({
                            task: s.editingTask,
                            members: s.members,
                            onSubmit: actions.saveTask,
                            onCancel: actions.cancelEdit
                        })
                    ]
                )
            );
        }

        last = s;
    };

    return subscribe(render, true);
}
