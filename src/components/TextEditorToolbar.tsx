import { useState } from 'react'
import './TextEditorToolbar.scss'

interface TextEditorToolbarProps {
  onStyleChange?: (style: { fontSize: string; textColor: string; textTransform?: string }) => void
}

function TextEditorToolbar({ onStyleChange }: TextEditorToolbarProps) {
  const [fontSize, setFontSize] = useState<string>('14')
  const [textColor, setTextColor] = useState<string>('#333333')
  const [isUppercase, setIsUppercase] = useState<boolean>(false)

  const handleFontSizeChange = (value: string): void => {
    setFontSize(value)
    if (onStyleChange) {
      onStyleChange({
        fontSize: value,
        textColor,
        textTransform: isUppercase ? 'uppercase' : 'none'
      })
    }
  }

  const handleTextColorChange = (value: string): void => {
    setTextColor(value)
    if (onStyleChange) {
      onStyleChange({
        fontSize,
        textColor: value,
        textTransform: isUppercase ? 'uppercase' : 'none'
      })
    }
  }

  const handleUppercaseToggle = (): void => {
    const newUppercase = !isUppercase
    setIsUppercase(newUppercase)
    if (onStyleChange) {
      onStyleChange({
        fontSize,
        textColor,
        textTransform: newUppercase ? 'uppercase' : 'none'
      })
    }
  }

  return (
    <div className="text-editor-toolbar">
      <div className="toolbar-group">
        <div className="toolbar-item">
          <button 
            className={`toolbar-icon-button ${isUppercase ? 'active' : ''}`}
            title="Font Size / Uppercase"
            onClick={handleUppercaseToggle}
          >
            <span className="font-size-icon">Aa</span>
          </button>
          <input
            type="text"
            value={fontSize}
            onChange={(e) => handleFontSizeChange(e.target.value)}
            className="toolbar-input"
          />
        </div>
      </div>

      <div className="toolbar-group">
        <div className="toolbar-item color-picker-item">
          <button className="toolbar-icon-button text-color-button" title="Text Color">
            <span className="text-color-icon" style={{ color: textColor }}>A</span>
          </button>
          <input
            type="color"
            value={textColor}
            onChange={(e) => handleTextColorChange(e.target.value)}
            className="color-picker-hidden"
            title="Text Color"
          />
        </div>
      </div>
    </div>
  )
}

export default TextEditorToolbar
