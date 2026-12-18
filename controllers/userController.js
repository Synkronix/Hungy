const { User, Recipe, FoodLog, Expense, MealReminder } = require('../models');
const { Op } = require('sequelize');
const sequelize = require('../config/database');

const getTodayDate = () => {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now - offset).toISOString().split('T')[0];
};

exports.getDashboard = async (req, res) => {
    const user = await User.findByPk(req.session.userId);
    const today = getTodayDate();
    const logs = await FoodLog.findAll({ 
        where: { user_id: user.id, tanggal: today }
    });
    const expenses = await Expense.findAll({ 
        where: { user_id: user.id, tanggal: today }
    });
    const calIn = logs.reduce((sum, l) => sum + Number(l.total_kalori), 0);
    const spent = expenses.reduce((sum, e) => sum + Number(e.nominal), 0);
    res.render('user/dashboard', { user: user.get({ plain: true }), calIn, spent, logs, expenses });
};

exports.updateProfile = async (req, res) => {
    const { bb, tb, usia, jk, aktivitas, budget } = req.body;
    const budgetNum = parseFloat(budget);

    if (isNaN(budgetNum) || budgetNum < 5000 || budgetNum > 50000000) {
        return res.status(400).send('<script>alert("Limit budget harian harus antara Rp 5.000 - Rp 50.000.000!"); window.history.back();</script>');
    }

    const user = await User.findByPk(req.session.userId);
    user.nama = req.body.nama || user.nama;
    user.berat_badan = bb; 
    user.tinggi_badan = tb; 
    user.usia = usia; 
    user.jenis_kelamin = jk;
    user.tingkat_aktivitas = aktivitas; 
    user.limit_budget_harian = budgetNum;
    user.bmi = bb / ((tb / 100) ** 2);
    let bmr = (10 * bb) + (6.25 * tb) - (5 * usia);
    bmr = (jk === 'L' || jk === 'Laki-laki') ? bmr + 5 : bmr - 161;
    user.bmr = bmr; 
    user.tdee = bmr * aktivitas;
    await user.save();
    res.redirect('/user/dashboard');
};

exports.getFoodIntake = async (req, res) => {
    const user = await User.findByPk(req.session.userId);
    const today = getTodayDate();
    const logs = await FoodLog.findAll({ 
        where: { user_id: user.id, tanggal: today },
        include: { model: Recipe, attributes: ['nama_resep'] },
        order: [['id', 'DESC']]
    });
    const recipes = await Recipe.findAll();
    res.render('user/food-intake', { 
        logs: logs.map(l => l.get({ plain: true })), 
        recipes: recipes.map(r => r.get({ plain: true })),
        today
    });
};

exports.addFood = async (req, res) => {
    const { waktu, recipeId, customName, porsi, kals, tanggal } = req.body;
    const porsiNum = parseFloat(porsi);
    if (isNaN(porsiNum) || porsiNum <= 0) {
        return res.status(400).send('<script>alert("Porsi harus berupa angka positif!"); window.history.back();</script>');
    }
    let totalK = parseFloat(kals) || 0;
    if (recipeId) {
        const r = await Recipe.findByPk(recipeId);
        totalK = r.total_kalori * porsiNum;
    }
    if (totalK < 0 || isNaN(totalK)) {
        return res.status(400).send('<script>alert("Kalori tidak valid!"); window.history.back();</script>');
    }
    await FoodLog.create({ 
        user_id: req.session.userId, 
        waktu_makan: waktu, 
        recipe_id: recipeId || null, 
        nama_makanan_custom: customName, 
        porsi: porsiNum, 
        total_kalori: totalK, 
        tanggal: tanggal || getTodayDate()
    });
    res.redirect('/user/food-intake');
};

exports.addFoodBatch = async (req, res) => {
    const { items } = req.body;
    if (!items || !Array.isArray(items)) return res.redirect('/user/food-intake');

    const foodLogs = [];
    for (const item of items) {
        const porsi = parseFloat(item.porsi) || 1;
        if (isNaN(porsi) || porsi <= 0) continue;
        let totalK = parseFloat(item.kals) || 0;
        if (item.recipeId) {
            const r = await Recipe.findByPk(item.recipeId);
            if (r) totalK = Number(r.total_kalori) * porsi;
        }
        if (isNaN(totalK) || totalK < 0) continue;
        if (item.recipeId || (item.customName && totalK > 0)) {
            foodLogs.push({
                user_id: req.session.userId,
                waktu_makan: item.waktu,
                recipe_id: item.recipeId || null,
                nama_makanan_custom: item.customName,
                porsi,
                total_kalori: totalK,
                tanggal: item.tanggal || getTodayDate()
            });
        }
    }
    if (foodLogs.length > 0) await FoodLog.bulkCreate(foodLogs);
    res.redirect('/user/food-intake');
};

exports.deleteFood = async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).send('ID tidak valid');
    await FoodLog.destroy({ where: { id, user_id: req.session.userId } });
    res.redirect('/user/food-intake');
};

