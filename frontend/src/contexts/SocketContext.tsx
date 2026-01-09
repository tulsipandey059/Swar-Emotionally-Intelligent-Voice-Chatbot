import React, { createContext, useContext, useEffect, useState, useRef } from 'react'
import { io, Socket } from 'socket.io-client'

interface SocketContextType {
  socket: Socket | null
  isConnected: boolean
  connectionAttempts: number
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
  connectionAttempts: 0
})

export const useSocket = () => useContext(SocketContext)

interface SocketProviderProps {
  children: React.ReactNode
}

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [isConnected, setIsConnected] = useState<boolean>(false)
  const [connectionAttempts, setConnectionAttempts] = useState<number>(0)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    const initializeSocket = (): void => {
      try {
        console.log('🔄 Initializing socket connection...')
        
        const newSocket = io('http://localhost:3000', {
          transports: ['websocket', 'polling'],
          upgrade: true,
          timeout: 10000,
          reconnectionAttempts: 5,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
        })

        newSocket.on('connect', () => {
          console.log('✅ Connected to server')
          setIsConnected(true)
          setConnectionAttempts(0)
        })

        newSocket.on('disconnect', (reason: string) => {
          console.log('❌ Disconnected from server:', reason)
          setIsConnected(false)
          handleReconnection()
        })

        newSocket.on('connect_error', (error: Error) => {
          console.error('❌ Socket connection error:', error)
          setIsConnected(false)
          handleReconnection()
        })

        newSocket.on('reconnect_attempt', (attempt: number) => {
          console.log(`🔄 Reconnection attempt ${attempt}`)
          setConnectionAttempts(attempt)
        })

        newSocket.on('reconnect_failed', () => {
          console.error('❌ All reconnection attempts failed')
          setIsConnected(false)
        })

        setSocket(newSocket)

      } catch (error) {
        console.error('💥 Socket initialization failed:', error)
        handleReconnection()
      }
    }

    const handleReconnection = (): void => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }

      reconnectTimeoutRef.current = setTimeout(() => {
        if (connectionAttempts < 5) {
          console.log('🔄 Attempting reconnection...')
          initializeSocket()
        }
      }, Math.min(1000 * Math.pow(2, connectionAttempts), 30000))
    }

    initializeSocket()

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }
      if (socket) {
        console.log('🧹 Cleaning up socket connection')
        socket.disconnect()
        socket.removeAllListeners()
      }
    }
  }, [connectionAttempts])

  return (
    <SocketContext.Provider value={{ socket, isConnected, connectionAttempts }}>
      {children}
    </SocketContext.Provider>
  )
}