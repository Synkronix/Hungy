const router = require('express').Router();
const authCtrl = require('../controllers/authController');

router.get('/login', authCtrl.getLogin);
router.get('/register', authCtrl.getRegister);
router.post('/register', authCtrl.postRegister);
router.post('/login', authCtrl.postLogin);
router.get('/logout', authCtrl.logout);

module.exports = router;