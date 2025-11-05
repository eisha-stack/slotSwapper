import mongoose from 'mongoose'

const eventSchema = new mongoose.Schema({
	userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
	title: { type: String, required: true, trim: true },
	startTime: { type: Date, required: true, index: true },
	endTime: { type: Date, required: true },
	status: { type: String, enum: ['BUSY', 'SWAPPABLE', 'SWAP_PENDING'], default: 'BUSY', index: true },
}, { timestamps: true })

eventSchema.pre('save', function(next) {
	if (this.startTime >= this.endTime) {
		return next(new Error('startTime must be before endTime'))
	}
	next()
})

export default mongoose.model('Event', eventSchema)


