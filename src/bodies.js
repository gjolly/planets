export function makeBodies() {
  return [
    { name: "Sun",     mass: 1.0,        radiusKm: 696000, color: "#ffd44a",
      x:  0,        y:  0,        vx:  0,        vy:  0        },

    { name: "Mercury", mass: 1.6601e-7,  radiusKm: 2440,   color: "#b0a99a",
      x: -0.1382,   y: -0.4474,   vx:  0.02199,  vy: -0.00718  },

    { name: "Venus",   mass: 2.4478e-6,  radiusKm: 6052,   color: "#e8c97c",
      x: -0.7257,   y: -0.0354,   vx:  0.00091,  vy: -0.02034  },

    { name: "Earth",   mass: 3.0035e-6,  radiusKm: 6371,   color: "#5aa9ff",
      x: -0.1683,   y:  0.9690,   vx: -0.01720,  vy: -0.00298  },

    { name: "Mars",    mass: 3.2272e-7,  radiusKm: 3390,   color: "#e06b3a",
      x:  1.3835,   y: -0.0078,   vx:  0.00072,  vy:  0.01517  },

    { name: "Jupiter", mass: 9.5479e-4,  radiusKm: 69911,  color: "#d8a06a",
      x:  3.9956,   y:  2.7321,   vx: -0.00417,  vy:  0.00644  },

    { name: "Saturn",  mass: 2.8588e-4,  radiusKm: 58232,  color: "#e6d3a3",
      x:  6.4019,   y:  6.5654,   vx: -0.00429,  vy:  0.00388  },

    { name: "Uranus",  mass: 4.3662e-5,  radiusKm: 25362,  color: "#9ae3e0",
      x: 14.4253,   y:-13.7373,   vx:  0.00269,  vy:  0.00269  },

    { name: "Neptune", mass: 5.1514e-5,  radiusKm: 24622,  color: "#4a78ff",
      x: 16.8121,   y:-24.9899,   vx:  0.00258,  vy:  0.00177  },

    { name: "Pluto",   mass: 6.5808e-9,  radiusKm: 1188,   color: "#c8b59a",
      x: -9.8750,   y:-27.9840,   vx:  0.00305,  vy: -0.00114  },

    // Ceres and Halley placed at perihelion (offset angle for visual variety)
    // rather than true J2000 phase — preserves real a/e but separates them
    // visually from the planets above.
    { name: "Ceres",   mass: 4.7e-10,    radiusKm: 470,    color: "#888888",
      x:  1.2793,   y:  2.2158,   vx: -0.00966,  vy:  0.00558  },

    { name: "Halley",  mass: 1.1e-16,    radiusKm: 5,      color: "#ffffff",
      x: -0.5862,   y:  0,        vx:  0,        vy:  0.03151  },
  ];
}
