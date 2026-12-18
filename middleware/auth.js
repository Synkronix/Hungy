module.exports = {
    isAuth: (req, res, next) => req.session.userId ? next() : res.redirect('/auth/login'),
    isAdmin: (req, res, next) => {
        if (req.session.role === 'admin' || req.session.userRole === 'admin') return next();
        return res.status(403).send('Akses ditolak. Hanya admin yang diizinkan.');
    }
};