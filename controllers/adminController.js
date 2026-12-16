const { User, Recipe, Ingredient } = require('../models');

exports.getDashboard = async (req, res) => {
    const users = await User.count();
    const recipes = await Recipe.count();
    res.render('admin/dashboard', { users, recipes });
};

exports.getRecipes = async (req, res) => {
    const recipes = await Recipe.findAll();
    res.render('admin/recipes', { recipes: recipes.map(r => r.get({ plain: true })) });
};

exports.postRecipe = async (req, res) => {
    const { nama, desk, kal, prot, karb, lem, biaya, langkah } = req.body;
    await Recipe.create({ 
        nama_resep: nama, 
        deskripsi: desk, 
        total_kalori: kal, 
        protein: prot, 
        karbohidrat: karb, 
        lemak: lem, 
        estimasi_biaya: biaya, 
        langkah_memasak: langkah.split('\n').filter(l => l.trim()) 
    });
    res.redirect('/admin/recipes');
};

exports.getIngredients = async (req, res) => {
    const ingredients = await Ingredient.findAll();
    res.render('admin/ingredients', { ingredients: ingredients.map(i => i.get({ plain: true })) });
};

exports.postIngredient = async (req, res) => {
    await Ingredient.create(req.body);
    res.redirect('/admin/ingredients');
};

exports.getUsers = async (req, res) => {
    const users = await User.findAll();
    res.render('admin/users', { users: users.map(u => u.get({ plain: true })) });
};