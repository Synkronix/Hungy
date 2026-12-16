const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MealReminder = sequelize.define('MealReminder', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
    label_jadwal: { type: DataTypes.STRING(50), allowNull: false },
    jam: { type: DataTypes.STRING(5), allowNull: false },
    aktif: { type: DataTypes.BOOLEAN, defaultValue: true }
}, { tableName: 'meal_reminders', timestamps: false });

module.exports = MealReminder;