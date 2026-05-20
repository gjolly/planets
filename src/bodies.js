export function makeBodies() {
  // J2000.0 heliocentric ecliptic state vectors (AU, AU/day, M☉).
  // Source: JPL Horizons 2000-Jan-01 12:00 TDB, ecliptic J2000, OUT_UNITS=AU-D.
  return [
    { name: "Sun",     mass: 1.0,        radiusKm: 696000, color: "#ffd44a",
      x:  0,           y:  0,           z:  0,
      vx:  0,          vy:  0,          vz:  0           },

    { name: "Mercury", mass: 1.6601e-7,  radiusKm: 2440,   color: "#b0a99a",
      x: -0.130094,    y: -0.447288,    z: -0.024598,
      vx:  0.021366,   vy: -0.006448,   vz: -0.002488   },

    { name: "Venus",   mass: 2.4478e-6,  radiusKm: 6052,   color: "#e8c97c",
      x: -0.718302,    y: -0.032654,    z:  0.041014,
      vx:  0.000798,   vy: -0.020295,   vz: -0.000323   },

    { name: "Earth",   mass: 3.0035e-6,  radiusKm: 6371,   color: "#5aa9ff",
      x: -0.177135,    y:  0.967242,    z: -0.000004,
      vx: -0.017208,   vy: -0.003159,   vz:  0.000000   },

    { name: "Moon",    mass: 3.6941e-8,  radiusKm: 1737,   color: "#aaaaaa",
      x: -0.179084,    y:  0.965404,    z:  0.000238,
      vx: -0.016836,   vy: -0.003581,   vz: -0.000007   },

    { name: "Mars",    mass: 3.2272e-7,  radiusKm: 3390,   color: "#e06b3a",
      x:  1.390716,    y: -0.013416,    z: -0.034468,
      vx:  0.000671,   vy:  0.015187,   vz:  0.000302   },

    { name: "Jupiter", mass: 9.5479e-4,  radiusKm: 69911,  color: "#d8a06a",
      x:  4.001177,    y:  2.938576,    z: -0.101785,
      vx: -0.004568,   vy:  0.006443,   vz:  0.000076   },

    { name: "Saturn",  mass: 2.8588e-4,  radiusKm: 58232,  color: "#e6d3a3",
      x:  6.406410,    y:  6.569988,    z: -0.369076,
      vx: -0.004292,   vy:  0.003891,   vz:  0.000103   },

    { name: "Uranus",  mass: 4.3662e-5,  radiusKm: 25362,  color: "#9ae3e0",
      x: 14.431855,    y:-13.734323,    z: -0.238142,
      vx:  0.002678,   vy:  0.002673,   vz: -0.000025   },

    { name: "Neptune", mass: 5.1514e-5,  radiusKm: 24622,  color: "#4a78ff",
      x: 16.812047,    y:-24.991763,    z:  0.127223,
      vx:  0.002579,   vy:  0.001777,   vz: -0.000096   },

    { name: "Pluto",   mass: 6.5808e-9,  radiusKm: 1188,   color: "#c8b59a",
      x: -9.875347,    y:-27.958786,    z:  5.850454,
      vx:  0.003038,   vy: -0.001534,   vz: -0.000722   },

    { name: "Ceres",   mass: 4.7e-10,    radiusKm: 470,    color: "#888888",
      x: -2.379328,    y:  0.795486,    z:  0.463005,
      vx: -0.003584,   vy: -0.010586,   vz:  0.000334   },

    { name: "Halley",  mass: 1.1e-16,    radiusKm: 5,      color: "#ffffff",
      x: -17.385993,   y: 16.979176,    z: -7.577987,
      vx: -0.001208,   vy:  0.002191,   vz: -0.000691   },
  ];
}
