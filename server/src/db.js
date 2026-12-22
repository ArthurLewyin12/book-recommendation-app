const mongoose = require('mongoose');

// On Vercel each function instance reuses the same connection between requests
let connecting = null;

function connectDB() {
  if (!process.env.MONGO_URI) return Promise.reject(new Error('MONGO_URI is missing'));
  if (mongoose.connection.readyState === 1) return Promise.resolve();

  connecting ??= mongoose
    .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 })
    .catch((err) => {
      connecting = null;
      throw err;
    });
  return connecting;
}

module.exports = { connectDB };
