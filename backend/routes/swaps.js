import express from 'express'
import { authenticate } from '../middleware/auth.js'
import Event from '../models/Event.js'
import SwapRequest from '../models/SwapRequest.js'

const router = express.Router()

router.use(authenticate)

// New: Create a swap request with mySlotId/theirSlotId and mark both as SWAP_PENDING
// Body: { mySlotId, theirSlotId }
router.post('/swap-request', async (req, res) => {
	try {
		const { mySlotId, theirSlotId } = req.body || {}
		if (!mySlotId || !theirSlotId) return res.status(400).json({ error: 'mySlotId and theirSlotId are required' })
		// Ensure my slot belongs to me and is SWAPPABLE
		const mySlot = await Event.findOne({ _id: mySlotId, userId: req.userId, status: 'SWAPPABLE' })
		if (!mySlot) return res.status(400).json({ error: 'Your offered slot must be SWAPPABLE and owned by you' })
		// Ensure their slot is SWAPPABLE and not mine
		const theirSlot = await Event.findOne({ _id: theirSlotId, status: 'SWAPPABLE' })
		if (!theirSlot) return res.status(400).json({ error: 'Desired slot must be SWAPPABLE' })
		if (String(theirSlot.userId) === String(req.userId)) return res.status(400).json({ error: 'Cannot request your own slot' })
		// Create request
		const doc = await SwapRequest.create({
			fromUserId: req.userId,
			toUserId: theirSlot.userId,
			requestedSlotId: theirSlotId,
			offeredSlotId: mySlotId,
			status: 'pending',
		})
		// Mark both events as SWAP_PENDING to prevent other swaps
		mySlot.status = 'SWAP_PENDING'
		theirSlot.status = 'SWAP_PENDING'
		await mySlot.save()
		await theirSlot.save()
		return res.status(201).json(doc)
	} catch (e) {
		return res.status(500).json({ error: 'Server error' })
	}
})

// Create a swap request
// Body: { requestedSlotId, offeredSlotId }
router.post('/swap-requests', async (req, res) => {
	try {
		const { requestedSlotId, offeredSlotId } = req.body || {}
		if (!requestedSlotId || !offeredSlotId) return res.status(400).json({ error: 'requestedSlotId and offeredSlotId are required' })
		const offered = await Event.findOne({ _id: offeredSlotId, userId: req.userId, status: 'SWAPPABLE' })
		const requested = await Event.findOne({ _id: requestedSlotId, status: 'SWAPPABLE' })
		if (!offered) return res.status(400).json({ error: 'You can only offer your own SWAPPABLE slot' })
		if (!requested) return res.status(400).json({ error: 'Requested slot must be SWAPPABLE' })
		if (String(requested.userId) === String(req.userId)) return res.status(400).json({ error: 'Cannot request your own slot' })
		const doc = await SwapRequest.create({
			fromUserId: req.userId,
			toUserId: requested.userId,
			requestedSlotId,
			offeredSlotId,
			status: 'pending',
		})
		res.status(201).json(doc)
	} catch (e) {
		res.status(500).json({ error: 'Server error' })
	}
})

// Respond to a swap request (accept/reject)
// Path param: :requestId, Body: { accept: boolean }
router.post('/swap-response/:requestId', async (req, res) => {
    try {
        const { accept } = req.body || {}
        const requestId = req.params.requestId
        if (!requestId || typeof accept !== 'boolean') return res.status(400).json({ error: 'requestId (param) and accept (body) are required' })
        const reqDoc = await SwapRequest.findOne({ _id: requestId, toUserId: req.userId })
		if (!reqDoc || reqDoc.status !== 'pending') return res.status(404).json({ error: 'Request not found or already handled' })
		if (!accept) {
            // Revert both events back to SWAPPABLE from SWAP_PENDING
            const offered = await Event.findById(reqDoc.offeredSlotId)
            const requested = await Event.findById(reqDoc.requestedSlotId)
            if (offered) { offered.status = 'SWAPPABLE'; await offered.save() }
            if (requested) { requested.status = 'SWAPPABLE'; await requested.save() }
            reqDoc.status = 'rejected'; reqDoc.resolvedAt = new Date(); await reqDoc.save()
			return res.json(reqDoc)
		}
		// accept → swap ownership and reset to BUSY
		const offered = await Event.findById(reqDoc.offeredSlotId)
		const requested = await Event.findById(reqDoc.requestedSlotId)
		if (!offered || !requested) return res.status(400).json({ error: 'Related events missing' })
		const offeredOwner = offered.userId
		const requestedOwner = requested.userId
		offered.userId = requestedOwner; offered.status = 'BUSY'
		requested.userId = offeredOwner; requested.status = 'BUSY'
		await offered.save(); await requested.save()
		reqDoc.status = 'accepted'; reqDoc.resolvedAt = new Date(); await reqDoc.save()
		res.json(reqDoc)
	} catch (e) {
		res.status(500).json({ error: 'Server error' })
	}
})

export default router


