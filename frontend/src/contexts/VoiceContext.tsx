import React, { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react'
import { useSocket } from './SocketContext'

// Public type for voice samples
export interface VoiceSample {
  id: string
  name: string
  createdAt: Date
  size: number
  mimeType: string
}

interface VoiceContextType {
  isRecording: boolean
  audioLevel: number
  recordedBlob: Blob | null
  startRecording: () => Promise<void>
  stopRecording: () => Promise<void>
  isPlaying: boolean
  playAudio: (audioBlob?: Blob) => Promise<void>
  uploadAudio: (audioBlob: Blob, fileName?: string) => Promise<boolean>
  samples: VoiceSample[]
  saveCurrentAsSample: (name?: string) => Promise<boolean>
  deleteSample: (id: string) => void
  playSample: (id: string) => Promise<void>
  uploadSample: (id: string) => Promise<boolean>
}

const VoiceContext = createContext<VoiceContextType | undefined>(undefined)

export const useVoice = (): VoiceContextType => {
  const context = useContext(VoiceContext)
  if (!context) throw new Error('useVoice must be used within VoiceProvider')
  return context
}

interface VoiceProviderProps {
  children: React.ReactNode
}

export const VoiceProvider: React.FC<VoiceProviderProps> = ({ children }) => {
  const [isRecording, setIsRecording] = useState<boolean>(false)
  const [audioLevel, setAudioLevel] = useState<number>(0)
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null)
  const [isPlaying, setIsPlaying] = useState<boolean>(false)
  const [samples, setSamples] = useState<VoiceSample[]>([])
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const { socket } = useSocket()

  // Types and storage keys
  const SAMPLES_KEY = 'swar_voice_samples_v1'
  interface StoredSample {
    id: string
    name: string
    createdAt: number
    mimeType: string
    dataUrl: string
    size: number
  }

  const loadSamplesFromStorage = useCallback((): void => {
    try {
      const raw = localStorage.getItem(SAMPLES_KEY)
      if (!raw) { setSamples([]); return }
      const arr: StoredSample[] = JSON.parse(raw)
      setSamples(arr.map(s => ({ id: s.id, name: s.name, createdAt: new Date(s.createdAt), size: s.size, mimeType: s.mimeType })))
    } catch (e) {
      console.error('❌ Failed to load voice samples', e)
      setSamples([])
    }
  }, [])

  const saveSamplesToStorage = useCallback((updater: (prev: StoredSample[]) => StoredSample[]) => {
    const prevRaw = localStorage.getItem(SAMPLES_KEY)
    const prevArr: StoredSample[] = prevRaw ? JSON.parse(prevRaw) : []
    const next = updater(prevArr)
    localStorage.setItem(SAMPLES_KEY, JSON.stringify(next))
    setSamples(next.map(s => ({ id: s.id, name: s.name, createdAt: new Date(s.createdAt), size: s.size, mimeType: s.mimeType })))
  }, [])

  useEffect(() => {
    loadSamplesFromStorage()
  }, [loadSamplesFromStorage])

  const startRecording = useCallback(async (): Promise<void> => {
    try {
      console.log('🎤 Starting recording...')
      
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Browser does not support audio recording')
      }

      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100,
        } 
      })

      // Setup audio visualization
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)()
      const source = audioContextRef.current.createMediaStreamSource(stream)
      analyserRef.current = audioContextRef.current.createAnalyser()
      analyserRef.current.fftSize = 256
      source.connect(analyserRef.current)

      // Setup media recorder
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      })

      audioChunksRef.current = []

      mediaRecorderRef.current.ondataavailable = (event: BlobEvent) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorderRef.current.onstop = (): void => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        setRecordedBlob(audioBlob)
        console.log('✅ Recording stopped, blob created:', audioBlob.size)
      }

      mediaRecorderRef.current.start(100)
      setIsRecording(true)

      // Audio level monitoring
      const updateAudioLevel = (): void => {
        if (analyserRef.current && isRecording) {
          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
          analyserRef.current.getByteFrequencyData(dataArray)
          
          let sum = 0
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i]
          }
          const average = sum / dataArray.length
          setAudioLevel(average / 255)
          
          requestAnimationFrame(updateAudioLevel)
        }
      }

      updateAudioLevel()

    } catch (error) {
      console.error('❌ Recording failed:', error)
      alert(`Recording error: ${(error as Error).message}. Please check microphone permissions.`)
    }
  }, [isRecording])

  const stopRecording = useCallback(async (): Promise<void> => {
    try {
      console.log('🛑 Stopping recording...')
      
      if (mediaRecorderRef.current && isRecording) {
        mediaRecorderRef.current.stop()
        
        // Stop all tracks
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop())
        
        setIsRecording(false)
        setAudioLevel(0)

        if (audioContextRef.current) {
          await audioContextRef.current.close()
          audioContextRef.current = null
        }
      }
    } catch (error) {
      console.error('❌ Error stopping recording:', error)
    }
  }, [isRecording])

  const playAudio = useCallback(async (audioBlob?: Blob): Promise<void> => {
    try {
      const blobToPlay = audioBlob || recordedBlob
      if (!blobToPlay) {
        console.warn('⚠️ No audio to play')
        return
      }

      const audioUrl = URL.createObjectURL(blobToPlay)
      const audio = new Audio(audioUrl)
      
      audio.onplay = () => setIsPlaying(true)
      audio.onended = () => {
        setIsPlaying(false)
        URL.revokeObjectURL(audioUrl)
      }
      audio.onerror = () => {
        console.error('❌ Audio playback error')
        setIsPlaying(false)
        URL.revokeObjectURL(audioUrl)
      }

      await audio.play()
    } catch (error) {
      console.error('❌ Play audio failed:', error)
      setIsPlaying(false)
    }
  }, [recordedBlob])

  const uploadAudio = useCallback(async (audioBlob: Blob, fileName: string = 'recording.webm'): Promise<boolean> => {
    if (!socket) {
      console.error('❌ No socket connection for upload')
      return false
    }

    try {
      console.log('📤 Uploading audio...')
      
      // Convert blob to base64 for transmission
      const reader = new FileReader()
      
      return new Promise((resolve) => {
        reader.onload = () => {
          const base64Audio = (reader.result as string).split(',')[1]
          
          socket.emit('voice:upload', {
            audioData: base64Audio,
            fileName: fileName,
            fileSize: audioBlob.size,
            timestamp: new Date().toISOString(),
            type: 'recording'
          }, (response: any) => {
            console.log('✅ Upload response:', response)
            resolve(true)
          })
        }
        
        reader.onerror = () => {
          console.error('❌ File reading failed')
          resolve(false)
        }
        
        reader.readAsDataURL(audioBlob)
      })

    } catch (error) {
      console.error('❌ Upload failed:', error)
      return false
    }
  }, [socket])

  // Samples management
  const blobToDataUrl = (blob: Blob): Promise<string> => new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result as string)
    r.onerror = () => reject(new Error('Failed to read blob'))
    r.readAsDataURL(blob)
  })

  const dataUrlToBlob = async (dataUrl: string): Promise<Blob> => {
    const res = await fetch(dataUrl)
    return await res.blob()
  }

  const saveCurrentAsSample = useCallback(async (name?: string): Promise<boolean> => {
    try {
      if (!recordedBlob) {
        console.warn('⚠️ No recording to save as sample')
        return false
      }
      const dataUrl = await blobToDataUrl(recordedBlob)
      const id = Date.now().toString()
      const createdAt = Date.now()
      const mimeType = recordedBlob.type || 'audio/webm'
      const size = recordedBlob.size
      const displayName = name?.trim() || `Sample ${new Date(createdAt).toLocaleString()}`

      saveSamplesToStorage(prev => [{ id, name: displayName, createdAt, mimeType, dataUrl, size }, ...prev].slice(0, 20))
      console.log('💾 Saved voice sample:', displayName)
      return true
    } catch (e) {
      console.error('❌ Failed to save sample', e)
      return false
    }
  }, [recordedBlob, saveSamplesToStorage])

  const deleteSample = useCallback((id: string): void => {
    saveSamplesToStorage(prev => prev.filter(s => s.id !== id))
  }, [saveSamplesToStorage])

  const playSample = useCallback(async (id: string): Promise<void> => {
    try {
      const raw = localStorage.getItem(SAMPLES_KEY)
      if (!raw) return
      const arr: StoredSample[] = JSON.parse(raw)
      const s = arr.find(x => x.id === id)
      if (!s) return
      const blob = await dataUrlToBlob(s.dataUrl)
      await playAudio(blob)
    } catch (e) {
      console.error('❌ Failed to play sample', e)
    }
  }, [playAudio])

  const uploadSample = useCallback(async (id: string): Promise<boolean> => {
    try {
      const raw = localStorage.getItem(SAMPLES_KEY)
      if (!raw) return false
      const arr: StoredSample[] = JSON.parse(raw)
      const s = arr.find(x => x.id === id)
      if (!s) return false
      const blob = await dataUrlToBlob(s.dataUrl)
      return await uploadAudio(blob, s.name.replace(/\s+/g, '_') + '.webm')
    } catch (e) {
      console.error('❌ Failed to upload sample', e)
      return false
    }
  }, [uploadAudio])

  return (
    <VoiceContext.Provider value={{
      isRecording,
      audioLevel,
      recordedBlob,
      startRecording,
      stopRecording,
      isPlaying,
      playAudio,
      uploadAudio,
      samples,
      saveCurrentAsSample,
      deleteSample,
      playSample,
      uploadSample
    }}>
      {children}
    </VoiceContext.Provider>
  )
}