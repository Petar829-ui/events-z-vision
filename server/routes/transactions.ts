import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import Transaction from '../models/Transaction';
import Event from '../models/Event';
// 🔥 ДОБАВЕНО: Импортираме новия модел за билети
import Ticket from '../models/Ticket'; 
import { isAdmin } from '../middlewares/isAdmin';
import { sendTicketEmail } from './sendTicket';
import { expirePendingReservations } from '../payments/reservations';

const { body, validationResult } = require('express-validator');
const router: Router = Router();

// Интерфейс за типизация вътре в маршрутите за анализи
interface ITransactionDoc {
    _id: mongoose.Types.ObjectId;
    eventTitle: string;
    totalAmountCents: number;
    quantity: number;
    createdAt: Date;
}

// --- СУПЕР ПРОСТ ЛОГЕР ЗА SUPERHOSTING ---
const logToFile = (msg: string) => {
    try {
        const logPath = path.join(process.env.PAYSERA_LOG_DIR || __dirname, 'PAYSERA_DEBUG.txt');
        const time = new Date().toLocaleString('bg-BG', { timeZone: 'Europe/Sofia' });
        fs.appendFileSync(logPath, `\n[${time}] ${msg}`);
    } catch (e) {
        console.error('Не мога да пиша във файла', e);
    }
};

const getEnvVars = () => {
    // Връщаме HOST логиката от стария ти код, за да сме сигурни
    const FRONTEND_URL = process.env.FRONTEND_URL; 
    return {
        PROJECT_ID: process.env.PAYSERA_PROJECT_ID,
        TEST_MODE: process.env.PAYSERA_TEST_MODE || '0',
        SIGN_PASSWORD: process.env.PAYSERA_PROJECT_PASSWORD || process.env.PAYSERA_PASSWORD,
        HOST: FRONTEND_URL || "https://eventszvision.bg" // Fallback към твърдия линк
    };
};

function signData(data: string, password: string): string {
    return crypto.createHash('md5').update(data + password).digest('hex');
}

function encodePayseraData(params: Record<string, string>): string {
    const queryString = new URLSearchParams(params).toString();
    logToFile(`[ENCODE] Query String: ${queryString}`);
    return Buffer.from(queryString).toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=/g, '');
}

function decodePayseraData(base64Data: string): URLSearchParams {
    const clean = base64Data.replace(/-/g, '+').replace(/_/g, '/');
    const decodedString = Buffer.from(clean, 'base64').toString('utf-8');
    return new URLSearchParams(decodedString);
}

const formatBuyerNames = (fullName: string) => {
    const parts = fullName.trim().split(/\s+/);
    return {
        firstName: parts[0] || 'Client',
        lastName: parts.length > 1 ? parts.slice(1).join(' ') : 'Customer'
    };
};

// --- ROUTES ---

