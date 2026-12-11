/*IA */

import { useEffect, useRef, useMemo, useState } from 'react'
import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Clock3, Pencil,
    LogOut,
    Plus, Trash2,
    UserRound,
} from 'lucide-react'

import GroupSelect from './GroupSelect'
import PlannerViews from './PlannerViews'
import Study from './Study'
import Reminders from './Reminders'
import { conflicts, weekOf } from './planner'
import { eventsFor } from './agenda'
import { classesFor } from './classes'
import { toIsoDate, monthDays } from './dates'
import { validateEvent } from './validateEvent'
import { request } from './api'
import Weekdays from './Weekdays'
import './OrganizerApp.css'
import './Planner.css'

const blankEvent = { description: '', reminder: null, title: '', categoryId: 'cat-personal', startTime: '17:00', endTime: '18:00' }

export default function OrganizerApp({ initialMode }) {
    const [session, setSession] = useState(null)
    const [failure, setFailure] = useState('')
    const channelRef = useRef(null)

    useEffect(() => {
        let active = true
        request('session').then(data => {
            if (active) setSession(data)
        }).catch(error => {
            if (active) setFailure(error.message)
        })
        const channel = new BroadcastChannel('cedi-session')
        channelRef.current = channel
        channel.onmessage = () => location.reload()
        function restore(event) {
            if (event.persisted) location.reload()
        }
        window.addEventListener('pageshow', restore)
        return () => {
            active = false
            channel.close()
            window.removeEventListener('pageshow', restore)
        }
    }, [])

    function changeSession(data) {
        history.replaceState(null, '', '/')
        setSession(data)
        channelRef.current.postMessage('changed')
    }

    if (!session) return (
        <main className="auth-page">
            {failure ? <div role="alert">{failure} <button onClick={() => location.reload()}>Reintentar</button></div>
                : <p>Cargando agenda…</p>}
        </main>
    )
    return <Calendar key={session.user?.id ?? 'guest'} initialMode={location.pathname === '/' ? 'login' : initialMode}
        currentUser={session.user} session={session} changeSession={changeSession} />
}

