import { useMemo } from 'react'
import { useApp } from '../context/AppContext'

export default function Home() {
	const { users, activeUserId, notifications, clearNotificationsFor, slots } = useApp()
	const mySlots = useMemo(() => slots.filter(s => s.userId === activeUserId), [slots, activeUserId])
	const myNotis = notifications.filter(n => n.userId === activeUserId)

	return (
		<div className="row">
			<div className="col">
				<div className="panel">
					<h3 className="section-title">Profile</h3>
					<div className="item">
						<div className="meta">Logged in as</div>
						<div>{users.find(u => u.id === activeUserId)?.name || 'Guest'}</div>
					</div>
					<div className="item">
						<div className="meta">Total Slots</div>
						<div>{mySlots.length}</div>
					</div>
				</div>
			</div>
			<div className="col">
				<div className="panel">
					<h3 className="section-title">Notifications</h3>
					<div className="spacer" />
					{myNotis.length === 0 ? (
						<div className="item">No notifications</div>
					) : (
						<>
							<div className="list">
								{myNotis.map(n => (
									<div key={n.id} className="item">
										<div>{n.message}</div>
										<div className="meta">{new Date(n.createdAt).toLocaleString()}</div>
									</div>
								))}
							</div>
							<div className="spacer" />
							<button className="btn secondary" onClick={() => clearNotificationsFor(activeUserId)}>Clear</button>
						</>
					)}
				</div>
			</div>
		</div>
	)
}


