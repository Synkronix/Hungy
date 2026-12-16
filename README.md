# HUNGY - Sistem Manajemen Gaya Hidup Sehat (MySQL + Sequelize)

Aplikasi web untuk pelacakan kalori, rekomendasi resep, dan budgeting harian dengan database MySQL relasional.

## Tech Stack
- **Backend**: Node.js, Express.js
- **Database**: MySQL dengan Sequelize ORM
- **Frontend**: EJS (Server-Side Rendering)
- **Session Store**: Express-Session dengan MySQL backend
- **Scheduler**: node-cron untuk Meal Reminder

## Setup & Instalasi

### 1. Database MySQL
```bash
# Gunakan MySQL Workbench atau command line
mysql -u root -p < database/schema.sql
```

### 2. Environment Variables
Copy `.env.example` ke `.env`:
```bash
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=hungy_db
SESSION_SECRET=supersecretkeyhungysql
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Seed Data (Opsional)
```bash
node seed.js
```

### 5. Run Application
```bash
npm start
```
Akses di `http://localhost:3000`

## Kredensial Default (Setelah Seed)
- **Admin**: admin@hungy.com / password123
- **User**: budi@gmail.com / password123

## Struktur Folder
```
Hungy-sql/
├── config/              # Database config
├── models/              # Sequelize models
├── controllers/         # Business logic
├── routes/              # Express routes
├── middleware/          # Auth middleware
├── views/               # EJS templates
├── public/              # Static assets
├── database/            # schema.sql
├── app.js              # Main application
├── seed.js             # Seed data
├── package.json
└── .env
```

## Fitur Utama
1. **Autentikasi & Manajemen Akun** - Register, Login, Reset Password
2. **Kalkulator Kalori** - BMI, BMR, TDEE
3. **Food Log Harian** - Catatan makanan, Kalori Intake
4. **Budgeting** - Tracking pengeluaran harian
5. **Rekomendasi Resep** - Filter berdasarkan sisa kalori & budget
6. **Meal Reminder** - Jadwal makan otomatis
7. **Admin Panel** - Manajemen resep, bahan, pengguna

## Database Schema
- **users**: Profil user, target kalori
- **recipes**: Master resep
- **ingredients**: Master bahan makanan
- **recipe_ingredients**: Pivot table (Many-to-Many)
- **food_logs**: Catatan makan harian
- **expenses**: Budgeting & pengeluaran
- **meal_reminders**: Jadwal makan
- **sessions**: Session store

## Migration dari MongoDB ke MySQL
Semua logika aplikasi tetap sama. Perubahan hanya pada layer database:
- Mongoose → Sequelize
- Document ID (_id) → Integer ID
- Populate → Include (JOIN)
- Aggregation → Sequelize.fn()

## Notes
- Semua views dan frontend tetap identik dengan versi MongoDB
- Palet warna: Royal Blue (#1E3A8A, #3B82F6)
- Database constraints enforced di SQL level
- Session store menggunakan tabel MySQL
