
export type ModelPricing = {
  input: number;
  output: number;
  source: string;
  tier?: 'flagship' | 'mid' | 'small';
  cachedInput?: number;
  batchDiscount?: number;
  verified: boolean;
};

export type WorkloadInput = {
  id: number;
  provider: string;
  model: string;
  monthlyRequests: string;
  inputTokens: string;
  outputTokens: string;
  taskType: string;
  quality: string;
  cacheable: string;
  batchEligible: string;
};

export type WorkloadCost = {
  id: number;
  provider: string;
  model: string;
  inputCost: number;
  outputCost: number;
  totalCost: number;
  totalInputTokens: number;
  totalOutputTokens: number;
};

export type ModelRecommendation = {
  workloadId: number;
  originalProvider: string;
  originalModel: string;
  recommendedProvider: string;
  recommendedModel: string;
  originalCost: number;
  recommendedCost: number;
  monthlySavings: number;
  strategy: 'downgrade' | 'routing' | 'no-change';
};

type ModelTier = 'flagship' | 'mid' | 'small';

const tierRank: Record<ModelTier, number> = {
  flagship: 3,
  mid: 2,
  small: 1
};

export const providerCatalog = {
  OpenAI: {
    flagship: ['GPT-6.3 Astra'],
    mid: ['GPT-6.2 Sol', 'GPT-6.1 Terra'],
    small: ['GPT-6 Luna']
  },
  Anthropic: {
    flagship: ['Claude Sonnet 5'],
    mid: ['Claude Sonnet 5.5'],
    small: ['Claude Haiku 5.5']
  },
  Google: {
    flagship: ['Gemini 2.5 Pro'],
    mid: ['Gemini 2.5 Flash'],
    small: ['Gemini 2.5 Flash-Lite']
  },
  Mistral: {
    flagship: ['Mistral Large'],
    mid: ['Mistral Medium'],
    small: ['Mistral Small']
  },
  DeepSeek: {
    flagship: ['DeepSeek V4 Pro'],
    mid: ['DeepSeek V4 Flash']
  },
  Groq: {
    flagship: ['openai/gpt-oss-120b'],
    small: ['openai/gpt-oss-20b']
  }
};

export const pricing: Record<string, ModelPricing> = {
  'GPT-6.3 Astra': {
    input: 8,
    output: 40,
    cachedInput: 0.4,
    batchDiscount: 0.5,
    source: 'OpenAI pricing estimate',
    tier: 'flagship',
    verified: false
  },
  'GPT-6.2 Sol': {
    input: 2,
    output: 10,
    cachedInput: 0.1,
    batchDiscount: 0.5,
    source: 'OpenAI pricing estimate',
    tier: 'mid',
    verified: false
  },
  'GPT-6.1 Terra': {
    input: 1,
    output: 5,
    cachedInput: 0.05,
    batchDiscount: 0.5,
    source: 'OpenAI pricing estimate',
    tier: 'mid',
    verified: false
  },
  'GPT-6 Luna': {
    input: 0.1,
    output: 0.5,
    cachedInput: 0.01,
    batchDiscount: 0.5,
    source: 'OpenAI pricing estimate',
    tier: 'small',
    verified: false
  },
  'Claude Sonnet 5': {
    input: 2,
    output: 10,
    batchDiscount: 0.5,
    source: 'Anthropic pricing',
    tier: 'flagship',
    verified: true
  },
  'Claude Sonnet 5.5': {
    input: 2,
    output: 10,
    source: 'Anthropic estimate',
    tier: 'mid',
    verified: false
  },
  'Claude Haiku 5.5': {
    input: 0.1,
    output: 0.5,
    cachedInput: 0.01,
    batchDiscount: 0.5,
    source: 'Anthropic pricing',
    tier: 'small',
    verified: true
  },
  'Gemini 2.5 Pro': {
    input: 1.25,
    output: 10,
    source: 'Google estimate',
    tier: 'flagship',
    verified: false
  },
  'Gemini 2.5 Flash': {
    input: 0.3,
    output: 2.5,
    source: 'Google estimate',
    tier: 'mid',
    verified: false
  },
  'Gemini 2.5 Flash-Lite': {
    input: 0.1,
    output: 0.4,
    source: 'Google estimate',
    tier: 'small',
    verified: false
  },
  'Mistral Large': {
    input: 2,
    output: 6,
    source: 'Mistral estimate',
    tier: 'flagship',
    verified: false
  },
  'Mistral Medium': {
    input: 0.4,
    output: 2,
    source: 'Mistral estimate',
    tier: 'mid',
    verified: false
  },
  'Mistral Small': {
    input: 0.1,
    output: 0.3,
    source: 'Mistral estimate',
    tier: 'small',
    verified: false
  },
  'DeepSeek V4 Pro': {
    input: 1.32,
    output: 3.96,
    cachedInput: 0.044,
    source: 'DeepSeek pricing',
    tier: 'flagship',
    verified: true
  },
  'DeepSeek V4 Flash': {
    input: 0.3,
    output: 1.2,
    cachedInput: 0.006,
    source: 'DeepSeek pricing',
    tier: 'mid',
    verified: true
  },
  'openai/gpt-oss-120b': {
    input: 0.33,
    output: 0.71,
    cachedInput: 0.17,
    source: 'Groq pricing',
    tier: 'flagship',
    verified: true
  },
  'openai/gpt-oss-20b': {
    input: 0.17,
    output: 0.36,
    cachedInput: 0.09,
    source: 'Groq pricing',
    tier: 'small',
    verified: true
  },
  'GPT-4o': {
    input: 2.5,
    output: 10,
    source: 'OpenAI legacy estimate',
    verified: false
  },
  'GPT-4o-mini': {
    input: 0.15,
    output: 0.6,
    source: 'OpenAI legacy estimate',
    verified: false
  },
  'Claude 3.5 Sonnet': {
    input: 3,
    output: 15,
    source: 'Anthropic legacy estimate',
    verified: false
  },
  'Claude 3.5 Haiku': {
    input: 0.8,
    output: 4,
    source: 'Anthropic legacy estimate',
    verified: false
  }
};

