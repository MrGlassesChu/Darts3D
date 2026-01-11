import React from 'react';

const SECTORS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];

export const Dartboard: React.FC = () => {
  // SVG Geometry Constants
  const CX = 200;
  const CY = 200;
  
  // Radii
  const R_DOUBLE_OUTER = 170;
  const R_DOUBLE_INNER = 160;
  const R_OUTER_SINGLE = 160;
  const R_TRIPLE_OUTER = 108;
  const R_TRIPLE_INNER = 98;
  const R_INNER_SINGLE = 98;
  const R_OUTER_BULL = 16;
  const R_INNER_BULL = 6.4;

  const renderSectors = () => {
    return SECTORS.map((value, index) => {
      const angleStep = 18; // 360 / 20
      const startAngle = (index * angleStep) - 9 - 90; // Start at top, offset half sector
      const endAngle = startAngle + angleStep;
      
      const isBlack = index % 2 === 1;
      const color1 = isBlack ? '#1a1a1a' : '#f5f5f5'; // Single bed colors (Black/White)
      const color2 = isBlack ? '#e11d48' : '#16a34a'; // Ring colors (Red/Green)
      
      // Helper to calculate path arc
      const arcPath = (rOuter: number, rInner: number) => {
        const radStart = (startAngle * Math.PI) / 180;
        const radEnd = (endAngle * Math.PI) / 180;
        
        const x1 = CX + rOuter * Math.cos(radStart);
        const y1 = CY + rOuter * Math.sin(radStart);
        const x2 = CX + rOuter * Math.cos(radEnd);
        const y2 = CY + rOuter * Math.sin(radEnd);
        
        const x3 = CX + rInner * Math.cos(radEnd);
        const y3 = CY + rInner * Math.sin(radEnd);
        const x4 = CX + rInner * Math.cos(radStart);
        const y4 = CY + rInner * Math.sin(radStart);

        return `M ${x1} ${y1} A ${rOuter} ${rOuter} 0 0 1 ${x2} ${y2} L ${x3} ${y3} A ${rInner} ${rInner} 0 0 0 ${x4} ${y4} Z`;
      };

      // Numbers
      const textRad = 190;
      const midRad = ((startAngle + 9) * Math.PI) / 180;
      const tx = CX + textRad * Math.cos(midRad);
      const ty = CY + textRad * Math.sin(midRad);

      return (
        <g key={value}>
           {/* Outer Single */}
           <path d={arcPath(R_DOUBLE_INNER, R_TRIPLE_OUTER)} fill={color1} stroke="#555" strokeWidth="1" />
           {/* Double Ring */}
           <path d={arcPath(R_DOUBLE_OUTER, R_DOUBLE_INNER)} fill={color2} stroke="#555" strokeWidth="1" />
           {/* Inner Single */}
           <path d={arcPath(R_TRIPLE_INNER, R_OUTER_BULL)} fill={color1} stroke="#555" strokeWidth="1" />
           {/* Triple Ring */}
           <path d={arcPath(R_TRIPLE_OUTER, R_TRIPLE_INNER)} fill={color2} stroke="#555" strokeWidth="1" />
           
           {/* Number Labels (Wireframe style) */}
           <text 
             x={tx} 
             y={ty} 
             fill="#d4af37" 
             fontSize="14" 
             fontWeight="bold"
             textAnchor="middle" 
             dominantBaseline="middle"
             transform={`rotate(${90 + ((startAngle+9))}, ${tx}, ${ty})`}
           >
             {value}
           </text>
        </g>
      );
    });
  };

  return (
    <svg viewBox="0 0 400 400" className="w-full h-full drop-shadow-2xl">
      {/* Background Board */}
      <circle cx={CX} cy={CY} r="195" fill="#111" stroke="#333" strokeWidth="4" />
      
      {renderSectors()}

      {/* Bullseye */}
      <circle cx={CX} cy={CY} r={R_OUTER_BULL} fill="#16a34a" stroke="#aaa" strokeWidth="1" />
      <circle cx={CX} cy={CY} r={R_INNER_BULL} fill="#e11d48" stroke="#aaa" strokeWidth="1" />
    </svg>
  );
};
