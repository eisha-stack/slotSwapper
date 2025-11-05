import mongoose from "mongoose";

export const connectDB = async () => {
    const envUri = (process.env.MONGODB_URI || '').trim();
    const uri = envUri || 'mongodb://127.0.0.1:27017/slotswapper';
    if (!envUri) {
        console.warn('MONGODB_URI not set. Falling back to local mongodb://127.0.0.1:27017/slotswapper');
    }
    try {
        await mongoose.connect(uri);
        console.log('Connected to MongoDB');
    } catch (err) {
        console.error('MongoDB connection error:', err?.message || err);
        process.exit(1);
    }
}