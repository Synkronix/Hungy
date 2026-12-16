const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Expense = sequelize.define('Expense', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
    tanggal: { type: DataTypes.DATEONLY, allowNull: false },
    keterangan: { type: DataTypes.STRING(255), allowNull: false },
    kategori: { type: DataTypes.STRING(50), allowNull: false },
    nominal: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    is_overbudget: { type: DataTypes.BOOLEAN, defaultValue: false }
}, { tableName: 'expenses', timestamps: false });

module.exports = Expense;