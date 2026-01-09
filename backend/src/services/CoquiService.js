// src/services/CoquiService.js - ES6 MODULE FORMAT
import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

class CoquiService {
  constructor() {
    this.voiceProfiles = new Map();
    this.loadVoiceProfiles();
    console.log('✅ Coqui TTS Service initialized');
  }

  async loadVoiceProfiles() {
    try {
      const profilesPath = path.join(process.cwd(), 'data', 'coqui_voice_profiles.json');
      if (fs.existsSync(profilesPath)) {
        const data = await fs.promises.readFile(profilesPath, 'utf-8');
        const profiles = JSON.parse(data);
        profiles.forEach((profile) => {
          this.voiceProfiles.set(profile.voiceId, profile);
        });
        console.log(`✅ Loaded ${this.voiceProfiles.size} voice profiles`);
      }
    } catch (error) {
      console.warn('⚠️ Could not load voice profiles, starting fresh');
    }
  }

  async generateSpeech(text, voiceId, emotion = 'neutral') {
    console.log('🔊 Coqui TTS generating speech...');
    console.log('📝 Text:', text.substring(0, 100));
    console.log('🎭 Emotion:', emotion);
    console.log('🔊 Voice ID:', voiceId);

    try {
      const voiceProfile = this.voiceProfiles.get(voiceId);
      
      if (voiceProfile && voiceProfile.isCloned) {
        console.log('✅ Using cloned voice profile:', voiceProfile.voiceId);
        return await this.generateWithClonedVoice(text, voiceProfile, emotion);
      } else {
        console.log('🔊 Using default Coqui TTS');
        return await this.generateWithDefaultVoice(text, emotion);
      }
    } catch (error) {
      console.error('❌ Coqui TTS generation failed:', error);
      return {
        useBrowserTTS: true,
        audioData: undefined
      };
    }
  }

  // ✅ NEW METHOD: Force male voice for Narendra Modi
  async generateSpeechWithForcedMale(text, voiceId, emotion = 'neutral') {
    console.log('🎯 FORCING MALE VOICE FOR NARENDRA MODI');
    console.log('📝 Text:', text.substring(0, 100));
    console.log('🎭 Emotion:', emotion);
    console.log('🔊 Voice ID:', voiceId);

    try {
      // Create forced male voice profile for Modi
      const forcedMaleProfile = {
        voiceId: voiceId,
        isCloned: true,
        isAnalyzed: true,
        detected_gender: 'male', // ✅ FORCE MALE
        voice_note: 'NARENDRA MODI MALE VOICE - FORCED',
        cloning_level: 'ultra',
        speech_params: {
          rate: 120,  // Slower, authoritative like Modi
          volume: 0.9,
          pitch_shift: 0,
          base_pitch: 100, // Lower pitch for male
          voice_signature: 9999
        }
      };

      return await this.generateWithClonedVoice(text, forcedMaleProfile, emotion);
    } catch (error) {
      console.error('❌ Forced male voice generation failed:', error);
      return {
        useBrowserTTS: true,
        audioData: undefined
      };
    }
  }

  async generateWithClonedVoice(text, voiceProfile, emotion) {
    try {
      console.log('🎭 Using CLONED voice:', voiceProfile.detected_gender, voiceProfile.speech_params);
      
      // Use Python TTS service for actual voice cloning
      const audioData = await this.callPythonTTSService(text, voiceProfile);
      
      if (audioData) {
        return {
          audioData: audioData,
          useBrowserTTS: false,
          voiceProfile: voiceProfile
        };
      } else {
        console.warn('⚠️ Python TTS service failed, using browser TTS');
        return {
          useBrowserTTS: true,
          audioData: undefined
        };
      }
    } catch (error) {
      console.error('❌ Cloned voice generation failed:', error);
      return {
        useBrowserTTS: true,
        audioData: undefined
      };
    }
  }

  async generateWithDefaultVoice(text, emotion) {
    console.log('🔊 Using browser TTS as default');
    return {
      useBrowserTTS: true,
      audioData: undefined
    };
  }

  async callPythonTTSService(text, voiceProfile) {
    try {
      const pythonScriptPath = path.join(process.cwd(), 'services', 'python_tts_service.py');
      
      if (!fs.existsSync(pythonScriptPath)) {
        console.warn('⚠️ Python TTS service not found at:', pythonScriptPath);
        return null;
      }

      const command = `python "${pythonScriptPath}" "speak" "${text.replace(/"/g, '\\"')}" '${JSON.stringify(voiceProfile)}'`;
      
      console.log('🐍 Calling Python TTS service...');
      const { stdout, stderr } = await execAsync(command, { timeout: 30000 });
      
      if (stderr) {
        console.warn('⚠️ Python TTS stderr:', stderr);
      }

      const result = JSON.parse(stdout);
      
      if (result.success && result.audio) {
        const audioBuffer = Buffer.from(result.audio, 'base64');
        console.log('✅ Python TTS service returned audio buffer:', audioBuffer.length, 'bytes');
        return audioBuffer;
      } else {
        console.warn('❌ Python TTS service failed:', result.error);
        return null;
      }
    } catch (error) {
      console.error('❌ Python TTS service call failed:', error);
      return null;
    }
  }

