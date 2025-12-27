export type LogType = 
  | 'PARSING' 
  | 'VALIDATION' 
  | 'FORMAT' 
  | 'TIMING' 
  | 'ERROR' 
  | 'SUCCESS' 
  | 'INFO'

export type LogStatus = 
  | 'Done' 
  | 'Warning' 
  | 'Error' 
  | 'Info' 
  | 'Success'

export interface LogEntry {
  date: Date
  type: LogType
  description: string
  status: LogStatus
}

export interface Subtitle {
  sequence: number
  startTime: string
  endTime: string
  text: string
  rawBlock: string
}

export type LogCallback = (log: LogEntry) => void
