const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const RecipeIngredient = sequelize.define('RecipeIngredient', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    recipe_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'recipes', key: 'id' }, onDelete: 'CASCADE' },
    ingredient_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'ingredients', key: 'id' }, onDelete: 'RESTRICT' },
    jumlah_gram: { type: DataTypes.DECIMAL(8, 2), allowNull: false }
}, { tableName: 'recipe_ingredients', timestamps: false });

module.exports = RecipeIngredient;