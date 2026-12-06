"use strict";
// server/createAdmins.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createInitialAdmins = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const User_1 = __importDefault(require("./models/User"));
dotenv_1.default.config();
// ЕКСПОРТИРАМЕ ФУНКЦИЯТА, КОЯТО ЩЕ БЪДЕ ИЗВИКАНА ОТ server.ts
const createInitialAdmins = async () => {
    // Взимаме списъците от променливите на средата
    const INIT_USERNAMES_STRING = process.env.INITIAL_ADMIN_USERNAMES;
    const INIT_PASSWORDS_STRING = process.env.INITIAL_ADMIN_PASSWORDS;
    const INIT_FULLNAMES_STRING = process.env.INITIAL_ADMIN_FULLNAMES;
    try {
        // Проверка дали всички критични данни са налични
        if (!INIT_USERNAMES_STRING || !INIT_PASSWORDS_STRING || !INIT_FULLNAMES_STRING) {
            console.error("FATAL: Please set all admin initialization variables (usernames, passwords, and fullnames) in your .env file, separated by commas.");
            return;
        }
        // Разделяме стринговете на масиви и премахваме whitespace
        const usernames = INIT_USERNAMES_STRING.split(',').map(s => s.trim());
        const passwords = INIT_PASSWORDS_STRING.split(',').map(s => s.trim());
        const fullnames = INIT_FULLNAMES_STRING.split(',').map(s => s.trim());
        // Проверка за съответствие на броя на елементите
        if (usernames.length !== passwords.length || usernames.length !== fullnames.length || usernames.length === 0) {
            console.error("FATAL: Mismatch between number of usernames, passwords, and fullnames, or lists are empty.");
            return;
        }
        console.log("Starting admin creation check...");
        // Итерираме през всеки администраторски акаунт
        for (let i = 0; i < usernames.length; i++) {
            const username = usernames[i];
            const password = passwords[i]; // Чиста парола, която ще бъде хеширана веднъж
            const fullName = fullnames[i];
            const existing = await User_1.default.findOne({ username });
            if (!existing) {
                // КОРЕКЦИЯ: ПРЕМАХВАМЕ РЪЧНОТО ХЕШИРАНЕ.
                // Не правим: const salt = await bcrypt.genSalt(10);
                // Не правим: const hashedPassword = await bcrypt.hash(password, salt);
                // ИЗПОЛЗВАМЕ User.create()
                // Това изпраща чистата парола, която ще бъде хеширана ТОЧНО ЕДИН ПЪТ
                // от UserSchema.pre('save') в модела.
                await User_1.default.create({
                    username: username,
                    password: password, // ИЗПРАЩАМЕ НЕХЕШИРАНА ПАРОЛА
                    isAdmin: true,
                    fullName: fullName
                });
                console.log(`Admin ${username} created successfully with name ${fullName}.`);
            }
            else {
                // Добра практика: Проверяваме дали името трябва да се актуализира
                if (existing.fullName !== fullName) {
                    await User_1.default.updateOne({ username }, { fullName });
                    console.log(`Admin ${username} already exists. Full name updated to ${fullName}.`);
                }
                else {
                    console.log(`Admin ${username} already exists.`);
                }
            }
        }
        console.log("Admin creation process finished.");
    }
    catch (err) {
        console.error("Error during admin creation/update:", err);
    }
};
exports.createInitialAdmins = createInitialAdmins;