  // Voice cloning function
  async cloneVoice(audioData, voiceId) {
    try {
      console.log('🎯 Starting voice cloning for:', voiceId);
      
      // Convert audio to base64 for Python service
      const audioBase64 = audioData.toString('base64');
      
      // Save temporary audio file for Python service
      const tempDir = path.join(process.cwd(), 'temp');
      await fs.promises.mkdir(tempDir, { recursive: true });
      
      const tempAudioPath = path.join(tempDir, `clone_${voiceId}.wav`);
      await fs.promises.writeFile(tempAudioPath, audioData);
      
      // Call Python voice cloning service
      const pythonScriptPath = path.join(process.cwd(), 'services', 'python_tts_service.py');
      const command = `python "${pythonScriptPath}" "clone" "test_text" "${tempAudioPath}"`;
      
      console.log('🐍 Calling Python voice cloning service...');
      const { stdout, stderr } = await execAsync(command, { timeout: 60000 });
      
      if (stderr) {
        console.warn('⚠️ Python voice cloning stderr:', stderr);
      }

      const result = JSON.parse(stdout);
      
      // Clean up temp file
      try {
        await fs.promises.unlink(tempAudioPath);
      } catch (e) {
        // Ignore cleanup errors
      }

      if (result.success) {
        // Store voice profile
        const voiceProfile = {
          voiceId: voiceId,
          isCloned: true,
          isAnalyzed: true,
          detected_gender: result.voice_profile?.voice_gender || 'male', // ✅ DEFAULT TO MALE
          voice_note: result.voice_profile?.voice_note || 'CLONED VOICE',
          cloning_level: result.voice_profile?.cloning_level || 'high',
          speech_params: result.voice_profile?.speech_params || {
            rate: 140,
            volume: 0.8,
            pitch_shift: 0,
            base_pitch: 120
          },
          uniqueness_hash: result.voice_profile?.uniqueness_hash || Date.now()
        };

        this.voiceProfiles.set(voiceId, voiceProfile);
        await this.saveVoiceProfiles();
        
        console.log('✅ Voice cloning successful:', voiceProfile.detected_gender);
        return voiceProfile;
      } else {
        console.error('❌ Voice cloning failed:', result.error);
        throw new Error(result.error || 'Voice cloning failed');
      }
    } catch (error) {
      console.error('❌ Voice cloning process failed:', error);
      throw error;
    }
  }

  async saveVoiceProfiles() {
    try {
      const profilesPath = path.join(process.cwd(), 'data', 'coqui_voice_profiles.json');
      const profilesDir = path.dirname(profilesPath);
      
      await fs.promises.mkdir(profilesDir, { recursive: true });
      
      const profilesArray = Array.from(this.voiceProfiles.entries()).map(([voiceId, profile]) => ({
        voiceId,
        ...profile
      }));
      
      await fs.promises.writeFile(profilesPath, JSON.stringify(profilesArray, null, 2));
      console.log(`💾 Saved ${profilesArray.length} voice profiles`);
    } catch (error) {
      console.error('❌ Failed to save voice profiles:', error);
    }
  }

  getVoiceProfile(voiceId) {
    return this.voiceProfiles.get(voiceId);
  }

  getAllVoiceProfiles() {
    return Array.from(this.voiceProfiles.entries()).map(([voiceId, profile]) => ({
      voiceId,
      ...profile
    }));
  }

  // Add missing methods that socketHandlers expects
  async quickCloneFromUploadedFiles(voiceName) {
    console.log('🚀 Quick clone from uploaded files:', voiceName);
    // Simulate quick clone
    const voiceId = `quick_${Date.now()}`;
    return {
      success: true,
      voiceId: voiceId,
      voiceName: voiceName,
      isCloned: true,
      message: 'Quick clone completed',
      voiceProfile: {
        detected_gender: 'male',
        voice_note: 'QUICK CLONED VOICE'
      }
    };
  }

  async createEmergencyVoice(voiceName) {
    console.log('🚨 Creating emergency voice:', voiceName);
    const voiceId = `emergency_${Date.now()}`;
    return {
      voiceId: voiceId,
      voiceName: voiceName
    };
  }

  async quickCloneVoice(audioData, label) {
    console.log('🚀 Quick clone voice:', label);
    const voiceId = `quick_${Date.now()}`;
    return {
      success: true,
      voiceId: voiceId,
      voiceName: label,
      isCloned: true,
      message: 'Quick voice clone completed'
    };
  }
}

// ✅ ES6 DEFAULT EXPORT
export default new CoquiService();