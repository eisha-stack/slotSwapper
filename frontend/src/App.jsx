import { NavLink, Route, Routes } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import Home from './pages/Home'
import Requests from './pages/Requests'
import Login from './pages/Login'
import Signup from './pages/Signup'
import RequireAuth from './components/RequireAuth'
import { useApp } from './context/AppContext'
import Dashboard from './pages/Dashboard'
import Marketplace from './pages/Marketplace'

function NavUser() {
	const { activeUserId, users, logout } = useApp()
	const me = users.find(u => u.id === activeUserId)
	return (
		<div>
			{activeUserId ? (
				<span className="meta" style={{ marginRight: 12 }}>Hi, {me?.name || 'User'}</span>
			) : null}
			{activeUserId ? (
				<button className="btn secondary" onClick={logout}>Logout</button>
			) : (
				<>
					<NavLink to="/login">Login</NavLink>
					<NavLink to="/signup">Sign Up</NavLink>
				</>
			)}
		</div>
	)
}

export default function App() {
	return (
		<AppProvider>
			<nav className="nav">
				<div className="brand">Slot<span className="accent">Swapper</span></div>
				<div>
					<NavLink to="/" end>Home</NavLink>
					<NavLink to="/dashboard">Dashboard</NavLink>
					<NavLink to="/marketplace">Marketplace</NavLink>
					<NavLink to="/requests">Requests</NavLink>
				</div>
				<NavUser />
			</nav>
			<div className="container">
				<Routes>
					<Route path="/login" element={<Login />} />
					<Route path="/signup" element={<Signup />} />
					<Route path="/" element={<RequireAuth><Home /></RequireAuth>} />
					<Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
					<Route path="/marketplace" element={<RequireAuth><Marketplace /></RequireAuth>} />
					<Route path="/requests" element={<RequireAuth><Requests /></RequireAuth>} />
				</Routes>
			</div>
		</AppProvider>
	)
}


