import { ScoreLog, PlayerType, Coordinates } from "../types";

// Standard 501 Dartboard geometry
// Center is (0,0). Radius normalized to 0-100 range for calculation.

const R_INNER_BULL = 6.4; // Scaled relative
const R_OUTER_BULL = 16;
const R_TRIPLE_INNER = 98;
const R_TRIPLE_OUTER = 108;
const R_DOUBLE_INNER = 160;
const R_DOUBLE_OUTER = 170;
const R_BOARD_EDGE = 170; // Effective scoring area

// Slice order starting from top (12 o'clock) clockwise
const SECTORS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];

export const calculateScore = (x: number, y: number, boardRadius: number): ScoreLog => {
  // Convert click coordinates relative to board center
  // Input x,y should be offset from center already
  
  // Normalize radius relative to our constants (assuming board visual radius matches R_DOUBLE_OUTER approx)
  // Let's say input boardRadius maps to R_DOUBLE_OUTER (170)
  const scale = R_DOUBLE_OUTER / boardRadius;
  const dx = x * scale;
  const dy = y * scale;
  const distance = Math.hypot(dx, dy);

  // Bullseyes
  if (distance < R_INNER_BULL) return { value: 50, multiplier: 1, label: 'BULL', player: PlayerType.USER };
  if (distance < R_OUTER_BULL) return { value: 25, multiplier: 1, label: '25', player: PlayerType.USER };

  if (distance > R_DOUBLE_OUTER) return { value: 0, multiplier: 0, label: 'MISS', player: PlayerType.USER };

  // Calculate Angle
  // atan2 returns -PI to PI. -PI/2 is top (0, -1). 
  // We need to shift so top is 0 degrees for segment calculation.
  let angle = Math.atan2(dy, dx); 
  // Convert to degrees
  let degrees = angle * (180 / Math.PI);
  // Shift so 12 o'clock is 0
  degrees += 90;
  if (degrees < 0) degrees += 360;

  // Each sector is 18 degrees (360/20)
  // The 20 sector is centered at top, so it goes from -9 to +9 degrees.
  // We offset by 9 degrees to make math floor work easily
  const sectorIndex = Math.floor((degrees + 9) / 18) % 20;
  const baseScore = SECTORS[sectorIndex];

  let multiplier = 1;
  let labelPrefix = '';

  if (distance >= R_TRIPLE_INNER && distance <= R_TRIPLE_OUTER) {
    multiplier = 3;
    labelPrefix = 'T';
  } else if (distance >= R_DOUBLE_INNER && distance <= R_DOUBLE_OUTER) {
    multiplier = 2;
    labelPrefix = 'D';
  }

  return {
    value: baseScore,
    multiplier,
    label: `${labelPrefix}${baseScore}`,
    player: PlayerType.USER
  };
};

export const simulateAIThrow = (currentScore: number): { x: number, y: number } => {
  // AI Logic Strategy
  let targetAngle = -Math.PI / 2; // Default Up (20)
  let targetRadius = 0.6; // Default Triple Ring (approx)

  // Helper to find angle for a specific number sector
  const getSectorAngle = (score: number) => {
    const sectorIdx = SECTORS.indexOf(score);
    if (sectorIdx === -1) return -Math.PI / 2;
    // Sector 0 is 20 (Top, -90deg). Each sector is 18deg (PI/10)
    return -Math.PI / 2 + (sectorIdx * (Math.PI / 10));
  };

  // 1. HIGH SCORE (> 60): Aim for T20 to maximize score
  if (currentScore > 60) {
    targetAngle = getSectorAngle(20);
    targetRadius = 0.605; // Center of Triple ring (103/170)
  }
  // 2. BULL FINISH (50): Aim for Bullseye
  else if (currentScore === 50) {
    targetAngle = 0;
    targetRadius = 0;
  }
  // 3. CHECKOUT RANGE (<= 40) & EVEN: Aim for Double
  else if (currentScore <= 40 && currentScore % 2 === 0) {
    const target = currentScore / 2;
    targetAngle = getSectorAngle(target);
    targetRadius = 0.97; // Center of Double ring (165/170)
  }
  // 4. SETUP SHOT (Odd number or awkward number)
  else {
    let setupTarget = 1;
    if (currentScore % 2 !== 0) {
       setupTarget = 1; 
    } else {
       setupTarget = 20;
    }
    
    targetAngle = getSectorAngle(setupTarget);
    targetRadius = 0.5; // Single inner area
  }

  // --- HUMANIZATION LOGIC ---

  // 1. Aim Bias: Players rarely aim at the EXACT geometric center of a bed.
  // Introduce a small random offset to the "intended" target for this specific throw.
  targetAngle += (Math.random() - 0.5) * 0.12; // Increased bias (was 0.05)
  targetRadius += (Math.random() - 0.5) * 0.08; // Increased bias (was 0.02)

  // 2. Performance Variance (Jitter)
  // Standard spread: Hits the target bed most of the time, but sprays into neighbors.
  // One sector is ~0.3 radians wide.
  // Standard Deviation for a decent player might be ~0.08 rads (angle) and 0.04 (radius).
  
  // Adjusted for easier difficulty:
  let angleSigma = 0.15; // Increased from 0.08 - more likely to hit side numbers (1 or 5)
  let radiusSigma = 0.10; // Increased from 0.05 - more likely to miss triple ring

  // 3. Occasional "Bad Throw" / "Slip"
  // Increased probability and severity of bad throws for beginners
  if (Math.random() < 0.35) { // 35% chance of a bad throw (was 25%)
      angleSigma = 0.45; // Very wide spread, high chance of hitting wrong number
      radiusSigma = 0.30; // High chance of hitting single instead of triple/double
  }

  // 4. Box-Muller Transform for Normal Distribution (Bell Curve)
  // This creates more realistic clustering than Math.random() uniform distribution.
  const randNormal = () => {
      let u = 0, v = 0;
      while(u === 0) u = Math.random(); 
      while(v === 0) v = Math.random();
      return Math.sqrt( -2.0 * Math.log( u ) ) * Math.cos( 2.0 * Math.PI * v );
  };

  const a = targetAngle + (randNormal() * angleSigma);
  const r = Math.max(0, targetRadius + (randNormal() * radiusSigma));

  return {
    x: Math.cos(a) * r,
    y: Math.sin(a) * r
  };
};