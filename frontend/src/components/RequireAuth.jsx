import { Navigate, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export default function RequireAuth({ children }) {
	const { activeUserId } = useApp()
	const location = useLocation()
	if (!activeUserId) {
		return <Navigate to="/login" replace state={{ from: location }} />
	}
	return children
}


