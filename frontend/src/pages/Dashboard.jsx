import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'

function QuickAddForm({ onSubmit }) {
	const [title, setTitle] = useState('')
	const [date, setDate] = useState('')
	const [start, setStart] = useState('09:00')
	const [end, setEnd] = useState('10:00')

	return (
		<form onSubmit={e => { e.preventDefault(); if (!date) return; onSubmit({ title, start: `${date}T${start}`, end: `${date}T${end}` }); setTitle('') }}>
			<div className="row">
				<div className="col"><div className="field"><label>Title</label><input value={title} onChange={e => setTitle(e.target.value)} placeholder="Event title" required /></div></div>
			</div>
			<div className="row">
				<div className="col"><div className="field"><label>Date</label><input type="date" value={date} onChange={e => setDate(e.target.value)} required /></div></div>
				<div className="col"><div className="field"><label>Start</label><input type="time" value={start} onChange={e => setStart(e.target.value)} required /></div></div>
				<div className="col"><div className="field"><label>End</label><input type="time" value={end} onChange={e => setEnd(e.target.value)} required /></div></div>
			</div>
			<button className="btn" type="submit">Create Event</button>
		</form>
	)
}

export default function Dashboard() {
	const { slots, activeUserId, createSlot, toggleSwappable, deleteSlot } = useApp()
	const mySlots = useMemo(() => slots.filter(s => s.userId === activeUserId).sort((a,b) => new Date(a.start) - new Date(b.start)), [slots, activeUserId])
	const grouped = useMemo(() => {
		const map = new Map()
		for (const s of mySlots) {
			const d = new Date(s.start)
			const key = d.toLocaleDateString()
			if (!map.has(key)) map.set(key, [])
			map.get(key).push(s)
		}
		return Array.from(map.entries())
	}, [mySlots])

	return (
		<div className="row">
			<div className="col">
				<div className="panel">
					<h3 className="section-title">Create Event</h3>
					<QuickAddForm onSubmit={createSlot} />
				</div>
			</div>
			<div className="col">
				<div className="panel">
					<h3 className="section-title">My Events</h3>
					{mySlots.length === 0 && <div className="item">No events yet. Create your first one.</div>}
					<div className="list">
						{grouped.map(([day, items]) => (
							<div key={day} className="item">
								<div style={{ fontWeight: 700 }}>{day}</div>
								<div className="list">
									{items.map(s => (
										<div key={s.id} className="item">
											<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
												<div style={{ fontWeight: 600 }}>{s.title}</div>
												<div className={"badge " + (s.swappable ? 'swappable' : '')}>{s.swappable ? 'Swappable' : 'Busy'}</div>
											</div>
											<div className="meta">{new Date(s.start).toLocaleTimeString()} → {new Date(s.end).toLocaleTimeString()}</div>
											<div style={{ display: 'flex', gap: 8 }}>
												<button className="btn secondary" onClick={() => toggleSwappable(s.id)}>{s.swappable ? 'Unset Swappable' : 'Make Swappable'}</button>
												<button className="btn danger" onClick={() => deleteSlot(s.id)}>Delete</button>
											</div>
										</div>
									))}
								</div>
							</div>
						))}
					</div>
				</div>
			</div>
		</div>
	)
}


