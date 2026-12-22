const jwt = require('jsonwebtoken');
const User = require('../models/User');

const httpError = (status, message) => Object.assign(new Error(message), { status });

function signToken(user) {
  return jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

async function findUser(req) {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) return null;
  try {
    return await User.findById(jwt.verify(token, process.env.JWT_SECRET).sub);
  } catch {
    return null;
  }
}

async function requireAuth(req, res, next) {
  req.user = await findUser(req);
  if (!req.user) throw httpError(401, 'Please log in');
  next();
}

// for the pages that visitors can also see
async function optionalAuth(req, res, next) {
  req.user = await findUser(req);
  next();
}

module.exports = { signToken, requireAuth, optionalAuth, httpError };
