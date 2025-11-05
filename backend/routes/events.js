import express from 'express'
import Event from '../models/Event.js'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

router.use(authenticate)

router.get('/', async (req, res) => {
	try {
		const items = await Event.find({ userId: req.userId }).sort({ startTime: 1 })
		res.json(items)
	} catch (e) {
		res.status(500).json({ error: 'Server error' })
	}
})

router.post('/', async (req, res) => {
	try {
		const { title, startTime, endTime, status } = req.body || {}
		if (!title || !startTime || !endTime) return res.status(400).json({ error: 'title, startTime, endTime are required' })
		const start = new Date(startTime)
		const end = new Date(endTime)
		if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return res.status(400).json({ error: 'Invalid startTime or endTime' })
		if (start >= end) return res.status(400).json({ error: 'startTime must be before endTime' })
		const evt = await Event.create({ userId: req.userId, title, startTime: start, endTime: end, status: status || 'BUSY' })
		res.status(201).json(evt)
	} catch (e) {
		res.status(500).json({ error: 'Server error' })
	}
})

router.get('/:id', async (req, res) => {
	try {
		const evt = await Event.findOne({ _id: req.params.id, userId: req.userId })
		if (!evt) return res.status(404).json({ error: 'Not found' })
		res.json(evt)
	} catch (e) {
		res.status(400).json({ error: 'Invalid id' })
	}
})

router.put('/:id', async (req, res) => {
	try {
		const { title, startTime, endTime, status } = req.body || {}
		const update = {}
		if (title !== undefined) update.title = title
		if (startTime !== undefined) update.startTime = new Date(startTime)
		if (endTime !== undefined) update.endTime = new Date(endTime)
		if (status !== undefined) update.status = status
		if (update.startTime && Number.isNaN(update.startTime.getTime())) return res.status(400).json({ error: 'Invalid startTime' })
		if (update.endTime && Number.isNaN(update.endTime.getTime())) return res.status(400).json({ error: 'Invalid endTime' })
		if (update.startTime && update.endTime && update.startTime >= update.endTime) return res.status(400).json({ error: 'startTime must be before endTime' })
		const evt = await Event.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, update, { new: true })
		if (!evt) return res.status(404).json({ error: 'Not found' })
		res.json(evt)
	} catch (e) {
		res.status(400).json({ error: 'Invalid id' })
	}
})

router.delete('/:id', async (req, res) => {
	try {
		const evt = await Event.findOneAndDelete({ _id: req.params.id, userId: req.userId })
		if (!evt) return res.status(404).json({ error: 'Not found' })
		res.json({ ok: true })
	} catch (e) {
		res.status(400).json({ error: 'Invalid id' })
	}
})

export default router


