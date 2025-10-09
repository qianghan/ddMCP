#!/usr/bin/env node

/**
 * Daydream MCP Stream Starter for OBS
 * Starts the MCP server and creates a stream session with ingest details
 */

import 'dotenv/config';
import { spawn } from 'child_process';
import { setTimeout } from 'timers/promises';

const DAYDREAM_URL = process.env.DAYDREAM_URL || 'https://api.daydream.live';
const DAYDREAM_KEY = process.env.DAYDREAM_KEY;
const PORT = process.env.PORT || 3000;

// ANSI colors for pretty output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  red: '\x1b[31m'
};

function log(message, color = 'reset') {
  console.log(colors[color] + message + colors.reset);
}

function box(title, content) {
  const width = 70;
  const line = '━'.repeat(width);
  console.log(`\n${colors.bright}${line}${colors.reset}`);
  console.log(`${colors.bright}${colors.cyan}${title}${colors.reset}`);
  console.log(`${colors.bright}${line}${colors.reset}`);
  console.log(content);
  console.log(`${colors.bright}${line}${colors.reset}\n`);
}

async function startServer() {
  log('🚀 Starting Daydream MCP Server...', 'bright');
  
  // Kill any existing process on the port
  try {
    const killProcess = spawn('lsof', ['-ti', `:${PORT}`]);
    let pid = '';
    
    killProcess.stdout.on('data', (data) => {
      pid = data.toString().trim();
    });
    
    await new Promise((resolve) => {
      killProcess.on('close', () => {
        if (pid) {
          try {
            process.kill(pid, 'SIGKILL');
            log(`✓ Killed existing process on port ${PORT}`, 'yellow');
          } catch (e) {
            // Process already dead
          }
        }
        resolve();
      });
    });
  } catch (e) {
    // No existing process
  }
  
  // Start the server
  const server = spawn('npm', ['run', 'dev'], {
    detached: true,
    stdio: 'ignore'
  });
  
  server.unref();
  
  log(`✓ Server starting (PID: ${server.pid})...`, 'green');
  
  // Wait for server to be ready
  await setTimeout(3000);
  
  // Health check
  try {
    const response = await fetch(`http://localhost:${PORT}/health`);
    if (!response.ok) throw new Error('Health check failed');
    log('✓ Server is healthy\n', 'green');
    return true;
  } catch (error) {
    log('❌ Server failed to start', 'red');
    log('Check server.log for details', 'red');
    process.exit(1);
  }
}

async function createStreamSession(prompt) {
  log('📡 Creating stream session for OBS WHIP ingestion...', 'bright');
  
  // Use official API endpoint per docs.daydream.live
  const requestBody = {
    pipeline_id: 'pip_SD-turbo'  // Fast SD Turbo pipeline
  };
  
  // Add params if prompt is provided
  if (prompt) {
    requestBody.params = {
      prompt: prompt
    };
  }
  
  const response = await fetch(`${DAYDREAM_URL}/v1/streams`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${DAYDREAM_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(requestBody)
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API Error (${response.status}): ${errorText}`);
  }
  
  const data = await response.json();
  
  // Build playback URL from output_playback_id per official docs
  const playbackUrl = `https://lvpr.tv/?v=${data.output_playback_id}`;
  
  return {
    session_id: data.id,
    whip_url: data.whip_url,
    playback_url: playbackUrl,
    output_playback_id: data.output_playback_id
  };
}

async function displayStreamInfo(info, prompt) {
  const obsConfig = `
${colors.bright}Session ID:${colors.reset}        ${colors.cyan}${info.session_id}${colors.reset}
${colors.bright}Playback ID:${colors.reset}       ${colors.cyan}${info.output_playback_id}${colors.reset}

${colors.bright}WHIP URL:${colors.reset}          ${colors.green}${info.whip_url}${colors.reset}

${colors.bright}Watch Stream:${colors.reset}      ${colors.blue}${info.playback_url}${colors.reset}
`;

  box('📺 OBS STREAMING CONFIGURATION (WHIP)', obsConfig);
  
  log('🎬 OBS SETUP INSTRUCTIONS:', 'bright');
  console.log(`
1. Open ${colors.bright}OBS Studio${colors.reset}
2. Go to ${colors.bright}Settings → Stream${colors.reset}
3. Set ${colors.bright}Service${colors.reset} to: ${colors.cyan}WHIP${colors.reset}
4. Set ${colors.bright}Server${colors.reset} to: ${colors.green}${info.whip_url}${colors.reset}
5. ${colors.bright}Bearer Token${colors.reset}: ${colors.yellow}Leave BLANK${colors.reset}
6. Click ${colors.bright}OK${colors.reset}, then ${colors.green}Start Streaming${colors.reset}

${colors.yellow}⚠️  Important: OBS must support WHIP protocol (OBS 30+ recommended)${colors.reset}
`);
  
  log(`🔥 Active Prompt: "${prompt}"`, 'yellow');
  
  console.log(`
${colors.bright}💡 Useful Commands:${colors.reset}

  ${colors.cyan}# Watch stream in browser:${colors.reset}
  npm run watch

  ${colors.cyan}# Get playback URL:${colors.reset}
  npm run playback

  ${colors.cyan}# Check stream status:${colors.reset}
  npm run status

  ${colors.cyan}# Update prompt:${colors.reset}
  npm run update "Your new prompt here"

  ${colors.cyan}# Stop stream:${colors.reset}
  npm run stop
`);
  
  // Save session for helper scripts
  const { writeFileSync } = await import('fs');
  writeFileSync('.current-session.json', JSON.stringify(info, null, 2));
  log('✓ Session info saved to .current-session.json', 'green');
}

// Main execution
async function main() {
  try {
    // Get prompt from command line or use default
    const prompt = process.argv[2] || 'A beautiful cyberpunk cityscape with neon lights and flying cars at night, cinematic lighting';
    
    console.log('\n');
    log('═══════════════════════════════════════════════════════════════', 'bright');
    log('   DAYDREAM MCP - OBS STREAM STARTER', 'bright');
    log('═══════════════════════════════════════════════════════════════', 'bright');
    console.log('\n');
    
    // Step 1: Start MCP server
    await startServer();
    
    // Step 2: Create stream session
    const streamInfo = await createStreamSession(prompt);
    
    log('✅ Stream session created!\n', 'green');
    
    // Step 3: Display configuration
    await displayStreamInfo(streamInfo, prompt);
    
    log('✅ Setup complete! Start streaming from OBS now.', 'bright');
    log(`\nMCP Server: ${colors.green}http://localhost:${PORT}/mcp${colors.reset}`, 'bright');
    log(`Server logs: ${colors.yellow}tail -f server.log${colors.reset}\n`, 'bright');
    
  } catch (error) {
    log(`\n❌ Error: ${error.message}`, 'red');
    console.error(error);
    process.exit(1);
  }
}

main();
