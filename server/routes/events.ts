import { Router, Request, Response } from 'express';
import Event, { IEvent } from '../models/Event';
import Transaction from '../models/Transaction'; // За всеки случай, ако се ползва другаде
// 🔥 ДОБАВЕНО: Импортираме новия модел Ticket
import Ticket from '../models/Ticket'; 
import multer from 'multer';
import path from 'path';
import fs from 'fs'; 
import { isAdmin } from '../middlewares/isAdmin'; 
import { UPLOAD_ROOT_PATH } from '../config/paths';
const { body, validationResult } = require('express-validator');

const router: Router = Router();

const PUBLIC_ROOT_PATH = UPLOAD_ROOT_PATH;

// --- MULTER ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let dir;
    if (process.env.NODE_ENV === 'production') {
        dir = path.join(PUBLIC_ROOT_PATH, 'images', 'events');
    } else {
        dir = path.join(PUBLIC_ROOT_PATH, 'images', 'events');
    }
    
    if (!fs.existsSync(dir)){
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const cleanName = file.originalname.replace(/\s/g, '_').replace(/[^a-zA-Z0-9._-]/g, '');
    cb(null, Date.now() + '-' + cleanName); 
  }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.match(/image\/(jpeg|jpg|png|webp|gif)/)) {
            cb(null, true);
        } else {
            cb(new Error("Разрешени са само изображения (JPEG, PNG, GIF, WebP)."));
        }
    }
});

// --- HELPERS ---
const getTodayString = () => new Date().toISOString().split('T')[0];

// --- ROUTES ---

// 1. GET EVENTS (Smart Filter)
const adminAccess = Router();
adminAccess.use(isAdmin);

