import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { v4 as uuid } from 'uuid'
import api from '../api/client'

const AppContext = createContext(null)

const STORAGE_KEY = 'slotSwapper:v1'

function loadInitial() {
	try {
		const raw = localStorage.getItem(STORAGE_KEY)
		if (raw) {
			const parsed = JSON.parse(raw)
			// migration to ensure required keys
			let users = Array.isArray(parsed.users) ? parsed.users : []
			const slots = Array.isArray(parsed.slots) ? parsed.slots : []
			const swapRequests = Array.isArray(parsed.swapRequests) ? parsed.swapRequests : []
			const notifications = Array.isArray(parsed.notifications) ? parsed.notifications : []
			let auth = parsed.auth && typeof parsed.auth === 'object' ? parsed.auth : { currentUserId: null }
			// if current user no longer exists, logout
			if (auth.currentUserId && !users.some(u => u.id === auth.currentUserId)) auth = { currentUserId: null }
			if (users.length === 0) {
				users = [
					{ id: 'u1', name: 'User A', email: 'usera@example.com', password: 'demo123' },
					{ id: 'u2', name: 'User B', email: 'userb@example.com', password: 'demo123' },
				]
			}
			return { users, slots, swapRequests, notifications, auth }
		}
	} catch {}
	const users = [
		{ id: 'u1', name: 'User A', email: 'usera@example.com', password: 'demo123' },
		{ id: 'u2', name: 'User B', email: 'userb@example.com', password: 'demo123' },
	]
	return { users, auth: { currentUserId: 'u1' }, slots: [], swapRequests: [], notifications: [] }
}

export function AppProvider({ children }) {
	const [state, setState] = useState(loadInitial)
	const activeUserId = state.auth?.currentUserId || null

	useEffect(() => {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
	}, [state])

	const respondToRequest = useCallback(({ requestId, accept }) => {
		setState(s => {
			const req = s.swapRequests.find(r => r.id === requestId)
			if (!req || req.status !== 'pending') return s
			if (!accept) {
				return {
					...s,
					swapRequests: s.swapRequests.map(r => r.id === requestId ? { ...r, status: 'rejected', resolvedAt: Date.now() } : r),
					notifications: [
						{ id: uuid(), userId: req.fromUserId, message: 'Your swap request was rejected', createdAt: Date.now() },
						...s.notifications,
					],
				}
			}
			// accept: swap ownership of slots
			const offered = s.slots.find(x => x.id === req.offeredSlotId)
			const requested = s.slots.find(x => x.id === req.requestedSlotId)
			if (!offered || !requested) return s
			const slots = s.slots.map(x => {
				if (x.id === offered.id) return { ...x, userId: requested.userId, swappable: false }
				if (x.id === requested.id) return { ...x, userId: offered.userId, swappable: false }
				return x
			})
			return {
				...s,
				slots,
				swapRequests: s.swapRequests.map(r => r.id === requestId ? { ...r, status: 'accepted', resolvedAt: Date.now() } : r),
				notifications: [
					{ id: uuid(), userId: req.fromUserId, message: 'Your swap request was accepted', createdAt: Date.now() },
					{ id: uuid(), userId: req.toUserId, message: 'You accepted a swap request', createdAt: Date.now() },
					...s.notifications,
				],
			}
		})
	}, [])

	const actions = useMemo(() => ({
		async respondToRequestApi({ requestId, accept }) {
			try { await api.post(`/swap-response/${requestId}`, { accept }) } catch {}
			respondToRequest({ requestId, accept })
		},
		resetDemoData() {
			setState(() => ({
				users: [
					{ id: 'u1', name: 'User A', email: 'usera@example.com', password: 'demo123' },
					{ id: 'u2', name: 'User B', email: 'userb@example.com', password: 'demo123' },
				],
				auth: { currentUserId: null },
				slots: [],
				swapRequests: [],
				notifications: [],
			}))
		},
		async registerUser({ name, email, password }) {
			const { data } = await api.post('/auth/signup', { name, email, password })
			localStorage.setItem('authToken', data.token)
			setState(s => ({ ...s, auth: { currentUserId: data.user.id } }))
			return data.user
		},
		async login({ email, password }) {
			try {
				const { data } = await api.post('/auth/login', { email, password })
				localStorage.setItem('authToken', data.token)
				setState(s => ({ ...s, auth: { currentUserId: data.user.id } }))
				return true
			} catch { return false }
		},
		logout() {
			setState(s => ({ ...s, auth: { currentUserId: null } }))
		},
		createSlot(slot) {
			setState(s => ({
				...s,
				slots: [
					...s.slots,
					{ id: uuid(), userId: activeUserId, swappable: false, ...slot },
				],
			}))
		},
		deleteSlot(slotId) {
			setState(s => ({ ...s, slots: s.slots.filter(x => x.id !== slotId) }))
		},
		toggleSwappable(slotId) {
			setState(s => ({
				...s,
				slots: s.slots.map(x => x.id === slotId ? { ...x, swappable: !x.swappable } : x),
			}))
		},
		async sendSwapRequest({ requestedSlotId, offeredSlotId }) {
			try {
				const { data } = await api.post('/swap-request', { mySlotId: offeredSlotId, theirSlotId: requestedSlotId })
				setState(s => ({ ...s, swapRequests: [data, ...s.swapRequests] }))
			} catch {}
		},
		respondToRequest,
		clearNotificationsFor(userId) {
			setState(s => ({ ...s, notifications: s.notifications.filter(n => n.userId !== userId) }))
		},
	}), [activeUserId, respondToRequest])

	const value = useMemo(() => ({ ...state, activeUserId, ...actions }), [state, activeUserId, actions])

	return (
		<AppContext.Provider value={value}>{children}</AppContext.Provider>
	)
}

export function useApp() {
	const ctx = useContext(AppContext)
	if (!ctx) throw new Error('useApp must be used within AppProvider')
	return ctx
}


