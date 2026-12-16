# Migration Guide: MongoDB → MySQL

## Ringkasan Perubahan

### 1. Dependencies
**Dihapus:**
- mongoose
- connect-mongo

**Ditambah:**
- sequelize
- mysql2
- express-session-sequelize

### 2. Struktur Model

#### MongoDB (Mongoose)
```javascript
const userSchema = new Schema({
    _id: ObjectId,
    nama: String,
    email: { type: String, unique: true },
    foodLogs: [{ type: Schema.Types.ObjectId, ref: 'FoodLog' }]
});
```

#### MySQL (Sequelize)
```javascript
const User = sequelize.define('User', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nama: DataTypes.STRING(100),
    email: { type: DataTypes.STRING(100), unique: true },
    // foodLogs dipanggil via association, bukan embedded
}, { tableName: 'users' });
```

### 3. Perubahan Query

| MongoDB | MySQL (Sequelize) |
|---------|-------------------|
| `User.findById(id)` | `User.findByPk(id)` |
| `User.create({})` | `User.create({})` |
| `User.updateOne({}, {})` | `User.update({}, { where: {} })` |
| `User.deleteOne({})` | `User.destroy({ where: {} })` |
| `Model.populate('ref')` | `Model.findAll({ include: Association })` |
| `db.collection.aggregate()` | `Sequelize.fn('SUM', ...)` |

### 4. Relasi Data

**MongoDB**: Array embedding & manual referencing
- `foodLogs` disimpan sebagai array di document user
- JOIN dilakukan di application layer

**MySQL**: Explicit Foreign Keys & Associations
- `food_logs.user_id` reference ke `users.id`
- Database enforce referential integrity
- JOIN dilakukan di SQL query layer (lebih cepat)

### 5. Data Types

| MongoDB | MySQL |
|---------|-------|
| ObjectId | INT (AUTO_INCREMENT) |
| String | VARCHAR(n) |
| Number | DECIMAL(p,s) |
| Boolean | BOOLEAN |
| Array | Separate table dengan FK |
| Date | DATE / DATETIME |

### 6. Session Store

**MongoDB**: connect-mongo → stored in MongoDB collection
**MySQL**: express-session-sequelize → stored in `sessions` table

### 7. Timestamps

**MongoDB**: Manual atau plugin mongoose-timestamps
**Sequelize**: Otomatis dengan `createdAt`, `updatedAt` (atau `created_at`, `updated_at` dengan underscore config)

## Migrasi Data (Jika Ada Data Existing)

```bash
# 1. Export data dari MongoDB
mongoexport --db hungy --collection users --out users.json

# 2. Transform JSON ke SQL INSERT
node scripts/transform.js users.json > insert_users.sql

# 3. Import ke MySQL
mysql -u root -p hungy_db < insert_users.sql
```

## Testing Migration

```bash
# 1. Setup database
mysql -u root -p < database/schema.sql

# 2. Seed data awal
npm run seed

# 3. Test app
npm start

# 4. Verifikasi di MySQL
mysql -u root -p
USE hungy_db;
SELECT * FROM users;
```

## Keuntungan MySQL vs MongoDB

✓ ACID Compliance - Transaksi 100% aman
✓ Referential Integrity - Tidak ada orphaned records
✓ Query Optimization - Indexes & execution plans lebih matang
✓ Cost Efficiency - MySQL lebih ringan untuk aplikasi kecil-menengah
✓ Standardisasi - SQL adalah standard industri

## Catatan Penting

1. **ID Field**: MongoDB `_id` → MySQL `id` (selalu update di views jika ada `item._id` menjadi `item.id`)
2. **Null Values**: MySQL lebih strict, pastikan nullable fields sudah ditandai
3. **Constraints**: Foreign keys di MySQL akan error jika violation (hati-hati saat delete)
4. **Performance**: Untuk data >1 juta rows, pertimbangkan indexing strategy
