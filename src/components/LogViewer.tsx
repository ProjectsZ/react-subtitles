import type { LogEntry } from '../types'
import './LogViewer.scss'

interface LogViewerProps {
  logs: LogEntry[]
  onClear: () => void
}

function LogViewer({ logs, onClear }: LogViewerProps) {
  const formatDate = (date: Date): string => {
    return date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      fractionalSecondDigits: 3
    })
  }

  const getStatusClass = (status: string): string => {
    const statusMap: Record<string, string> = {
      'Done': 'status-done',
      'Warning': 'status-warning',
      'Error': 'status-error',
      'Info': 'status-info',
      'Success': 'status-success'
    }
    return statusMap[status] || 'status-info'
  }

  const getTypeClass = (type: string): string => {
    const typeMap: Record<string, string> = {
      'PARSING': 'type-parsing',
      'VALIDATION': 'type-validation',
      'FORMAT': 'type-format',
      'TIMING': 'type-timing',
      'ERROR': 'type-error',
      'SUCCESS': 'type-success',
      'INFO': 'type-info'
    }
    return typeMap[type] || 'type-info'
  }

  return (
    <div className="log-viewer">
      <div className="log-header">
        <h2>Logs de Análisis</h2>
        {logs.length > 0 && (
          <button onClick={onClear} className="clear-button">
            Limpiar
          </button>
        )}
      </div>
      <div className="log-container">
        {logs.length === 0 ? (
          <div className="log-empty">
            <p>No hay logs aún. Sube un archivo SRT para comenzar el análisis.</p>
          </div>
        ) : (
          <div className="log-list">
            {logs.map((log, index) => (
              <div key={index} className="log-entry">
                <span className="log-date">[{formatDate(log.date)}]</span>
                <span className={`log-type ${getTypeClass(log.type)}`}>
                  ({log.type})
                </span>
                <span className="log-description">{log.description}</span>
                <span className={`log-status ${getStatusClass(log.status)}`}>
                  {log.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default LogViewer
