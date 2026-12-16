const router = require('express').Router();
const adminCtrl = require('../controllers/adminController');
const { isAuth, isAdmin } = require('../middleware/auth');

router.use(isAuth, isAdmin);
router.get('/', adminCtrl.getDashboard);
router.get('/recipes', adminCtrl.getRecipes);
router.post('/recipes', adminCtrl.postRecipe);
router.get('/ingredients', adminCtrl.getIngredients);
router.post('/ingredients', adminCtrl.postIngredient);
router.get('/users', adminCtrl.getUsers);

module.exports = router;