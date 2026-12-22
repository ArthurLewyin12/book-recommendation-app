const express = require('express');
const mongoose = require('mongoose');
const Book = require('../models/Book');
const Rating = require('../models/Rating');
const Recommendation = require('../models/Recommendation');
const { search, getDescription, SEARCH_BY } = require('../openLibrary');
const { requireAuth, optionalAuth, httpError } = require('../middleware/auth');

const router = express.Router();

router.get('/search', async (req, res) => {
  const { by = 'title', q } = req.query;
  if (!SEARCH_BY.includes(by)) throw httpError(400, 'Search by title, author or genre');
  if (typeof q !== 'string' || q.trim().length < 2) throw httpError(400, 'Write at least 2 characters');

  const results = await search(by, q.trim().slice(0, 100));

  // add the id of the books that already have a page here
  const known = await Book.find({ key: { $in: results.map((r) => Book.keyOf(r.title, r.author)) } }).select('key');
  const ids = new Map(known.map((b) => [b.key, b._id]));
  res.json(results.map((r) => ({ ...r, bookId: ids.get(Book.keyOf(r.title, r.author)) ?? null })));
});

router.get('/description/:work', requireAuth, async (req, res) => {
  if (!/^OL\d+W$/.test(req.params.work)) throw httpError(400, 'Invalid book');
  res.json({ description: await getDescription(req.params.work) });
});

router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) throw httpError(400, 'Invalid book id');
  next();
});

router.get('/:id', optionalAuth, async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) throw httpError(404, 'Book not found');
  const [recommendations, mine] = await Promise.all([
    Recommendation.find({ book: book._id }).sort({ createdAt: -1 }).limit(50).populate(Recommendation.POPULATE),
    req.user ? Rating.findOne({ book: book._id, user: req.user._id }) : null,
  ]);
  res.json({ book, recommendations, myRating: mine?.value ?? 0 });
});

router.put('/:id/rating', requireAuth, async (req, res) => {
  const value = req.body?.value;
  if (!Number.isInteger(value) || value < 1 || value > 5) throw httpError(400, 'Rating must be from 1 to 5');
  const book = await Book.findById(req.params.id);
  if (!book) throw httpError(404, 'Book not found');
  res.json(await Rating.rate(book._id, req.user._id, value));
});

module.exports = router;
