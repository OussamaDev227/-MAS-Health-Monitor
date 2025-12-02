/**
 * Main entry point for the Multi-Agent Health Monitoring System
 */

import { ScenarioRunner } from './simulation/ScenarioRunner';
import { FlowVisualizer } from './logging/FlowVisualizer';
import { InMemoryEventBus } from './messaging/InMemoryEventBus';

/**
 * Main function to run the health monitoring simulation
 */
async function main(): Promise<void> {
  console.log('\n');
  console.log('╔══════════════════════════════════════════════════════════════════════════════╗');
  console.log('║     Multi-Agent System for Remote Health Monitoring                        ║');
  console.log('║     Decision-Tree-Based Reasoning                                            ║');
  console.log('╚══════════════════════════════════════════════════════════════════════════════╝');
  console.log('\n');

  // Create event bus (shared between all components)
  const eventBus = new InMemoryEventBus();

  // Create flow visualizer
  const flowVisualizer = new FlowVisualizer(eventBus);
  flowVisualizer.start();

  // Create and run scenario (pass shared event bus)
  const scenarioRunner = new ScenarioRunner(eventBus);
  
  try {
    await scenarioRunner.runHealthRiskScenario();
    
    // Print flow summary
    flowVisualizer.printSummary();
    flowVisualizer.stop();
    
    console.log('\n✅ Simulation completed successfully!\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error during simulation:', error);
    flowVisualizer.stop();
    process.exit(1);
  }
}

// Run the simulation
main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});

