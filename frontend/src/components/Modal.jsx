export default function Modal({ open, title, onClose, children, footer }) {
	if (!open) return null
	return (
		<div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
			<div className="panel" style={{ width: 520, maxWidth: '90%' }}>
				<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
					<h3 className="section-title" style={{ margin: 0 }}>{title}</h3>
					<button className="btn secondary" onClick={onClose}>Close</button>
				</div>
				<div>
					{children}
				</div>
				{footer ? <div style={{ marginTop: 12 }}>{footer}</div> : null}
			</div>
		</div>
	)
}


