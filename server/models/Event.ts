import mongoose, { Document, Schema } from 'mongoose';

// Интерфейс за TS
export interface IEvent extends Document {
  title: string;
  long: string;
  organizer: string;
  date: string; // Format: YYYY-MM-DD
  time?: string; // Format: HH:MM
  venue?: string;
  googleMapsLink?: string; // 🔥 ДОБАВЕНО: Линк към Google Maps
  category: string;
  image: string;
  
  priceCents: number;
  currency: string;
  
  seats: number | null; // null = неограничени
  slug: string;
  
  isActive: boolean;   // Видимост (Публично/Скрито)
  isArchived: boolean; // Ръчен или автоматичен архив
  
  createdAt: Date;
  updatedAt: Date;
}

const eventSchema: Schema = new Schema({
  title: { type: String, required: true, trim: true },
  long: { type: String, required: true },
  organizer: { type: String, default: 'Z Experience' },
  
  date: { type: String, required: true, index: true }, 
  time: { type: String },
  venue: { type: String },
  googleMapsLink: { type: String }, // 🔥 ДОБАВЕНО: Линк към Google Maps
  category: { type: String, required: true, index: true },
  image: { type: String, required: true },
  
  priceCents: { type: Number, required: true, min: 0 },
  
  currency: { 
    type: String, 
    required: true, 
    default: 'EUR', // <--- ВАЖНО: СМЕНЕНО НА EUR
    uppercase: true 
  },
  
  // null означава неограничени места
  seats: { type: Number, default: null },
  
  slug: { type: String, required: true, unique: true, index: true },
  
  // Флаг за видимост (On/Off switch)
  isActive: { type: Boolean, default: true },

  // Флаг за Архив
  isArchived: { type: Boolean, default: false }

}, { timestamps: true });

const Event = mongoose.model<IEvent>('Event', eventSchema);
export default Event;