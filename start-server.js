
const { spawn } = require('child_process');
const path = require('path');

console.log('Starting Next.js development server...');
console.log('='.repeat(60));

const node = 'C:\\Program Files\\nodejs\\node.exe';
const npm = 'C:\\Program Files\\nodejs\\node_modules\\npm\\bin\\npm-cli.js';

const env = { 
  ...process.env,
  PATH: 'C:\\Program Files\\nodejs;' + process.env.PATH,
  PORT: '5000'
};

if (process.env.DATABASE_URL) {
  console.log('DATABASE_URL is set');
}

const child = spawn(node, [npm, 'exec', 'next', 'dev', '-p', '5000'], {
  cwd: __dirname,
  env: env,
  stdio: 'inherit'
});

child.on('close', (code) => {
  console.log('\nServer exited with code:', code);
});
