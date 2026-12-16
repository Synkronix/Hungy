const sequelize = require('../config/database');
const User = require('./User');
const Ingredient = require('./Ingredient');
const Recipe = require('./Recipe');
const RecipeIngredient = require('./RecipeIngredient');
const FoodLog = require('./FoodLog');
const Expense = require('./Expense');
const MealReminder = require('./MealReminder');

// Associations
Recipe.belongsToMany(Ingredient, { through: RecipeIngredient, foreignKey: 'recipe_id' });
Ingredient.belongsToMany(Recipe, { through: RecipeIngredient, foreignKey: 'ingredient_id' });

User.hasMany(FoodLog, { foreignKey: 'user_id', onDelete: 'CASCADE' });
FoodLog.belongsTo(User, { foreignKey: 'user_id' });
FoodLog.belongsTo(Recipe, { foreignKey: 'recipe_id' });

User.hasMany(Expense, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Expense.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(MealReminder, { foreignKey: 'user_id', onDelete: 'CASCADE' });
MealReminder.belongsTo(User, { foreignKey: 'user_id' });

module.exports = { sequelize, User, Ingredient, Recipe, RecipeIngredient, FoodLog, Expense, MealReminder };