export const optimizationAssumptions = {
  currency: 'USD',
  tokensPerMillion: 1_000_000,
  cachingDiscount: 0,
  batchDiscount: 0,
  committedCapacityDiscount: 0.2
};

function parseNumber(value: string, field: string): number {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`${field} cannot be empty.`);
  }

  const number = Number(value);

  if (!Number.isFinite(number) || number < 0) {
    throw new Error(`${field} must be a valid non-negative number.`);
  }

  return number;
}

function getPercentage(value: string, field = 'Percentage'): number {
  const number = parseNumber(value, field);

  if (number > 100) {
    throw new Error(`${field} cannot exceed 100.`);
  }

  return number / 100;
}

function getModelTier(model: string): ModelTier | undefined {
  return pricing[model]?.tier;
}

function getMinimumTier(quality: string, currentModel: string): ModelTier {
  const normalized = quality.trim().toLowerCase();

  if (normalized === 'high' || normalized === 'strict') {
    return 'flagship';
  }

  if (normalized === 'low' || normalized === 'basic') {
    return 'small';
  }

  if (
    normalized === 'medium' ||
    normalized === 'balanced' ||
    normalized === 'standard'
  ) {
    return 'mid';
  }

  return getModelTier(currentModel) ?? 'mid';
}

function getProviderForModel(model: string): string {
  for (const [provider, tiers] of Object.entries(providerCatalog)) {
    if (Object.values(tiers).flat().includes(model)) {
      return provider;
    }
  }

  return 'Unknown';
}

export function validateWorkload(workload: WorkloadInput): void {
  if (!workload || typeof workload !== 'object') {
    throw new Error('Invalid workload.');
  }

  const requests = parseNumber(workload.monthlyRequests, 'Monthly requests');
  const input = parseNumber(workload.inputTokens, 'Input tokens');
  const output = parseNumber(workload.outputTokens, 'Output tokens');

  if (!Number.isSafeInteger(requests) || requests <= 0) {
    throw new Error('Monthly requests must be a positive whole number.');
  }

  if (!Number.isSafeInteger(input) || !Number.isSafeInteger(output)) {
    throw new Error('Token counts must be whole numbers.');
  }

  getPercentage(workload.cacheable, 'Cacheable percentage');
  getPercentage(workload.batchEligible, 'Batch eligible percentage');

  if (!workload.model || !pricing[workload.model]) {
    throw new Error(
      `Pricing not available for ${workload.model || 'unknown model'}.`
    );
  }
}