exports.getBudgeting = async (req, res) => {
    const user = await User.findByPk(req.session.userId);
    const today = getTodayDate();
    const expenses = await Expense.findAll({ 
        where: { user_id: user.id, tanggal: today },
        order: [['id', 'DESC']]
    });
    const spent = expenses.reduce((sum, e) => sum + Number(e.nominal), 0);
    res.render('user/budgeting', { 
        user: user.get({ plain: true }), 
        expenses: expenses.map(e => e.get({ plain: true })), 
        spent,
        today
    });
};

exports.addExpense = async (req, res) => {
    const { ket, nominal, tanggal } = req.body;
    const nominalNum = parseFloat(nominal);
    if (isNaN(nominalNum) || nominalNum <= 0) {
        return res.status(400).send('<script>alert("Nominal harus berupa angka positif!"); window.history.back();</script>');
    }
    const user = await User.findByPk(req.session.userId);
    const dateToUse = tanggal || getTodayDate();
    const existing = await Expense.findAll({ 
        where: { user_id: user.id, tanggal: dateToUse }
    });
    const totalToday = existing.reduce((sum, e) => sum + Number(e.nominal), 0) + nominalNum;
    await Expense.create({ 
        user_id: user.id, tanggal: dateToUse, keterangan: ket, nominal: nominalNum, 
        is_overbudget: totalToday > user.limit_budget_harian 
    });
    res.redirect('/user/budgeting');
};

exports.addExpenseBatch = async (req, res) => {
    const { items } = req.body;
    if (!items || !Array.isArray(items)) return res.redirect('/user/budgeting');

    const user = await User.findByPk(req.session.userId);
    const expensesByDate = {};

    for (const item of items) {
        const nom = parseFloat(item.nominal);
        if (!item.ket || isNaN(nom) || nom <= 0) continue;
        const dateToUse = item.tanggal || getTodayDate();

        if (!expensesByDate[dateToUse]) {
            const existing = await Expense.findAll({ where: { user_id: user.id, tanggal: dateToUse } });
            expensesByDate[dateToUse] = {
                total: existing.reduce((sum, e) => sum + Number(e.nominal), 0),
                items: []
            };
        }
        expensesByDate[dateToUse].total += nom;
        expensesByDate[dateToUse].items.push({
            user_id: user.id,
            tanggal: dateToUse,
            keterangan: item.ket,
            nominal: nom,
            is_overbudget: expensesByDate[dateToUse].total > Number(user.limit_budget_harian || 0)
        });
    }

    const allExpenses = Object.values(expensesByDate).flatMap(d => d.items);
    if (allExpenses.length > 0) await Expense.bulkCreate(allExpenses);
    res.redirect('/user/budgeting');
};

exports.deleteExpense = async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).send('ID tidak valid');
    await Expense.destroy({ where: { id, user_id: req.session.userId } });
    res.redirect('/user/budgeting');
};

exports.getRecommendations = async (req, res) => {
    const user = await User.findByPk(req.session.userId);
    const today = getTodayDate();
    const logs = await FoodLog.findAll({ 
        where: { user_id: user.id, tanggal: today }
    });
    const expenses = await Expense.findAll({ 
        where: { user_id: user.id, tanggal: today }
    });
    const remCal = Math.max(0, Number(user.tdee || 0) - logs.reduce((sum, l) => sum + Number(l.total_kalori), 0));
    const remBudget = Math.max(0, Number(user.limit_budget_harian || 0) - expenses.reduce((sum, e) => sum + Number(e.nominal), 0));

    const { maxBudget, maxCalories, search } = req.query;
    const where = {};
    if (maxBudget) where.estimasi_biaya = { [Op.lte]: parseFloat(maxBudget) };
    if (maxCalories) where.total_kalori = { [Op.lte]: parseFloat(maxCalories) };
    if (search) where.nama_resep = { [Op.like]: `%${search}%` };

    const recipes = await Recipe.findAll({ where });
    res.render('user/recommendations', { 
        recipes: recipes.map(r => r.get({ plain: true })), 
        remCal, 
        remBudget,
        today,
        filters: { maxBudget, maxCalories, search }
    });
};

