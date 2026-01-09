import React from 'react'
import { Link } from 'react-router-dom'

const Navigation: React.FC = () => {
  return (
    <header className="w-full py-4 px-6 flex items-center justify-between glass-morph">
      <Link to="/" className="font-bold text-xl">Swar</Link>
      <nav className="flex gap-4">
        <Link to="/how-it-works">How it works</Link>
        <Link to="/features">Features</Link>
        <Link to="/use-cases">Use Cases</Link>
        <Link to="/chat">Chat</Link>
        <Link to="/demo">Demo</Link>
      </nav>
    </header>
  )
}

export default Navigation
