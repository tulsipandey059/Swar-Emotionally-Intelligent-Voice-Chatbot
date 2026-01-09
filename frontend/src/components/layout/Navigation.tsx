import React from 'react'
import { Link, useLocation } from 'react-router-dom'

const Navigation: React.FC = () => {
  const location = useLocation()

  const isActive = (path: string) => {
    return location.pathname === path
  }

  const navItemClass = (path: string) => {
    const baseClass = "px-4 py-2 rounded-lg transition-all duration-300 font-medium text-sm"
    const activeClass = "bg-white/20 text-white shadow-lg backdrop-blur-lg"
    const inactiveClass = "text-gray-300 hover:text-white hover:bg-white/10"
    
    return `${baseClass} ${isActive(path) ? activeClass : inactiveClass}`
  }

  return (
    <header className="w-full py-4 px-6 flex items-center justify-between bg-white/5 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50">
      {/* Logo */}
      <Link to="/" className="flex items-center space-x-3 group">
        <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300">
          <span className="text-white font-bold text-lg">S</span>
        </div>
        <div>
          <h1 className="font-bold text-xl text-white">Swar AI</h1>
          <p className="text-xs text-gray-400">Emotional Intelligence Companion</p>
        </div>
      </Link>

      {/* Navigation Links */}
      <nav className="flex items-center space-x-1">
        <Link to="/how-it-works" className={navItemClass('/how-it-works')}>
          🛠️ How it works
        </Link>
        
        <Link to="/features" className={navItemClass('/features')}>
          ✨ Features
        </Link>
        
        <Link to="/use-cases" className={navItemClass('/use-cases')}>
          🎯 Use Cases
        </Link>
        
        {/* Separate Chat Links */}
        <Link to="/text-chat" className={navItemClass('/text-chat')}>
          💬 Text Chat
        </Link>
        
        <Link to="/voice-chat" className={navItemClass('/voice-chat')}>
          🎤 Voice Lab
        </Link>

        <Link to="/demo" className={navItemClass('/demo')}>
          🚀 Demo
        </Link>

        {/* Quick Action Button */}
        <Link 
          to="/text-chat" 
          className="ml-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold hover:scale-105 transition-all duration-300 shadow-lg shadow-purple-500/25 flex items-center space-x-2 text-sm"
        >
          <span>✨</span>
          <span>Start Chat</span>
        </Link>
      </nav>
    </header>
  )
}

export default Navigation