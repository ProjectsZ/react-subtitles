import { useRef } from 'react'
import './FileUploader.scss'

interface FileUploaderProps {
  onFileUpload: (file: File) => void
  isAnalyzing: boolean
}

function FileUploader({ onFileUpload, isAnalyzing }: FileUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.name.endsWith('.srt')) {
        onFileUpload(file)
      } else {
        alert('Por favor, selecciona un archivo .srt')
      }
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && file.name.endsWith('.srt')) {
      onFileUpload(file)
    } else {
      alert('Por favor, arrastra un archivo .srt')
    }
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault()
  }

  return (
    <div className="file-uploader">
      <div
        className={`upload-area ${isAnalyzing ? 'analyzing' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={() => !isAnalyzing && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".srt"
          onChange={handleFileChange}
          style={{ display: 'none' }}
          disabled={isAnalyzing}
        />
        {isAnalyzing ? (
          <div className="upload-content">
            <div className="spinner"></div>
            <p>Analizando archivo...</p>
          </div>
        ) : (
          <div className="upload-content">
            <svg
              width="64"
              height="64"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <p className="upload-text">
              Arrastra un archivo SRT aquí o haz clic para seleccionar
            </p>
            <p className="upload-hint">Solo archivos .srt</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default FileUploader
