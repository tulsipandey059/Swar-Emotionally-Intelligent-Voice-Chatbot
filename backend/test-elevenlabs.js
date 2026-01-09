// test-elevenlabs.js
import axios from 'axios';

async function testElevenLabs() {
  const apiKey = 'f18decf0aa6a8119b7b879f43f3fd081765b00632f71f1f14cfe8d231fd74e47';
  
  try {
    console.log('🧪 Testing ElevenLabs API key...');
    
    const response = await axios.get('https://api.elevenlabs.io/v1/voices', {
      headers: { 'xi-api-key': apiKey }
    });
    
    console.log('✅ API Key WORKS! Available voices:', response.data.voices.length);
    console.log('Voice IDs:', response.data.voices.map(v => v.voice_id));
    
  } catch (error) {
    console.error('❌ API Key FAILED:', error.response?.data || error.message);
  }
}

testElevenLabs();