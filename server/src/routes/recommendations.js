const express = require('express');
const mongoose = require('mongoose');
const Book = require('../models/Book');
const Rating = require('../models/Rating');
const Recommendation = require('../models/Recommendation');
const { requireAuth, httpError } = require('../middleware/auth');

const router = express.Router();
const { POPULATE } = Recommendation;

router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) throw httpError(400, 'Invalid recommendation id');
  next();
});

router.get('/', async (req, res) => {
  res.json(await Recommendation.find().sort({ createdAt: -1 }).limit(50).populate(POPULATE));
});

// personal feed: +3 if I follow the person, +2 for my favourite genres, +1 for the genres I liked
router.get('/feed', requireAuth, async (req, res) => {
  const me = req.user;
  const [latest, liked] = await Promise.all([
    Recommendation.find({ user: { $ne: me._id } }).sort({ createdAt: -1 }).limit(100).populate(POPULATE),
    Recommendation.find({ likes: me._id }).select('book').populate('book', 'genre'),
  ]);
  const following = new Set(me.following.map(String));
  const likedGenres = new Set(liked.map((r) => r.book.genre));

  const feed = latest.map((r) => {
    const reasons = [];
    let score = 0;
    if (following.has(String(r.user?._id))) {
      score += 3;
      reasons.push(`you follow ${r.user.name}`);
    }
    if (me.genres.includes(r.book.genre)) {
      score += 2;
      reasons.push(`${r.book.genre} is one of your genres`);
    } else if (likedGenres.has(r.book.genre)) {
      score += 1;
      reasons.push(`you liked another ${r.book.genre} book`);
    }
    return { ...r.toObject(), score, reasons };
  });
  // the sort keeps the date order when two scores are equal
  res.json(feed.sort((a, b) => b.score - a.score).slice(0, 50));
});

router.post('/', requireAuth, async (req, res) => {
  const { title, author, genre, description, coverId, text, rating } = req.body ?? {};
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw httpError(400, 'Rating must be from 1 to 5');

  const key = Book.keyOf(title, author);
  const draft = new Book({ key, title, author, genre, description, coverId: Number.isInteger(coverId) ? coverId : null });
  await draft.validate();
  await new Recommendation({ book: draft._id, user: req.user._id, text, rating }).validate();

  let book = await Book.findOne({ key });
  if (book && (await Recommendation.exists({ book: book._id, user: req.user._id }))) {
    throw httpError(409, 'You already recommended this book');
  }
  // upsert: two people can add the same new book at the same time
  book ??= await Book.findOneAndUpdate(
    { key },
    { $setOnInsert: { title: draft.title, author: draft.author, genre, description: draft.description, coverId: draft.coverId } },
    { upsert: true, returnDocument: 'after' },
  );

  const recommendation = await Recommendation.create({ book: book._id, user: req.user._id, text, rating });
  await Rating.rate(book._id, req.user._id, rating);
  res.status(201).json(await recommendation.populate(POPULATE));
});

router.delete('/:id', requireAuth, async (req, res) => {
  const { deletedCount } = await Recommendation.deleteOne({ _id: req.params.id, user: req.user._id });
  if (!deletedCount) throw httpError(404, 'Recommendation not found');
  res.status(204).end();
});

const change = async (filter, update, res) => {
  const recommendation = await Recommendation.findOneAndUpdate(filter, update, { returnDocument: 'after', runValidators: true }).populate(POPULATE);
  if (!recommendation) throw httpError(404, 'Not found');
  res.json(recommendation);
};

// $addToSet never adds the same user twice, so a double click counts once
router.put('/:id/like', requireAuth, (req, res) => change({ _id: req.params.id }, { $addToSet: { likes: req.user._id } }, res));
router.delete('/:id/like', requireAuth, (req, res) => change({ _id: req.params.id }, { $pull: { likes: req.user._id } }, res));

router.post('/:id/comments', requireAuth, async (req, res) => {
  const recommendation = await Recommendation.findById(req.params.id);
  if (!recommendation) throw httpError(404, 'Recommendation not found');
  recommendation.comments.push({ user: req.user._id, text: req.body?.text });
  await recommendation.save();
  res.status(201).json(await recommendation.populate(POPULATE));
});

router.delete('/:id/comments/:commentId', requireAuth, (req, res) => {
  const { id, commentId } = req.params;
  if (!mongoose.isValidObjectId(commentId)) throw httpError(400, 'Invalid comment id');
  const mine = { _id: commentId, user: req.user._id };
  return change({ _id: id, comments: { $elemMatch: mine } }, { $pull: { comments: mine } }, res);
});

module.exports = router;
