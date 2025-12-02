/**
 * Web server with WebSocket for real-time UI updates
 */

import * as http from 'http';
import * as fs from 'fs';
import * as path from 'path';
import { WebSocketServer, WebSocket } from 'ws';
import { InMemoryEventBus } from './messaging/InMemoryEventBus';
import { Logger, LogLevel } from './logging/Logger';
import { HeartRateAgent } from './agents/heart-rate/HeartRateAgent';
import { SleepAgent } from './agents/sleep/SleepAgent';
import { NutritionAgent } from './agents/nutrition/NutritionAgent';
import { CoordinatorAgent } from './agents/coordinator/CoordinatorAgent';
import { DoctorAgent } from './agents/doctor/DoctorAgent';
import { EventKind } from './models/EventTypes';
import { generateHeartRateSamples, generateSleepSummaries, generateNutritionLogs } from './simulation/MockDataGenerators';

const PORT = 3000;

// Create HTTP server
const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url === '/index.html') {
    const htmlPath = path.join(__dirname, '..', 'public', 'index.html');
    fs.readFile(htmlPath, (err, data) => {
      if (err) {
        res.writeHead(500);
        res.end('Error loading page');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(data);
    });
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

// Create WebSocket server
const wss = new WebSocketServer({ server });

// Store connected clients
const clients: Set<WebSocket> = new Set();

// Broadcast to all clients
function broadcast(data: object): void {
  const message = JSON.stringify(data);
  clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// System state
let isRunning = false;
let messageBus: InMemoryEventBus;
let agents: {
  heartRate: HeartRateAgent;
  sleep: SleepAgent;
  nutrition: NutritionAgent;
  coordinator: CoordinatorAgent;
  doctor: DoctorAgent;
};

// Initialize the system
function initializeSystem(): void {
  messageBus = new InMemoryEventBus();
  const logger = new Logger(LogLevel.INFO);

  agents = {
    heartRate: new HeartRateAgent('HeartRateAgent', messageBus, logger.child('HeartRate')),
    sleep: new SleepAgent('SleepAgent', messageBus, logger.child('Sleep')),
    nutrition: new NutritionAgent('NutritionAgent', messageBus, logger.child('Nutrition')),
    coordinator: new CoordinatorAgent('CoordinatorAgent', messageBus, logger.child('Coordinator')),
    doctor: new DoctorAgent('DoctorAgent', messageBus, logger.child('Doctor'))
  };

  // Subscribe to events and broadcast to UI
  const eventKinds = Object.values(EventKind);
  for (const eventKind of eventKinds) {
    messageBus.subscribe(eventKind, (payload: unknown) => {
      broadcast({
        type: 'event',
        eventKind,
        payload,
        timestamp: Date.now()
      });
    });
  }
}

// Run simulation
async function runSimulation(): Promise<void> {
  if (isRunning) return;
  isRunning = true;

  initializeSystem();

  // Start all agents
  await agents.heartRate.start();
  await agents.sleep.start();
  await agents.nutrition.start();
  await agents.coordinator.start();
  await agents.doctor.start();

  broadcast({ type: 'status', message: 'Agents started', phase: 'starting' });

  await sleep(1000);

  // Phase 1: Normal baseline
  broadcast({ type: 'phase', phase: 1, name: 'Baseline - Normal health patterns' });
  
  const normalHeartRate = generateHeartRateSamples(10, 'normal');
  const normalSleep = generateSleepSummaries(2, 'normal');
  const normalNutrition = generateNutritionLogs(2, 'normal');

  for (const sample of normalHeartRate) {
    if (!isRunning) break;
    messageBus.publish(EventKind.HEART_RATE_SAMPLE, sample);
    await sleep(300);
  }
  for (const summary of normalSleep) {
    if (!isRunning) break;
    messageBus.publish(EventKind.SLEEP_SUMMARY, summary);
    await sleep(500);
  }
  for (const log of normalNutrition) {
    if (!isRunning) break;
    messageBus.publish(EventKind.NUTRITION_LOG, log);
    await sleep(500);
  }

  await sleep(1500);

  // Phase 2: Early warning
  if (isRunning) {
    broadcast({ type: 'phase', phase: 2, name: 'Early Warning - Elevated heart rate, declining sleep' });
    
    const elevatedHeartRate = generateHeartRateSamples(10, 'elevated');
    const poorSleep = generateSleepSummaries(2, 'poor');
    const poorNutrition = generateNutritionLogs(2, 'poor');

    for (const sample of elevatedHeartRate) {
      if (!isRunning) break;
      messageBus.publish(EventKind.HEART_RATE_SAMPLE, sample);
      await sleep(300);
    }
    for (const summary of poorSleep) {
      if (!isRunning) break;
      messageBus.publish(EventKind.SLEEP_SUMMARY, summary);
      await sleep(500);
    }
    for (const log of poorNutrition) {
      if (!isRunning) break;
      messageBus.publish(EventKind.NUTRITION_LOG, log);
      await sleep(500);
    }
  }

  await sleep(1500);

  // Phase 3: Critical risk
  if (isRunning) {
    broadcast({ type: 'phase', phase: 3, name: 'Critical Risk - Tachycardia, critical sleep deprivation' });
    
    const tachycardia = generateHeartRateSamples(15, 'tachycardia');
    const criticalSleep = generateSleepSummaries(2, 'critical');
    const criticalNutrition = generateNutritionLogs(2, 'critical');

    for (const sample of tachycardia) {
      if (!isRunning) break;
      messageBus.publish(EventKind.HEART_RATE_SAMPLE, sample);
      await sleep(300);
    }
    for (const summary of criticalSleep) {
      if (!isRunning) break;
      messageBus.publish(EventKind.SLEEP_SUMMARY, summary);
      await sleep(500);
    }
    for (const log of criticalNutrition) {
      if (!isRunning) break;
      messageBus.publish(EventKind.NUTRITION_LOG, log);
      await sleep(500);
    }
  }

  await sleep(2000);

  // Stop agents
  if (agents) {
    await agents.doctor.stop();
    await agents.coordinator.stop();
    await agents.nutrition.stop();
    await agents.sleep.stop();
    await agents.heartRate.stop();
  }

  broadcast({ type: 'status', message: 'Simulation complete', phase: 'complete' });
  isRunning = false;
}

// Stop simulation
async function stopSimulation(): Promise<void> {
  isRunning = false;
  if (agents) {
    try {
      await agents.doctor.stop();
      await agents.coordinator.stop();
      await agents.nutrition.stop();
      await agents.sleep.stop();
      await agents.heartRate.stop();
    } catch (e) {
      // Ignore errors during stop
    }
  }
  broadcast({ type: 'status', message: 'Simulation stopped', phase: 'stopped' });
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Handle WebSocket connections
wss.on('connection', (ws) => {
  clients.add(ws);
  console.log('Client connected');

  ws.on('message', async (message) => {
    try {
      const data = JSON.parse(message.toString());
      if (data.action === 'start') {
        runSimulation().catch(console.error);
      } else if (data.action === 'stop') {
        await stopSimulation();
      }
    } catch (e) {
      console.error('Error processing message:', e);
    }
  });

  ws.on('close', () => {
    clients.delete(ws);
    console.log('Client disconnected');
  });

  // Send welcome message
  ws.send(JSON.stringify({ type: 'connected', message: 'Connected to MAS Health Monitor' }));
});

// Start server
server.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════════════════════════════╗
║     Multi-Agent Health Monitoring System - Web UI                           ║
╚══════════════════════════════════════════════════════════════════════════════╝

Server running at http://localhost:${PORT}

Open your browser to view the dashboard.
Press Ctrl+C to stop the server.
`);
});

