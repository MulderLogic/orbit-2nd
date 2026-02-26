export interface TelemetryData {
  timestamp: number;
  altitude: number;
  speed: number;
  batteryLevel: number;
}

export function generateNextTelemetry(prev: TelemetryData): TelemetryData {
  const drift = (Math.random() - 0.5) * 0.1;
  const speedDrift = (Math.random() - 0.5) * 0.05;
  
  // Normal operational values
  // Altitude: ~400km
  // Speed: ~7.6 km/s
  // Battery: 0-100%
  
  const isAnomalyTick = Math.random() < 0.05; // 5% chance of starting an anomaly

  let newAltitude = prev.altitude + drift;
  let newSpeed = prev.speed + speedDrift;
  let newBattery = prev.batteryLevel - 0.01;

  if (isAnomalyTick) {
    const anomalyType = Math.floor(Math.random() * 3);
    if (anomalyType === 0) newAltitude += 5; // Altitude spike
    if (anomalyType === 1) newSpeed -= 0.5; // Speed drop
    if (anomalyType === 2) newBattery -= 2; // Rapid discharge
  }

  // Clamping
  if (newBattery < 0) newBattery = 100;

  return {
    timestamp: Date.now(),
    altitude: parseFloat(newAltitude.toFixed(2)),
    speed: parseFloat(newSpeed.toFixed(3)),
    batteryLevel: parseFloat(newBattery.toFixed(2)),
  };
}

export function getInitialTelemetry(): TelemetryData[] {
  const data: TelemetryData[] = [];
  const now = Date.now();
  for (let i = 20; i >= 0; i--) {
    data.push({
      timestamp: now - i * 5000,
      altitude: 400 + (Math.random() - 0.5) * 2,
      speed: 7.6 + (Math.random() - 0.5) * 0.1,
      batteryLevel: 80 - i * 0.01,
    });
  }
  return data;
}
