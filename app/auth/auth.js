const admin = require('./firebase.js'); // Firebase Admin SDK

async function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const access_token = authHeader.startsWith('Bearer ') 
    ? authHeader.split(' ')[1] 
    : null;

  if (!access_token) {
    req.userId = null;
    return next();
  }

  try {
    const decoded = await admin.auth().verifyIdToken(access_token);
    req.userId = decoded.uid;
  } catch (err) {
    req.userId = null;
  }

  next();
}

module.exports = { verifyToken };
