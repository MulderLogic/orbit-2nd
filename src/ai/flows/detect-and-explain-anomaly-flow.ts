'use server';
/**
 * @fileOverview This file implements a Genkit flow for detecting and explaining anomalies in satellite telemetry data.
 *
 * - detectAndExplainAnomaly - A function that handles the anomaly detection and explanation process.
 * - DetectAndExplainAnomalyInput - The input type for the detectAndExplainAnomaly function.
 * - DetectAndExplainAnomalyOutput - The return type for the detectAndExplainAnomaly function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TelemetryDataSchema = z.object({
  timestamp: z.number().describe('Timestamp of the telemetry data.'),
  altitude: z.number().describe('Satellite altitude in kilometers.'),
  speed: z.number().describe('Satellite speed in kilometers per second.'),
  batteryLevel: z.number().describe('Satellite battery level as a percentage (0-100).'),
});

const DetectAndExplainAnomalyInputSchema = z.object({
  satelliteId: z.string().describe('The unique identifier of the satellite.'),
  currentTelemetry: TelemetryDataSchema.describe('The most recent telemetry data point.'),
  historicalTelemetry: z.array(TelemetryDataSchema).describe('An array of recent historical telemetry data points for context.'),
});
export type DetectAndExplainAnomalyInput = z.infer<typeof DetectAndExplainAnomalyInputSchema>;

const DetectAndExplainAnomalyOutputSchema = z.object({
  anomalyDetected: z.boolean().describe('True if an anomaly was detected, false otherwise.'),
  summary: z.string().describe('A concise summary of the detected anomaly.'),
  potentialCauses: z.string().describe('Possible reasons or factors contributing to the anomaly.'),
  implications: z.string().describe('The potential consequences or risks associated with the anomaly.'),
});
export type DetectAndExplainAnomalyOutput = z.infer<typeof DetectAndExplainAnomalyOutputSchema>;

const detectAndExplainAnomalyPrompt = ai.definePrompt({
  name: 'detectAndExplainAnomalyPrompt',
  input: { schema: DetectAndExplainAnomalyInputSchema },
  output: { schema: DetectAndExplainAnomalyOutputSchema },
  prompt: `You are an expert satellite engineer responsible for monitoring the health of orbiting satellites.

Your task is to analyze the provided current and historical telemetry data for satellite '{{{satelliteId}}}' and determine if there is an anomaly. An anomaly is any unusual pattern or reading that deviates significantly from expected parameters or recent trends.

If an anomaly is detected, provide a summary, potential causes, and implications in the specified JSON format. If no anomaly is detected, set 'anomalyDetected' to false and provide a brief status in the summary, leaving other fields empty or indicating no anomaly.

Historical Telemetry Data:
{{{json historicalTelemetry}}}

Current Telemetry Data:
{{{json currentTelemetry}}}
`,
});

const detectAndExplainAnomalyFlow = ai.defineFlow(
  {
    name: 'detectAndExplainAnomalyFlow',
    inputSchema: DetectAndExplainAnomalyInputSchema,
    outputSchema: DetectAndExplainAnomalyOutputSchema,
  },
  async (input) => {
    const { output } = await detectAndExplainAnomalyPrompt(input);
    return output!;
  }
);

export async function detectAndExplainAnomaly(input: DetectAndExplainAnomalyInput): Promise<DetectAndExplainAnomalyOutput> {
  return detectAndExplainAnomalyFlow(input);
}
