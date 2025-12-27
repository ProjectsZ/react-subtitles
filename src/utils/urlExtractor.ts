/**
 * Extrae todas las URLs del texto, incluyendo www. y otros formatos
 */
export function extractUrls(text: string): string[] {
  const urls: string[] = []
  
  // Patrón para detectar URLs con www.
  const wwwPattern = /www\.\S+/gi
  
  // Patrón para detectar URLs completas (http, https, ftp)
  const httpPattern = /https?:\/\/[^\s]+/gi
  
  // Patrón para detectar URLs sin protocolo pero con dominio
  const domainPattern = /[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}[^\s]*/gi
  
  // Buscar URLs con www.
  const wwwMatches = text.match(wwwPattern)
  if (wwwMatches) {
    urls.push(...wwwMatches.map(url => url.trim().replace(/[.,;:!?]+$/, '')))
  }
  
  // Buscar URLs con http/https
  const httpMatches = text.match(httpPattern)
  if (httpMatches) {
    urls.push(...httpMatches.map(url => url.trim().replace(/[.,;:!?]+$/, '')))
  }
  
  // Buscar dominios (evitando duplicados con los anteriores)
  const domainMatches = text.match(domainPattern)
  if (domainMatches) {
    domainMatches.forEach(domain => {
      const cleanDomain = domain.trim().replace(/[.,;:!?]+$/, '')
      // Solo agregar si no es una URL ya capturada y no contiene www. (ya lo capturamos antes)
      if (!cleanDomain.startsWith('www.') && 
          !cleanDomain.startsWith('http://') && 
          !cleanDomain.startsWith('https://') &&
          !urls.includes(cleanDomain)) {
        urls.push(cleanDomain)
      }
    })
  }
  
  // Función para limpiar caracteres HTML y no deseados
  const cleanUrl = (url: string): string => {
    return url
      // Remover etiquetas HTML
      .replace(/<\/?[bi]>/gi, '')
      .replace(/<\/?font[^>]*>/gi, '')
      .replace(/<\/?[^>]+>/g, '')
      // Remover caracteres no deseados
      .replace(/[>"]/g, '')
      // Remover trailing slashes y caracteres especiales al final
      .replace(/\/+$/, '')
      .replace(/[.,;:!?]+$/, '')
      .trim()
  }
  
  // Eliminar duplicados y normalizar
  const uniqueUrls = Array.from(new Set(urls))
    .filter(url => url.length > 0)
    .map(url => cleanUrl(url))
    .filter(url => {
      // Filtrar URLs muy cortas que probablemente no son válidas
      // Y filtrar URLs que solo contienen caracteres HTML
      return url.length > 4 && 
             !/^[<>\/" ]+$/.test(url) &&
             !url.includes('</b>') &&
             !url.includes('</font>') &&
             !url.includes('<i>') &&
             !url.includes('</i>')
    })
  
  return uniqueUrls
}
