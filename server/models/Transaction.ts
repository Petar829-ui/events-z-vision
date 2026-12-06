import mongoose, { Document, Schema } from 'mongoose';

// 🔥 ДОБАВЕНО: Интерфейс за имената на допълнителните гости
export interface IGuest {
  firstName: string;
  lastName: string;
}

export interface ITransaction extends Document {
  orderId: string;
  eventId: string;
  eventTitle: string; 
  buyerName: string; 
  buyerEmail: string; 
  quantity: number;
  totalAmountCents: number;
  currency: string;
  paymentMethod?: string;
  transactionId?: string;
  isTest: boolean;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'EXPIRED';
  // 🔥 ДОБАВЕНО: Масив с гостите, които ползват билетите
  guests: IGuest[];
  // 🔥 ДОБАВЕНО: За автоматичното триене на поръчката
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const transactionSchema: Schema = new Schema({
  orderId: { type: String, required: true, unique: true, index: true },
  eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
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

const Transaction = mongoose.model<ITransaction>('Transaction', transactionSchema);

export default Transaction;