export function calculateWorkloadCost(workload: WorkloadInput): WorkloadCost {
  validateWorkload(workload);

  const rate = pricing[workload.model];
  const requests = Number(workload.monthlyRequests);

  const totalInputTokens = Number(workload.inputTokens) * requests;
  const totalOutputTokens = Number(workload.outputTokens) * requests;

  const inputCost =
    (totalInputTokens * rate.input) /
    optimizationAssumptions.tokensPerMillion;

  const outputCost =
    (totalOutputTokens * rate.output) /
    optimizationAssumptions.tokensPerMillion;

  return {
    id: workload.id,
    provider: workload.provider,
    model: workload.model,
    inputCost,
    outputCost,
    totalCost: inputCost + outputCost,
    totalInputTokens,
    totalOutputTokens
  };
}

export function calculateTotalCost(workloads: WorkloadInput[]) {
  const breakdown = workloads.map(calculateWorkloadCost);

  const monthlyCost = breakdown.reduce(
    (total, item) => total + item.totalCost,
    0
  );

  return {
    breakdown,
    monthlyCost,
    annualCost: monthlyCost * 12,
    totalWorkloads: workloads.length
  };
}

export function recommendDowngrade(
  workload: WorkloadInput
): ModelRecommendation {
  const originalCost = calculateWorkloadCost(workload);
  const minimumTier = getMinimumTier(workload.quality, workload.model);

  const providerModels = Object.values(
    providerCatalog[workload.provider as keyof typeof providerCatalog] ?? {}
  ).flat();

  const candidates = providerModels
    .filter((model) => model !== workload.model)
    .filter((model) => {
      const tier = getModelTier(model);
      return tier && tierRank[tier] >= tierRank[minimumTier];
    })
    .map((model) => ({
      model,
      cost: calculateWorkloadCost({ ...workload, model }).totalCost
    }))
    .filter((candidate) => candidate.cost < originalCost.totalCost)
    .sort((a, b) => a.cost - b.cost);

  const best = candidates[0];

  if (!best) {
    return {
      workloadId: workload.id,
      originalProvider: workload.provider,
      originalModel: workload.model,
      recommendedProvider: workload.provider,
      recommendedModel: workload.model,
      originalCost: originalCost.totalCost,
      recommendedCost: originalCost.totalCost,
      monthlySavings: 0,
      strategy: 'no-change'
    };
  }

  return {
    workloadId: workload.id,
    originalProvider: workload.provider,
    originalModel: workload.model,
    recommendedProvider: workload.provider,
    recommendedModel: best.model,
    originalCost: originalCost.totalCost,
    recommendedCost: best.cost,
    monthlySavings: originalCost.totalCost - best.cost,
    strategy: 'downgrade'
  };
}

export function recommendRouting(
  workload: WorkloadInput
): ModelRecommendation {
  const originalCost = calculateWorkloadCost(workload);
  const minimumTier = getMinimumTier(workload.quality, workload.model);

  const candidates = Object.entries(pricing)
    .filter(([, rate]) =>
      rate.tier && tierRank[rate.tier] >= tierRank[minimumTier]
    )
    .map(([model]) => ({
      model,
      provider: getProviderForModel(model),
      cost: calculateWorkloadCost({ ...workload, model }).totalCost
    }))
    .filter((candidate) => candidate.cost < originalCost.totalCost)
    .sort((a, b) => a.cost - b.cost);

  const best = candidates[0];

  if (!best) {
    return {
      workloadId: workload.id,
      originalProvider: workload.provider,
      originalModel: workload.model,
      recommendedProvider: workload.provider,
      recommendedModel: workload.model,
      originalCost: originalCost.totalCost,
      recommendedCost: originalCost.totalCost,
      monthlySavings: 0,
      strategy: 'no-change'
    };
  }

  return {
    workloadId: workload.id,
    originalProvider: workload.provider,
    originalModel: workload.model,
    recommendedProvider: best.provider,
    recommendedModel: best.model,
    originalCost: originalCost.totalCost,
    recommendedCost: best.cost,
    monthlySavings: originalCost.totalCost - best.cost,
    strategy: best.provider === workload.provider ? 'downgrade' : 'routing'
  };
}

