// Level & Ore Definitions for G0700 - Luthier Centrifuge
(function (global) {
  const ORE_TYPES = {
    cyan: {
      id: 'cyan',
      name: 'QUARTZ',
      short: 'CYAN',
      color: '#38bdf8',
      glow: '#67e8f9',
      dark: '#0c4a6e',
      shape: 'diamond'
    },
    amber: {
      id: 'amber',
      name: 'AMBER',
      short: 'AMBER',
      color: '#fbbf24',
      glow: '#fde68a',
      dark: '#78350f',
      shape: 'hex'
    },
    violet: {
      id: 'violet',
      name: 'AMETHYST',
      short: 'VIOLET',
      color: '#c084fc',
      glow: '#f0abfc',
      dark: '#581c87',
      shape: 'triangle'
    },
    emerald: {
      id: 'emerald',
      name: 'JADE',
      short: 'JADE',
      color: '#34d399',
      glow: '#6ee7b7',
      dark: '#064e3b',
      shape: 'star'
    },
    empty: {
      id: 'empty',
      name: 'SEALED',
      short: 'SEALED',
      color: '#334155',
      glow: '#475569',
      dark: '#1e293b',
      shape: 'none'
    }
  };

  const LEVELS = [
    {
      id: 1,
      title: 'Stage 1: Drum Calibration',
      banner: 'Press START & align Cyan collectors!',
      targetOres: 8,
      timeLimit: 60,
      ores: ['cyan'],
      ringSlots: ['cyan', 'empty', 'cyan', 'empty'],
      separationRate: 0.42,
      spawnInterval: 1.55,
      tempEnabled: false,
      tempPeriod: 20,
      stringsEnabled: false,
      stringInterval: 99,
      stringDuration: 0,
      maxBlockedRoutes: 0,
      fretSpeed: 0.9
    },
    {
      id: 2,
      title: 'Stage 2: Dual Resonance',
      banner: 'Sort Quartz (Cyan) & Amber (Gold) ores!',
      targetOres: 12,
      timeLimit: 70,
      ores: ['cyan', 'amber'],
      ringSlots: ['cyan', 'amber', 'cyan', 'amber'],
      separationRate: 0.46,
      spawnInterval: 1.45,
      tempEnabled: false,
      tempPeriod: 20,
      stringsEnabled: false,
      stringInterval: 99,
      stringDuration: 0,
      maxBlockedRoutes: 0,
      fretSpeed: 1.05
    },
    {
      id: 3,
      title: 'Stage 3: Thermal Drift',
      banner: 'Heat speeds up, Cold slows down!',
      targetOres: 14,
      timeLimit: 75,
      ores: ['cyan', 'amber'],
      ringSlots: ['cyan', 'amber', 'cyan', 'amber'],
      separationRate: 0.48,
      spawnInterval: 1.35,
      tempEnabled: true,
      tempPeriod: 15,
      stringsEnabled: false,
      stringInterval: 99,
      stringDuration: 0,
      maxBlockedRoutes: 0,
      fretSpeed: 1.15
    },
    {
      id: 4,
      title: 'Stage 4: String Tension',
      banner: 'Avoid red String Tension route blocks!',
      targetOres: 16,
      timeLimit: 80,
      ores: ['cyan', 'amber', 'violet'],
      ringSlots: ['cyan', 'amber', 'violet', 'cyan'],
      separationRate: 0.50,
      spawnInterval: 1.25,
      tempEnabled: true,
      tempPeriod: 16,
      stringsEnabled: true,
      stringInterval: 6.5,
      stringDuration: 4.5,
      maxBlockedRoutes: 1,
      fretSpeed: 1.25
    },
    {
      id: 5,
      title: 'Stage 5: Cosmic Luthier Master',
      banner: 'All 4 ores, thermal waves & string locks!',
      targetOres: 20,
      timeLimit: 90,
      ores: ['cyan', 'amber', 'violet', 'emerald'],
      ringSlots: ['cyan', 'amber', 'violet', 'emerald'],
      separationRate: 0.54,
      spawnInterval: 1.15,
      tempEnabled: true,
      tempPeriod: 13,
      stringsEnabled: true,
      stringInterval: 5.2,
      stringDuration: 4.8,
      maxBlockedRoutes: 2,
      fretSpeed: 1.4
    }
  ];

  global.LuthierData = {
    ORE_TYPES,
    LEVELS
  };
})(window);
