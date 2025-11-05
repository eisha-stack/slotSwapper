import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
dotenv.config();
import authRoutes from './routes/auth.js'
import eventRoutes from './routes/events.js'
import marketplaceRoutes from './routes/marketplace.js'
import swapRoutes from './routes/swaps.js'
import { connectDB } from './config/db.js';



dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors())
app.use(express.json())

// MongoDB connection
connectDB();

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/events', eventRoutes)
app.use('/api', marketplaceRoutes)
app.use('/api', swapRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})


