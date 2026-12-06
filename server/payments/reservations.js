"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.expirePendingReservations = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Transaction_1 = __importDefault(require("../models/Transaction"));
const Event_1 = __importDefault(require("../models/Event"));
// Both original timers use the same conditional claim, so expiry can release seats only once.
const expirePendingReservations = async (before, status) => {
    const candidates = await Transaction_1.default.find({ status: 'PENDING', createdAt: { $lt: before } }).select('_id');
    let expired = 0;
    for (const candidate of candidates) {
        const session = await mongoose_1.default.startSession();
        try {
            const changed = await session.withTransaction(async () => {
                const transaction = await Transaction_1.default.findOneAndUpdate({ _id: candidate._id, status: 'PENDING', createdAt: { $lt: before } }, { $set: { status } }, { new: true, session });
                if (!transaction)
                    return false;
                await Event_1.default.updateOne({ _id: transaction.eventId, seats: { $type: 'number' } }, { $inc: { seats: transaction.quantity } }, { session });
                return true;
            });
            if (changed)
                expired++;
        }
        finally {
            await session.endSession();
        }
    }
    return expired;
};
exports.expirePendingReservations = expirePendingReservations;
