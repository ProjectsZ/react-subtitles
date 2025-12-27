import './PlatformSelector.scss'

interface PlatformSelectorProps {
  selected: string
  onSelect: (platform: string) => void
}

const platforms = [
  { 
    id: 'aetherAI', 
    name: 'aetherAI', 
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 2L2 7l10 5 10-5-10-5z"/>
        <path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>
      </svg>
    )
  },
  { 
    id: 'Cortex', 
    name: 'Cortex', 
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="18" cy="5" r="3"/>
        <circle cx="6" cy="12" r="3"/>
        <circle cx="18" cy="19" r="3"/>
        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
      </svg>
    )
  },
  { 
    id: 'Coinnect', 
    name: 'Coinnect', 
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
      </svg>
    )
  },
  { 
    id: 'Pixify', 
    name: 'Pixify', 
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
      </svg>
    )
  }
]

function PlatformSelector({ selected, onSelect }: PlatformSelectorProps) {
  return (
    <div className="platform-selector">
      {platforms.map((platform) => (
        <button
          key={platform.id}
          className={`platform-chip ${selected === platform.name ? 'active' : ''}`}
          onClick={() => onSelect(platform.name)}
        >
          <span className="platform-icon">{platform.icon}</span>
          <span className="platform-name">{platform.name}</span>
        </button>
      ))}
    </div>
  )
}

export default PlatformSelector
