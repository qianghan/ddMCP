#!/usr/bin/env node

/**
 * Update prompt for a running Daydream stream
 * Usage: node update-prompt.js [SESSION_ID] "New prompt text"
 */

import 'dotenv/config';
import { readFileSync } from 'fs';

const DAYDREAM_URL = process.env.DAYDREAM_URL || 'https://api.daydream.live';
const DAYDREAM_KEY = process.env.DAYDREAM_KEY;

async function updatePrompt(sessionId, promptText) {
  // Use PATCH method and params object per official API docs
  const response = await fetch(`${DAYDREAM_URL}/v1/streams/${sessionId}`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${DAYDREAM_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      params: {
        prompt: promptText
      }
    })
  });
  
  if (!response.ok) {
    throw new Error(`API Error (${response.status}): ${await response.text()}`);
  }
  
  console.log('\n✅ Prompt updated successfully!\n');
  console.log(`Session:  ${sessionId}`);
  console.log(`New prompt: "${promptText}"\n`);
}

// Main
async function main() {
  let sessionId = process.argv[2];
  let promptText = process.argv[3];

  // If only one arg, it's the prompt (use saved session)
  if (sessionId && !promptText) {
    try {
      const session = JSON.parse(readFileSync('.current-session.json', 'utf8'));
      promptText = sessionId;
      sessionId = session.session_id;
      console.log('Using saved session...');
    } catch (e) {
      console.error('Usage: node update-prompt.js <SESSION_ID> "New prompt"');
      console.error('Or: node update-prompt.js "New prompt" (uses saved session)');
      process.exit(1);
    }
  }

  if (!sessionId || !promptText) {
    console.error('Usage: node update-prompt.js <SESSION_ID> "New prompt"');
    console.error('Or: node update-prompt.js "New prompt" (uses saved session)');
    process.exit(1);
  }

  await updatePrompt(sessionId, promptText);
}

main().catch(console.error);
