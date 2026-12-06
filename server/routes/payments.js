"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// server/routes/payments.ts
const express_1 = __importDefault(require("express"));
const crypto_1 = __importDefault(require("crypto"));
const node_fetch_1 = __importDefault(require("node-fetch")); // ако използваш Node 18+, можеш да махнеш и да ползваш глобалния fetch
const router = express_1.default.Router();
// Retain the legacy demonstration locally; only /api/transactions is the
// production Paysera integration. Never expose the demo callback relay publicly.
router.use((_req, res, next) => {
    if (process.env.NODE_ENV === "production")
        return res.sendStatus(404);
    next();
});
const PROJECT_ID = process.env.PAYSERA_PROJECT_ID || "12345";
const SIGN_PASSWORD = process.env.PAYSERA_SIGN_PASSWORD || "testpassword";
const USE_MOCK = (process.env.USE_PAYSERA_MOCK || "true").toLowerCase() === "true";
const PAYSERA_REAL_URL = "https://www.paysera.com/pay/"; // не се ползва при mock
function md5Sign(dataString) {
    return crypto_1.default.createHash("md5").update(dataString + SIGN_PASSWORD).digest("hex");
}
router.post("/create", (req, res) => {
    try {
        const { amount = 0, currency = "EUR", buyerName, buyerEmail, orderId: providedOrderId } = req.body;
        const orderid = providedOrderId ? String(providedOrderId) : Date.now().toString();
        // amount се очаква в стотинки (или ако подавате 500 -> ще бъде 500)
        const amountInCents = Math.round(Number(amount));
        const accepturl = process.env.PAYSERA_ACCEPT_URL || "http://localhost:5173/checkout/success";
        const cancelurl = process.env.PAYSERA_CANCEL_URL || "http://localhost:5173/checkout/cancel";
        const callbackurl = process.env.PAYSERA_CALLBACK_URL || "http://localhost:5000/payments/callback";
        const dataObj = {
            projectid: PROJECT_ID,
            orderid,
            amount: String(amountInCents),
            currency,
            accepturl,
            cancelurl,
            callbackurl,
        };
        if (USE_MOCK) {
            const dataString = Object.values(dataObj).join("|");
            const sign = md5Sign(dataString);
            const params = new URLSearchParams({ ...dataObj, sign }).toString();
            const mockUrl = `http://localhost:${process.env.PORT || 5000}/payments/mock?${params}`;
            return res.json({ payseraUrl: mockUrl, mock: true });
        }
        // реален режим (когато някога сложиш истински creds)
        const dataString = Object.values(dataObj).join("|");
        const sign = md5Sign(dataString);
        const params = new URLSearchParams({ ...dataObj, sign }).toString();
        const payseraUrl = `${PAYSERA_REAL_URL}?${params}`;
        return res.json({ payseraUrl, mock: false });
    }
    catch (err) {
        console.error("Error in /payments/create:", err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.get("/mock", (req, res) => {
    const { projectid, orderid, amount, currency, accepturl, cancelurl, callbackurl, sign } = req.query;
    const html = `
  <!doctype html>
  <html>
    <head>
      <meta charset="utf-8"/>
      <title>Mock Paysera Checkout</title>
      <meta name="viewport" content="width=device-width,initial-scale=1">
      <style>
        body { font-family: Arial, Helvetica, sans-serif; background:#f3f6fb; display:flex; align-items:center; justify-content:center; height:100vh; margin:0; }
        .card { background:white; padding:28px; border-radius:12px; box-shadow:0 8px 30px rgba(20,30,60,0.12); width:380px; }
        h2 { margin:0 0 8px 0; color:#0b3b5c; }
        p { color:#334155; margin:6px 0 16px 0; }
        .amount { font-size:24px; font-weight:700; color:#0b3b5c; margin-bottom: 18px; }
        .btn { display:inline-block; padding:12px 18px; border-radius:8px; text-decoration:none; font-weight:700; cursor:pointer; }
        .confirm { background:#30e8b0; color:#075994; border:none; margin-right:8px; }
        .cancel { background:#ef4444; color:white; border:none; }
        .small { font-size:12px; color:#64748b; margin-top:12px; }
      </style>
    </head>
    <body>
      <div class="card">
        <h2>Paysera (Mock)</h2>
        <p>Проект: <strong>${projectid || "demo"}</strong></p>
        <div class="amount">Сума: <strong>${amount || "0"} ${currency || ""}</strong></div>
        <form method="POST" action="/payments/mock/confirm">
          <input type="hidden" name="projectid" value="${projectid || ""}" />
          <input type="hidden" name="orderid" value="${orderid || ""}" />
          <input type="hidden" name="amount" value="${amount || ""}" />
          <input type="hidden" name="currency" value="${currency || ""}" />
          <input type="hidden" name="accepturl" value="${encodeURI(String(accepturl || ""))}" />
          <input type="hidden" name="cancelurl" value="${encodeURI(String(cancelurl || ""))}" />
          <input type="hidden" name="callbackurl" value="${encodeURI(String(callbackurl || ""))}" />
          <input type="hidden" name="sign" value="${sign || ""}" />
          <button class="btn confirm" name="action" value="confirm" formaction="/payments/mock/confirm">Потвърди плащане</button>
          <button class="btn cancel" name="action" value="cancel" formaction="/payments/mock/cancel">Откажи</button>
        </form>
        <div class="small">Локален mock за демонстрация. След потвърждение ще бъде извикан callback към сървъра и ще бъдете пренасочени към accepturl.</div>
      </div>
    </body>
  </html>
  `;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(html);
});
router.post("/mock/confirm", express_1.default.urlencoded({ extended: true }), async (req, res) => {
    try {
        const { projectid, orderid, amount, currency, accepturl, cancelurl, callbackurl } = req.body;
        const callbackPayload = {
            projectid,
            orderid,
            amount,
            currency,
            status: "1",
            message: "Mock payment successful",
        };
        try {
            await (0, node_fetch_1.default)(String(callbackurl), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(callbackPayload),
            });
            console.log("Mock callback POST sent to", callbackurl, "payload:", callbackPayload);
        }
        catch (err) {
            console.warn("Failed to POST mock callback to callbackurl:", callbackurl, err);
        }
        return res.redirect(String(accepturl || "/"));
    }
    catch (err) {
        console.error("Error in /payments/mock/confirm:", err);
        return res.status(500).send("Mock confirm error");
    }
});
router.post("/mock/cancel", express_1.default.urlencoded({ extended: true }), (req, res) => {
    const { accepturl, cancelurl } = req.body;
    return res.redirect(String(cancelurl || "/"));
});
router.post("/callback", express_1.default.json(), (req, res) => {
    console.log("📨 Payment callback received:", req.body);
    res.send("OK");
});
exports.default = router;
