
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('Starting Next.js server...');
console.log('='.repeat(60));

const node = 'C:\\Program Files\\nodejs\\node.exe';
const tsxCjs = path.join(__dirname, 'node_modules', 'tsx', 'dist', 'cli.mjs');

const env = { 
  ...process.env,
  PATH: 'C:\\Program Files\\nodejs;' + process.env.PATH,
  PORT: '5000'
};

console.log('Loading environment from .env.local...');
const envLocalPath = path.join(__dirname, '.env.local');
if (fs.existsSync(envLocalPath)) {
  const envContent = fs.readFileSync(envLocalPath, 'utf8');
  const lines = envContent.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=');
      if (key) {
        const value = valueParts.join('=').trim();
        env[key.trim()] = value;
        console.log(`Loaded: ${key.trim()}`);
      }
    }
  }
}

console.log('\nStarting server with tsx watch...');
console.log('='.repeat(60));

const child = spawn(node, [tsxCjs, 'watch', 'src/server.ts'], {
  cwd: __dirname,
  env: env,
  stdio: 'inherit'
});

child.on('close', (code) => {
  console.log('\nServer exited with code:', code);
});
