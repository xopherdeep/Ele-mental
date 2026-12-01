export const FLORA_SIMULATION_CODE = `
function stepLivingFlora(type, curTemp, idx, x, y, neighbors, vineId, plantId, fungusId, waterId, dirtId, woodId) {
  if (type === vineId) {
    let hasSolidSupport = false;
    let emptyIdx = -1;
    let hasMoisture = false;

    for (let ni = 0; ni < neighbors.length; ni++) {
      const nIdx = neighbors[ni];
      const nt = types[nIdx];
      if (nt === 0) {
        if (emptyIdx === -1 || Math.random() < 0.4) {
          emptyIdx = nIdx;
        }
      } else if (nt === waterId) {
        hasMoisture = true;
        if (Math.random() < 0.35) {
          types[nIdx] = vineId;
          temps[nIdx] = curTemp;
          flags[nIdx] = currentTick;
          break;
        }
      } else if (nt !== vineId && (elState[nt] === 1 || nt === dirtId)) {
        hasSolidSupport = true;
      }
    }

    if (emptyIdx !== -1 && (hasSolidSupport || hasMoisture)) {
      const growChance = hasMoisture ? 0.04 : 0.008;
      const isWarmEnough = curTemp >= 5;
      const isTolerableHeat = curTemp <= 45;
      const canSurvive = isWarmEnough && isTolerableHeat;
      if (Math.random() < growChance && canSurvive) {
        types[emptyIdx] = vineId;
        temps[emptyIdx] = curTemp;
        flags[emptyIdx] = currentTick;
      }
    }
    return true;
  }

  if (type === plantId) {
    let hasWater = false;
    let rootedInDirt = false;

    for (let ni = 0; ni < neighbors.length; ni++) {
      const nIdx = neighbors[ni];
      const nt = types[nIdx];
      if (nt === waterId) {
        hasWater = true;
        if (Math.random() < 0.3) {
          types[nIdx] = plantId;
          temps[nIdx] = curTemp;
          flags[nIdx] = currentTick;
        }
      } else if (nt === dirtId) {
        rootedInDirt = true;
      }
    }

    if (y > 1 && (hasWater || (rootedInDirt && Math.random() < 0.004))) {
      const upIdx = (y - 1) * width + x;
      const randX = Math.random() < 0.5 ? -1 : 1;
      const diagIdx = (y - 1) * width + (x + randX);
      const isTargetEmpty = types[upIdx] === 0;
      const targetEmpty = isTargetEmpty
        ? upIdx
        : x + randX >= 0 && x + randX < width && types[diagIdx] === 0
        ? diagIdx
        : -1;

      if (targetEmpty !== -1 && Math.random() < (hasWater ? 0.08 : 0.003)) {
        types[targetEmpty] = plantId;
        temps[targetEmpty] = curTemp;
        flags[targetEmpty] = currentTick;
      }
    }
    return true;
  }

  if (type === fungusId) {
    for (let ni = 0; ni < neighbors.length; ni++) {
      const nIdx = neighbors[ni];
      const nt = types[nIdx];
      if (nt === woodId || nt === plantId) {
        if (Math.random() < 0.006) {
          types[nIdx] = fungusId;
          temps[nIdx] = curTemp;
          flags[nIdx] = currentTick;
          break;
        }
      } else if (nt === waterId) {
        if (Math.random() < 0.02) {
          types[nIdx] = fungusId;
          temps[nIdx] = curTemp;
          flags[nIdx] = currentTick;
          break;
        }
      }
    }
    return true;
  }

  return false;
}

function stepGerminateSeed(idx, x, y, neighbors, waterId, dirtId, plantId) {
  for (let ni = 0; ni < neighbors.length; ni++) {
    const nIdx = neighbors[ni];
    const nt = types[nIdx];
    const isContactWithWater = nt === waterId;
    const isSoilNourished = nt === dirtId && Math.random() < 0.03;
    if (isContactWithWater || isSoilNourished) {
      types[idx] = plantId;
      flags[idx] = currentTick;
      if (y > 0 && types[(y - 1) * width + x] === 0) {
        types[(y - 1) * width + x] = plantId;
        flags[(y - 1) * width + x] = currentTick;
      }
      break;
    }
  }
}
`;
