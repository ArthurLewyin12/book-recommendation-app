// Copies the React build into server/public so Express can serve it locally
const fs = require('node:fs');
const path = require('node:path');

const from = path.join(__dirname, '..', 'client', 'dist');
const to = path.join(__dirname, '..', 'server', 'public');

fs.rmSync(to, { recursive: true, force: true });
fs.cpSync(from, to, { recursive: true });
console.log('React build copied to server/public');
