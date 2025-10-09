#!/usr/bin/env node

/**
 * Get playback URL for a Daydream stream
 * Usage: node get-playback.js [SESSION_ID]
 */

import 'dotenv/config';
import { readFileSync } from 'fs';
import { exec } from 'child_process';

const DAYDREAM_URL = process.env.DAYDREAM_URL || 'https://api.daydream.live';
const DAYDREAM_KEY = process.env.DAYDREAM_KEY;

async function getPlaybackUrl(sessionId, shouldOpen = false) {
  const response = await fetch(`${DAYDREAM_URL}/v1/streams/${sessionId}`, {
    headers: {
      'Authorization': `Bearer ${DAYDREAM_KEY}`
    }
  });
  
  if (!response.ok) {
    throw new Error(`API Error (${response.status}): ${await response.text()}`);
  }
  
  const data = await response.json();
  
  // Build playback URL from output_playback_id
  const playbackUrl = data.playback_url || `https://lvpr.tv/?v=${data.output_playback_id}`;
  
  console.log('\n🎬 Playback URL\n');
  console.log(`Session ID:   ${data.id || sessionId}`);
  console.log(`Playback ID:  ${data.output_playback_id}`);
  console.log(`\n📺 Watch Stream:\n`);
  console.log(`   ${playbackUrl}`);
  console.log('');
  
  if (shouldOpen) {
    console.log('🌐 Opening in browser...\n');
    const openCmd = process.platform === 'darwin' ? 'open' : 
                    process.platform === 'win32' ? 'start' : 'xdg-open';
    exec(`${openCmd} "${playbackUrl}"`);
  } else {
    console.log('💡 Tip: Use --open flag to open in browser automatically\n');
  }
  
  return playbackUrl;
}

// Main
async function main() {
  let sessionId = process.argv[2];
  const shouldOpen = process.argv.includes('--open') || process.argv.includes('-o');
  
  // Remove --open flag if present
  if (sessionId && (sessionId === '--open' || sessionId === '-o')) {
    sessionId = undefined;
  }

  if (!sessionId) {
    // Try to load from saved session
    try {
      const session = JSON.parse(readFileSync('.current-session.json', 'utf8'));
      console.log('Using saved session...');
      await getPlaybackUrl(session.session_id, shouldOpen);
    } catch (e) {
      console.error('Usage: node get-playback.js [SESSION_ID] [--open]');
      console.error('');
      console.error('Options:');
      console.error('  --open, -o    Open playback URL in browser');
      console.error('');
      console.error('Examples:');
      console.error('  node get-playback.js                    # Uses saved session');
      console.error('  node get-playback.js str_abc123         # Specific session');
      console.error('  node get-playback.js --open             # Open saved session');
      console.error('  node get-playback.js str_abc123 --open  # Open specific session');
      process.exit(1);
    }
  } else {
    await getPlaybackUrl(sessionId, shouldOpen);
  }
}

main().catch(console.error);
