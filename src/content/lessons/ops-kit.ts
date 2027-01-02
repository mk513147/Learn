import type { CodeTest } from '../types';
import { beCheck } from './be-kit';

export { beCheck };

/** A check for the deployment labs: each call gives back the value next to it. The message shows the call and what came back. */
export const gives = (id: string, description: string, calls: [call: string, want: unknown][]): CodeTest =>
  beCheck(id, description, calls.map(([call, want]) => `gave(${JSON.stringify(call)}, ${call}, ${JSON.stringify(want)});`).join(' '));
