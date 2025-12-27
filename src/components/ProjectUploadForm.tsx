import { useState, useRef } from 'react'
import SRTUpload from './SRTUpload'
import PublishTimeSelector from './PublishTimeSelector'
import TagsSection from './TagsSection'
import TextEditorToolbar from './TextEditorToolbar'
import { extractUrls } from '../utils/urlExtractor'
import './ProjectUploadForm.scss'

function ProjectUploadForm() {
  const [projectName, setProjectName] = useState<string>('')
  const [description, setDescription] = useState<string>('')
  const [selectedPlatform] = useState<string>('Cortex')
  const [selectedTime, setSelectedTime] = useState<string>('14:17')
  const [tags, setTags] = useState<string[]>([])
  const [srtFile, setSrtFile] = useState<File | null>(null)
  const [selectedTextColor, setSelectedTextColor] = useState<string>('#ffff54')
  const [selectedFontSize, setSelectedFontSize] = useState<string>('14')
  const [textTransform, setTextTransform] = useState<string>('none')
  const [activeTab, setActiveTab] = useState<string>('upload')
  const mergeFileInputRef = useRef<HTMLInputElement>(null)

  const handleStyleChange = (style: { fontSize: string; textColor: string; textTransform?: string }): void => {
    setSelectedTextColor(style.textColor)
    setSelectedFontSize(style.fontSize)
    if (style.textTransform !== undefined) {
      setTextTransform(style.textTransform)
    }
  }

  const handleSchedule = (): void => {
    if (!description) {
      console.log('Scheduling project...', {
        projectName,
        description,
        selectedPlatform,
        selectedTime,
        tags,
        srtFile: srtFile?.name
      })
      return
    }

    // Aplicar el reemplazo del patrón "N\nX" por "N\n<font color="#color">X"
    // Donde N puede ser cualquier dígito (0-9) y X puede ser cualquier letra (A-Z, a-z) o caracteres especiales (¡, -, ¿)
    // Normalizar saltos de línea: convertir \r\n y \r a \n
    let processedContent = description.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
    
    console.log('Contenido original:', description)
    console.log('Color seleccionado:', selectedTextColor)
    console.log('Tamaño seleccionado:', selectedFontSize)
    
    // Actualizar todos los tags <font> existentes con los nuevos valores de color y tamaño
    // Buscar todos los tags <font> y reemplazar sus atributos color y size
    // También agregar o actualizar text-transform si está activo
    const fontTagPattern = /<font\s+([^>]+)>/gi
    const existingFontTags = processedContent.match(fontTagPattern)
    
    if (existingFontTags && existingFontTags.length > 0) {
      console.log(`Actualizando ${existingFontTags.length} tags <font> existentes con nuevos valores`)
      // Reemplazar todos los tags <font> con los nuevos valores
      processedContent = processedContent.replace(fontTagPattern, (match, attributes) => {
        // Construir el nuevo tag con los valores actualizados
        let newTag = `<font color="${selectedTextColor}" size="${selectedFontSize}"`
        if (textTransform === 'uppercase') {
          newTag += ` style="text-transform: uppercase;"`
        }
        newTag += '>'
        return newTag
      })
    }
    
    // Patrón 1: Encontrar cualquier dígito (0-9) seguido de salto de línea y luego cualquier letra o carácter especial
    // Captura: dígitos 0-9, letras A-Z, a-z, y caracteres especiales ¡, -, ¿, (, ), [, ], {, }, etc.
    // Acepta: 0\nA, 1\nA, 2\nA, ... 9\nA, 0\na, 1\nB, 0\n(, 1\n[, 0\n{, etc.
    // También funciona en cualquier parte del texto, no solo al inicio de línea
    const pattern1 = /([0-9])\n([A-Za-z¡¿\-\(\)\[\]\{\}])/g
    
    const matches1 = processedContent.match(pattern1)
    console.log('Patrón 1 - Coincidencias encontradas:', matches1)
    console.log('Ejemplos esperados: 0\\nA, 1\\nA, 2\\nA, ... 9\\nA, 0\\na, 1\\nB, 0\\n(, 1\\n[, 0\\n{, etc.')
    
    if (matches1 && matches1.length > 0) {
      processedContent = processedContent.replace(pattern1, (_match, digit, char) => {
        // Mantener el dígito y el carácter original (mayúscula, minúscula o especial) y aplicar el color y tamaño
        let replacement = `${digit}\n<font color="${selectedTextColor}" size="${selectedFontSize}"`
        if (textTransform === 'uppercase') {
          replacement += ` style="text-transform: uppercase;"`
        }
        replacement += `>${char}`
        console.log(`Reemplazando: ${_match} → ${replacement}`)
        return replacement
      })
    } else {
      console.log('No se encontraron coincidencias para el patrón 1')
    }
    
    // Patrón 2: Encontrar cualquier carácter seguido de doble salto de línea y dígito (0-9)
    // Agregar </font> después del carácter, pero solo si no existe ya
    // Patrón: X\n\n[0-9] → X</font>\n\n[0-9]
    // Donde X puede ser: punto (.), coma (,), signo de interrogación (?), letras (a, e, etc.), o cualquier carácter
    // No agregar si ya existe </font>\n\n antes del dígito
    const pattern2Check = /(.)\n\n([0-9])/g
    
    const matches2 = processedContent.match(pattern2Check)
    console.log('Patrón 2 - Coincidencias encontradas:', matches2)
    console.log('Ejemplos esperados: .\\n\\n1, ?\\n\\n1, ,\\n\\n1, a\\n\\n1, e\\n\\n1, etc.')
    
    if (matches2 && matches2.length > 0) {
      // Usar replace con función para tener acceso al índice
      processedContent = processedContent.replace(pattern2Check, (_match, char, digit, offset) => {
        // Verificar si hay </font>\n\n[digito] antes de este match
        const matchStart = offset
        
        if (matchStart > 0) {
          // Buscar el patrón </font>\n\n[digito] en el contenido antes de este match
          const checkPattern = `</font>\n\n${digit}`
          // Verificar en una ventana más amplia antes del match
          const checkWindow = processedContent.substring(Math.max(0, matchStart - 30), matchStart + _match.length)
          
          // Si encontramos </font>\n\n[digito] y está antes del carácter actual, no agregar
          const patternIndex = checkWindow.indexOf(checkPattern)
          if (patternIndex !== -1 && patternIndex < checkWindow.length - _match.length) {
            console.log(`Ya existe </font>\\n\\n${digit} antes de ${_match}, no se agrega otro`)
            return _match
          }
        }
        
        // Agregar </font> después del carácter cuando hay doble salto de línea y dígito
        const replacement = `${char}</font>\n\n${digit}`
        console.log(`Reemplazando: ${_match} → ${replacement}`)
        return replacement
      })
    } else {
      console.log('No se encontraron coincidencias para el patrón 2')
    }
    
    // Patrón 3: Procesar formato SRT completo
    // Buscar número de secuencia seguido de salto de línea, timecode, salto de línea y texto que empiece con letra
    // Formato: número\ntimecode\ntexto que empieza con letra
    // Ejemplo: 1\n00:00:01,041 --> 00:00:04,121\nHe wants...
    // Nota: El patrón busca el primer carácter del texto del subtítulo después del timecode
    // Permite espacios en blanco opcionales después del timecode
    const pattern3SRT = /^(\d+)\n(\d{2}:\d{2}:\d{2},\d{3}\s*-->\s*\d{2}:\d{2}:\d{2},\d{3})\s*\n\s*([A-Za-z¡¿-])/gm
    
    const matches3 = processedContent.match(pattern3SRT)
    console.log('Patrón 3 (SRT) - Coincidencias encontradas:', matches3)
    console.log('Buscando formato: número\\ntimecode\\ntexto (ej: 1\\n00:00:01,041 --> 00:00:04,121\\nHe...)')
    
    if (matches3 && matches3.length > 0) {
      processedContent = processedContent.replace(pattern3SRT, (_match, seqNum, timecode, firstChar) => {
        // Aplicar formato al primer carácter del texto del subtítulo
        let replacement = `${seqNum}\n${timecode}\n<font color="${selectedTextColor}" size="${selectedFontSize}"`
        if (textTransform === 'uppercase') {
          replacement += ` style="text-transform: uppercase;"`
        }
        replacement += `>${firstChar}`
        console.log(`Reemplazando SRT: ${seqNum}\\n${timecode}\\n${firstChar}... → ${replacement}...`)
        return replacement
      })
    } else {
      console.log('No se encontraron coincidencias para el patrón 3 (SRT)')
      // Debug: mostrar las primeras líneas del contenido para verificar el formato
      const firstLines = processedContent.split('\n').slice(0, 5).join('\\n')
      console.log('Primeras líneas del contenido normalizado:', firstLines)
    }
    
    console.log('Contenido procesado:', processedContent)
    
    // Actualizar el contenido con el reemplazo aplicado
    setDescription(processedContent)
    
    console.log('Scheduling project...', {
      projectName,
      description: processedContent,
      selectedPlatform,
      selectedTime,
      tags,
      srtFile: srtFile?.name,
      appliedColor: selectedTextColor,
      appliedFontSize: selectedFontSize
    })
  }

  const handleSRTFileChange = (file: File | null): void => {
    setSrtFile(file)
    if (file && !projectName) {
      // Auto-completar el nombre del proyecto con el nombre del archivo sin extensión
      const fileName = file.name.replace(/\.srt$/i, '')
      setProjectName(fileName)
    }
    // Marcar "Ahora" como seleccionado cuando se importa un archivo SRT
    if (file) {
      setSelectedTime('Ahora')
      // Cambiar automáticamente al tab de edición cuando se selecciona un archivo
      setActiveTab('edit')
    }
  }

  const handleSRTContentChange = (content: string): void => {
    setDescription(content)
    
    // Extraer URLs del contenido y agregarlas como tags
    if (content) {
      const urls = extractUrls(content)
      if (urls.length > 0) {
        // Combinar tags existentes con nuevas URLs, evitando duplicados
        const existingTags = tags.filter(tag => !urls.includes(tag))
        const maxTags = 14
        const newTags = [...existingTags, ...urls].slice(0, maxTags)
        setTags(newTags)
      }
    } else {
      // Si no hay contenido, limpiar solo los tags que son URLs
      const nonUrlTags = tags.filter(tag => {
        const isUrl = /^(www\.|https?:\/\/|[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,})/i.test(tag)
        return !isUrl
      })
      setTags(nonUrlTags)
    }
  }

  const handleTagAdd = (tagToAdd: string): void => {
    // Agregar la palabra al final del contenido del textarea
    if (description) {
      // Si hay contenido, agregar un espacio y la palabra al final
      const newContent = description.trim() + ' ' + tagToAdd
      setDescription(newContent)
    } else {
      // Si no hay contenido, simplemente agregar la palabra
      setDescription(tagToAdd)
    }
  }

  const handleTagRemove = (tagToRemove: string): void => {
    if (!description) return
    
    // Escapar caracteres especiales para la expresión regular
    const escapedTag = tagToRemove.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    
    // Dividir el texto por líneas para mantener los saltos de línea
    const lines = description.split('\n')
    
    // Procesar cada línea eliminando la palabra pero manteniendo la línea
    const processedLines = lines.map(line => {
      // Crear expresión regular que busque la palabra completa en la línea
      // Busca la palabra como palabra completa o como parte de una URL
      let processedLine = line
      
      // Si la línea contiene la palabra exacta (como palabra completa)
      const wordBoundaryRegex = new RegExp(`\\b${escapedTag}\\b`, 'gi')
      if (wordBoundaryRegex.test(line)) {
        processedLine = line.replace(wordBoundaryRegex, '')
      } else {
        // Si no se encuentra como palabra completa, buscar como substring (para URLs)
        const substringRegex = new RegExp(escapedTag, 'gi')
        processedLine = line.replace(substringRegex, '')
      }
      
      // Limpiar espacios múltiples que puedan quedar, pero mantener la estructura
      // No eliminar la línea completa si solo quedan espacios
      processedLine = processedLine.replace(/\s{2,}/g, ' ')
      
      return processedLine
    })
    
    // Unir las líneas manteniendo los saltos de línea originales
    const newContent = processedLines.join('\n')
    
    setDescription(newContent)
  }

  // Función para limpiar todos los datos
  const clearAllData = (): void => {
    setDescription('')
    setProjectName('')
    setTags([])
    setSrtFile(null)
    setSelectedTime('14:17')
    setSelectedTextColor('#ffff54')
    setSelectedFontSize('14')
    setTextTransform('none')
  }

  // Función para manejar el cambio de tab
  const handleTabChange = (tab: string): void => {
    if (tab === 'upload') {
      // Limpiar todos los datos cuando se cambia al tab 1
      clearAllData()
    }
    setActiveTab(tab)
  }

  const handleExportSRT = (): void => {
    // Verificar que haya contenido en el textarea
    if (!description || description.trim() === '') {
      alert('No hay contenido para exportar')
      return
    }

    // Crear el contenido del archivo SRT
    const srtContent = description

    // Crear un blob con el contenido
    const blob = new Blob([srtContent], { type: 'text/plain;charset=utf-8' })
    
    // Crear una URL para el blob
    const url = URL.createObjectURL(blob)
    
    // Crear un enlace temporal para descargar
    const link = document.createElement('a')
    link.href = url
    
    // Usar el nombre del proyecto o un nombre por defecto, con prefijo (zsub)_
    const fileName = projectName 
      ? `(zsub)_${projectName.replace(/[^a-z0-9]/gi, '_')}.srt`
      : '(zsub)_subtitulos.srt'
    
    link.download = fileName
    
    // Agregar al DOM, hacer clic y remover
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    // Liberar la URL del blob
    URL.revokeObjectURL(url)
    
    console.log('Archivo SRT exportado:', fileName)
    
    // Limpiar todo después de exportar
    setDescription('')
    setProjectName('')
    setTags([])
    setSrtFile(null)
    setSelectedTime('14:17')
    setSelectedTextColor('#ffff54')
    setSelectedFontSize('14')
    setTextTransform('none')
  }

  // Función helper para parsear un timecode a milisegundos
  const parseTimeToMs = (timecode: string): number => {
    const [time, ms] = timecode.split(',')
    const [hours, minutes, seconds] = time.split(':')
    return (
      parseInt(hours, 10) * 3600000 +
      parseInt(minutes, 10) * 60000 +
      parseInt(seconds, 10) * 1000 +
      parseInt(ms, 10)
    )
  }

  // Función para parsear bloques SRT del contenido
  const parseSRTBlocks = (content: string): Array<{ startTime: string; endTime: string; block: string }> => {
    const blocks: Array<{ startTime: string; endTime: string; block: string }> = []
    const normalizedContent = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
    const blockArray = normalizedContent.trim().split(/\n\s*\n/)

    blockArray.forEach((block) => {
      const lines = block.trim().split('\n')
      if (lines.length < 3) return

      const timecode = lines[1]
      const timeMatch = timecode.match(/(\d{2}:\d{2}:\d{2},\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2},\d{3})/)
      if (!timeMatch) return

      blocks.push({
        startTime: timeMatch[1],
        endTime: timeMatch[2],
        block: block
      })
    })

    return blocks
  }

  // Función para manejar la selección de tiempo (incluyendo "Unir")
  const handleTimeSelect = (time: string): void => {
    if (time === 'Unir') {
      // Abrir selector de archivo
      mergeFileInputRef.current?.click()
    } else {
      setSelectedTime(time)
    }
  }

  // Función para manejar la unión de archivos SRT
  const handleMergeSRT = async (e: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = e.target.files?.[0]
    if (!file || !file.name.endsWith('.srt')) {
      alert('Por favor, selecciona un archivo .srt')
      return
    }

    try {
      // Leer el contenido del archivo
      const newContent = await file.text()
      
      // Parsear bloques del contenido actual
      const currentBlocks = description ? parseSRTBlocks(description) : []
      
      // Parsear bloques del nuevo archivo
      const newBlocks = parseSRTBlocks(newContent)
      
      // Combinar todos los bloques
      const allBlocks = [...currentBlocks, ...newBlocks]
      
      // Ordenar por tiempo de inicio
      allBlocks.sort((a, b) => {
        const timeA = parseTimeToMs(a.startTime)
        const timeB = parseTimeToMs(b.startTime)
        return timeA - timeB
      })
      
      // Renumerar las secuencias y construir el contenido final
      const mergedContent = allBlocks.map((block, index) => {
        const lines = block.block.split('\n')
        // Reemplazar el número de secuencia con el nuevo índice
        lines[0] = String(index + 1)
        return lines.join('\n')
      }).join('\n\n')
      
      // Actualizar el textarea con el contenido combinado y ordenado
      setDescription(mergedContent)
      
      console.log(`Archivos unidos: ${currentBlocks.length} bloques actuales + ${newBlocks.length} bloques nuevos = ${allBlocks.length} bloques totales`)
    } catch (error) {
      console.error('Error al unir archivos SRT:', error)
      alert('Error al leer el archivo SRT. Por favor, intenta de nuevo.')
    }
    
    // Limpiar el input para permitir seleccionar el mismo archivo de nuevo
    if (mergeFileInputRef.current) {
      mergeFileInputRef.current.value = ''
    }
  }

  return (
    <div className="project-upload-form">
      <div className="form-header">
        <h1>Editar subtitulos (.srt)</h1>
        <p className="subtitle">Por favor, proporcione los detalles necesarios a continuación, para lograr adecuadamente el agregado, editado y publicación de los subtitulos.</p>
      </div>

      <div className="form-content">
        <div className="tabs-container">
          <div className="tabs-header">
            <button
              className={`tab-button ${activeTab === 'upload' ? 'active' : ''}`}
              onClick={() => handleTabChange('upload')}
            >
              Subir SRT
            </button>
            <button
              className={`tab-button ${activeTab === 'edit' ? 'active' : ''} ${!srtFile ? 'disabled' : ''}`}
              onClick={() => srtFile && handleTabChange('edit')}
              disabled={!srtFile}
            >
              Editar Subtítulos
            </button>
          </div>

          <div className="tabs-content">
            {activeTab === 'upload' && (
              <div className="tab-panel">
                <SRTUpload 
                  onFileChange={handleSRTFileChange}
                  onContentChange={handleSRTContentChange}
                />
              </div>
            )}

            {activeTab === 'edit' && (
              <div className="tab-panel">
                <div className="form-row">
                  <div className="form-group project-name-group">
                    <label htmlFor="project-name">Subtitulo Name *</label>
                    <input
                      id="project-name"
                      type="text"
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      placeholder="Enter a name for your subtitle file"
                      className="project-name-input"
                    />
                  </div>
                  <div className="publish-time-wrapper">
                    <PublishTimeSelector
                      selected={selectedTime}
                      onSelect={handleTimeSelect}
                    />
                  </div>
                  <input
                    ref={mergeFileInputRef}
                    type="file"
                    accept=".srt"
                    onChange={handleMergeSRT}
                    style={{ display: 'none' }}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="description">Adicionando (opcional):</label>
                  <div className="text-editor-wrapper">
                    <TextEditorToolbar onStyleChange={handleStyleChange} />
                    <textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Vista previa del subtitulo"
                      className="description-textarea"
                      rows={6}
                    />
                  </div>
                </div>

                <TagsSection 
                  tags={tags} 
                  onTagsChange={setTags}
                  onTagRemove={handleTagRemove}
                  onTagAdd={handleTagAdd}
                />

                <div className="form-footer">
                  <div className="draft-status">
                    <span className="status-dot"></span>
                    <span>Guardado como borrador</span>
                  </div>
                  <div className="footer-actions">
                    <button 
                      className="cancel-button" 
                      onClick={handleExportSRT}
                      disabled={!description || description.trim() === ''}
                    >
                      Exportar
                    </button>
                    <button className="schedule-button" onClick={handleSchedule}>
                      Programar
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProjectUploadForm
