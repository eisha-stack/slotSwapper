import { useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export default function Login() {
	const { login, resetDemoData } = useApp()
	const [email, setEmail] = useState('usera@example.com')
	const [password, setPassword] = useState('demo123')
	const [error, setError] = useState('')
	const navigate = useNavigate()
	const location = useLocation()
	const from = location.state?.from?.pathname || '/'

	function onSubmit(e) {
		e.preventDefault()
		const ok = login({ email, password })
		if (ok) {
			setError('')
			navigate(from, { replace: true })
		} else {
			setError('Invalid email or password')
		}
	}

	return (
		<div className="panel" style={{ maxWidth: 420, margin: '24px auto' }}>
			<h3 className="section-title">Log in</h3>
			<form onSubmit={onSubmit}>
				<div className="field"><label>Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></div>
				<div className="field"><label>Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></div>
				{error && <div className="item" style={{ borderColor: '#f8717144', color: '#fca5a5' }}>{error}</div>}
				<button className="btn" type="submit">Log in</button>
			</form>
			<div className="spacer" />
			<div className="meta" style={{ marginBottom: 8 }}>Demo accounts: usera@example.com / demo123, userb@example.com / demo123</div>
			<button className="btn secondary" onClick={() => { resetDemoData(); setError(''); setEmail('usera@example.com'); setPassword('demo123') }}>Reset demo data</button>
			<div className="spacer" />
			<div className="meta">No account? <Link to="/signup">Sign up</Link></div>
		</div>
	)
}


