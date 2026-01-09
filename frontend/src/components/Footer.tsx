import React from 'react'

const Footer: React.FC = () => {
  return (
    <footer className="w-full py-6 px-6 text-sm opacity-80">
      <div className="flex items-center justify-between">
        <div>© Swar 2025</div>
        <div className="flex gap-4">
          <a href="#">GitHub</a>
          <a href="#">Privacy</a>
          <a href="#">Contact</a>
        </div>
      </div>
      <div className="mt-2 text-xs">Swar is listening... Emotion Sync: 98% 💬💗</div>
    </footer>
  )
}

export default Footer
