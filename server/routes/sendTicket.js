"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendTicketEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const qrcode_1 = __importDefault(require("qrcode"));
const pdfkit_1 = __importDefault(require("pdfkit"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs")); // ВАЖНО: Добавено, за да проверява дали съществува логото
const Ticket_1 = __importDefault(require("../models/Ticket"));
// ТВОЯТ ОРИГИНАЛЕН PDF ГЕНЕРАТОР (НЕ Е ИЗТРИТ НИТО РЕД!)
const generatePdfTicket = async (transaction, event, ticketIndex, uniqueTicketId, holderName) => {
    return new Promise(async (resolve, reject) => {
        try {
            const doc = new pdfkit_1.default({ size: 'A4', margin: 50 });
            const buffers = [];
            doc.on('data', buffers.push.bind(buffers));
            doc.on('end', () => resolve(Buffer.concat(buffers)));
            // ВАЖНО: НАМИРАМЕ ПЪТЯ ДО ШРИФТА С КИРИЛИЦА
            // Излизаме от папка 'routes' (..) и влизаме в папка 'fonts'
            const fontPath = path_1.default.join(__dirname, '../fonts/Roboto-Regular.ttf');
            // 1. Генерираме QR код
            const qrBuffer = await qrcode_1.default.toBuffer(uniqueTicketId, {
                color: { dark: '#000000', light: '#ffffff' },
                width: 170, // Малко по-малък, за да стои елегантно
                margin: 1
            });
            // 2. РИСУВАМЕ ПО-КРАСИВ ДИЗАЙН НА БИЛЕТА
            // Външна рамка със заоблени ъгли
            doc.roundedRect(30, 30, 535, 250, 10).stroke('#cccccc');
            // Хедър (тъмносин фон в горната част)
            doc.roundedRect(30, 30, 535, 45, 10).fill('#075994');
            // Покриваме долните заоблени ъгли на хедъра с прав правоъгълник, за да се слее надолу
            doc.rect(30, 60, 535, 15).fill('#075994');
            // Пунктирана линия за отделяне на QR кода
            doc.moveTo(370, 75).lineTo(370, 280).dash(5, { space: 5 }).stroke('#eeeeee');
            doc.undash(); // Връщаме нормалната линия за бъдещи чертания
            // 🔥 ВАЖНО: ЗАДАВАМЕ ШРИФТА ПРЕДИ ДА ПИШЕМ ТЕКСТ!
            doc.font(fontPath);
            // Заглавие (Бял текст върху синия хедър)
            doc.fontSize(18).fillColor('#ffffff').text('Events Z Vision', 50, 42, { characterSpacing: 2 });
            // 🔥 НОВО: ЛОГОТО ГОРЕ ВДЯСНО (ЗАДЪЛЖИТЕЛНО ТРЯБВА ДА Е .PNG ФОРМАТ!)
            // Проверяваме дали файлът съществува, за да не крашне PDF-а, ако липсва
            const logoPath = path_1.default.join(__dirname, '../../public/images/main/Events Z visioN logo1.png');
            if (fs_1.default.existsSync(logoPath)) {
                // Позиционираме го в дясната част на синята лента (X=430, Y=38)
                doc.image(logoPath, 430, 38, { height: 28 });
            }
            // 🔥 ПРОМЯНА: Големият текст вече е ИМЕТО НА ГОСТА (вместо името на събитието)
            doc.fontSize(20).fillColor('#1a1a1a').text(holderName, 50, 95, { width: 300 });
            // Детайли за събитието
            const eventDate = new Date(event.date).toLocaleDateString('bg-BG');
            doc.fontSize(12).fillColor('#444444')
                .text(`Дата: ${eventDate} ${event.time ? `| Час: ${event.time}` : ''}`, 50, 145);
            doc.text(`Локация: ${event.venue || 'Ще бъде обявена допълнително'}`, 50, 165, { width: 300 });
            // Линия разделител за данните на купувача
            doc.moveTo(50, 195).lineTo(340, 195).stroke('#f0f0f0');
            // Данни за поръчката
            doc.fontSize(10).fillColor('#888888').text(`Номер на поръчка: ${transaction.orderId}`, 50, 210);
            doc.fillColor('#075994').text(`Билет №: ${ticketIndex + 1} от ${transaction.quantity}`, 50, 225);
            // 🔥 ПРОМЯНА: Имейлът на купувача и името на събитието отдолу (еднакъв шрифт)
            doc.fillColor('#888888').text(`Купувач: ${transaction.buyerEmail}`, 50, 240);
            doc.text(`Събитие: ${event.title}`, 50, 255, { width: 310 });
            // Слагаме QR кода отдясно
            doc.image(qrBuffer, 385, 90, { width: 140 });
            // Инструкция под QR кода
            doc.fontSize(9).fillColor('#999999').text('Сканирай на входа', 385, 240, { width: 140, align: 'center' });
            doc.end();
        }
        catch (error) {
            console.error("Грешка при генериране на PDF (най-вероятно липсва шрифтът):", error);
            reject(error);
        }
    });
};
// 🔥 ЗАЩИТА: generatedTickets е опционален параметър. Така няма значение колко аргумента подаваш от transactions.ts!
const sendTicketEmail = async (transaction, event, generatedTickets) => {
    // Keep the original delivery implementation, but make outgoing email opt-in.
    // The restoration deployment explicitly requires EMAIL_SENDING_ENABLED=false.
    if (process.env.EMAIL_SENDING_ENABLED !== "true") {
        console.info("Ticket email delivery is disabled; no email was attempted.");
        return;
    }
    try {
        const attachments = [];
        // Ако не е подаден масивът, си го дърпаме сами от базата, за да сме сигурни, че имаме имената!
        const dbTickets = (!generatedTickets || generatedTickets.length === 0)
            ? await Ticket_1.default.find({ transactionId: transaction._id })
            : generatedTickets;
        // ГЕНЕРИРАНЕ НА ОТДЕЛНИ PDF БИЛЕТИ
        for (let i = 0; i < transaction.quantity; i++) {
            const uniqueTicketId = `${transaction.orderId}-${i}`;
            // Взимаме правилното име 
            const currentTicket = dbTickets.find((t) => t.ticketId === uniqueTicketId) || dbTickets[i];
            const holderName = currentTicket ? currentTicket.holderName : transaction.buyerName;
            const pdfBuffer = await generatePdfTicket(transaction, event, i, uniqueTicketId, holderName);
            attachments.push({
                filename: `Ticket_${transaction.orderId}_${i + 1}.pdf`,
                content: pdfBuffer,
                contentType: 'application/pdf'
            });
        }
        const transporter = nodemailer_1.default.createTransport({
            host: 'mail.eventszvision.bg',
            port: 587,
            secure: false,
            auth: {
                user: process.env.SMTP_USER || 'tickets@eventszvision.bg',
                pass: process.env.SMTP_PASS
            },
            tls: { rejectUnauthorized: false }
        });
        // Форматиране за имейла
        const eventDate = new Date(event.date).toLocaleDateString('bg-BG');
        // 🔥 ВЗИМАМЕ СУМИТЕ В ЕВРО (Без превалутиране)
        const totalAmountEUR = (transaction.totalAmountCents / 100).toFixed(2);
        const singlePriceEUR = ((transaction.totalAmountCents / 100) / transaction.quantity).toFixed(2);
        // 🔥 ЛИНК КЪМ GOOGLE MAPS (Взимаме въведения линк. Ако няма, търсим по името на мястото)
        const googleMapsLink = event.googleMapsLink || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.venue || '')}`;
        // 🔥 НОВИЯТ ПРОФЕСИОНАЛЕН ИМЕЙЛ ШАБЛОН
        const htmlTemplate = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
            <h1 style="font-size: 22px; margin-bottom: 5px;">Ticket(s) purchased successfully!</h1>
            <p style="font-size: 14px; margin-bottom: 20px;">The ticket(s) are attached to this email. Please download and save them before the event ends.</p>

            <h2 style="font-size: 20px; color: #075994; margin-bottom: 10px;">${event.title}</h2>
            <p style="margin: 5px 0;"><strong>Event date:</strong> ${eventDate}</p>
            <p style="margin: 5px 0;"><strong>Starts on:</strong> ${event.time || 'TBA'}</p>
            <p style="margin: 5px 0;"><strong>Location:</strong> <a href="${googleMapsLink}" target="_blank" style="color: #0066cc; font-weight: bold; text-decoration: underline;">${event.venue}</a></p>

            <p style="margin: 20px 0;">Your order ID: <strong>${transaction.orderId}</strong></p>

            <table style="width: 100%; border-collapse: collapse; margin-top: 10px; background: #f9f9f9;">
                <tr style="border-bottom: 1px solid #ddd;">
                    <th style="padding: 10px; text-align: left;">Ticket type</th>
                    <th style="padding: 10px; text-align: left;">Price</th>
                    <th style="padding: 10px; text-align: left;">Quantity</th>
                    <th style="padding: 10px; text-align: left;">Subtotal</th>
                </tr>
                <tr>
                    <td style="padding: 10px;">Билет за "${event.title}"</td>
                    <td style="padding: 10px;">€ ${singlePriceEUR}</td>
                    <td style="padding: 10px;">${transaction.quantity}</td>
                    <td style="padding: 10px;">€ ${totalAmountEUR}</td>
                </tr>
            </table>

            <div style="margin-top: 30px; border-top: 1px solid #ddd; padding-top: 15px; font-size: 13px;">
                <h3 style="font-size: 16px;">Have a nice event!</h3>
                <p>Would you like to contact the event organisers?</p>
                <p><strong>ЕВЕНТС ЗЕД ВИЖЪН ООД</strong></p>
                <p>ул. Любляна 47А, ет. 5, ап. 13, София 1619 | 208477984</p>
                <p><a href="mailto:contact@eventszvision.bg" style="color: #0066cc;">contact@eventszvision.bg</a></p>
            </div>
        </div>
        `;
        await transporter.sendMail({
            from: `"Z Experience" <${process.env.SMTP_USER || 'tickets@eventszvision.bg'}>`,
            to: transaction.buyerEmail,
            subject: `Ticket(s) for ${event.title}`,
            html: htmlTemplate,
            attachments: attachments
        });
        console.log(`[SUCCESS] Изпратени ${transaction.quantity} PDF билета до ${transaction.buyerEmail}`);
    }
    catch (error) {
        console.error(`[ERROR] Грешка при генериране/изпращане на билети:`, error);
    }
};
exports.sendTicketEmail = sendTicketEmail;
