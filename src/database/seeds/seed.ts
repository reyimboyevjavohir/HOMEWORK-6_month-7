/**
 * Ma'lumotlar bazasiga test ma'lumotlarini kiritish
 * Ishga tushirish: npm run seed
 */
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';

dotenv.config();

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'article_db',
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  synchronize: true,
});

async function seed() {
  await AppDataSource.initialize();
  console.log('📦 Ma\'lumotlar bazasiga ulanildi');

  // Foydalanuvchi qo'shish
  const userRepo = AppDataSource.getRepository('users');
  const hashedPassword = await bcrypt.hash('Secret123!', 10);

  const user = userRepo.create({
    email: 'admin@test.com',
    password: hashedPassword,
    username: 'admin',
    isActive: true,
    otp: null,
  });

  await userRepo.save(user);
  console.log('✅ Test foydalanuvchi yaratildi: admin@test.com / Secret123!');

  // Teglar qo'shish
  const tagRepo = AppDataSource.getRepository('tags');
  const tags = [
    { name: 'NestJS', color: '#e0234e' },
    { name: 'TypeScript', color: '#3178c6' },
    { name: 'PostgreSQL', color: '#336791' },
    { name: 'TypeORM', color: '#fe0902' },
    { name: 'REST API', color: '#25a244' },
  ];

  const savedTags = await tagRepo.save(tags.map((t) => tagRepo.create(t)));
  console.log(`✅ ${savedTags.length} ta teg yaratildi`);

  // Maqola qo'shish
  const articleRepo = AppDataSource.getRepository('articles');
  const article = articleRepo.create({
    title: 'NestJS bilan REST API yaratish',
    content:
      'Bu maqolada NestJS frameworki yordamida to\'liq REST API yaratishni o\'rganamiz. ' +
      'JWT autentifikatsiya, fayl yuklash, Swagger hujjatlar va boshqalarni ko\'rib chiqamiz.',
    author: user,
    tags: savedTags.slice(0, 3),
  });

  await articleRepo.save(article);
  console.log('✅ Test maqola yaratildi');

  await AppDataSource.destroy();
  console.log('🎉 Seed muvaffaqiyatli yakunlandi!');
}

seed().catch((err) => {
  console.error('❌ Seed xatosi:', err);
  process.exit(1);
});
