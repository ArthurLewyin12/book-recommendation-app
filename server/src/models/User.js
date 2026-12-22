const mongoose = require('mongoose');

const GENRES = [
  'Fiction', 'Fantasy', 'Science fiction', 'Mystery', 'Romance', 'History',
  'Biography', 'Science', 'Business', 'Self-help', 'Poetry', 'Children',
];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 60 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email is not valid'],
    },
    passwordHash: { type: String, required: true, select: false },
    genres: { type: [{ type: String, enum: { values: GENRES, message: 'Unknown genre' } }], default: [] },
    following: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], default: [] },
  },
  { timestamps: true },
);

userSchema.methods.toPublic = function toPublic() {
  return { id: this._id, name: this.name, email: this.email, genres: this.genres, following: this.following };
};

module.exports = mongoose.model('User', userSchema);
module.exports.GENRES = GENRES;
