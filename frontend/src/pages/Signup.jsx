import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export default function Signup() {
	const { registerUser, users } = useApp()
	const [name, setName] = useState('')
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [error, setError] = useState('')
	const navigate = useNavigate()

	function onSubmit(e) {
		e.preventDefault()
		const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase())
		if (exists) { setError('Email is already registered'); return }
		registerUser({ name, email, password })
		navigate('/')
	}

	return (
		<div className="panel" style={{ maxWidth: 420, margin: '24px auto' }}>
			<h3 className="section-title">Sign up</h3>
			<form onSubmit={onSubmit}>
				<div className="field"><label>Name</label><input value={name} onChange={e => setName(e.target.value)} required /></div>
				<div className="field"><label>Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></div>
				<div className="field"><label>Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} /></div>
				{error && <div className="item" style={{ borderColor: '#f8717144', color: '#fca5a5' }}>{error}</div>}
				<button className="btn" type="submit">Create account</button>
			</form>
			<div className="spacer" />
			<div className="meta">Already have an account? <Link to="/login">Log in</Link></div>
		</div>
	)
}


