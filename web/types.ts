export type Observation = {
  id: string;
  observedAt: string;
  event: 'gate_closed' | 'gate_open' | 'train_passed' | 'unknown';
  source: string;
  notes?: string;
  confidence: 'low' | 'medium' | 'high';
};

export type CrossingConfig = {
  name: string;
  locality: string;
  city: string;
  crossingReference: string;
  referenceStatus: string;
  coordinates: { latitude: number | null; longitude: number | null };
};