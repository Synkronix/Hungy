const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Recipe = sequelize.define('Recipe', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nama_resep: { type: DataTypes.STRING(150), allowNull: false },
    deskripsi: { type: DataTypes.TEXT, allowNull: true },
    total_kalori: { type: DataTypes.DECIMAL(8, 2), allowNull: false },
    protein: { type: DataTypes.DECIMAL(8, 2), defaultValue: 0 },
    karbohidrat: { type: DataTypes.DECIMAL(8, 2), defaultValue: 0 },
    lemak: { type: DataTypes.DECIMAL(8, 2), defaultValue: 0 },
    estimasi_biaya: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    langkah_memasak: { type: DataTypes.TEXT, allowNull: false }
}, { tableName: 'recipes', timestamps: false });

module.exports = Recipe;