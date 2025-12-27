import { useState } from 'react'
import './PublishTimeSelector.scss'

interface PublishTimeSelectorProps {
  selected: string
  onSelect: (time: string) => void
}

function PublishTimeSelector({ selected, onSelect }: PublishTimeSelectorProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false)
  const times = ['Ahora', 'Unir a']

  return (
    <div className="publish-time-selector">
      <div className="time-selector-header">
        <label>Aplicando al subtitulo:</label>
        <button className="info-button" title="Information">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="16" x2="12" y2="12"/>
            <line x1="12" y1="8" x2="12.01" y2="8"/>
          </svg>
        </button>
      </div>
      <div className="time-options">
        {times.map((time) => (
          <button
            key={time}
            className={`time-option ${selected === time ? 'active' : ''}`}
            onClick={() => {
              onSelect(time)
              setIsOpen(false)
            }}
          >
            {time}
          </button>
        ))}
        <button className="more-options">⋯</button>
      </div>
    </div>
  )
}

export default PublishTimeSelector
