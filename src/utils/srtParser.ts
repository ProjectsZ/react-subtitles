import type { Subtitle, LogEntry, LogCallback } from '../types'

/**
 * Parsea un archivo SRT y retorna un array de subtítulos
 */
export function parseSRT(text: string): Subtitle[] {
  const subtitles: Subtitle[] = []
  const blocks = text.trim().split(/\n\s*\n/)

  blocks.forEach((block) => {
    const lines = block.trim().split('\n')
    if (lines.length < 3) return

    const sequence = parseInt(lines[0], 10)
    if (isNaN(sequence)) return

    const timecode = lines[1]
    const timeMatch = timecode.match(/(\d{2}:\d{2}:\d{2},\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2},\d{3})/)
    if (!timeMatch) return

    const subtitleText = lines.slice(2).join('\n')

    subtitles.push({
      sequence,
      startTime: timeMatch[1],
      endTime: timeMatch[2],
      text: subtitleText,
      rawBlock: block
    })
  })

  return subtitles
}

/**
 * Analiza un archivo SRT línea por línea y genera logs
 */
export function analyzeSRT(text: string, subtitles: Subtitle[], onLog: LogCallback): void {
  const lines = text.split('\n')
  let subtitleIndex = 0

  // Log inicial
  onLog({
    date: new Date(),
    type: 'INFO',
    description: `Iniciando análisis del archivo SRT. Total de líneas: ${lines.length}`,
    status: 'Info'
  })

  // Analizar cada línea
  lines.forEach((line, index) => {
    const currentLine = index + 1
    const trimmedLine = line.trim()

    // Línea vacía
    if (trimmedLine === '') {
      onLog({
        date: new Date(),
        type: 'FORMAT',
        description: `Línea ${currentLine}: Línea vacía detectada`,
        status: 'Info'
      })
      return
    }

    // Verificar si es un número de secuencia
    if (/^\d+$/.test(trimmedLine)) {
      const seqNum = parseInt(trimmedLine, 10)
      onLog({
        date: new Date(),
        type: 'PARSING',
        description: `Línea ${currentLine}: Secuencia de subtítulo #${seqNum} detectada`,
        status: 'Done'
      })
      return
    }

    // Verificar si es un timecode
    const timecodePattern = /^\d{2}:\d{2}:\d{2},\d{3}\s*-->\s*\d{2}:\d{2}:\d{2},\d{3}$/
    if (timecodePattern.test(trimmedLine)) {
      const [start, end] = trimmedLine.split(' --> ')
      if (!start || !end) return

      onLog({
        date: new Date(),
        type: 'TIMING',
        description: `Línea ${currentLine}: Timecode detectado (${start} → ${end})`,
        status: 'Done'
      })

      // Validar que el tiempo de inicio sea menor que el de fin
      if (subtitleIndex > 0 && subtitles[subtitleIndex - 1]) {
        const prevSubtitle = subtitles[subtitleIndex - 1]
        if (compareTime(start, prevSubtitle.endTime) < 0) {
          onLog({
            date: new Date(),
            type: 'VALIDATION',
            description: `Línea ${currentLine}: Advertencia - El tiempo de inicio es anterior al tiempo de fin del subtítulo anterior`,
            status: 'Warning'
          })
        }
      }

      subtitleIndex++
      return
    }

    // Es texto del subtítulo
    if (trimmedLine.length > 0) {
      // Validar longitud del texto
      if (trimmedLine.length > 100) {
        onLog({
          date: new Date(),
          type: 'VALIDATION',
          description: `Línea ${currentLine}: Advertencia - Texto muy largo (${trimmedLine.length} caracteres)`,
          status: 'Warning'
        })
      }

      // Validar etiquetas HTML
      const htmlTagPattern = /<[^>]+>/g
      if (htmlTagPattern.test(trimmedLine)) {
        onLog({
          date: new Date(),
          type: 'FORMAT',
          description: `Línea ${currentLine}: Etiquetas HTML detectadas en el texto`,
          status: 'Info'
        })
      }

      // Validar caracteres especiales
      const specialChars = /[^\w\s\.,!?;:'"\-()\[\]{}]/g
      const matches = trimmedLine.match(specialChars)
      if (matches && matches.length > 5) {
        onLog({
          date: new Date(),
          type: 'FORMAT',
          description: `Línea ${currentLine}: Muchos caracteres especiales detectados`,
          status: 'Info'
        })
      }

      onLog({
        date: new Date(),
        type: 'PARSING',
        description: `Línea ${currentLine}: Texto del subtítulo procesado (${trimmedLine.length} caracteres)`,
        status: 'Done'
      })
    }
  })

  // Validaciones finales
  onLog({
    date: new Date(),
    type: 'VALIDATION',
    description: `Validación final: ${subtitles.length} subtítulos válidos encontrados`,
    status: 'Done'
  })

  // Validar secuencias consecutivas
  for (let i = 0; i < subtitles.length; i++) {
    if (i > 0 && subtitles[i].sequence !== subtitles[i - 1].sequence + 1) {
      onLog({
        date: new Date(),
        type: 'VALIDATION',
        description: `Advertencia - Secuencia no consecutiva: esperado ${subtitles[i - 1].sequence + 1}, encontrado ${subtitles[i].sequence}`,
        status: 'Warning'
      })
    }
  }

  // Validar duraciones de subtítulos
  subtitles.forEach((subtitle) => {
    const duration = getDuration(subtitle.startTime, subtitle.endTime)
    if (duration < 0.5) {
      onLog({
        date: new Date(),
        type: 'TIMING',
        description: `Subtítulo #${subtitle.sequence}: Duración muy corta (${duration.toFixed(2)}s)`,
        status: 'Warning'
      })
    }
    if (duration > 7) {
      onLog({
        date: new Date(),
        type: 'TIMING',
        description: `Subtítulo #${subtitle.sequence}: Duración muy larga (${duration.toFixed(2)}s)`,
        status: 'Warning'
      })
    }
  })
}

/**
 * Compara dos timecodes
 */
function compareTime(time1: string, time2: string): number {
  const t1 = parseTime(time1)
  const t2 = parseTime(time2)
  return t1 - t2
}

/**
 * Parsea un timecode a milisegundos
 */
function parseTime(timecode: string): number {
  const [time, ms] = timecode.split(',')
  const [hours, minutes, seconds] = time.split(':')
  return (
    parseInt(hours, 10) * 3600000 +
    parseInt(minutes, 10) * 60000 +
    parseInt(seconds, 10) * 1000 +
    parseInt(ms, 10)
  )
}

/**
 * Calcula la duración entre dos timecodes en segundos
 */
function getDuration(startTime: string, endTime: string): number {
  const start = parseTime(startTime)
  const end = parseTime(endTime)
  return (end - start) / 1000
}