export function calculateOptimizedCost(workloads: WorkloadInput[]) {
  const current = calculateTotalCost(workloads);

  let downgradeSavings = 0;
  let routingSavings = 0;
  let cachingSavings = 0;
  let batchSavings = 0;
  let committedCapacitySavings = 0;

  const recommendations: ModelRecommendation[] = [];

  workloads.forEach((workload) => {
    const originalCost = calculateWorkloadCost(workload);
    const downgrade = recommendDowngrade(workload);
    const routing = recommendRouting(workload);

    // Select one model optimization only to avoid double counting.
    const chosen =
      routing.monthlySavings > downgrade.monthlySavings
        ? routing
        : downgrade;

    recommendations.push(chosen);

    if (chosen.strategy === 'downgrade') {
      downgradeSavings += chosen.monthlySavings;
    } else if (chosen.strategy === 'routing') {
      routingSavings += chosen.monthlySavings;
    }

    const optimizedWorkload: WorkloadInput = {
      ...workload,
      provider: chosen.recommendedProvider,
      model: chosen.recommendedModel
    };

    const optimizedCost = calculateWorkloadCost(optimizedWorkload);
    const rate = pricing[optimizedWorkload.model];

    const cacheable = getPercentage(workload.cacheable, 'Cacheable percentage');
    const batchEligible = getPercentage(
      workload.batchEligible,
      'Batch eligible percentage'
    );

    let workloadCacheSavings = 0;

    if (rate.cachedInput !== undefined && cacheable > 0) {
      const cachedTokens = optimizedCost.totalInputTokens * cacheable;

      const normalCost =
        (cachedTokens * rate.input) /
        optimizationAssumptions.tokensPerMillion;

      const cachedCost =
        (cachedTokens * rate.cachedInput) /
        optimizationAssumptions.tokensPerMillion;

      workloadCacheSavings = Math.max(0, normalCost - cachedCost);
      cachingSavings += workloadCacheSavings;
    }

    const afterCaching = Math.max(
      0,
      optimizedCost.totalCost - workloadCacheSavings
    );

    let workloadBatchSavings = 0;

    // Use the selected model's batch rate, or the original model's
    // batch rate when the routing candidate has no batch rate.
    const batchDiscount =
      rate.batchDiscount ?? pricing[workload.model].batchDiscount;

    if (batchDiscount !== undefined && batchEligible > 0) {
      workloadBatchSavings =
        afterCaching * batchEligible * batchDiscount;

      batchSavings += workloadBatchSavings;
    }

    const afterBatch = Math.max(
      0,
      afterCaching - workloadBatchSavings
    );

    committedCapacitySavings +=
      afterBatch * optimizationAssumptions.committedCapacityDiscount;

    // Keep a safe fallback if a future model calculation produces
    // an unexpected cost increase.
    if (optimizedCost.totalCost > originalCost.totalCost) {
      recommendations[recommendations.length - 1] = {
        ...chosen,
        recommendedProvider: workload.provider,
        recommendedModel: workload.model,
        recommendedCost: originalCost.totalCost,
        monthlySavings: 0,
        strategy: 'no-change'
      };
    }
  });

  const totalSavings =
    downgradeSavings +
    routingSavings +
    cachingSavings +
    batchSavings +
    committedCapacitySavings;

  const monthlySavings = Math.min(current.monthlyCost, totalSavings);

  const optimizedMonthlyCost = Math.max(
    0,
    current.monthlyCost - monthlySavings
  );

  return {
    currentMonthlyCost: current.monthlyCost,
    currentAnnualCost: current.annualCost,

    downgradeSavings,
    routingSavings,
    modelOptimizationSavings: downgradeSavings + routingSavings,
    cachingSavings,
    batchSavings,
    committedCapacitySavings,

    recommendations,

    optimizedMonthlyCost,
    optimizedAnnualCost: optimizedMonthlyCost * 12,
    monthlySavings,
    annualSavings: monthlySavings * 12,

    savingsPercentage:
      current.monthlyCost > 0
        ? (monthlySavings / current.monthlyCost) * 100
        : 0
  };
}
