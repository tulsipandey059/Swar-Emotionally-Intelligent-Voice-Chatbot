import React from 'react'

const Toolbar: React.FC = () => {
  return (
    <div className="glass-morph rounded-2xl p-4 flex items-center justify-between">
      <div className="text-sm opacity-80">Toolbar</div>
      <div className="flex gap-2 text-xs">
        <button className="btn-glow">Upload Voice</button>
        <button className="btn-glow">Switch Persona</button>
        <button className="btn-glow">Clear Chat</button>
        <button className="btn-glow">Start Demo</button>
      </div>
    </div>
  )
}

export default Toolbar
