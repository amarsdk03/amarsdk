const { join } = require('node:path');
const { createAccessHandler } = require('./access-server.mjs');

module.exports = createAccessHandler(join(__dirname, 'portfolio'), {
  secure: true,
  vercel: true,
});
