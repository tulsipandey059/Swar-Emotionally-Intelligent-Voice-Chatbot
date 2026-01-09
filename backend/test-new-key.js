// test-new-key.js
import axios from 'axios';

async function testNewKey() {
  const apiKey = 'sk_d3240b3c7c4e4e17a43bbe57a02f0f7dd9dfe20564d07d23';
  
  try {
    console.log('🧪 Testing NEW ElevenLabs API key permissions...');
    
    // Test 1: Check if we can access voices (read permission)
    const voicesResponse = await axios.get('https://api.elevenlabs.io/v1/voices', {
      headers: { 'xi-api-key': apiKey }
    });
    console.log('✅ Read permission OK - Available voices:', voicesResponse.data.voices.length);
    
    // Test 2: Check user info to see permissions
    const userResponse = await axios.get('https://api.elevenlabs.io/v1/user', {
      headers: { 'xi-api-key': apiKey }
    });
    console.log('✅ User info:', userResponse.data);
    
  } catch (error) {
    console.error('❌ API Key test failed:');
    console.error('Error:', error.response?.data || error.message);
  }
}

testNewKey();