// 1. CHECKOUT
router.post('/checkout',
    [
        body('eventId').isMongoId(),
        body('quantity').isInt({ min: 1, max: 10 }).withMessage('Невалиден брой билети'),
        body('buyerName').isString().trim().escape().notEmpty().withMessage('Невалидно име').isLength({ max: 100 }),
        // 🔥 ПРОМЯНА: Махнахме normalizeEmail(), за да не трие точките в Gmail адресите!
        body('buyerEmail').isEmail().withMessage('Невалиден имейл').trim().toLowerCase(),
        body('guests').optional().isArray({ max: 9 }).withMessage('Твърде много гости'),
        body('guests.*.firstName').optional().isString().trim().escape().isLength({ max: 50 }),
        body('guests.*.lastName').optional().isString().trim().escape().isLength({ max: 50 })
    ],
    async (req: Request, res: Response) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: 'Невалидни данни', errors: errors.array() });
        }

        logToFile(`\n--- НОВ ОПИТ ЗА ПЛАЩАНЕ ---`);
        
        const { PROJECT_ID, SIGN_PASSWORD, HOST, TEST_MODE } = getEnvVars();

        if (!PROJECT_ID || !SIGN_PASSWORD || !HOST || !['0', '1'].includes(TEST_MODE)) {
            logToFile(`[ГРЕШКА] Липсват настройки!`);
            return res.status(500).json({ message: 'Сървърна грешка: Липсват настройки за Paysera.' });
        }

        // Взимаме гостите от заявката
        const { eventId, buyerName, buyerEmail, quantity, guests = [] } = req.body;
        const names = formatBuyerNames(buyerName || '');
        
        logToFile(`[INFO] Име: ${names.firstName}, Фамилия: ${names.lastName}, Имейл: ${buyerEmail}`);

        try {
            const event = await Event.findOneAndUpdate(
                { _id: eventId, isActive: true, seats: { $gte: quantity } },
                { $inc: { seats: -quantity } }, 
                { new: true }
            );

            if (!event) return res.status(409).json({ message: 'Няма места.' });

            const totalAmountCents = event.priceCents * quantity;
            const currency = 'EUR'; 
            const orderId = new mongoose.Types.ObjectId().toString();

            // 🔥 ПРОМЯНА: Слагаме expiresAt за Транзакцията (30 дни след събитието за справки)
            const eventDate = new Date(event.date);
            const txExpiresAt = new Date(eventDate.getTime() + 30 * 24 * 60 * 60 * 1000);

            const transaction = new Transaction({
                orderId,
                eventId: event._id,
                eventTitle: event.title,
                buyerName: buyerName || 'Unknown',
                buyerEmail,
                quantity,
                totalAmountCents,
                currency,
                status: 'PENDING',
                isTest: TEST_MODE === '1',
                expiresAt: txExpiresAt, // Активираме TTL индекса
                guests: guests // ВРЕМЕННО запазваме гостите тук
            });

            await transaction.save();
            logToFile(`[INFO] Създадена поръчка: ${orderId} за ${totalAmountCents} цента`);

            const payseraParams: Record<string, string> = {
                projectid: PROJECT_ID,
                orderid: orderId,
                accepturl: `${HOST}/payment/success`,
                cancelurl: `${HOST}/payment/cancel`,
                callbackurl: `${HOST}/api/transactions/callback`,
                version: '1.6',
                amount: totalAmountCents.toString(),
                currency: currency,
                test: TEST_MODE,
                lang: 'BG', 
                p_firstname: names.firstName,
                p_lastname: names.lastName,
                p_email: buyerEmail,
            };

            const data = encodePayseraData(payseraParams);
            const sign = signData(data, SIGN_PASSWORD as string);

            logToFile(`[INFO] Генериран линк за Paysera успешно.`);
            res.json({ 
                redirectUrl: `https://www.paysera.bg/pay/?data=${data}&sign=${sign}`,
                orderId: orderId 
            });

        } catch (err: any) {
            logToFile(`[КРИТИЧНА ГРЕШКА Checkout]: ${err.message}`);
            res.status(500).json({ message: `Грешка: ${err.message}` });
        }
    }
);

