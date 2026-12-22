const mongoose = require('mongoose');
const { GENRES } = require('./User');

const bookSchema = new mongoose.Schema(
  {
    // title and author in lowercase, so the same book is never saved twice
    key: { type: String, required: true, unique: true },
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: [200, 'Title is too long'] },
    author: { type: String, required: [true, 'Author is required'], trim: true, maxlength: [120, 'Author is too long'] },
    genre: { type: String, required: [true, 'Genre is required'], enum: { values: GENRES, message: 'Unknown genre' } },
    description: { type: String, trim: true, maxlength: [2000, 'Description is too long'], default: '' },
    coverId: { type: Number, default: null },
    ratingAverage: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const clean = (text) => String(text ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
bookSchema.statics.keyOf = (title, author) => `${clean(title)}|${clean(author)}`;

module.exports = mongoose.model('Book', bookSchema);
