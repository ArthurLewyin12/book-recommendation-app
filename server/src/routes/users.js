const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const Recommendation = require('../models/Recommendation');
const { requireAuth, httpError } = require('../middleware/auth');

const router = express.Router();

router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) throw httpError(400, 'Invalid user id');
  next();
});

router.patch('/me', requireAuth, async (req, res) => {
  if (!Array.isArray(req.body?.genres)) throw httpError(400, 'Genres must be a list');
  req.user.genres = [...new Set(req.body.genres)];
  await req.user.save();
  res.json(req.user.toPublic());
});

// public profile, without the email
router.get('/:id', async (req, res) => {
  const user = await User.findById(req.params.id).select('name genres createdAt');
  if (!user) throw httpError(404, 'User not found');
  const [followers, recommendations] = await Promise.all([
    User.countDocuments({ following: user._id }),
    Recommendation.find({ user: user._id }).sort({ createdAt: -1 }).limit(50).populate(Recommendation.POPULATE),
  ]);
  res.json({ user, followers, recommendations });
});

const setFollow = (operator) => async (req, res) => {
  const { id } = req.params;
  if (req.user._id.equals(id)) throw httpError(400, 'You cannot follow yourself');
  if (!(await User.exists({ _id: id }))) throw httpError(404, 'User not found');
  const me = await User.findByIdAndUpdate(req.user._id, { [operator]: { following: id } }, { returnDocument: 'after' });
  res.json(me.toPublic());
};

router.put('/:id/follow', requireAuth, setFollow('$addToSet'));
router.delete('/:id/follow', requireAuth, setFollow('$pull'));

module.exports = router;
