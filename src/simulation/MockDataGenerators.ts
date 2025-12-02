/**
 * Mock data generators for simulation scenarios
 */

import { HeartRateSample } from '../models/DomainModels';
import { SleepSummary } from '../models/DomainModels';
import { NutritionLog } from '../models/DomainModels';

/**
 * Generate a sequence of heart rate samples
 * @param count - Number of samples to generate
 * @param scenario - 'normal' | 'elevated' | 'unstable' | 'tachycardia'
 */
export function generateHeartRateSamples(
  count: number,
  scenario: 'normal' | 'elevated' | 'unstable' | 'tachycardia' = 'normal'
): HeartRateSample[] {
  const samples: HeartRateSample[] = [];
  const baseTime = Date.now();

  for (let i = 0; i < count; i++) {
    let bpm: number;
    let variability: number;
    // Use resting context for more predictable classification in simulation
    const context: 'resting' | 'active' | 'sleep' = 'resting';

    switch (scenario) {
      case 'normal':
        bpm = 65 + Math.random() * 30; // 65-95 BPM (within resting normal range 60-100)
        variability = 25 + Math.random() * 30; // 25-55 ms (within normal variability 20-60)
        break;
      case 'elevated':
        bpm = 101 + Math.random() * 15; // 101-116 BPM (above resting threshold of 100)
        variability = 25 + Math.random() * 30; // 25-55 ms (normal variability)
        break;
      case 'unstable':
        bpm = 70 + Math.random() * 20; // 70-90 BPM
        variability = 65 + Math.random() * 20; // 65-85 ms (high variability, above 60 threshold)
        break;
      case 'tachycardia':
        bpm = 101 + Math.random() * 50; // 101-151 BPM (above 100, some above 150 for severe)
        variability = 25 + Math.random() * 30; // 25-55 ms (normal variability)
        break;
      default:
        bpm = 65 + Math.random() * 30;
        variability = 25 + Math.random() * 30;
    }

    samples.push({
      timestamp: baseTime + i * 60000, // 1 minute intervals
      bpm: Math.round(bpm),
      variability: Math.round(variability),
      context
    });
  }

  return samples;
}

/**
 * Generate sleep summaries
 * @param count - Number of days to generate
 * @param scenario - 'normal' | 'poor' | 'critical'
 */
export function generateSleepSummaries(
  count: number,
  scenario: 'normal' | 'poor' | 'critical' = 'normal'
): SleepSummary[] {
  const summaries: SleepSummary[] = [];
  const baseDate = new Date();
  baseDate.setDate(baseDate.getDate() - count);

  for (let i = 0; i < count; i++) {
    const date = new Date(baseDate);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];

    let totalHours: number;
    let deepSleepHours: number;
    let remSleepHours: number;
    let interruptions: number;
    let sleepQuality: number;

    switch (scenario) {
      case 'normal':
        totalHours = 7 + Math.random() * 1.5; // 7-8.5 hours
        deepSleepHours = totalHours * (0.15 + Math.random() * 0.1); // 15-25%
        remSleepHours = totalHours * (0.20 + Math.random() * 0.1); // 20-30%
        interruptions = Math.floor(Math.random() * 2); // 0-1
        sleepQuality = 75 + Math.random() * 20; // 75-95
        break;
      case 'poor':
        totalHours = 5 + Math.random() * 1.5; // 5-6.5 hours
        deepSleepHours = totalHours * (0.10 + Math.random() * 0.05); // 10-15%
        remSleepHours = totalHours * (0.15 + Math.random() * 0.05); // 15-20%
        interruptions = 2 + Math.floor(Math.random() * 3); // 2-4
        sleepQuality = 40 + Math.random() * 20; // 40-60
        break;
      case 'critical':
        totalHours = 3 + Math.random() * 1.5; // 3-4.5 hours
        deepSleepHours = totalHours * (0.05 + Math.random() * 0.05); // 5-10%
        remSleepHours = totalHours * (0.10 + Math.random() * 0.05); // 10-15%
        interruptions = 4 + Math.floor(Math.random() * 4); // 4-7
        sleepQuality = 20 + Math.random() * 20; // 20-40
        break;
      default:
        totalHours = 7 + Math.random() * 1.5;
        deepSleepHours = totalHours * 0.2;
        remSleepHours = totalHours * 0.25;
        interruptions = 1;
        sleepQuality = 80;
    }

    const lightSleepHours = totalHours - deepSleepHours - remSleepHours;

    summaries.push({
      timestamp: date.getTime(),
      date: dateStr,
      totalHours: Math.round(totalHours * 10) / 10,
      deepSleepHours: Math.round(deepSleepHours * 10) / 10,
      remSleepHours: Math.round(remSleepHours * 10) / 10,
      lightSleepHours: Math.round(lightSleepHours * 10) / 10,
      interruptions,
      sleepQuality: Math.round(sleepQuality)
    });
  }

  return summaries;
}

