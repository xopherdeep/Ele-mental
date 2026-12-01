export const LIQUID_SIMULATION_CODE = `
function stepLiquid(idx, x, y, type, dirX, dirY) {
  let moved = false;

  if (dirY !== 0) {
    const targetY = y + dirY;
    if (targetY >= 0 && targetY < height) {
      const belowIdx = targetY * width + x;
      const belowType = types[belowIdx];

      const isBelowEmpty = belowType === 0;
      const isBelowPorous = elState[belowType] === 2 || elState[belowType] === 3 || elState[belowType] === 4;
      const isBelowLighter = elDensity[belowType] < elDensity[type];
      const canDisplaceBelow = isBelowEmpty || (isBelowPorous && isBelowLighter);

      if (canDisplaceBelow) {
        swap(idx, belowIdx);
        flags[belowIdx] = currentTick;
        moved = true;
      } else {
        const leftFirst = (currentTick + x) % 2 === 0;
        const offsets = leftFirst ? [-1, 1] : [1, -1];
        for (let o = 0; o < 2; o++) {
          const ox = x + offsets[o];
          if (ox >= 0 && ox < width) {
            const diagIdx = targetY * width + ox;
            const diagType = types[diagIdx];
            const isDiagEmpty = diagType === 0;
            const isDiagPorous = elState[diagType] === 2 || elState[diagType] === 3 || elState[diagType] === 4;
            const isDiagLighter = elDensity[diagType] < elDensity[type];
            const canDisplaceDiag = isDiagEmpty || (isDiagPorous && isDiagLighter);

            if (canDisplaceDiag) {
              swap(idx, diagIdx);
              flags[diagIdx] = currentTick;
              moved = true;
              break;
            }
          }
        }
      }
    }
    if (moved) return true;

    const visc = elViscosity[type];
    const flowDir = (currentTick + y + x) % 2 === 0 ? 1 : -1;
    const dirs = [flowDir, -flowDir];
    const aboveY = y - dirY;
    const isAboveOutOfBounds = aboveY < 0 || aboveY >= height;
    const isAboveEmpty = isAboveOutOfBounds || types[aboveY * width + x] === 0;
    const isAboveGas = !isAboveOutOfBounds && elState[types[aboveY * width + x]] === 4;
    const isSurface = isAboveEmpty || isAboveGas;

    for (let d = 0; d < 2; d++) {
      const dir = dirs[d];
      let targetDest = -1;

      for (let s = 1; s <= visc; s++) {
        const tx = x + dir * s;
        if (tx < 0 || tx >= width) break;
        const tIdx = y * width + tx;
        const tType = types[tIdx];

        const isLateralEmpty = tType === 0;
        const isLateralLighterLiquid = elState[tType] === 3 && elDensity[tType] < elDensity[type];
        if (isLateralEmpty || isLateralLighterLiquid) {
          targetDest = tIdx;
          const underY = y + dirY;
          if (underY >= 0 && underY < height) {
            const underType = types[underY * width + tx];
            const isUnderEmpty = underType === 0;
            const isUnderPorous = elState[underType] === 2 || elState[underType] === 3 || elState[underType] === 4;
            const isUnderLighter = elDensity[underType] < elDensity[type];
            if (isUnderEmpty || (isUnderPorous && isUnderLighter)) {
              targetDest = tIdx;
              break;
            }
          }
        } else if (tType === type) {
          if (isSurface) {
            const nAboveY = y - dirY;
            const isNAboveOutOfBounds = nAboveY < 0 || nAboveY >= height;
            const isNAboveEmpty = isNAboveOutOfBounds || types[nAboveY * width + tx] === 0;
            const isNAboveGas = !isNAboveOutOfBounds && elState[types[nAboveY * width + tx]] === 4;
            if (isNAboveEmpty || isNAboveGas) continue;
          }
          break;
        } else {
          break;
        }
      }

      if (targetDest !== -1) {
        swap(idx, targetDest);
        flags[targetDest] = currentTick;
        moved = true;
        break;
      }
    }
    if (moved) return true;

    if (isSurface && (currentTick + x) % 2 === 0) {
      let by = y;
      while (by + dirY >= 0 && by + dirY < height && types[(by + dirY) * width + x] === type) {
        by += dirY;
      }

      if (Math.abs(by - y) >= 2) {
        const uDir = (currentTick + x + y) % 2 === 0 ? 1 : -1;
        const uDirs = [uDir, -uDir];
        let uEqualized = false;

        for (let ud = 0; ud < 2; ud++) {
          const dir = uDirs[ud];
          let px = x + dir;

          while (px >= 0 && px < width) {
            let channelY = -1;
            if (types[by * width + px] === type) channelY = by;
            else if (by - dirY >= 0 && by - dirY < height && types[(by - dirY) * width + px] === type)
              channelY = by - dirY;
            else if (by + dirY >= 0 && by + dirY < height && types[(by + dirY) * width + px] === type)
              channelY = by + dirY;

            if (channelY === -1) break;

            let uy = channelY;
            while (uy - dirY >= 0 && uy - dirY < height && types[(uy - dirY) * width + px] === type) {
              uy -= dirY;
            }

            const targetAirY = uy - dirY;
            if (targetAirY >= 0 && targetAirY < height) {
              const topType = types[targetAirY * width + px];
              if (topType === 0 || elState[topType] === 4) {
                const isLower = dirY > 0 ? (uy > y + 1) : (uy < y - 1);
                if (isLower) {
                  const targetDest = targetAirY * width + px;
                  swap(idx, targetDest);
                  flags[targetDest] = currentTick;
                  uEqualized = true;
                  break;
                }
              }
            }

            px += dir;
            if (Math.abs(px - x) > 100) break;
          }

          if (uEqualized) {
            moved = true;
            break;
          }
        }
      }
    }
  } else if (dirX !== 0) {
    const targetX = x + dirX;
    if (targetX >= 0 && targetX < width) {
      const sideIdx = y * width + targetX;
      const sideType = types[sideIdx];
      const isSideEmpty = sideType === 0;
      const isSidePorous = elState[sideType] === 2 || elState[sideType] === 3 || elState[sideType] === 4;
      const isSideLighter = elDensity[sideType] < elDensity[type];
      if (isSideEmpty || (isSidePorous && isSideLighter)) {
        swap(idx, sideIdx);
        flags[sideIdx] = currentTick;
        moved = true;
      } else {
        const topFirst = (currentTick + y) % 2 === 0;
        const offsets = topFirst ? [-1, 1] : [1, -1];
        for (let o = 0; o < 2; o++) {
          const oy = y + offsets[o];
          if (oy >= 0 && oy < height) {
            const diagIdx = oy * width + targetX;
            const diagType = types[diagIdx];
            const isDiagEmpty = diagType === 0;
            const isDiagPorous = elState[diagType] === 2 || elState[diagType] === 3 || elState[diagType] === 4;
            const isDiagLighter = elDensity[diagType] < elDensity[type];
            if (isDiagEmpty || (isDiagPorous && isDiagLighter)) {
              swap(idx, diagIdx);
              flags[diagIdx] = currentTick;
              moved = true;
              break;
            }
          }
        }
      }
    }
    if (moved) return true;

    const visc = elViscosity[type];
    const flowDir = (currentTick + y + x) % 2 === 0 ? 1 : -1;
    const dirs = [flowDir, -flowDir];
    const aboveX = x - dirX;
    const isAboveXOutOfBounds = aboveX < 0 || aboveX >= width;
    const isSurface = isAboveXOutOfBounds || types[y * width + aboveX] === 0 || elState[types[y * width + aboveX]] === 4;

    for (let d = 0; d < 2; d++) {
      const dir = dirs[d];
      let targetDest = -1;
      for (let s = 1; s <= visc; s++) {
        const ty = y + dir * s;
        if (ty < 0 || ty >= height) break;
        const tIdx = ty * width + x;
        const tType = types[tIdx];
        const isTTypeEmpty = tType === 0;
        const isTTypeLighterLiquid = elState[tType] === 3 && elDensity[tType] < elDensity[type];

        if (isTTypeEmpty || isTTypeLighterLiquid) {
          targetDest = tIdx;
          const underX = x + dirX;
          if (underX >= 0 && underX < width) {
            const underType = types[ty * width + underX];
            const isUnderEmpty = underType === 0;
            const isUnderPorous = elState[underType] === 2 || elState[underType] === 3 || elState[underType] === 4;
            const isUnderLighter = elDensity[underType] < elDensity[type];
            if (isUnderEmpty || (isUnderPorous && isUnderLighter)) {
              targetDest = tIdx;
              break;
            }
          }
        } else if (tType === type) {
          if (isSurface) {
            const nAboveX = x - dirX;
            const isNAboveXOutOfBounds = nAboveX < 0 || nAboveX >= width;
            const isNeighborSurface = isNAboveXOutOfBounds || types[ty * width + nAboveX] === 0 || elState[types[ty * width + nAboveX]] === 4;
            if (isNeighborSurface) continue;
          }
          break;
        } else {
          break;
        }
      }

      if (targetDest !== -1) {
        swap(idx, targetDest);
        flags[targetDest] = currentTick;
        moved = true;
        break;
      }
    }
  }

  return moved;
}
`;