function Calendar({ initialMode, currentUser, session, changeSession }) {
    const [authMode, setAuthMode] = useState(initialMode)
    const [events, setEvents] = useState(session.events)
    const isoToday = toIsoDate(new Date())
    const [selectedDate, setSelectedDate] = useState(isoToday)
    const [scheduleGroup, setScheduleGroup] = useState(currentUser?.grupo ?? '3A')
    const [loginForm, setLoginForm] = useState({ email: '', password: '' })
    const [signupForm, setSignupForm] = useState({ name: '', email: '', password: '', group: '3A' })
    const [eventForm, setEventForm] = useState(blankEvent)
    const [showEventForm, setShowEventForm] = useState(false)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')
    const selectedDateObject = new Date(selectedDate + 'T12:00:00')
    const [page, setPage] = useState('Calendario')
    const [view, setView] = useState('Mes')
    const [hidden, setHidden] = useState([])
    const { categories = [], schedules } = session
    const categoryFor = id => categories.find(c => c.id === id)
    const classes = useMemo(() => Array.from({ length: 7 }, (_, day) =>
        classesFor(scheduleGroup, day, schedules)), [scheduleGroup, schedules])
    const all = day => eventsFor(events, toIsoDate(day), classes[day.getDay()])
    const visible = e => !hidden.includes(e.categoriaId)
    const getEvents = day => all(day).filter(visible)
    const dayEvents = getEvents(selectedDateObject)
    const week = weekOf(selectedDateObject)
    const clashes = eventForm.date && showEventForm && !validateEvent({...eventForm, title:'Evento'})
        ? conflicts(eventForm, all(new Date(eventForm.date + 'T12:00:00'))) : []
    const panel = useRef(null)

    async function run(action, data, done) {
        if (busy) return
        setBusy(true)
        setError('')
        try {
            done(await request(action, { ...data, account: currentUser?.id }))
        } catch (err) {
            if (currentUser && err.status === 401) location.reload()
            else setError(err.message)
        } finally {
            setBusy(false)
        }
    }

    function authenticate(event) {
        event.preventDefault()
        run(authMode, authMode === 'login' ? loginForm : signupForm, changeSession)
    }

    function navigate(amount) {
        const next = new Date(selectedDateObject)
        if (view === 'Mes') next.setMonth(next.getMonth() + amount, 1)
        else next.setDate(next.getDate() + amount * (view === 'Semana' ? 7 : 1))
        setSelectedDate(toIsoDate(next))
    }

    function showPanel() {
        requestAnimationFrame(() => panel.current?.scrollIntoView({block:'nearest'}))
    }

    function open(date, hour, item) {
        setError('')
        const time = h => String(h).padStart(2,'0') + ':00'
        const times = hour == null ? {} : { startTime:time(hour), endTime:hour === 23 ? '23:59' : time(hour+1) }
        setSelectedDate(date)
        setEventForm(item ? { ...item, title:item.titulo, categoryId:item.categoriaId } : { ...blankEvent, date, ...times })
        setShowEventForm(true)
        showPanel()
    }

    function select(date, item) {
        if (item && !item.fuente) return open(date, null, item)
        setSelectedDate(date)
        setShowEventForm(false)
        setError('')
        if (item) showPanel()
    }

    function addEvent(event) {
        event.preventDefault()
        const issue = validateEvent(eventForm)
        if (issue) return setError(issue)
        if (clashes.length && !confirm('Hay un empalme. ¿Guardar de todos modos?')) return
        run(eventForm.id ? 'edit' : 'add', eventForm, saved => {
            setEvents(previous => [...previous.filter(e => e.id !== saved.id), saved])
            setHidden(previous => previous.filter(id => id !== saved.categoriaId))
            setSelectedDate(saved.date)
            setShowEventForm(false)
        })
    }

    function removeEvent(event) {
        if (!window.confirm('¿Eliminar “' + event.titulo + '”?')) return
        run('delete', { id: event.id }, () => {
            setEvents(previous => previous.filter(item => item.id !== event.id))
            if (eventForm.id === event.id) setShowEventForm(false)
        })
    }

    if (!currentUser) {
        return (
            <main className="auth-page">
                <section className="auth-card">
                    <aside className="auth-brand">
                        <div className="brand-mark"><CalendarDays size={28} /></div>
                        <div>
                            <p className="brand-name">CEDI Agenda</p>
                            <p className="brand-copy">Tu horario, tus tareas y tus clases en un solo lugar.</p>
                        </div>
                    </aside>

                    <div className="auth-content">
                        <div className="auth-tabs" >
                            <button
                                type="button"
                                className={authMode === 'login' ? 'active' : ''}
                                disabled={busy} onClick={() => { setError(''); setAuthMode('login') }}
                            >
                                Ingresar
                            </button>
                            <button
                                type="button"
                                className={authMode === 'signup' ? 'active' : ''}
                                disabled={busy} onClick={() => { setError(''); setAuthMode('signup') }}
                            >
                                Registro
                            </button>
                        </div>

                        {authMode === 'login' ? (
                            <form className="auth-form" onSubmit={authenticate}>
                                <div>
                                    <p className="auth-kicker">Bienvenido de vuelta</p>
                                    <h1>Inicia sesión</h1>
                                </div>
                                <label>
                                    Correo electrónico
                                    <input
                                        type="email" maxLength={254}
                                        value={loginForm.email}
                                        onChange={(event) => setLoginForm((previous) => ({ ...previous, email: event.target.value }))}
                                        placeholder="alumno@cedi.edu.mx"
                                        required
                                    />
                                </label>
                                <label>
                                    Contraseña
                                    <input
                                        type="password" maxLength={128}
                                        value={loginForm.password}
                                        onChange={(event) => setLoginForm((previous) => ({ ...previous, password: event.target.value }))}
                                        placeholder="Tu contraseña"
                                        required
                                    />
                                </label>
                                {error && <p role="alert">{error}</p>}
                                <button type="submit" disabled={busy} className="auth-submit">Iniciar sesión</button>
                            </form>
                        ) : (
                            <form className="auth-form" onSubmit={authenticate}>
                                <div>
                                    <p className="auth-kicker">Comienza ahora</p>
                                    <h1>Crea tu cuenta</h1>
                                </div>
                                <label>
                                    Nombre
                                    <input
                                        type="text" maxLength={80}
                                        value={signupForm.name}
                                        onChange={(event) => setSignupForm((previous) => ({ ...previous, name: event.target.value }))}
                                        placeholder="Tu nombre"
                                        required
                                    />
                                </label>
                                <label>
                                    Correo electrónico
                                    <input
                                        type="email" maxLength={254}
                                        value={signupForm.email}
                                        onChange={(event) => setSignupForm((previous) => ({ ...previous, email: event.target.value }))}
                                        placeholder="nombre@cedi.edu.mx"
                                        required
                                    />
                                </label>
                                <div className="auth-row">
                                    <label>
                                        Contraseña
                                        <input
                                            type="password" maxLength={128}
                                            value={signupForm.password}
                                            onChange={(event) => setSignupForm((previous) => ({ ...previous, password: event.target.value }))}
                                            placeholder="Mínimo 8 caracteres"
                                            minLength="8"
                                            required
                                        />
                                    </label>
                                    <label>
                                        Grupo
                                        <GroupSelect group={signupForm.group}
                                            onChange={group => setSignupForm(previous => ({ ...previous, group }))} />
                                    </label>
                                </div>
                                {error && <p role="alert">{error}</p>}
                                <button type="submit" disabled={busy} className="auth-submit">Crear cuenta</button>
                            </form>
                        )}
                    </div>
                </section>
            </main>
        )
    }

    const monthLabel = selectedDateObject.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })

    return (
        <main className="app-page">
            <header className="app-header">
                <div className="app-brand">
                    <span className="brand-mark small"><CalendarDays size={20} /></span>
                    <strong>CEDI Agenda</strong>
                </div>
                <div className="user-actions">
                    <span className="user-avatar"><UserRound size={18} /></span>
                    <div className="user-copy">
                        <strong>{currentUser.nombre}</strong>
                        <span>Grupo {currentUser.grupo}</span>
                    </div>
                    <button type="button" className="icon-button" disabled={busy} onClick={() => run('logout', {}, () => changeSession({ user: null, events: [] }))} title="Cerrar sesión">
                        <LogOut size={19} />
                    </button>
                </div>
            </header>

            <nav className="workspace-nav" aria-label="Secciones">
                {['Calendario','Kanban','Deep Work'].map(name =>
                    <button key={name} aria-pressed={page === name} onClick={() => { setPage(name); setError('') }}>{name}</button>)}
                <Reminders account={currentUser.id} events={events} />
            </nav>
            {error && (!showEventForm || page !== 'Calendario') && <p className="global-error" role="alert">{error}</p>}
            <Study page={page} session={session} run={run} busy={busy} />
            {page === 'Calendario' && <section className="calendar-layout">
                <article className="calendar-panel">
                    <div className="calendar-toolbar">
                        <div>
                            <p>Horario · {scheduleGroup}</p>
                            <h1>{view === 'Mes' ? monthLabel : view === 'Día' ? selectedDateObject.toLocaleDateString('es-MX',{ day:'numeric',month:'long',year:'numeric' }) : [week[0],week[6]].map(d => d.toLocaleDateString('es-MX',{day:'numeric',month:'short',year:'numeric'})).join(' – ')}</h1>
                        </div>
                        <div className="calendar-controls">
                            <button type="button" onClick={() => navigate(-1)} aria-label={view + ' anterior'}><ChevronLeft size={19} /></button>
                            <button type="button" onClick={() => setSelectedDate(isoToday)}>Hoy</button>
                            <button type="button" onClick={() => navigate(1)} aria-label={view + ' siguiente'}><ChevronRight size={19} /></button>
                        </div>
                    </div>

                    <div className="options">
                        <div className="modes">{['Día','Semana','Mes'].map(name =>
                            <button key={name} aria-pressed={view === name} onClick={() => setView(name)}>{name}</button>)}</div>
                        <div className="filters">{categories.map(c => <label key={c.id}>
                            <input type="checkbox" checked={!hidden.includes(c.id)} style={{accentColor:c.color}}
                                onChange={() => setHidden(old => old.includes(c.id) ? old.filter(x => x !== c.id) : [...old,c.id])} />
                            {c.name}
                        </label>)}</div>
                    </div>
                    {view !== 'Mes' ? <PlannerViews view={view} date={selectedDateObject} getEvents={getEvents}
                        select={select} color={id => categoryFor(id).color} open={open} /> : <>
                    <Weekdays />
                    <div className="calendar-grid">
                        {monthDays(selectedDateObject).map((date) => {
                            const iso = toIsoDate(date)
                            const outside = date.getMonth() !== selectedDateObject.getMonth()
                            const personalCount = events.filter(event => visible(event) && event.date === iso).length
                            const cediCount = classes[date.getDay()].filter(visible).length
                            const count = personalCount + cediCount
                            return (
                                <button
                                    type="button"
                                    key={iso}
                                    aria-pressed={iso === selectedDate}
                                    aria-label={iso + ', ' + count + ' actividades'}
                                    className={`calendar-day${outside ? ' outside' : ''}${iso === selectedDate ? ' selected' : ''}${iso === isoToday ? ' today' : ''}`}
                                    onClick={() => select(iso)}
                                >
                                    {personalCount > 0 && <span className="personal-dot" />}
                                    <span className="day-number">{date.getDate()}</span>
                                    {count > 0 && <span className="day-dot"><b>{count}</b></span>}
                                </button>
                            )
                        })}
                    </div>
                    <p className="legend">El número incluye clases y eventos. El punto azul indica eventos propios.</p></>}
                </article>

                <aside className="agenda-panel">
                    <div className="agenda-heading" ref={panel}>
                        <div>
                            <p>Agenda</p>
                            <h2>{selectedDateObject.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
                        </div>
                        <button type="button" className="add-button" disabled={busy} onClick={() => { setError(''); showEventForm ? setShowEventForm(false) : open(selectedDate) }}>
                            {showEventForm ? 'Cancelar' : <><Plus size={18} /> Agregar</>}
                        </button>
                    </div>

                    {error && showEventForm && <p role="alert">{error}</p>}
                    {showEventForm && (
                        <form className="event-form" onSubmit={addEvent}>
                            <input
                                type="text" maxLength={120} aria-label="Nombre del evento"
                                value={eventForm.title}
                                onChange={(event) => setEventForm((previous) => ({ ...previous, title: event.target.value }))}
                                placeholder="Nombre del evento"
                                required
                            />
                            <select
                                aria-label="Categoría" value={eventForm.categoryId}
                                onChange={(event) => setEventForm((previous) => ({ ...previous, categoryId: event.target.value }))}
                            >
                                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                            </select>
                            <label>Descripción<textarea maxLength={1000} value={eventForm.description}
                                onChange={e => setEventForm({...eventForm,description:e.target.value})} /></label>
                            <label>Fecha<input type="date" min="1000-01-01" max="9999-12-31" required value={eventForm.date}
                                onChange={e => setEventForm({...eventForm,date:e.target.value})} /></label>
                            <div className="time-row">
                                <label>Inicio<input type="time" required value={eventForm.startTime} onChange={(event) => setEventForm((previous) => ({ ...previous, startTime: event.target.value }))} /></label>
                                <label>Fin<input type="time" required value={eventForm.endTime} onChange={(event) => setEventForm((previous) => ({ ...previous, endTime: event.target.value }))} /></label>
                            </div>
                            <label>Recordatorio<select value={eventForm.reminder ?? ''}
                                onChange={e => setEventForm({...eventForm,reminder:e.target.value === '' ? null : Number(e.target.value)})}>
                                <option value="">Sin recordatorio</option>
                                <option value="0">Al empezar</option>
                                {[5,10,15,30,60,1440].map(n => <option key={n} value={n}>{n === 1440 ? '1 día' : n + ' min'} antes</option>)}
                            </select></label>
                            {clashes.length > 0 && <p className="warning" role="status">Empalme con {clashes.map(e => e.titulo + ' (' + e.startTime + '–' + e.endTime + ')').join(', ')}</p>}
                            <button disabled={busy} type="submit">{eventForm.id ? 'Guardar cambios' : 'Guardar evento'}</button>
                        </form>
                    )}

                    <div className="event-list">
                        {dayEvents.length === 0 ? (
                            <div className="empty-state">
                                <Clock3 size={28} />
                                <p>Sin actividades visibles este día</p>
                            </div>
                        ) : dayEvents.map((event) => {
                            const category = categoryFor(event.categoriaId)
                            return (
                                <article className="event-item" key={event.id}>
                                    <span className="event-color" style={{ background: category.color }} />
                                    <div>
                                        <strong>{event.titulo}</strong>
                                        <p>{event.startTime} – {event.endTime}</p>
                                        {event.description && <p>{event.description}</p>}
                                        {event.reminder != null && <p>{event.reminder ? 'Aviso ' + event.reminder + ' min antes' : 'Aviso al empezar'}</p>}
                                        {conflicts(event, all(selectedDateObject)).length > 0 && <small className="warning">Empalme</small>}
                                    </div>
                                    <div className="event-actions">
                                        <span className="event-category">{category.name}</span>
                                        {!event.fuente && <button className="remove edit" disabled={busy} aria-label={'Editar ' + event.titulo}
                                            onClick={() => open(selectedDate,null,event)}><Pencil size={15} /></button>}
                                        {event.fuente !== 'CEDI' && (
                                            <button className="remove" disabled={busy} aria-label={'Eliminar ' + event.titulo}
                                                onClick={() => removeEvent(event)}><Trash2 size={16} /></button>
                                        )}
                                    </div>
                                </article>
                            )
                        })}
                    </div>

                    <label className="schedule-group-select">
                        Consultar horario de otro grupo
                        <GroupSelect group={scheduleGroup} onChange={setScheduleGroup} />
                    </label>
                </aside>
            </section>}
        </main>
    )
}
