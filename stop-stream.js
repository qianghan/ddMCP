#!/usr/bin/env node

/**
 * Stop a Daydream stream session
 * Usage: node stop-stream.js [SESSION_ID]
 */

import 'dotenv/config';
import { readFileSync, unlinkSync } from 'fs';

const DAYDREAM_URL = process.env.DAYDREAM_URL || 'https://api.daydream.live';
const DAYDREAM_KEY = process.env.DAYDREAM_KEY;

async function stopStream(sessionId) {
  const response = await fetch(`${DAYDREAM_URL}/v1/streams/${sessionId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${DAYDREAM_KEY}`
    }
  });
  
  // Handle 405 Method Not Allowed - API doesn't support DELETE
  if (response.status === 405) {
    console.log('\n⚠️  Note: Manual stream deletion is not supported by the Daydream API.\n');
    console.log('Streams automatically expire after inactivity.');
    console.log('\nTo end your stream:');
    console.log('  1. Stop streaming in OBS');
    console.log('  2. The stream will auto-expire after a few minutes of inactivity\n');
    console.log(`Session ID: ${sessionId}\n`);
    
    // Still clean up local session file
    try {
      unlinkSync('.current-session.json');
      console.log('✓ Cleaned up local session file\n');
    } catch (e) {
      // File doesn't exist, no problem
    }
    return;
  }
  
  if (!response.ok) {
    throw new Error(`API Error (${response.status}): ${await response.text()}`);
  }
  
  console.log('\n🛑 Stream terminated successfully!\n');
  console.log(`Session ID: ${sessionId}\n`);
  
  // Clean up saved session
  try {
    unlinkSync('.current-session.json');
    console.log('✓ Cleaned up session file\n');
  } catch (e) {
    // File doesn't exist, no problem
  }
}

// Main
async function main() {
  const sessionId = process.argv[2];

  if (!sessionId) {
    // Try to load from saved session
    try {
      const session = JSON.parse(readFileSync('.current-session.json', 'utf8'));
      console.log('Using saved session...');
      await stopStream(session.session_id);
    } catch (e) {
      console.error('Usage: node stop-stream.js <SESSION_ID>');
      console.error('Or run after start-obs-stream.js to use saved session');
      console.error('Error:', e.message);
      process.exit(1);
    }
  } else {
    await stopStream(sessionId);
  }
}

main().catch(console.error);