/**
 * Generate nutrition logs
 * @param count - Number of days to generate
 * @param scenario - 'normal' | 'poor' | 'critical'
 */
export function generateNutritionLogs(
  count: number,
  scenario: 'normal' | 'poor' | 'critical' = 'normal'
): NutritionLog[] {
  const logs: NutritionLog[] = [];
  const baseDate = new Date();
  baseDate.setDate(baseDate.getDate() - count);

  for (let i = 0; i < count; i++) {
    const date = new Date(baseDate);
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];

    let totalCalories: number;
    let proteinGrams: number;
    let carbsGrams: number;
    let fatGrams: number;
    let sugarGrams: number;
    let fiberGrams: number;
    let mealCount: number;
    let lateMealCount: number;

    switch (scenario) {
      case 'normal':
        totalCalories = 1800 + Math.random() * 400; // 1800-2200
        proteinGrams = 60 + Math.random() * 20; // 60-80g
        carbsGrams = 200 + Math.random() * 50; // 200-250g
        fatGrams = 50 + Math.random() * 20; // 50-70g
        sugarGrams = 30 + Math.random() * 20; // 30-50g
        fiberGrams = 25 + Math.random() * 10; // 25-35g
        mealCount = 3;
        lateMealCount = Math.random() < 0.3 ? 1 : 0; // 30% chance
        break;
      case 'poor':
        totalCalories = 1500 + Math.random() * 600; // 1500-2100 (inconsistent)
        proteinGrams = 40 + Math.random() * 20; // 40-60g (low)
        carbsGrams = 250 + Math.random() * 100; // 250-350g (high)
        fatGrams = 60 + Math.random() * 30; // 60-90g (high)
        sugarGrams = 60 + Math.random() * 40; // 60-100g (high)
        fiberGrams = 15 + Math.random() * 10; // 15-25g (low)
        mealCount = 2 + Math.floor(Math.random() * 2); // 2-3 meals
        lateMealCount = Math.random() < 0.7 ? 1 : 0; // 70% chance
        break;
      case 'critical':
        totalCalories = 1200 + Math.random() * 800; // 1200-2000 (very inconsistent)
        proteinGrams = 30 + Math.random() * 20; // 30-50g (very low)
        carbsGrams = 300 + Math.random() * 150; // 300-450g (very high)
        fatGrams = 70 + Math.random() * 40; // 70-110g (very high)
        sugarGrams = 80 + Math.random() * 60; // 80-140g (very high)
        fiberGrams = 10 + Math.random() * 10; // 10-20g (very low)
        mealCount = 1 + Math.floor(Math.random() * 2); // 1-2 meals
        lateMealCount = Math.random() < 0.9 ? (1 + Math.floor(Math.random() * 2)) : 0; // 90% chance, 1-2 late meals
        break;
      default:
        totalCalories = 2000;
        proteinGrams = 70;
        carbsGrams = 225;
        fatGrams = 60;
        sugarGrams = 40;
        fiberGrams = 30;
        mealCount = 3;
        lateMealCount = 0;
    }

    logs.push({
      timestamp: date.getTime(),
      date: dateStr,
      totalCalories: Math.round(totalCalories),
      proteinGrams: Math.round(proteinGrams),
      carbsGrams: Math.round(carbsGrams),
      fatGrams: Math.round(fatGrams),
      sugarGrams: Math.round(sugarGrams),
      fiberGrams: Math.round(fiberGrams),
      mealCount,
      lateMealCount
    });
  }

  return logs;
}

