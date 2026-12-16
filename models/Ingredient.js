const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Ingredient = sequelize.define('Ingredient', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nama_bahan: { type: DataTypes.STRING(100), allowNull: false },
    kategori: { type: DataTypes.STRING(50), allowNull: true },
    satuan: { type: DataTypes.STRING(20), defaultValue: 'gram' },
    kalori_per_gram: { type: DataTypes.DECIMAL(8, 4), allowNull: false },
    protein_per_gram: { type: DataTypes.DECIMAL(8, 4), defaultValue: 0 },
    karbo_per_gram: { type: DataTypes.DECIMAL(8, 4), defaultValue: 0 },
    lemak_per_gram: { type: DataTypes.DECIMAL(8, 4), defaultValue: 0 },
    harga_per_gram: { type: DataTypes.DECIMAL(10, 4), allowNull: false }
}, { tableName: 'ingredients', timestamps: false });

module.exports = Ingredient;