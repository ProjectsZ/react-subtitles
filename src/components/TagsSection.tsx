import { useState } from 'react'
import './TagsSection.scss'

interface TagsSectionProps {
  tags: string[]
  onTagsChange: (tags: string[]) => void
  onTagRemove?: (tag: string) => void
  onTagAdd?: (tag: string) => void
}

const maxTags = 14

function TagsSection({ tags, onTagsChange, onTagRemove, onTagAdd }: TagsSectionProps) {
  const [inputValue, setInputValue] = useState<string>('')

  const handleRemoveTag = (tagToRemove: string): void => {
    onTagsChange(tags.filter(tag => tag !== tagToRemove))
    // Notificar al componente padre para que elimine la palabra del textarea
    if (onTagRemove) {
      onTagRemove(tagToRemove)
    }
  }

  const cleanTag = (tag: string): string => {
    return tag
      // Remover etiquetas HTML
      .replace(/<\/?[bi]>/gi, '')
      .replace(/<\/?font[^>]*>/gi, '')
      .replace(/<\/?[^>]+>/g, '')
      // Remover caracteres no deseados
      .replace(/[>"]/g, '')
      .trim()
  }

  const isValidTag = (tag: string): boolean => {
    const cleaned = cleanTag(tag)
    return cleaned.length > 0 && 
           !cleaned.includes('</b>') &&
           !cleaned.includes('</font>') &&
           !cleaned.includes('<i>') &&
           !cleaned.includes('</i>') &&
           !cleaned.includes('>') &&
           !cleaned.includes('"')
  }

  const handleAddTag = (tag: string): void => {
    const cleanedTag = cleanTag(tag)
    if (tags.length < maxTags && 
        !tags.includes(cleanedTag) && 
        isValidTag(cleanedTag)) {
      onTagsChange([...tags, cleanedTag])
      // Notificar al componente padre para que agregue la palabra al textarea
      if (onTagAdd) {
        onTagAdd(cleanedTag)
      }
    }
  }

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Enter' && inputValue.trim() && tags.length < maxTags) {
      e.preventDefault()
      const cleaned = cleanTag(inputValue.trim())
      if (isValidTag(cleaned)) {
        handleAddTag(cleaned)
        setInputValue('')
      }
    }
  }

  return (
    <div className="tags-section">
      <label>Creadores o aportantes de contenido:</label>
      <div className="tags-container">
        <div className="tags-list">
          {tags.map((tag) => (
            <span key={tag} className="tag-chip">
              {tag}
              <button
                className="tag-remove"
                onClick={() => handleRemoveTag(tag)}
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleInputKeyDown}
          placeholder="Agregar creadores o aportantes de contenido (e.g, design, product, article ...)"
          className="tags-input"
        />
        <div className="tags-remaining">
          {maxTags - tags.length} tags remaining
        </div>
      </div>
    </div>
  )
}

export default TagsSection
