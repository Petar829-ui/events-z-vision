"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// server/seed.ts
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const Post_1 = __importDefault(require("./models/Post")); // увери се, че моделът е правилен
dotenv_1.default.config();
const blogPosts = [
    {
        title: '10 тенденции в организацията на корпоративни събития за 2025',
        excerpt: 'Открийте най-новите тенденции в корпоративните събития и как да ги приложите във вашата компания...',
        author: 'Мария Петрова',
        date: new Date('2025-01-15'),
        category: 'Корпоративни събития',
        image: 'https://images.pexels.com/photos/1190298/pexels-photo-1190298.jpeg?auto=compress&cs=tinysrgb&w=800',
        readTime: '5 мин четене'
    },
    {
        title: 'Как да организирате незабравим тиймбилдинг с ограничен бюджет',
        excerpt: 'Практични съвети за организиране на ефективни тиймбилдинг активности без да разбивате банката...',
        author: 'Георги Иванов',
        date: new Date('2025-01-12'),
        category: 'Тиймбилдинг',
        image: 'https://images.pexels.com/photos/3184298/pexels-photo-3184298.jpeg?auto=compress&cs=tinysrgb&w=800',
        readTime: '7 мин четене'
    },
    {
        title: 'Планиране на сватба: Пълен наръчник за бъдещите младоженци',
        excerpt: 'Всичко, което трябва да знаете за планирането на перфектната сватба - от избор на място до последните детайли...',
        author: 'Елена Стоянова',
        date: new Date('2025-01-08'),
        category: 'Сватби',
        image: 'https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg?auto=compress&cs=tinysrgb&w=800',
        readTime: '10 мин четене'
    },
    {
        title: 'Психологията на цветовете в декорацията на събития',
        excerpt: 'Как различните цветове влияят на настроението на гостите и как да ги използвате ефективно...',
        author: 'Мария Петрова',
        date: new Date('2025-01-05'),
        category: 'Декорация',
        image: 'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=800',
        readTime: '6 мин четене'
    },
    {
        title: 'Дигитални технологии в съвременните събития',
        excerpt: 'Как VR, AR и други технологии променят начина, по който преживяваме событията...',
        author: 'Димитър Николов',
        date: new Date('2025-01-02'),
        category: 'Технологии',
        image: 'https://images.pexels.com/photos/3183197/pexels-photo-3183197.jpeg?auto=compress&cs=tinysrgb&w=800',
        readTime: '8 мин четене'
    },
    {
        title: 'Устойчивост в организацията на събития - защо е важна',
        excerpt: 'Как да направите вашето събитие по-екологично без да компромисирате качеството...',
        author: 'Елена Стоянова',
        date: new Date('2024-12-29'),
        category: 'Устойчивост',
        image: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=800',
        readTime: '6 мин четене'
    }
];
async function seed() {
    await mongoose_1.default.connect(process.env.MONGO_URI || "");
    console.log("Connected to MongoDB");
    // Изчистване на съществуващите блогове
    await Post_1.default.deleteMany({});
    console.log("Existing posts cleared");
    // Вмъкване на новите блогове
    await Post_1.default.insertMany(blogPosts);
    console.log("Seed completed successfully");
    process.exit(0);
}
seed().catch(err => console.error(err));
