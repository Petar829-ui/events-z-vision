import mongoose from 'mongoose';
import Transaction from '../models/Transaction';
import Event from '../models/Event';

// Both original timers use the same conditional claim, so expiry can release seats only once.
export const expirePendingReservations = async (before: Date, status: 'FAILED' | 'EXPIRED') => {
    const candidates = await Transaction.find({ status: 'PENDING', createdAt: { $lt: before } }).select('_id');
    let expired = 0;
    for (const candidate of candidates) {
        const session = await mongoose.startSession();
        try {
            const changed = await session.withTransaction(async () => {
                const transaction = await Transaction.findOneAndUpdate(
                    { _id: candidate._id, status: 'PENDING', createdAt: { $lt: before } },
                    { $set: { status } },
                    { new: true, session }
                );
                if (!transaction) return false;
                await Event.updateOne(
                    { _id: transaction.eventId, seats: { $type: 'number' } },
                    { $inc: { seats: transaction.quantity } },
                    { session }
                );
                return true;
            });
            if (changed) expired++;
        } finally {
            await session.endSession();
        }
    }
    return expired;
};
