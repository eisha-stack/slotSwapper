import mongoose from 'mongoose'

const swapRequestSchema = new mongoose.Schema({
	fromUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
	toUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
	requestedSlotId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
	offeredSlotId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
	status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending', index: true },
	resolvedAt: { type: Date },
}, { timestamps: true })

export default mongoose.model('SwapRequest', swapRequestSchema)


