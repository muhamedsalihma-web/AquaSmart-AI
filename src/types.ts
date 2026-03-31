export interface SensorData {
  timestamp: string;
  moisture: number; // 0-100%
  temperature: number; // Celsius
  humidity: number; // 0-100%
  light: number; // Lux
}

export interface IrrigationAdvice {
  recommendation: 'WATER_NOW' | 'WAIT' | 'SATURATED';
  confidence: number;
  reasoning: string;
  nextScheduledWatering?: string;
}

export interface ValveStatus {
  id: string;
  name: string;
  isOpen: boolean;
  lastOpened?: string;
}
