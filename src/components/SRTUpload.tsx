import { useRef, useState } from 'react'
import { parseSRT } from '../utils/srtParser'
import './SRTUpload.scss'

interface SRTUploadProps {
  onFileChange: (file: File | null) => void
  onContentChange?: (content: string) => void
}

function SRTUpload({ onFileChange, onContentChange }: SRTUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [fileInfo, setFileInfo] = useState<{
    name: string
    size: string
    subtitleCount: number
  } | null>(null)

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      if (selectedFile.name.endsWith('.srt')) {
        setFile(selectedFile)
        onFileChange(selectedFile)

        try {
          const text = await selectedFile.text()
          const subtitles = parseSRT(text)
          
          setFileInfo({
            name: selectedFile.name,
            size: formatFileSize(selectedFile.size),
            subtitleCount: subtitles.length
          })
          
          // Pasar el contenido al componente padre
          if (onContentChange) {
            onContentChange(text)
          }
        } catch (error) {
          console.error('Error parsing SRT file:', error)
          setFileInfo({
            name: selectedFile.name,
            size: formatFileSize(selectedFile.size),
            subtitleCount: 0
          })
          
          // Intentar pasar el contenido aunque haya error en el parseo
          try {
            const text = await selectedFile.text()
            if (onContentChange) {
              onContentChange(text)
            }
          } catch (readError) {
            console.error('Error reading file:', readError)
            if (onContentChange) {
              onContentChange('')
            }
          }
        }
      } else {
        alert('Por favor, selecciona un archivo .srt')
      }
    }
  }

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>): Promise<void> => {
    e.preventDefault()
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile && droppedFile.name.endsWith('.srt')) {
      setFile(droppedFile)
      onFileChange(droppedFile)

      try {
        const text = await droppedFile.text()
        const subtitles = parseSRT(text)
        
        setFileInfo({
          name: droppedFile.name,
          size: formatFileSize(droppedFile.size),
          subtitleCount: subtitles.length
        })
        
        // Pasar el contenido al componente padre
        if (onContentChange) {
          onContentChange(text)
        }
      } catch (error) {
        console.error('Error parsing SRT file:', error)
        setFileInfo({
          name: droppedFile.name,
          size: formatFileSize(droppedFile.size),
          subtitleCount: 0
        })
        
        // Intentar pasar el contenido aunque haya error en el parseo
        try {
          const text = await droppedFile.text()
          if (onContentChange) {
            onContentChange(text)
          }
        } catch (readError) {
          console.error('Error reading file:', readError)
          if (onContentChange) {
            onContentChange('')
          }
        }
      }
    } else {
      alert('Por favor, arrastra un archivo .srt')
    }
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault()
  }

  const handleClick = (): void => {
    fileInputRef.current?.click()
  }

  const handleRemove = (e: React.MouseEvent): void => {
    e.stopPropagation()
    setFile(null)
    setFileInfo(null)
    onFileChange(null)
    if (onContentChange) {
      onContentChange('')
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="srt-upload">
      <input
        ref={fileInputRef}
        type="file"
        accept=".srt"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
      <div 
        className="upload-area" 
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        {file && fileInfo ? (
          <div className="file-info-container">
            <div className="file-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
                <polyline points="10 9 9 9 8 9"/>
              </svg>
            </div>
            <div className="file-details">
              <p className="file-name">{fileInfo.name}</p>
              <div className="file-meta">
                <span className="file-size">{fileInfo.size}</span>
                <span className="file-separator">•</span>
                <span className="file-count">{fileInfo.subtitleCount} subtítulos</span>
              </div>
            </div>
            <button className="remove-file" onClick={handleRemove}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        ) : (
          <>
            <div className="upload-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <p className="upload-text">Upload a subtitle file (.srt)</p>
            <p className="upload-specs">Drag and drop or click to select</p>
          </>
        )}
      </div>
    </div>
  )
}

export default SRTUpload
