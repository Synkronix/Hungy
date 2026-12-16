const { sequelize, User, Ingredient, Recipe } = require('./models');
const bcrypt = require('bcryptjs');

async function seed() {
    await sequelize.sync({ force: true });
    console.log("Database synced and tables dropped.");

    const hashed = await bcrypt.hash('password123', 10);
    await User.bulkCreate([
        { nama: 'Admin', email: 'admin@hungy.com', password: hashed, role: 'admin' },
        { nama: 'Budi', email: 'budi@gmail.com', password: hashed, role: 'user', limit_budget_harian: 50000 }
    ]);
    
    await Ingredient.bulkCreate([
        { nama_bahan: 'Nasi Putih', kalori_per_gram: 1.3, harga_per_gram: 10 },
        { nama_bahan: 'Dada Ayam', kalori_per_gram: 1.65, harga_per_gram: 50 }
    ]);

    await Recipe.create({
        nama_resep: 'Nasi Ayam',
        total_kalori: 500,
        estimasi_biaya: 15000,
        langkah_memasak: 'Masak nasi, goreng ayam.'
    });

    console.log("Seed complete.");
    process.exit();
}

seed();