// 2. CALLBACK: authenticate first, validate the original order, then commit exactly once.
router.all('/callback', async (req: Request, res: Response) => {
    const { PROJECT_ID, SIGN_PASSWORD, TEST_MODE } = getEnvVars();
    if (!PROJECT_ID || !SIGN_PASSWORD || !['0', '1'].includes(TEST_MODE)) {
        return res.status(500).send('Payment configuration missing');
    }

    class CallbackError extends Error {
        constructor(public httpStatus: number, message: string) { super(message); }
    }
    const scalar = (name: string): string | undefined => {
        const query = req.query[name];
        const body = req.body?.[name];
        if ((query !== undefined && typeof query !== 'string') ||
            (body !== undefined && typeof body !== 'string') ||
            (query !== undefined && body !== undefined && query !== body)) {
            throw new CallbackError(400, 'Ambiguous callback parameters');
        }
        return (query ?? body) as string | undefined;
    };

    let session: mongoose.ClientSession | undefined;
    let orderReference = 'unparsed';
    try {
        let data = scalar('data');
        const ss1 = scalar('ss1');
        if (!data) throw new CallbackError(400, 'Missing data');
        let params: URLSearchParams;
        if (ss1 !== undefined) {
            data = data.replace(/ /g, '+');
            if (!/^[a-fA-F0-9]{32}$/.test(ss1) || !crypto.timingSafeEqual(
                Buffer.from(signData(data, SIGN_PASSWORD), 'hex'), Buffer.from(ss1, 'hex')
            )) throw new CallbackError(400, 'Invalid signature');
            params = decodePayseraData(data);
        } else {
            // Preserve the original authenticated AES-GCM callback format.
            if (scalar('ss2') !== undefined || scalar('ss3') !== undefined) {
                throw new CallbackError(400, 'Unsupported callback signature');
            }
            try {
                const buffer = Buffer.from(data.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
                if (buffer.length <= 28) throw new Error('Invalid encrypted payload');
                const key = Buffer.alloc(32);
                Buffer.from(SIGN_PASSWORD, 'utf8').copy(key);
                const decipher = crypto.createDecipheriv('aes-256-gcm', key, buffer.subarray(0, 12));
                decipher.setAuthTag(buffer.subarray(buffer.length - 16));
                const plaintext = Buffer.concat([
                    decipher.update(buffer.subarray(12, buffer.length - 16)), decipher.final()
                ]).toString('utf8');
                params = new URLSearchParams(plaintext);
            } catch { throw new CallbackError(400, 'Decryption failed'); }
        }

        const field = (name: string): string => {
            const values = params.getAll(name);
            if (values.length !== 1 || !values[0]) throw new CallbackError(400, 'Missing or duplicate callback field');
            return values[0];
        };
        const projectId = field('projectid');
        const orderId = field('orderid');
        orderReference = JSON.stringify(orderId);
        const status = field('status');
        const test = field('test');
        const requestedAmount = field('amount');
        const requestedCurrency = field('currency');
        if (projectId !== PROJECT_ID) throw new CallbackError(400, 'Project mismatch');
        if (!['0', '1'].includes(test) || test !== TEST_MODE) throw new CallbackError(400, 'Payment mode mismatch');
        if (!['0', '1', '2', '3', '4'].includes(status)) throw new CallbackError(400, 'Unknown payment status');
        if (!/^\d+$/.test(requestedAmount) || !/^[A-Z]{3}$/.test(requestedCurrency)) {
            throw new CallbackError(400, 'Invalid payment amount or currency');
        }
        // Paysera supplies payamount/paycurrency when the paid amount is represented separately.
        const hasPaidAmount = params.has('payamount') || params.has('paycurrency');
        const amountText = hasPaidAmount ? field('payamount') : requestedAmount;
        const currency = hasPaidAmount ? field('paycurrency') : requestedCurrency;
        const amount = Number(amountText);
        if (!/^\d+$/.test(amountText) || !Number.isSafeInteger(amount) || !/^[A-Z]{3}$/.test(currency)) {
            throw new CallbackError(400, 'Invalid payment amount or currency');
        }

        session = await mongoose.startSession();
        const activeSession = session;
        const outcome = await session.withTransaction(async () => {
            const transaction = await Transaction.findOne({ orderId }).session(activeSession);
            if (!transaction) throw new CallbackError(404, 'Order not found');
            if (amount !== transaction.totalAmountCents) throw new CallbackError(400, 'Amount mismatch');
            if (currency !== transaction.currency) throw new CallbackError(400, 'Currency mismatch');
            if (transaction.isTest !== (test === '1')) throw new CallbackError(400, 'Order payment mode mismatch');

            // 0/2 are unpaid/pending. 4 requires manual confirmation of beneficiary funds.
            // Never fail an order or release its seats just because one of these is repeated.
            if (status === '4') logToFile(`[CALLBACK] Order ${orderReference}: beneficiary funds require manual confirmation.`);
            if (status === '0' || status === '2' || status === '4' || transaction.status === 'SUCCESS') return null;

            // Paysera documents status 3 as a successful additional-information notification.
            const event = await Event.findById(transaction.eventId).session(activeSession);
            if (!event) throw new CallbackError(409, 'Event missing; manual reconciliation required');
            if (transaction.status !== 'PENDING') {
                // Expiry already returned the reservation. Reacquire it atomically before issuing tickets.
                if (event.seats !== null) {
                    const reserved = await Event.updateOne(
                        { _id: event._id, seats: { $gte: transaction.quantity } },
                        { $inc: { seats: -transaction.quantity } },
                        { session: activeSession }
                    );
                    if (reserved.modifiedCount !== 1) {
                        throw new CallbackError(409, 'Late payment has no seats; manual reconciliation required');
                    }
                }
            }

            const guests = [...transaction.guests];
            const claimed = await Transaction.findOneAndUpdate(
                { _id: transaction._id, status: transaction.status },
                { $set: {
                    status: 'SUCCESS', guests: [],
                    transactionId: params.get('paytext') || '', paymentMethod: params.get('payment') || ''
                } },
                { new: true, session: activeSession }
            );
            if (!claimed) throw new CallbackError(409, 'Order changed; retry callback');
            const expiresAt = new Date(new Date(event.date).getTime() + 24 * 60 * 60 * 1000);
            const tickets: any[] = [];
            for (let i = 0; i < claimed.quantity; i++) {
                const guest = i > 0 ? guests[i - 1] : undefined;
                const holderName = guest ? `${guest.firstName} ${guest.lastName}`.trim() : claimed.buyerName;
                tickets.push({
                    ticketId: `${claimed.orderId}-${i}`, transactionId: claimed._id, eventId: event._id,
                    eventTitle: event.title, buyerName: claimed.buyerName, buyerEmail: claimed.buyerEmail,
                    holderName: holderName || 'Неизвестен гост', status: 'VALID', expiresAt
                });
            }
            await Ticket.insertMany(tickets, { session: activeSession });
            return { transaction: claimed, event, tickets };
        });
        if (outcome) {
            logToFile(`[SUCCESS] Order ${orderId}: committed once with ${outcome.tickets.length} tickets.`);
            void sendTicketEmail(outcome.transaction, outcome.event, outcome.tickets);
        }
        return res.type('text/plain').send('OK');
    } catch (error: any) {
        const httpStatus = error instanceof CallbackError ? error.httpStatus : 500;
        logToFile(`[CALLBACK] Order ${orderReference}, HTTP ${httpStatus}: ${error instanceof CallbackError ? error.message : 'database processing error'}`);
        return res.status(httpStatus).send(error instanceof CallbackError ? error.message : 'Callback processing failed');
    } finally {
        await session?.endSession();
    }
});


router.get('/accept', (req, res) => {
    const { HOST } = getEnvVars();
    res.redirect(`${HOST}/payment/success`);
});

router.get('/cancel', (req, res) => {
    const { HOST } = getEnvVars();
    res.redirect(`${HOST}/payment/cancel`);
});

// 🔥 ГЛОБАЛЕН АНАЛИЗ (С ВРЕМЕВИ ФИЛТРИ, СЧЕТОВОДНИ СУМИ И ДЕТАЙЛЕН ЖУРНАЛ) 🔥
router.get('/analytics/global', isAdmin, async (req: Request, res: Response) => {
    try {
        const period = req.query.period as string;
        let dateFilter = {};

        // Филтриране по време
        if (period && period !== 'all') {
            const now = new Date();
            if (period === '1w') now.setDate(now.getDate() - 7);
            else if (period === '1m') now.setMonth(now.getMonth() - 1);
            else if (period === '3m') now.setMonth(now.getMonth() - 3);
            else if (period === '6m') now.setMonth(now.getMonth() - 6);
            else if (period === '1y') now.setFullYear(now.getFullYear() - 1);
            
            dateFilter = { createdAt: { $gte: now } };
        }

        // Търсим само успешните плащания в избрания период (сортирани от най-новите към най-старите)
        const transactions = await Transaction.find({ status: 'SUCCESS', ...dateFilter }).sort({ createdAt: -1 });

        const totalRevenue = transactions.reduce((sum, t: any) => sum + (t.totalAmountCents / 100), 0);
        const totalTickets = transactions.reduce((sum, t: any) => sum + t.quantity, 0);

        const monthlyData: Record<string, { month: string, revenue: number, ticketsSold: number }> = {};
        
        // Ако периодът е 1 седмица, групираме по дни, иначе по месеци
        if (period === '1w') {
            const days = ["Нед", "Пон", "Вто", "Сря", "Чет", "Пет", "Съб"];
            transactions.forEach((t: any) => {
                const date = new Date(t.createdAt);
                const dayName = `${days[date.getDay()]} (${date.getDate()})`;
                if (!monthlyData[dayName]) {
                    monthlyData[dayName] = { month: dayName, revenue: 0, ticketsSold: 0 };
                }
                monthlyData[dayName].revenue += (t.totalAmountCents / 100);
                monthlyData[dayName].ticketsSold += t.quantity;
            });
        } else {
            const months = ["Яну", "Фев", "Мар", "Апр", "Май", "Юни", "Юли", "Авг", "Сеп", "Окт", "Ное", "Дек"];
            transactions.forEach((t: any) => {
                const date = new Date(t.createdAt);
                const monthName = months[date.getMonth()];
                if (!monthlyData[monthName]) {
                    monthlyData[monthName] = { month: monthName, revenue: 0, ticketsSold: 0 };
                }
                monthlyData[monthName].revenue += (t.totalAmountCents / 100);
                monthlyData[monthName].ticketsSold += t.quantity;
            });
        }

        const eventData: Record<string, { _id: string, title: string, revenue: number, soldCount: number }> = {};
        transactions.forEach((t: any) => {
            if (!eventData[t.eventTitle]) {
                eventData[t.eventTitle] = { _id: t._id.toString(), title: t.eventTitle, revenue: 0, soldCount: 0 };
            }
            eventData[t.eventTitle].revenue += (t.totalAmountCents / 100);
            eventData[t.eventTitle].soldCount += t.quantity;
        });

        // Подготвяме детайлния журнал за счетоводството
        const detailedTransactions = transactions.map((t: any) => ({
            _id: t._id.toString(),
            orderId: t.orderId,
            buyerName: t.buyerName,
            buyerEmail: t.buyerEmail,
            eventTitle: t.eventTitle,
            quantity: t.quantity,
            totalAmountEUR: (t.totalAmountCents / 100),
            createdAt: t.createdAt
        }));

        res.json({
            totalRevenue,
            totalTickets,
            monthlyBreakdown: Object.values(monthlyData),
            topEvents: Object.values(eventData).sort((a, b) => b.revenue - a.revenue).slice(0, 10),
            detailedTransactions // 🔥 ПРАЩАМЕ ДЕТАЙЛНИЯ ЖУРНАЛ КЪМ ФРОНТЕНДА
        });
    } catch (err) {
        res.status(500).json({ message: "Грешка при изчисляване на анализите" });
    }
});

// 🔥 ПРОМЯНА: РЪЧНО ЧЕКИРАНЕ/ОТПИСВАНЕ
// Вече търси в модела Ticket, а не в Transaction!
router.patch('/tickets/:id/toggle-checkin', isAdmin, async (req: Request, res: Response) => {
    try {
        const ticket = await Ticket.findById(req.params.id);
        if (!ticket) return res.status(404).json({ message: 'Билетът не е намерен' });

        ticket.status = ticket.status === 'USED' ? 'VALID' : 'USED';
        ticket.usedAt = ticket.status === 'USED' ? new Date() : undefined;
        await ticket.save();

        res.json({ success: true, isCheckedIn: ticket.status === 'USED' });
    } catch (err) {
        res.status(500).json({ message: 'Грешка при промяна на статуса' });
    }
});

router.get('/', isAdmin, async (req: Request, res: Response) => {
    try {
        const transactions = await Transaction.find().sort({ createdAt: -1 });
        res.json(transactions);
    } catch (err: any) { res.status(500).json({ message: 'Error' }); }
});

// 🔥 ПРОМЯНА: МАРШРУТ ЗА ВАЛИДИРАНЕ НА БИЛЕТИТЕ НА ВХОДА
router.post('/validate', isAdmin, async (req: Request, res: Response) => {
    try {
        // orderId тук е пълният код на билета от QR-а (напр. "65f1...-1")
        const { orderId: scannedTicketId } = req.body;
        
        if (!scannedTicketId) {
            return res.status(400).json({ success: false, message: 'Липсва код на билета.' });
        }

        // Търсим конкретния индивидуален билет
        const ticket = await Ticket.findOne({ ticketId: scannedTicketId });

        // Ако билетът не съществува в новата колекция Ticket
        if (!ticket) {
            const baseOrderId = scannedTicketId.split('-')[0];
            const existingTx = await Transaction.findOne({ orderId: baseOrderId });
            
            if (!existingTx) {
                return res.status(404).json({ success: false, message: 'НЕВАЛИДЕН БИЛЕТ: Поръчка с този код не съществува!' });
            }

            if (existingTx.status !== 'SUCCESS') {
                return res.status(400).json({ success: false, message: `НЕВАЛИДЕН БИЛЕТ: Плащането е със статус ${existingTx.status}.` });
            }

            return res.status(404).json({ success: false, message: 'НЕВАЛИДЕН БИЛЕТ: Конкретният билет не е намерен!' });
        }

        // Проверяваме статуса на билета
        if (ticket.status === 'USED') {
            const timeUsed = ticket.usedAt 
                ? new Date(ticket.usedAt).toLocaleString('bg-BG', { timeZone: 'Europe/Sofia' }) 
                : 'неизвестно време';
            return res.status(400).json({ success: false, message: `ВЕЧЕ ИЗПОЛЗВАН! Този билет е чекиран на ${timeUsed}.` });
        }
        
        if (ticket.status === 'CANCELLED') {
            return res.status(400).json({ success: false, message: `НЕВАЛИДЕН БИЛЕТ: Този билет е бил анулиран!` });
        }

        // Ако всичко е наред - маркираме го като ИЗПОЛЗВАН
        ticket.status = 'USED';
        ticket.usedAt = new Date();
        await ticket.save();

        // Извличаме колко билета от тази поръчка вече са влезли, за да го покажем на админа
        const allTicketsFromOrder = await Ticket.find({ transactionId: ticket.transactionId });
        const usedCount = allTicketsFromOrder.filter(t => t.status === 'USED').length;

        return res.json({ 
            success: true, 
            message: `ВАЛИДЕН БИЛЕТ! (${usedCount} от ${allTicketsFromOrder.length} влезли)`,
            data: {
                buyerName: ticket.holderName, // 🔥 На скенера изписва реалното име на приносителя!
                quantity: allTicketsFromOrder.length, 
                eventTitle: ticket.eventTitle
            }
        });

    } catch (error: any) {
        console.error('[ERROR] Грешка при валидация на билет:', error);
        res.status(500).json({ success: false, message: 'Сървърна грешка при валидацията.' });
    }
});

// Keep the original five-minute schedule; the shared conditional expiry prevents double refunds.
setInterval(async () => {
    try {
        await expirePendingReservations(new Date(Date.now() - 15 * 60 * 1000), 'FAILED');
    } catch {
        console.error('Pending reservation cleanup failed.');
    }
}, 5 * 60 * 1000);

export default router;
