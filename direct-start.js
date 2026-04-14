
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('Starting Next.js server directly...');
console.log('='.repeat(60));

const node = 'C:\\Program Files\\nodejs\\node.exe';

const env = { 
  ...process.env,
  PATH: 'C:\\Program Files\\nodejs;' + process.env.PATH,
  PORT: '5000'
};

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
      }
    }
  }
}

const nextPath = path.join(__dirname, 'node_modules', 'next', 'dist', 'bin', 'next');

console.log('Running:', nextPath, 'dev -p 5000');
console.log('='.repeat(60));

const child = spawn(node, [nextPath, 'dev', '-p', '5000'], {
  cwd: __dirname,
  env: env,
  stdio: 'inherit'
});

child.on('close', (code) => {
  console.log('\nServer exited with code:', code);
});
