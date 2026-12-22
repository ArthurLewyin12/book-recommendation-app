const mongoose = require('mongoose');
const Book = require('./Book');

const ratingSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  value: { type: Number, required: true, min: 1, max: 5 },
});
ratingSchema.index({ book: 1, user: 1 }, { unique: true });

// saves the rating of a user, then calculates the average of the book again
ratingSchema.statics.rate = async function rate(book, user, value) {
  await this.updateOne({ book, user }, { value }, { upsert: true });
  const [stats] = await this.aggregate([
    { $match: { book } },
    { $group: { _id: null, average: { $avg: '$value' }, count: { $sum: 1 } } },
  ]);
  return Book.findByIdAndUpdate(
    book,
    { ratingAverage: Math.round(stats.average * 10) / 10, ratingCount: stats.count },
    { returnDocument: 'after' },
  );
};

module.exports = mongoose.model('Rating', ratingSchema);
