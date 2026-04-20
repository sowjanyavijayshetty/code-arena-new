
const store = require('../data/store');
module.exports = function adminAuth(req, res, next) {
  if (req.headers['x-admin-token'] !== store.config.adminPassword)
    return res.status(401).json({ error: 'Unauthorized' });
  next();
};
