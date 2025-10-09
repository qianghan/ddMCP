#!/usr/bin/env node

/**
 * Get current session ID for use with Claude Desktop
 */

import { readFileSync, existsSync } from 'fs';

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m'
};

function log(msg, color = 'reset') {
  console.log(colors[color] + msg + colors.reset);
}

if (!existsSync('.current-session.json')) {
  log('\n❌ No active session found\n', 'red');
  log('Create a stream first:', 'yellow');
  log('  node start-obs-stream.js "Your prompt"\n');
  process.exit(1);
}

const session = JSON.parse(readFileSync('.current-session.json', 'utf8'));

console.log('');
log('📋 Current Stream Session', 'bright');
log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'cyan');
console.log('');
log(`Session ID:   ${session.session_id}`, 'green');
console.log('');
if (session.whip_url) {
  log(`WHIP URL:     ${session.whip_url}`, 'cyan');
  console.log('');
}
if (session.playback_url) {
  log(`Playback URL: ${session.playback_url}`, 'cyan');
  console.log('');
}
log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'cyan');
console.log('');
log('💬 Copy & Paste for Claude Desktop:', 'bright');
console.log('');
log(`   Check status for session ${session.session_id}`, 'yellow');
console.log('');
log('   Or:', 'reset');
console.log('');
log(`   My stream session is ${session.session_id}, show me the playback URL`, 'yellow');
console.log('');
log('   Or update it:', 'reset');
console.log('');
log(`   Update session ${session.session_id} with prompt: your new style here`, 'yellow');
console.log('');

