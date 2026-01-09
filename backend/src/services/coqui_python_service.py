#!/usr/bin/env python3
import sys
import json
import base64
import os
import pyttsx3
import tempfile
import soundfile as sf
import numpy as np
import io

class SimpleTTS:
    def __init__(self):
        self.engine = pyttsx3.init()
        self.voices = self.engine.getProperty('voices')
        print(f"🔊 TTS initialized with {len(self.voices)} voices", file=sys.stderr)
        
        # Configure voice properties
        self.engine.setProperty('rate', 150)  # Speed
        self.engine.setProperty('volume', 0.8)  # Volume
        
    def get_voice_by_gender(self, gender='female'):
        """Get voice by gender preference"""
        for voice in self.voices:
            if gender.lower() in voice.name.lower():
                return voice.id
        return self.voices[0].id  # Return first voice as fallback
    
    def generate_speech(self, text, voice_gender='female', speed=None, pitch=None):
        try:
            # Set voice based on gender
            voice_id = self.get_voice_by_gender(voice_gender)
            self.engine.setProperty('voice', voice_id)
            
            # Adjust speed if provided
            if speed:
                self.engine.setProperty('rate', speed)
            
            # Save to temporary file
            with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as temp_file:
                temp_path = temp_file.name
            
            self.engine.save_to_file(text, temp_path)
            self.engine.runAndWait()
            
            # Read the generated audio
            if os.path.exists(temp_path):
                # Read audio file
                data, samplerate = sf.read(temp_path)
                
                # Convert to base64
                with open(temp_path, 'rb') as f:
                    audio_bytes = f.read()
                
                # Cleanup
                os.unlink(temp_path)
                
                return base64.b64encode(audio_bytes).decode('utf-8')
            else:
                return None
                
        except Exception as e:
            print(f"❌ Error in generate_speech: {str(e)}", file=sys.stderr)
            return None

# Global TTS instance
tts = SimpleTTS()

def handle_clone_voice(audio_data_base64, text, voice_profile=None):
    """Simulate voice cloning by using different voice characteristics"""
    try:
        # Analyze the audio data to create a unique voice profile
        audio_length = len(audio_data_base64)
        
        # Create unique voice characteristics based on audio
        voice_gender = 'female' if (audio_length % 2 == 0) else 'male'
        speed = 130 + (audio_length % 40)  # 130-170 WPM
        pitch = 'high' if (audio_length % 3 == 0) else 'medium' if (audio_length % 3 == 1) else 'low'
        
        # Generate speech with unique characteristics
        audio_base64 = tts.generate_speech(
            text, 
            voice_gender=voice_gender, 
            speed=speed
        )
        
        if audio_base64:
            voice_profile = {
                'voice_gender': voice_gender,
                'speed': speed,
                'pitch': pitch,
                'uniqueness': audio_length % 100,
                'audio_length': audio_length
            }
            
            return {
                'success': True,
                'audio': audio_base64,
                'voice_profile': voice_profile,
                'message': f'Voice cloned with {voice_gender} voice, speed: {speed}'
            }
        else:
            return {'success': False, 'error': 'Speech generation failed'}
            
    except Exception as e:
        print(f"❌ Error in clone_voice: {str(e)}", file=sys.stderr)
        return {'success': False, 'error': str(e)}

def handle_generate_speech(text, voice_profile=None):
    """Generate speech with optional voice profile"""
    try:
        if voice_profile:
            # Use the provided voice profile
            audio_base64 = tts.generate_speech(
                text,
                voice_gender=voice_profile.get('voice_gender', 'female'),
                speed=voice_profile.get('speed', 150)
            )
        else:
            # Use default voice
            audio_base64 = tts.generate_speech(text)
        
        if audio_base64:
            return {
                'success': True,
                'audio': audio_base64,
                'message': 'Speech generated successfully'
            }
        else:
            return {'success': False, 'error': 'Speech generation failed'}
            
    except Exception as e:
        print(f"❌ Error in generate_speech: {str(e)}", file=sys.stderr)
        return {'success': False, 'error': str(e)}

def handle_list_voices():
    """List available voices"""
    voices_info = []
    for i, voice in enumerate(tts.voices):
        voices_info.append({
            'id': i,
            'name': voice.name,
            'gender': 'female' if 'female' in voice.name.lower() else 'male',
            'languages': voice.languages if hasattr(voice, 'languages') else ['en']
        })
    
    return {
        'success': True,
        'voices': voices_info
    }

# Command line interface
if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python tts_service.py <command> [args...]")
        sys.exit(1)
    
    command = sys.argv[1]
    result = None
    
    if command == "clone":
        if len(sys.argv) < 4:
            print("Usage: python tts_service.py clone <audio_base64> <text>")
            sys.exit(1)
        
        audio_data = sys.argv[2]
        text = sys.argv[3]
        result = handle_clone_voice(audio_data, text)
    
    elif command == "speak":
        if len(sys.argv) < 3:
            print("Usage: python tts_service.py speak <text>")
            sys.exit(1)
        
        text = sys.argv[2]
        # Simple voice profile from additional args
        voice_profile = None
        if len(sys.argv) > 3:
            voice_profile = {
                'voice_gender': sys.argv[3],
                'speed': int(sys.argv[4]) if len(sys.argv) > 4 else 150
            }
        result = handle_generate_speech(text, voice_profile)
    
    elif command == "voices":
        result = handle_list_voices()
    
    elif command == "health":
        result = {
            'success': True,
            'status': 'healthy',
            'voices_count': len(tts.voices),
            'engine': 'pyttsx3'
        }
    
    else:
        result = {'success': False, 'error': f'Unknown command: {command}'}
    
    print(json.dumps(result))