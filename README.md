# Analizador de Subtítulos SRT

Una aplicación React moderna para importar y analizar archivos de subtítulos SRT línea por línea.

## Características

- 📁 Importación de archivos SRT mediante arrastre o selección
- 🔍 Análisis línea por línea del archivo
- 📊 Logs detallados con formato: `[fecha] (tipo análisis) descripción ... estado`
- ✅ Validación de formato, timing y secuencias
- 🎨 Interfaz moderna y responsive

## Instalación

```bash
npm install
```

## Uso

```bash
npm run dev
```

Luego abre tu navegador en `http://localhost:5173`

## Tipos de Análisis

- **PARSING**: Análisis de estructura del archivo
- **VALIDATION**: Validación de datos y formato
- **FORMAT**: Detección de formato y etiquetas
- **TIMING**: Análisis de tiempos y duraciones
- **ERROR**: Errores encontrados
- **SUCCESS**: Operaciones exitosas
- **INFO**: Información general

## Estados de Log

- **Done**: Operación completada exitosamente
- **Warning**: Advertencia detectada
- **Error**: Error encontrado
- **Info**: Información general
- **Success**: Éxito en la operación

## Copyright

© 2025 Fred Pizarro.

This project is open source and free to use, modify, and distribute. You are welcome to copy, modify, and use this software for any purpose, including commercial use, as long as you include the original copyright notice and give appropriate credit to the original author. 