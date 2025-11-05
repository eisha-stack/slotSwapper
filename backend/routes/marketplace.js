import express from 'express'
import Event from '../models/Event.js'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

router.use(authenticate)

// GET /api/swappable-slots
router.get('/swappable-slots', async (req, res) => {
	try {
		const items = await Event.find({ status: 'SWAPPABLE', userId: { $ne: req.userId } }).sort({ startTime: 1 })
		res.json(items)
	} catch (e) {
		res.status(500).json({ error: 'Server error' })
	}
})

export default router


