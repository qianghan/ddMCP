#!/usr/bin/env node

/**
 * Test Script: Advanced Parameter Updates
 * 
 * This script verifies that mid-stream updates for advanced parameters work correctly.
 * Tests:
 * 1. Create a stream with basic parameters
 * 2. Update with ControlNet
 * 3. Update ControlNet scale
 * 4. Update with negative prompt
 * 5. Update with IP-Adapter
 * 6. Update resolution
 * 7. Verify all parameters are preserved
 */

import 'dotenv/config';

const DAYDREAM_URL = process.env.DAYDREAM_URL || 'https://api.daydream.live';
const DAYDREAM_KEY = process.env.DAYDREAM_KEY;

if (!DAYDREAM_KEY) {
  console.error('❌ Error: DAYDREAM_KEY not found in environment');
  process.exit(1);
}

// Helper function for API calls
async function ddFetch(path, init = {}) {
  const url = `${DAYDREAM_URL}${path}`;
  const headers = {
    'Authorization': `Bearer ${DAYDREAM_KEY}`,
    'Content-Type': 'application/json',
    ...init.headers
  };

  const response = await fetch(url, { ...init, headers });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API error (${response.status}): ${errorText}`);
  }
  
  return response.json();
}

// Test helper functions
let testResults = {
  passed: 0,
  failed: 0,
  tests: []
};

function logTest(name, passed, details = '') {
  const icon = passed ? '✅' : '❌';
  console.log(`${icon} ${name}`);
  if (details) console.log(`   ${details}`);
  
  testResults.tests.push({ name, passed, details });
  if (passed) testResults.passed++;
  else testResults.failed++;
}

// Add delay helper
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Retry helper for waiting for stream to be ready
async function waitForStreamReady(sessionId, maxRetries = 10, delayMs = 3000) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const state = await ddFetch(`/v1/streams/${sessionId}`);
      if (state && state.params) {
        return state;
      }
    } catch (error) {
      if (!error.message.includes('not ready') && !error.message.includes('404')) {
        throw error;
      }
    }
    console.log(`   ⏳ Stream not ready yet, waiting... (attempt ${i + 1}/${maxRetries})`);
    await delay(delayMs);
  }
  throw new Error('Stream did not become ready in time');
}

// Main test function
async function runTests() {
  console.log('🧪 Testing Advanced Parameter Updates\n');
  console.log('=' .repeat(60));
  
  let sessionId = null;
  
  try {
    // Test 1: Create a basic stream
    console.log('\n📋 Test 1: Create Basic Stream');
    console.log('-'.repeat(60));
    
    const createResponse = await ddFetch('/v1/streams', {
      method: 'POST',
      body: JSON.stringify({
        pipeline_id: 'pip_SD-turbo',
        params: {
          prompt: 'test scene for parameter updates',
          num_inference_steps: 10,
          seed: 42
        }
      })
    });
    
    sessionId = createResponse.id;
    logTest('Create stream', !!sessionId, `Session: ${sessionId}`);
    console.log(`   WHIP URL: ${createResponse.whip_url}`);
    console.log(`   Playback: https://lvpr.tv/?v=${createResponse.output_playback_id}`);
    
    // Test 2: Wait for stream to be ready and get initial state
    console.log('\n📋 Test 2: Wait for Stream Ready & Get Initial State');
    console.log('-'.repeat(60));
    
    const initialState = await waitForStreamReady(sessionId);
    logTest('Stream ready', !!initialState.params, `Prompt: "${initialState.params?.prompt}"`);
    console.log('   Initial params:', JSON.stringify(initialState.params, null, 2));
    
    // Test 3: Update with ControlNet (simulating update_prompt_advanced with smart merging)
    console.log('\n📋 Test 3: Add ControlNet via Smart Merge');
    console.log('-'.repeat(60));
    
    // Step 1: GET current state
    const beforeControlNet = await ddFetch(`/v1/streams/${sessionId}`);
    console.log('   ✓ Fetched current state');
    
    // Step 2: MERGE with new ControlNet
    const mergedParams1 = {
      ...beforeControlNet.params,
      controlnets: [
        {
          model_id: 'thibaud/controlnet-sd21-depth-diffusers',
          conditioning_scale: 0.7,
          preprocessor: 'depth_tensorrt',
          preprocessor_params: {},
          enabled: true,
          control_guidance_start: 0.0,
          control_guidance_end: 1.0
        }
      ]
    };
    
    // Step 3: PATCH with complete params
    await ddFetch(`/v1/streams/${sessionId}`, {
      method: 'PATCH',
      body: JSON.stringify({ params: mergedParams1 })
    });
    
    logTest('Add ControlNet', true, 'Depth ControlNet at scale 0.7');
    
    // Wait for update to apply
    await delay(1000);
    
    // Verify ControlNet was added
    const afterControlNet = await ddFetch(`/v1/streams/${sessionId}`);
    const hasControlNet = afterControlNet.params?.controlnets?.length > 0;
    logTest('Verify ControlNet added', hasControlNet, 
      hasControlNet ? `Found ${afterControlNet.params.controlnets.length} ControlNet(s)` : 'No ControlNets found');
    
    if (hasControlNet) {
      console.log('   ControlNet config:', JSON.stringify(afterControlNet.params.controlnets[0], null, 2));
    }
    
    // Test 4: Update ControlNet scale (simulating changing just the scale)
    console.log('\n📋 Test 4: Update ControlNet Scale');
    console.log('-'.repeat(60));
    
    // Step 1: GET current state
    const beforeScaleUpdate = await ddFetch(`/v1/streams/${sessionId}`);
    console.log('   ✓ Fetched current state');
    
    // Step 2: MERGE - update just the scale
    const mergedParams2 = {
      ...beforeScaleUpdate.params,
      controlnets: beforeScaleUpdate.params.controlnets.map(cn => ({
        ...cn,
        conditioning_scale: 0.9  // Change scale from 0.7 to 0.9
      }))
    };
    
    // Step 3: PATCH with complete params
    await ddFetch(`/v1/streams/${sessionId}`, {
      method: 'PATCH',
      body: JSON.stringify({ params: mergedParams2 })
    });
    
    logTest('Update ControlNet scale', true, 'Changed scale from 0.7 to 0.9');
    
    await delay(1000);
    
    // Verify scale was updated
    const afterScaleUpdate = await ddFetch(`/v1/streams/${sessionId}`);
    const newScale = afterScaleUpdate.params?.controlnets?.[0]?.conditioning_scale;
    const scaleCorrect = Math.abs(newScale - 0.9) < 0.01;
    logTest('Verify scale updated', scaleCorrect, `New scale: ${newScale}`);
    
    // Test 5: Add negative prompt
    console.log('\n📋 Test 5: Add Negative Prompt');
    console.log('-'.repeat(60));
    
    const beforeNegative = await ddFetch(`/v1/streams/${sessionId}`);
    const mergedParams3 = {
      ...beforeNegative.params,
      negative_prompt: 'blurry, low quality, distorted, artifacts'
    };
    
    await ddFetch(`/v1/streams/${sessionId}`, {
      method: 'PATCH',
      body: JSON.stringify({ params: mergedParams3 })
    });
    
    logTest('Add negative prompt', true, 'Added negative prompt');
    
    await delay(1000);
    
    const afterNegative = await ddFetch(`/v1/streams/${sessionId}`);
    const hasNegativePrompt = !!afterNegative.params?.negative_prompt;
    logTest('Verify negative prompt', hasNegativePrompt, 
      hasNegativePrompt ? `"${afterNegative.params.negative_prompt}"` : 'Not found');
    
    // Test 6: Update resolution
    console.log('\n📋 Test 6: Update Resolution');
    console.log('-'.repeat(60));
    
    const beforeResolution = await ddFetch(`/v1/streams/${sessionId}`);
    const mergedParams4 = {
      ...beforeResolution.params,
      width: 768,
      height: 768
    };
    
    await ddFetch(`/v1/streams/${sessionId}`, {
      method: 'PATCH',
      body: JSON.stringify({ params: mergedParams4 })
    });
    
    logTest('Update resolution', true, 'Set to 768x768');
    
    await delay(1000);
    
    const afterResolution = await ddFetch(`/v1/streams/${sessionId}`);
    const resolutionCorrect = afterResolution.params?.width === 768 && 
                              afterResolution.params?.height === 768;
    logTest('Verify resolution', resolutionCorrect, 
      `${afterResolution.params?.width}x${afterResolution.params?.height}`);
    
    // Test 7: Add IP-Adapter
    console.log('\n📋 Test 7: Add IP-Adapter');
    console.log('-'.repeat(60));
    
    const beforeIPAdapter = await ddFetch(`/v1/streams/${sessionId}`);
    const mergedParams5 = {
      ...beforeIPAdapter.params,
      ip_adapter: {
        enabled: true,
        scale: 0.6,
        type: 'regular',
        weight_type: 'linear'
      }
    };
    
    await ddFetch(`/v1/streams/${sessionId}`, {
      method: 'PATCH',
      body: JSON.stringify({ params: mergedParams5 })
    });
    
    logTest('Add IP-Adapter', true, 'Added with scale 0.6');
    
    await delay(1000);
    
    const afterIPAdapter = await ddFetch(`/v1/streams/${sessionId}`);
    const hasIPAdapter = afterIPAdapter.params?.ip_adapter?.enabled === true;
    logTest('Verify IP-Adapter', hasIPAdapter, 
      hasIPAdapter ? `Scale: ${afterIPAdapter.params.ip_adapter.scale}` : 'Not found');
    
    // Test 8: Verify all parameters are still present
    console.log('\n📋 Test 8: Verify Parameter Preservation');
    console.log('-'.repeat(60));
    
    const finalState = await ddFetch(`/v1/streams/${sessionId}`);
    const finalParams = finalState.params;
    
    const checks = {
      'Original prompt': !!finalParams.prompt && finalParams.prompt.includes('test scene'),
      'ControlNet present': finalParams.controlnets?.length > 0,
      'ControlNet scale correct': Math.abs(finalParams.controlnets?.[0]?.conditioning_scale - 0.9) < 0.01,
      'Negative prompt present': !!finalParams.negative_prompt,
      'Resolution correct': finalParams.width === 768 && finalParams.height === 768,
      'IP-Adapter present': finalParams.ip_adapter?.enabled === true
    };
    
    console.log('\n   Final Parameters State:');
    Object.entries(checks).forEach(([check, passed]) => {
      logTest(check, passed);
    });
    
    console.log('\n   Complete final params:');
    console.log(JSON.stringify(finalParams, null, 2));
    
    // Test 9: Update multiple parameters at once
    console.log('\n📋 Test 9: Batch Update Multiple Parameters');
    console.log('-'.repeat(60));
    
    const beforeBatch = await ddFetch(`/v1/streams/${sessionId}`);
    const mergedParams6 = {
      ...beforeBatch.params,
      prompt: 'updated test scene with batch changes',
      delta: 0.5,
      guidance_scale: 5.0,
      controlnets: beforeBatch.params.controlnets.map(cn => ({
        ...cn,
        conditioning_scale: 0.8
      })),
      ip_adapter: {
        ...beforeBatch.params.ip_adapter,
        scale: 0.7
      }
    };
    
    await ddFetch(`/v1/streams/${sessionId}`, {
      method: 'PATCH',
      body: JSON.stringify({ params: mergedParams6 })
    });
    
    logTest('Batch update', true, 'Updated prompt, delta, guidance_scale, ControlNet scale, IP-Adapter scale');
    
    await delay(1000);
    
    const afterBatch = await ddFetch(`/v1/streams/${sessionId}`);
    const batchChecks = {
      'Prompt updated': afterBatch.params.prompt.includes('batch changes'),
      'Delta updated': Math.abs(afterBatch.params.delta - 0.5) < 0.01,
      'Guidance scale updated': Math.abs(afterBatch.params.guidance_scale - 5.0) < 0.01,
      'ControlNet scale updated': Math.abs(afterBatch.params.controlnets?.[0]?.conditioning_scale - 0.8) < 0.01,
      'IP-Adapter scale updated': Math.abs(afterBatch.params.ip_adapter?.scale - 0.7) < 0.01
    };
    
    console.log('\n   Batch update verification:');
    Object.entries(batchChecks).forEach(([check, passed]) => {
      logTest(check, passed);
    });
    
  } catch (error) {
    console.error('\n❌ Test failed with error:', error.message);
    logTest('Test execution', false, error.message);
  } finally {
    // Cleanup: Try to stop the stream
    if (sessionId) {
      console.log('\n📋 Cleanup: Stopping Stream');
      console.log('-'.repeat(60));
      try {
        await ddFetch(`/v1/streams/${sessionId}`, { method: 'DELETE' });
        console.log('✅ Stream stopped successfully');
      } catch (error) {
        if (error.message.includes('405')) {
          console.log('ℹ️  Stream will auto-expire (manual deletion not supported)');
        } else {
          console.log('⚠️  Could not stop stream:', error.message);
        }
      }
    }
  }
  
  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(60));
  console.log(`✅ Passed: ${testResults.passed}`);
  console.log(`❌ Failed: ${testResults.failed}`);
  console.log(`📊 Total:  ${testResults.tests.length}`);
  
  const successRate = (testResults.passed / testResults.tests.length * 100).toFixed(1);
  console.log(`\n🎯 Success Rate: ${successRate}%`);
  
  if (testResults.failed === 0) {
    console.log('\n🎉 ALL TESTS PASSED! Advanced parameter updates are working correctly!');
  } else {
    console.log('\n⚠️  Some tests failed. Check the output above for details.');
  }
  
  // Exit with appropriate code
  process.exit(testResults.failed > 0 ? 1 : 0);
}

// Run tests
console.log('🚀 Starting Advanced Parameter Update Tests...\n');
runTests().catch(error => {
  console.error('💥 Fatal error:', error);
  process.exit(1);
});

