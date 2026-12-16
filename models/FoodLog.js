const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const FoodLog = sequelize.define('FoodLog', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
    recipe_id: { type: DataTypes.INTEGER, allowNull: true, references: { model: 'recipes', key: 'id' }, onDelete: 'SET NULL' },
    nama_makanan_custom: { type: DataTypes.STRING(150), allowNull: true },
    waktu_makan: { type: DataTypes.ENUM('Sarapan', 'Makan Siang', 'Makan Malam', 'Camilan'), allowNull: false },
    porsi: { type: DataTypes.DECIMAL(5, 2), defaultValue: 1 },
    total_kalori: { type: DataTypes.DECIMAL(8, 2), allowNull: false },
    tanggal: { type: DataTypes.DATEONLY, allowNull: false }
}, { tableName: 'food_logs', timestamps: false });

module.exports = FoodLog;