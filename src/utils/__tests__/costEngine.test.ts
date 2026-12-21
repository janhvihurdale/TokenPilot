
import { describe, it, expect } from 'vitest';

import {
  pricing,
  calculateWorkloadCost,
  calculateTotalCost,
  calculateOptimizedCost,
  type WorkloadInput
} from '../costEngine';

const sampleWorkload: WorkloadInput = {
  id: 1,
  provider: 'OpenAI',
  model: 'GPT-4o',
  monthlyRequests: '10000',
  inputTokens: '1000',
  outputTokens: '500',
  taskType: 'General chat',
  quality: 'Balanced',
  cacheable: '20',
  batchEligible: '30'
};

const optimizationWorkload: WorkloadInput = {
  ...sampleWorkload,
  provider: 'OpenAI',
  model: 'GPT-6.3 Astra',
  cacheable: '20',
  batchEligible: '30'
};

describe('TokenPilot Cost Engine', () => {

  it('1. should contain supported model pricing', () => {
    expect(pricing['GPT-4o']).toBeDefined();
    expect(pricing['GPT-4o'].input).toBe(2.5);
  });

  it('2. should calculate input token cost correctly', () => {
    const result = calculateWorkloadCost(sampleWorkload);
    expect(result.inputCost).toBe(25);
  });

  it('3. should calculate output token cost correctly', () => {
    const result = calculateWorkloadCost(sampleWorkload);
    expect(result.outputCost).toBe(50);
  });

  it('4. should calculate total workload cost', () => {
    const result = calculateWorkloadCost(sampleWorkload);
    expect(result.totalCost).toBeCloseTo(75);
  });

  it('5. should calculate total input and output tokens', () => {
    const result = calculateWorkloadCost(sampleWorkload);

    expect(result.totalInputTokens).toBe(10000000);
    expect(result.totalOutputTokens).toBe(5000000);
  });

  it('6. should calculate monthly and annual costs', () => {
    const result = calculateTotalCost([sampleWorkload]);

    expect(result.monthlyCost).toBeCloseTo(75);
    expect(result.annualCost).toBeCloseTo(900);
  });

  it('7. should calculate costs for multiple workloads', () => {
    const secondWorkload: WorkloadInput = {
      ...sampleWorkload,
      id: 2,
      model: 'GPT-4o-mini'
    };

    const result = calculateTotalCost([
      sampleWorkload,
      secondWorkload
    ]);

    expect(result.breakdown).toHaveLength(2);
    expect(result.monthlyCost).toBeGreaterThan(0);
  });

  it('8. should reject unsupported models', () => {
    const invalidWorkload: WorkloadInput = {
      ...sampleWorkload,
      model: 'Unknown Model'
    };

    expect(() => calculateWorkloadCost(invalidWorkload)).toThrow();
  });

  it('9. should reject invalid request values', () => {
    const invalidWorkload: WorkloadInput = {
      ...sampleWorkload,
      monthlyRequests: '0'
    };

    expect(() => calculateWorkloadCost(invalidWorkload)).toThrow();
  });

  it('10. should return valid optimization results', () => {
    const result = calculateOptimizedCost([sampleWorkload]);

    expect(result.optimizedMonthlyCost).toBeGreaterThanOrEqual(0);
    expect(result.monthlySavings).toBeGreaterThanOrEqual(0);
    expect(result.annualSavings).toBeGreaterThanOrEqual(0);
  });

  it('11. should calculate caching savings for eligible models', () => {
    const result = calculateOptimizedCost([optimizationWorkload]);

    expect(result.cachingSavings).toBeGreaterThan(0);
  });

  it('12. should calculate batch savings for eligible models', () => {
    const result = calculateOptimizedCost([optimizationWorkload]);

    expect(result.batchSavings).toBeGreaterThan(0);
  });

  it('13. should not exceed the original workload cost in savings', () => {
    const result = calculateOptimizedCost([optimizationWorkload]);

    expect(result.monthlySavings).toBeLessThanOrEqual(
      result.currentMonthlyCost
    );
  });

  it('14. should not double-count optimization savings', () => {
    const result = calculateOptimizedCost([optimizationWorkload]);

    const totalSavings =
      result.modelOptimizationSavings +
      result.cachingSavings +
      result.batchSavings +
      result.committedCapacitySavings;

    expect(result.monthlySavings).toBeCloseTo(totalSavings);

    expect(result.optimizedMonthlyCost).toBeCloseTo(
      result.currentMonthlyCost - result.monthlySavings
    );
  });

  it('15. should return zero caching and batch savings when not eligible', () => {
    const workload: WorkloadInput = {
      ...sampleWorkload,
      cacheable: '0',
      batchEligible: '0'
    };

    const result = calculateOptimizedCost([workload]);

    expect(result.cachingSavings).toBe(0);
    expect(result.batchSavings).toBe(0);

    expect(result.optimizedMonthlyCost).toBeCloseTo(
      result.currentMonthlyCost - result.monthlySavings
    );
  });

});
