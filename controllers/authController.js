const { User } = require('../models');
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');

exports.getLogin = (req, res) => res.render('auth/login', { error: null });
exports.getRegister = (req, res) => res.render('auth/register', { error: null });

exports.postRegister = async (req, res) => {
    try {
        const { nama, email, password } = req.body;
        const exists = await User.findOne({ where: { email } });
        if (exists) return res.render('auth/register', { error: 'Email sudah terdaftar' });
        const hashed = await bcrypt.hash(password, 10);
        await User.create({ nama, email, password: hashed });
        res.redirect('/auth/login');
    } catch (e) { res.render('auth/register', { error: e.message }); }
};

exports.postLogin = async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (user && await bcrypt.compare(password, user.password)) {
        req.session.userId = user.id;
        req.session.role = user.role;
        return res.redirect(user.role === 'admin' ? '/admin' : '/user/dashboard');
    }
    res.render('auth/login', { error: 'Email/Password salah' });
};

exports.logout = (req, res) => {
    req.session.destroy();
    res.redirect('/auth/login');
};