exports.transactRecipe = async (req, res) => {
    const { waktu_makan, porsi, tanggal } = req.body;
    const porsiNum = Number(porsi);

    if (isNaN(porsiNum) || porsiNum <= 0) {
        return res.status(400).send('Jumlah porsi tidak valid');
    }

    const t = await sequelize.transaction();
    try {
        const recipe = await Recipe.findByPk(req.params.id, { transaction: t });
        if (!recipe) {
            await t.rollback();
            return res.status(404).send('Resep tidak ditemukan');
        }

        const user = await User.findByPk(req.session.userId, { transaction: t });
        if (!user) {
            await t.rollback();
            return res.status(401).send('User tidak ditemukan');
        }

        const dateToUse = tanggal || getTodayDate();
        const totalKalori = Number(recipe.total_kalori) * porsiNum;
        const totalBiaya = Number(recipe.estimasi_biaya) * porsiNum;

        await FoodLog.create({
            user_id: user.id,
            recipe_id: recipe.id,
            waktu_makan: waktu_makan || 'Makan Siang',
            porsi: porsiNum,
            total_kalori: totalKalori,
            tanggal: dateToUse
        }, { transaction: t });

        const existing = await Expense.findAll({
            where: { user_id: user.id, tanggal: dateToUse },
            transaction: t
        });
        const totalToday = existing.reduce((sum, e) => sum + Number(e.nominal), 0) + totalBiaya;

        await Expense.create({
            user_id: user.id,
            tanggal: dateToUse,
            keterangan: `Resep: ${recipe.nama_resep} (${porsiNum} porsi)`,
            kategori: 'Makanan',
            nominal: totalBiaya,
            is_overbudget: totalToday > Number(user.limit_budget_harian || 0)
        }, { transaction: t });

        await t.commit();
        res.redirect('/user/dashboard');
    } catch (err) {
        await t.rollback();
        console.error(err);
        res.status(500).send('Gagal memproses transaksi resep');
    }
};


exports.getCalorieHistory = async (req, res) => {
    const user = await User.findByPk(req.session.userId);
    const { startDate, endDate, search } = req.query;
    const today = getTodayDate();
    const where = { user_id: user.id, tanggal: { [Op.lte]: today } };

    if (startDate) where.tanggal[Op.gte] = startDate;
    if (endDate) where.tanggal[Op.lte] = endDate;
    if (search) where.nama_makanan_custom = { [Op.like]: `%${search}%` };

    const logs = await FoodLog.findAll({
        where,
        include: [{ model: Recipe, attributes: ['nama_resep'] }],
        order: [['tanggal', 'DESC'], ['id', 'DESC']]
    });

    const groupedByDate = logs.reduce((acc, log) => {
        const d = log.tanggal;
        if (!acc[d]) acc[d] = { logs: [], total: 0 };
        acc[d].logs.push(log.get({ plain: true }));
        acc[d].total += Number(log.total_kalori);
        return acc;
    }, {});

    res.render('user/history-calories', {
        groupedByDate,
        user: user.get({ plain: true }),
        filters: { startDate, endDate, search }
    });
};

exports.getBudgetHistory = async (req, res) => {
    const user = await User.findByPk(req.session.userId);
    const { startDate, endDate, overbudgetOnly } = req.query;
    const today = getTodayDate();
    const where = { user_id: user.id, tanggal: { [Op.lte]: today } };

    if (startDate) where.tanggal[Op.gte] = startDate;
    if (endDate) where.tanggal[Op.lte] = endDate;
    if (overbudgetOnly === '1') where.is_overbudget = true;

    const expenses = await Expense.findAll({
        where,
        order: [['tanggal', 'DESC'], ['id', 'DESC']]
    });

    const groupedByDate = expenses.reduce((acc, exp) => {
        const d = exp.tanggal;
        if (!acc[d]) acc[d] = { expenses: [], total: 0, hasOverbudget: false };
        acc[d].expenses.push(exp.get({ plain: true }));
        acc[d].total += Number(exp.nominal);
        if (exp.is_overbudget) acc[d].hasOverbudget = true;
        return acc;
    }, {});

    res.render('user/history-budget', {
        groupedByDate,
        user: user.get({ plain: true }),
        filters: { startDate, endDate, overbudgetOnly }
    });
};

exports.getReminders = async (req, res) => {
    const reminders = await MealReminder.findAll({ where: { user_id: req.session.userId } });
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    let alertReminder = null;
    const remindersPlain = reminders.map(r => {
        const plain = r.get({ plain: true });
        if (plain.aktif && plain.jam) {
            const [h, m] = plain.jam.split(':').map(Number);
            const reminderMinutes = h * 60 + m;
            const diff = reminderMinutes - currentMinutes;
            if (diff >= 0 && diff <= 30) {
                alertReminder = plain;
            }
        }
        return plain;
    });

    res.render('user/reminders', { reminders: remindersPlain, alertReminder });
};

exports.toggleReminder = async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).send('ID tidak valid');
    const reminder = await MealReminder.findOne({ where: { id, user_id: req.session.userId } });
    if (reminder) {
        reminder.aktif = !reminder.aktif;
        await reminder.save();
    }
    res.redirect('/user/reminders');
};

exports.deleteReminder = async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).send('ID tidak valid');
    await MealReminder.destroy({ where: { id, user_id: req.session.userId } });
    res.redirect('/user/reminders');
};

exports.addReminder = async (req, res) => {
    await MealReminder.create({ 
        user_id: req.session.userId, 
        label_jadwal: req.body.label, 
        jam: req.body.jam 
    });
    res.redirect('/user/reminders');
};