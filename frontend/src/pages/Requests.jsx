import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'

export default function Requests() {
	const { swapRequests, activeUserId, slots, users, respondToRequestApi } = useApp()
	const incoming = useMemo(() => swapRequests.filter(r => r.toUserId === activeUserId), [swapRequests, activeUserId])
	const outgoing = useMemo(() => swapRequests.filter(r => r.fromUserId === activeUserId), [swapRequests, activeUserId])
    const [loadingById, setLoadingById] = useState({})
    const [error, setError] = useState('')

	function labelSlot(id) {
		const s = slots.find(x => x.id === id)
		if (!s) return 'Unknown'
		return `${s.title} · ${new Date(s.start).toLocaleString()}`
	}

	function userName(id) {
		return users.find(u => u.id === id)?.name || 'Unknown'
	}

	return (
		<div className="row">
			<div className="col">
				<div className="panel">
					<h3 className="section-title">Incoming</h3>
					{error && <div className="item" style={{ borderColor: '#f8717144', color: '#fca5a5' }}>{error}</div>}
					<div className="list">
						{incoming.length === 0 && <div className="item">No incoming requests</div>}
						{incoming.map(r => (
							<div className="item" key={r.id}>
								<div style={{ fontWeight: 600 }}>From {userName(r.fromUserId)}</div>
								<div className="meta">They offer: {labelSlot(r.offeredSlotId)}</div>
								<div className="meta">For your: {labelSlot(r.requestedSlotId)}</div>
								<div className="meta">Status: {r.status}</div>
								{r.status === 'pending' && (
									<div style={{ display: 'flex', gap: 8 }}>
										<button className="btn" disabled={!!loadingById[r.id]} onClick={async () => {
											setError(''); setLoadingById(x => ({ ...x, [r.id]: true }))
											try { await respondToRequestApi({ requestId: r.id, accept: true }) } catch (e) { setError('Failed to respond. Try again.') }
											finally { setLoadingById(x => ({ ...x, [r.id]: false })) }
										}}>Accept</button>
										<button className="btn secondary" disabled={!!loadingById[r.id]} onClick={async () => {
											setError(''); setLoadingById(x => ({ ...x, [r.id]: true }))
											try { await respondToRequestApi({ requestId: r.id, accept: false }) } catch (e) { setError('Failed to respond. Try again.') }
											finally { setLoadingById(x => ({ ...x, [r.id]: false })) }
										}}>Reject</button>
									</div>
								)}
							</div>
						))}
					</div>
				</div>
			</div>
			<div className="col">
				<div className="panel">
					<h3 className="section-title">Outgoing</h3>
					<div className="list">
						{outgoing.length === 0 && <div className="item">No outgoing requests</div>}
						{outgoing.map(r => (
							<div className="item" key={r.id}>
								<div style={{ fontWeight: 600 }}>To {userName(r.toUserId)}</div>
								<div className="meta">You offered: {labelSlot(r.offeredSlotId)}</div>
								<div className="meta">For: {labelSlot(r.requestedSlotId)}</div>
								<div className="meta">Status: {r.status === 'pending' ? 'Pending…' : r.status}</div>
							</div>
						))}
					</div>
				</div>
			</div>
		</div>
	)
}


