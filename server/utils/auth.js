const crypto = require('crypto');
const jwt = require('jsonwebtoken');

// Without a fixed secret everyone is logged out on restart, which is fine locally but not live.
const secret = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
  throw new Error('JWT_SECRET must be set in production.');
}
const expiration = '2h';

module.exports = {
  authMiddleware: async function ({ req }) {
    let token = req.headers.authorization;

    if (req.headers.authorization) {
      token = token.split(' ').pop().trim();
    }

    if (!token) {
      return req;
    }

    try {
      const { data } = jwt.verify(token, secret, { algorithms: ['HS256'], maxAge: expiration });
      req.user = data;
    } catch {
      console.log('Invalid token');
    }

    return req;
  },
  signToken: function ({ email, username, _id, readOnly }) {
    // readOnly only tells the page what to show; every write checks the account itself.
    const payload = { email, username, _id, readOnly };
    return jwt.sign({ data: payload }, secret, { expiresIn: expiration });
  },
};
