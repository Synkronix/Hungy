const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nama: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    password: { type: DataTypes.STRING(255), allowNull: false },
    role: { type: DataTypes.ENUM('user', 'admin'), defaultValue: 'user' },
    reset_token: { type: DataTypes.STRING(255), allowNull: true },
    reset_token_expiry: { type: DataTypes.DATE, allowNull: true },
    berat_badan: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
    tinggi_badan: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
    usia: { type: DataTypes.INTEGER, allowNull: true },
    jenis_kelamin: { type: DataTypes.ENUM('Laki-laki', 'Perempuan'), allowNull: true },
    tingkat_aktivitas: { type: DataTypes.DECIMAL(4, 2), allowNull: true },
    bmi: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
    bmr: { type: DataTypes.DECIMAL(7, 2), allowNull: true },
    tdee: { type: DataTypes.DECIMAL(7, 2), allowNull: true },
    limit_budget_harian: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 }
}, { tableName: 'users' });

module.exports = User;