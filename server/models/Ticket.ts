import mongoose, { Document, Schema } from 'mongoose';

export interface ITicket extends Document {
  ticketId: string; // Уникален номер на самия билет (Това ще е в QR кода)
  transactionId: string; // Референция към поръчката (за да знаем от кое плащане идва)
  eventId: string;
  eventTitle: string;
  buyerName: string;
  buyerEmail: string;
  // 🔥 ДОБАВЕНО: Името на конкретния човек, който ще ползва този билет
  holderName: string; 
  status: 'VALID' | 'USED' | 'CANCELLED';
  usedAt?: Date;
  // 🔥 МАГИЯТА ЗА АВТОМАТИЧНО ТРИЕНЕ
  expiresAt: Date; 
  createdAt: Date;
  updatedAt: Date;
}

const ticketSchema: Schema = new Schema({
  ticketId: { type: String, required: true, unique: true, index: true },
  transactionId: { type: Schema.Types.ObjectId, ref: 'Transaction', required: true, index: true },
  eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
  eventTitle: { type: String, required: true },
  buyerName: { type: String, required: true },
  buyerEmail: { type: String, required: true },
  
  // 🔥 ДОБАВЕНО: Поле за името на приносителя на билета
  holderName: { type: String, required: true },

  status: {
    type: String,
    enum: ['VALID', 'USED', 'CANCELLED'],
    default: 'VALID',
    required: true
  },
  
  usedAt: { type: Date },
  
  // 🔥 MongoDB автоматично ще изтрие документа, когато текущото време подмине датата в expiresAt
  expiresAt: { type: Date, required: true, expires: 0 }
}, { timestamps: true });

const Ticket = mongoose.model<ITicket>('Ticket', ticketSchema);

export default Ticket;