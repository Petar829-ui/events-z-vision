"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const transactionSchema = new mongoose_1.Schema({
    orderId: { type: String, required: true, unique: true, index: true },
    eventId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Event', required: true },
    eventTitle: { type: String, required: true },
    buyerName: { type: String, required: true },
    buyerEmail: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    // ВАЖНО: Тук вече държим ЕВРО ЦЕНТОВЕ (1000 = 10.00 EUR)
    totalAmountCents: { type: Number, required: true, min: 0 },
    // ВАЖНО: Default валутата става EUR
    currency: { type: String, required: true, default: 'EUR', uppercase: true },
    paymentMethod: { type: String },
    transactionId: { type: String, sparse: true },
    isTest: { type: Boolean, default: false },
    status: {
        type: String,
        enum: ['PENDING', 'SUCCESS', 'FAILED', 'EXPIRED'],
        default: 'PENDING',
        required: true,
        index: true
    },
    // 🔥 ДОБАВЕНО: Масив с обекти за име и фамилия на допълнителните гости
    guests: [{
            firstName: { type: String },
            lastName: { type: String }
        }],
    // 🔥 МАХНАХМЕ used и usedTickets. Вече нямаме нужда от тях тук.
    // 🔥 ДОБАВЕНО: MongoDB автоматично ще изтрие поръчката 24 часа след събитието
    expiresAt: { type: Date, expires: 0 }
}, { timestamps: true });
const Transaction = mongoose_1.default.model('Transaction', transactionSchema);
exports.default = Transaction;
