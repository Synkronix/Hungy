module.exports = {
    isAuth: (req, res, next) => req.session.userId ? next() : res.redirect('/auth/login'),
    isAdmin: (req, res, next) => req.session.role === 'admin' ? next() : res.redirect('/user/dashboard')
};