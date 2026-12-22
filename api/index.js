// Vercel serverless function: every /api request goes to the Express app
const app = require('../server/src/app');
const { connectDB } = require('../server/src/db');

const sendJson = (res, status, body) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
};

module.exports = async (req, res) => {
  if (!process.env.JWT_SECRET) return sendJson(res, 503, { message: 'Server is not configured' });
  try {
    await connectDB();
  } catch (err) {
    console.error('Could not connect to MongoDB:', err.message);
    return sendJson(res, 503, { message: 'Database unavailable' });
  }
  return app(req, res);
};
