const router = require('express').Router();
const userCtrl = require('../controllers/userController');
const { isAuth } = require('../middleware/auth');

router.use(isAuth);
router.get('/dashboard', userCtrl.getDashboard);
router.post('/profile', userCtrl.updateProfile);

router.get('/food-intake', userCtrl.getFoodIntake);
router.post('/food', userCtrl.addFood);
router.post('/food/batch', userCtrl.addFoodBatch);
router.get('/food/delete/:id', userCtrl.deleteFood);
router.post('/food/delete/:id', userCtrl.deleteFood);

router.get('/budgeting', userCtrl.getBudgeting);
router.post('/expense', userCtrl.addExpense);
router.post('/expense/batch', userCtrl.addExpenseBatch);
router.get('/expense/delete/:id', userCtrl.deleteExpense);
router.post('/expense/delete/:id', userCtrl.deleteExpense);

router.get('/recipes', userCtrl.getRecommendations);
router.get('/recommendations', userCtrl.getRecommendations);
router.post('/recipes/:id/transact', userCtrl.transactRecipe);

router.get('/history/calories', userCtrl.getCalorieHistory);
router.get('/history/budget', userCtrl.getBudgetHistory);

router.get('/reminders', userCtrl.getReminders);
router.post('/reminder', userCtrl.addReminder);

module.exports = router;