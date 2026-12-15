
/**
 * Autor: Roger Daniel Altamirano Ruiz
 * Archivo: actions.js
 * Descripción: Acciones que coordinan la API y el estado compartido.
 * Fecha: 15/12/2026
 */

// Importamos las funciones de la API.
import * as api from './api.js';

// Importamos las funciones necesarias del almacén de estado.
import {
    getState,
    setState,
    initialState,
    saveSession,
    clearSession
} from './store.js';

// Temporizador utilizado para ocultar los avisos.
let timer;

// Muestra un aviso y lo elimina después de cuatro segundos.
export function notify(type, text) {
    clearTimeout(timer);

    setState({
        notice: { type, text }
    });

    timer = setTimeout(() => {
        setState({ notice: null });
    }, 4000);
}

// Ejecuta una acción y gestiona su resultado.
async function run(fn, okText) {
    try {
        await fn();

        if (okText) {
            notify('success', okText);
        }

        return true;
    } catch (err) {
        notify('error', err.message);
        return false;
    }
}


/*
 * Funciones de gestión de sesiones.
 * Archivo: actions.js
 * Autor: Roger Daniel Altamirano Ruiz
 * Fecha: 15/12/2026
 */

// Guarda la sesión, actualiza el estado y carga los equipos.
async function startSession({ user, token }) {
    saveSession(token, user);
    setState({ token, user, notice: null });
    await loadTeams();
}

// Inicio de sesión.
export const login = (email, password) =>
    run(async () =>
        startSession(await api.login(email, password))
    );

// Registro de un usuario.
export const register = (name, email, password) =>
    run(async () =>
        startSession(await api.register({ name, email, password }))
    );

// Cierre de sesión.
export function logout() {
    clearSession();
    setState({ ...initialState(), booting: false });
}


/*
 * Autor: Roger Daniel Altamirano Ruiz
 * Funciones: loadTeams y loadTeamData
 * Descripción: Carga los equipos y los datos del equipo seleccionado.
 * Fecha: 15/12/2026
 */

// Recupera los equipos del usuario desde la API.
export async function loadTeams() {
    const teams = await api.getTeams();
    setState({ teams });

    const { activeTeamId } = getState();

    if (teams.some((t) => t.id === activeTeamId)) return;

    if (teams.length) {
        await loadTeamData(teams[0].id);
    } else {
        setState({
            activeTeamId: null,
            tasks: [],
            members: []
        });
    }
}

// Carga las tareas y los miembros del equipo seleccionado.
async function loadTeamData(id) {
    setState({
        activeTeamId: id,
        tasks: [],
        members: [],
        editingTask: null,
        loading: true
    });

    try {
        const [tasks, members] = await Promise.all([
            api.getTasks(id),
            api.getMembers(id)
        ]);

        // Evita actualizar los datos si hemos cambiado de equipo.
        if (getState().activeTeamId === id) {
            setState({ tasks, members });
        }

    } finally {
        if (getState().activeTeamId === id) {
            setState({ loading: false });
        }
    }
}

// Permite cambiar de equipo desde la interfaz.
export const selectTeam = (id) =>
    run(() => loadTeamData(id));



/*
 * Autor: Roger Daniel Altamirano Ruiz
 * Funciones: createTeam y addMember
 * Descripción: Creación de equipos y asignación de miembros.
 * Fecha: 15/12/2026
 */

// Crea un equipo y actualiza los datos del estado.
export const createTeam = (name) =>
    run(async () => {
        const team = await api.createTeam({ name });

        await loadTeams();
        await loadTeamData(team.id);
    }, 'Equipo creado');

// Añade un usuario al equipo activo.
export const addMember = (email) =>
    run(async () => {
        const id = getState().activeTeamId;

        await api.addMember(id, { email });

        setState({
            members: await api.getMembers(id)
        });
    }, 'Miembro añadido');


/*
 * Autor: Roger Daniel Altamirano Ruiz
 * Funciones: refreshTasks, saveTask, completeTask,
 *           deleteTask, startEdit y cancelEdit.
 * Descripción: Gestión de tareas mediante la API y el store.
 * Fecha: 15/12/2026
 */

// Recupera las tareas actualizadas del equipo activo.
async function refreshTasks() {
    const id = getState().activeTeamId;
    const tasks = await api.getTasks(id);

    if (getState().activeTeamId === id) {
        setState({ tasks });
    }
}

// Crea una tarea o guarda los cambios de una existente.
export const saveTask = (payload) => {
    const editing = getState().editingTask;

    return run(async () => {
        const teamId = getState().activeTeamId;

        if (editing) {
            await api.updateTask(teamId, editing.id, payload);
        } else {
            await api.createTask(teamId, payload);
        }

        setState({ editingTask: null });
        await refreshTasks();

    }, editing ? 'Tarea actualizada' : 'Tarea creada');
};

// Marca una tarea como completada.
export const completeTask = (task) =>
    run(async () => {
        await api.completeTask(getState().activeTeamId, task.id);
        await refreshTasks();
    }, 'Tarea completada');

// Elimina una tarea.
export const deleteTask = (task) =>
    run(async () => {
        await api.deleteTask(getState().activeTeamId, task.id);
        await refreshTasks();
    }, 'Tarea eliminada');

// Guarda en el estado la tarea que queremos editar.
export const startEdit = (task) =>
    setState({ editingTask: task });

// Cancela la edición actual.
export const cancelEdit = () =>
    setState({ editingTask: null });
