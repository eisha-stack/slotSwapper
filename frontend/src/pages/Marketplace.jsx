import { useEffect, useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import Modal from '../components/Modal'
import api from '../api/client'

export default function Marketplace() {
	const { activeUserId, slots, sendSwapRequest } = useApp()
	const [items, setItems] = useState([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')
	const mySwappable = useMemo(() => slots.filter(s => s.userId === activeUserId && s.swappable), [slots, activeUserId])

	const [modalOpen, setModalOpen] = useState(false)
	const [targetSlotId, setTargetSlotId] = useState('')
	const [offerSlotId, setOfferSlotId] = useState('')

	useEffect(() => {
		let cancelled = false
		async function load() {
			setLoading(true); setError('')
			try {
				const { data } = await api.get('/swappable-slots')
				if (!cancelled) setItems(Array.isArray(data) ? data : [])
			} catch (e) {
				// Fallback to local state demo: other users' swappable slots
				const fallback = slots.filter(s => s.userId !== activeUserId && s.swappable)
				if (!cancelled) setItems(fallback)
			} finally {
				if (!cancelled) setLoading(false)
			}
		}
		load()
		return () => { cancelled = true }
	}, [activeUserId, slots])

	function openRequest(slotId) {
		setTargetSlotId(slotId)
		setOfferSlotId('')
		setModalOpen(true)
	}

	function confirmRequest() {
		if (!offerSlotId || !targetSlotId) return
		// Ensure target exists in our local store
		const exists = slots.some(s => s.id === targetSlotId)
		if (!exists) {
			setError('Selected slot is not available locally in this demo.')
			return
		}
		sendSwapRequest({ requestedSlotId: targetSlotId, offeredSlotId: offerSlotId })
		setModalOpen(false)
	}

	return (
		<div className="panel">
			<h3 className="section-title">Marketplace</h3>
			{loading && <div className="item">Loading swappable slots…</div>}
			{!loading && items.length === 0 && <div className="item">No swappable slots found.</div>}
			{error && <div className="item" style={{ borderColor: '#f8717144', color: '#fca5a5' }}>{error}</div>}
			<div className="list">
				{items.map(s => (
					<div key={s.id || `${s.userId || 'u'}-${s.start}`} className="item">
						<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
							<div style={{ fontWeight: 600 }}>{s.title}</div>
							<div className="badge swappable">Swappable</div>
						</div>
						<div className="meta">{new Date(s.start).toLocaleString()} → {new Date(s.end).toLocaleTimeString()}</div>
						<button className="btn" onClick={() => openRequest(s.id)}>Request Swap</button>
					</div>
				))}
			</div>

			<Modal open={modalOpen} title="Offer your swappable slot" onClose={() => setModalOpen(false)}
				footer={<button className="btn" disabled={!offerSlotId} onClick={confirmRequest}>Send Request</button>}>
				<div className="field">
					<label>Your swappable slots</label>
					<select value={offerSlotId} onChange={e => setOfferSlotId(e.target.value)}>
						<option value="">Select a slot to offer</option>
						{mySwappable.map(ms => (
							<option key={ms.id} value={ms.id}>{ms.title} · {new Date(ms.start).toLocaleString()}</option>
						))}
					</select>
				</div>
			</Modal>
		</div>
	)
}


