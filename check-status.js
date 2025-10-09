#!/usr/bin/env node

/**
 * Check status of a Daydream stream session
 * Usage: node check-status.js [SESSION_ID]
 */

import 'dotenv/config';
import { readFileSync } from 'fs';

const DAYDREAM_URL = process.env.DAYDREAM_URL || 'https://api.daydream.live';
const DAYDREAM_KEY = process.env.DAYDREAM_KEY;

async function checkStatus(sessionId) {
  const response = await fetch(`${DAYDREAM_URL}/v1/streams/${sessionId}`, {
    headers: {
      'Authorization': `Bearer ${DAYDREAM_KEY}`
    }
  });
  
  if (!response.ok) {
    throw new Error(`API Error (${response.status}): ${await response.text()}`);
  }
  
  const data = await response.json();
  
  console.log('\n📊 Stream Status\n');
  console.log(`Session ID:   ${data.id || sessionId}`);
  console.log(`Pipeline:     ${data.pipeline_id || 'N/A'}`);
  
  if (data.status) {
    console.log(`Status:       ${data.status}`);
  }
  
  if (data.whip_url) {
    console.log(`\nWHIP URL:     ${data.whip_url}`);
  }
  
  // Build playback URL if we have output_playback_id
  let playbackUrl = data.playback_url;
  if (data.output_playback_id && !playbackUrl) {
    playbackUrl = `https://lvpr.tv/?v=${data.output_playback_id}`;
  }
  
  if (playbackUrl) {
    console.log(`Playback URL: ${playbackUrl}`);
  }
  
  if (data.output_playback_id) {
    console.log(`Playback ID:  ${data.output_playback_id}`);
  }
  
  console.log('');
}

// Main
async function main() {
  const sessionId = process.argv[2];

  if (!sessionId) {
    // Try to load from saved session
    try {
      const session = JSON.parse(readFileSync('.current-session.json', 'utf8'));
      console.log('Using saved session...');
      await checkStatus(session.session_id);
    } catch (e) {
      console.error('Usage: node check-status.js <SESSION_ID>');
      console.error('Or run after start-obs-stream.js to use saved session');
      process.exit(1);
    }
  } else {
    await checkStatus(sessionId);
  }
}

main().catch(console.error);
