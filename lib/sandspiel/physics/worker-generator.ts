import { THERMAL_PALETTE_CODE } from './thermal-palette';
import { STATE_BUFFERS_CODE } from './state-buffers';
import { FLORA_SIMULATION_CODE } from './flora-simulation';
import { LIQUID_SIMULATION_CODE } from './liquid-simulation';
import { STEP_SIMULATION_CODE } from './step-simulation';
import { RASTERIZER_CODE } from './rasterizer';

export function createPhysicsWorkerScript(): string {
  return [
    THERMAL_PALETTE_CODE,
    STATE_BUFFERS_CODE,
    FLORA_SIMULATION_CODE,
    LIQUID_SIMULATION_CODE,
    STEP_SIMULATION_CODE,
    RASTERIZER_CODE,
  ].join('\n');
}

export const PHYSICS_WORKER_SCRIPT = createPhysicsWorkerScript();