router.get('/', (req, res, next) => {
  if (req.query.all === 'true') return adminAccess(req, res, next);
  next();
}, async (req: Request, res: Response) => {
  try {
    const today = getTodayString();
    const isArchiveReq = req.query.archive === 'true';
    const isAdminReq = req.query.all === 'true';

    let query: any = {};

    if (isAdminReq) {
        query = {}; 
    } else if (isArchiveReq) {
        query = {
            isActive: true,
            $or: [
                { isArchived: true },
                { date: { $lt: today } }
            ]
        };
    } else {
        query = {
            isActive: true,
            isArchived: false,
            date: { $gte: today }
        };
    }

    const sortOrder = isArchiveReq ? -1 : 1; 

    const events: IEvent[] = await Event.find(query).sort({ date: sortOrder, time: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// 🔥 АДАПТАЦИЯ: ГЛОБАЛНИЯТ СПИСЪК вече чете директно от колекцията Ticket
router.get('/active-all/report', isAdmin, async (req: Request, res: Response) => {
    try {
        const today = getTodayString();
        // Взимаме само бъдещите събития
        const activeEvents = await Event.find({ isActive: true, isArchived: false, date: { $gte: today } });
        const activeEventIds = activeEvents.map(e => e._id);

        // Намираме всички валидни и използвани билети за тези активни събития
        const rawTickets = await Ticket.find({ 
            eventId: { $in: activeEventIds },
            status: { $in: ['VALID', 'USED'] }
        }).sort({ createdAt: -1 });

        // Мапваме ги във формата, който EventReport.tsx очаква
        const tickets = rawTickets.map(t => ({
            _id: t._id, 
            ticketId: t.ticketId, // Използваме уникалния код (напр. ...-1)
            buyerName: t.buyerName,
            buyerEmail: t.buyerEmail,
            status: t.status, 
            usedAt: t.usedAt,
            eventTitle: t.eventTitle // 🔥 ДОБАВЕНО: ТОВА Е РЕДЪТ, ЗА ДА СЕ РАЗДЕЛЯТ ТАБЛИЦИТЕ!
        }));

        res.json({ tickets });
    } catch (err) {
        res.status(500).json({ message: "Грешка при генериране на глобалния отчет" });
    }
});

// 🔥 АДАПТАЦИЯ: РУТ ЗА КОНКРЕТНО СЪБИТИЕ чете директно от колекцията Ticket
router.get('/:slug/report', isAdmin, async (req: Request, res: Response) => {
    try {
        const event = await Event.findOne({ slug: req.params.slug });
        if (!event) return res.status(404).json({ message: "Събитието не е намерено" });

        // Намираме всички билети за това конкретно събитие
        const rawTickets = await Ticket.find({ 
            eventId: event._id,
            status: { $in: ['VALID', 'USED'] } 
        });

        // Мапваме ги във формата, който EventReport.tsx очаква
        const tickets = rawTickets.map(t => ({
            _id: t._id,
            ticketId: t.ticketId,
            buyerName: t.buyerName,
            buyerEmail: t.buyerEmail,
            status: t.status,
            usedAt: t.usedAt,
            eventTitle: t.eventTitle // 🔥 ДОБАВЕНО: ТОВА Е РЕДЪТ, ЗА ДА СЕ РАЗДЕЛЯТ ТАБЛИЦИТЕ!
        }));

        res.json({ 
            event: {
                _id: event._id,
                title: event.title,
                date: event.date
            }, 
            tickets 
        });
    } catch (err) {
        res.status(500).json({ message: "Грешка при генериране на отчета" });
    }
});

// 2. GET SINGLE EVENT
router.get('/:slug', async (req: Request, res: Response) => {
  try {
    const event: IEvent | null = await Event.findOne({ slug: req.params.slug });
    if (!event) return res.status(404).json({ message: 'Събитието не е намерено.' });
    if (event.isActive !== true) {
      return adminAccess(req, res, () => { res.json(event); });
    }
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

// 3. CREATE EVENT
router.post('/', isAdmin, upload.single('image'), 
    [
        body('title').trim().notEmpty(),
        body('long').trim().notEmpty(),
        body('organizer').trim().notEmpty(),
        body('date').notEmpty(),
        body('category').trim().notEmpty(),
        body('priceCents').toInt().isInt({ min: 0 }),
        body('slug').trim().notEmpty(),
    ],
    async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        if (req.file && req.file.path) fs.unlinkSync(req.file.path);
        return res.status(400).json({ errors: errors.array() });
    }

    if (!req.file) return res.status(400).json({ message: 'Снимката е задължителна.' });

    let seatsToSave = null;
    if (req.body.seats && req.body.seats !== 'null' && req.body.seats !== '') {
        seatsToSave = parseInt(req.body.seats);
    }

    const imagePath = `/images/events/${req.file.filename}`;
    
    const newEvent = new Event({
        title: req.body.title,
        slug: req.body.slug,
        long: req.body.long,
        organizer: req.body.organizer,
        date: req.body.date,
        time: req.body.time,
        venue: req.body.venue,
        googleMapsLink: req.body.googleMapsLink, // 🔥 ДОБАВЕНО
        category: req.body.category,
        priceCents: req.body.priceCents,
        currency: 'EUR', 
        seats: seatsToSave,
        image: imagePath,
        isActive: req.body.isActive === 'true',
        isArchived: req.body.isArchived === 'true', 
    });
 
    const savedEvent = await newEvent.save();
    res.status(201).json(savedEvent);
  } catch (err: any) {
    if (req.file && req.file.path) fs.unlinkSync(req.file.path);
    if (err.code === 11000) {
        return res.status(409).json({ message: 'Събитие с този URL вече съществува.' });
    }
    res.status(400).json({ message: (err as Error).message });
  }
});

// 4. UPDATE EVENT (With Date Validation)
router.put('/:slug', isAdmin, upload.single('image'), async (req: Request, res: Response) => {
  try {
    const oldEvent = await Event.findOne({ slug: req.params.slug });
    if (!oldEvent) {
        if (req.file && req.file.path) fs.unlinkSync(req.file.path);
        return res.status(404).json({ message: 'Събитието не е намерено.' });
    }

    const updateFields: any = { ...req.body };
    const newDate = req.body.date || oldEvent.date; 
    const today = getTodayString();
    
    const isUnarchiving = req.body.isArchived === 'false' || (oldEvent.isArchived && req.body.isArchived === 'false');
    const isStayingActive = (!req.body.isArchived || req.body.isArchived === 'false') && !oldEvent.isArchived;
    
    if ((isUnarchiving || isStayingActive) && newDate < today) {
        if (req.file && req.file.path) fs.unlinkSync(req.file.path);
        return res.status(400).json({ 
            message: 'Не може да активирате събитие с минала дата! Моля, актуализирайте датата.' 
        });
    }

    if (req.body.seats !== undefined) {
        if (req.body.seats === '' || req.body.seats === 'null') {
            updateFields.seats = null;
        } else {
            updateFields.seats = parseInt(req.body.seats);
        }
    }

    if (req.body.isActive !== undefined) updateFields.isActive = req.body.isActive === 'true';
    if (req.body.isArchived !== undefined) updateFields.isArchived = req.body.isArchived === 'true'; 
    if (req.body.priceCents) updateFields.priceCents = parseInt(req.body.priceCents);
    if (req.body.googleMapsLink !== undefined) updateFields.googleMapsLink = req.body.googleMapsLink; // 🔥 ДОБАВЕНО
    
    if (req.file) {
      updateFields.image = `/images/events/${req.file.filename}`;
      if (oldEvent.image) {
        const oldFilename = oldEvent.image.split('/').pop();
        if (oldFilename) {
            const oldPath = process.env.NODE_ENV === 'production'
                ? path.join(PUBLIC_ROOT_PATH, 'images', 'events', oldFilename)
                : path.join(PUBLIC_ROOT_PATH, 'images', 'events', oldFilename);
            if (fs.existsSync(oldPath)) try { fs.unlinkSync(oldPath); } catch(e) {}
        }
      }
    }

    const updatedEvent = await Event.findOneAndUpdate(
      { slug: req.params.slug },
      { $set: updateFields },
      { new: true } 
    );

    res.json(updatedEvent);
  } catch (err) {
    if (req.file && req.file.path) fs.unlinkSync(req.file.path);
    res.status(400).json({ message: (err as Error).message });
  }
});

// 5. DELETE EVENT
router.delete('/:idOrSlug', isAdmin, async (req: Request, res: Response) => {
  try {
    const { idOrSlug } = req.params;
    const isMongoId = idOrSlug.match(/^[0-9a-fA-F]{24}$/);
    const query = isMongoId ? { _id: idOrSlug } : { slug: idOrSlug };

    const event = await Event.findOne(query);
    if (!event) return res.status(404).json({ message: 'Not found' });

    if (event.image) {
        const filename = event.image.split('/').pop();
        if (filename) {
            const imgPath = process.env.NODE_ENV === 'production'
                ? path.join(PUBLIC_ROOT_PATH, 'images', 'events', filename)
                : path.join(PUBLIC_ROOT_PATH, 'images', 'events', filename);
            if (fs.existsSync(imgPath)) try { fs.unlinkSync(imgPath); } catch(e) {}
        }
    }

    await Event.deleteOne({ _id: event._id });
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: (err as Error).message });
  }
});

export default router;
