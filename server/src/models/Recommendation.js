const mongoose = require('mongoose');

const userRef = { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true };

const commentSchema = new mongoose.Schema(
  {
    user: userRef,
    text: { type: String, required: [true, 'Write a comment first'], trim: true, maxlength: [500, 'Comment is too long'] },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const recommendationSchema = new mongoose.Schema(
  {
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    user: userRef,
    text: { type: String, required: [true, 'Say why you recommend it'], trim: true, maxlength: [1000, 'Text is too long'] },
    rating: { type: Number, required: true },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    comments: [commentSchema],
  },
  { timestamps: true },
);
recommendationSchema.index({ book: 1, user: 1 }, { unique: true });
recommendationSchema.index({ createdAt: -1 });

const POPULATE = [{ path: 'book' }, { path: 'user', select: 'name' }, { path: 'comments.user', select: 'name' }];

module.exports = mongoose.model('Recommendation', recommendationSchema);
module.exports.POPULATE = POPULATE;
