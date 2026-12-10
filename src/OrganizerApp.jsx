import { useEffect, useRef, useMemo, useState } from 'react'
import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Clock3,
    LogOut,
    Plus, Trash2,
    UserRound,
} from 'lucide-react'

import GroupSelect from './GroupSelect'
import { categories as CATEGORIES, categoryFor } from './categories'
import { eventsFor } from './agenda'
import { classesFor } from './classes'
import { toIsoDate, monthDays } from './dates'
import { validateEvent } from './validateEvent'
import { request } from './api'
import Weekdays from './Weekdays'
import './OrganizerApp.css'

const blankEvent = { title: '', categoryId: 'cat-personal', startTime: '17:00', endTime: '18:00' }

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
        currentUser={session.user} initialEvents={session.events} changeSession={changeSession} />
}

function Calendar({ initialMode, currentUser, initialEvents, changeSession }) {
    const [authMode, setAuthMode] = useState(initialMode)
    const [events, setEvents] = useState(initialEvents)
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
    const classes = useMemo(() => Array.from({ length: 7 }, (_, day) =>
        classesFor(scheduleGroup, day)), [scheduleGroup])
    const dayEvents = eventsFor(events, selectedDate, classes[selectedDateObject.getDay()])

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

    function changeMonth(amount) {
        const next = new Date(selectedDateObject.getFullYear(), selectedDateObject.getMonth() + amount, 1, 12)
        setSelectedDate(toIsoDate(next))
    }

    function addEvent(event) {
        event.preventDefault()
        const data = { ...eventForm, date: selectedDate }
        const issue = validateEvent(data)
        if (issue) return setError(issue)
        run('add', data, saved => {
            setEvents(previous => [...previous, saved])
            setEventForm(blankEvent)
            setShowEventForm(false)
        })
    }

    function removeEvent(event) {
        if (!window.confirm('¿Eliminar “' + event.titulo + '”?')) return
        run('delete', { id: event.id }, () =>
            setEvents(previous => previous.filter(item => item.id !== event.id)))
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

            <section className="calendar-layout">
                <article className="calendar-panel">
                    <div className="calendar-toolbar">
                        <div>
                            <p>Calendario</p>
                            <h1>{monthLabel}</h1>
                        </div>
                        <div className="calendar-controls">
                            <button type="button" onClick={() => changeMonth(-1)} aria-label="Mes anterior"><ChevronLeft size={19} /></button>
                            <button type="button" onClick={() => setSelectedDate(isoToday)}>Hoy</button>
                            <button type="button" onClick={() => changeMonth(1)} aria-label="Mes siguiente"><ChevronRight size={19} /></button>
                        </div>
                    </div>

                    <Weekdays />
                    <div className="calendar-grid">
                        {monthDays(selectedDateObject).map((date) => {
                            const iso = toIsoDate(date)
                            const outside = date.getMonth() !== selectedDateObject.getMonth()
                            const personalCount = events.filter((event) => event.date === iso).length
                            const cediCount = classes[date.getDay()].length
                            const count = personalCount + cediCount
                            return (
                                <button
                                    type="button"
                                    key={iso}
                                    aria-pressed={iso === selectedDate}
                                    aria-label={iso + ', ' + count + ' actividades'}
                                    className={`calendar-day${outside ? ' outside' : ''}${iso === selectedDate ? ' selected' : ''}${iso === isoToday ? ' today' : ''}`}
                                    onClick={() => setSelectedDate(iso)}
                                >
                                    {personalCount > 0 && <span className="personal-dot" />}
                                    <span className="day-number">{date.getDate()}</span>
                                    {count > 0 && <span className="day-dot"><b>{count}</b></span>}
                                </button>
                            )
                        })}
                    </div>
                    <p className="legend">El número incluye clases y eventos. El punto azul indica eventos propios.</p>
                </article>

                <aside className="agenda-panel">
                    <div className="agenda-heading">
                        <div>
                            <p>Agenda</p>
                            <h2>{selectedDateObject.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
                        </div>
                        <button type="button" className="add-button" disabled={busy} onClick={() => { setError(''); setShowEventForm(!showEventForm) }}>
                            {showEventForm ? 'Cancelar' : <><Plus size={18} /> Agregar</>}
                        </button>
                    </div>

                    {error && <p role="alert">{error}</p>}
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
                                {CATEGORIES.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                            </select>
                            <div className="time-row">
                                <label>Inicio<input type="time" required value={eventForm.startTime} onChange={(event) => setEventForm((previous) => ({ ...previous, startTime: event.target.value }))} /></label>
                                <label>Fin<input type="time" required value={eventForm.endTime} onChange={(event) => setEventForm((previous) => ({ ...previous, endTime: event.target.value }))} /></label>
                            </div>
                            <button disabled={busy} type="submit">Guardar evento</button>
                        </form>
                    )}

                    <div className="event-list">
                        {dayEvents.length === 0 ? (
                            <div className="empty-state">
                                <Clock3 size={28} />
                                <p>No tienes eventos este día</p>
                            </div>
                        ) : dayEvents.map((event) => {
                            const category = categoryFor(event.categoriaId)
                            return (
                                <article className="event-item" key={event.id}>
                                    <span className="event-color" style={{ background: category.color }} />
                                    <div>
                                        <strong>{event.titulo}</strong>
                                        <p>{event.startTime} – {event.endTime}</p>
                                    </div>
                                    <div className="event-actions">
                                        <span className="event-category">{category.name}</span>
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
            </section>
        </main>
    )
}
