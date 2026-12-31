// Synthetic ECG: each beat is five Gaussians (P, Q, R, S, T), seconds from the R peak.
export const WAVES = [[0.12, -0.2, 0.025], [-0.12, -0.035, 0.01], [1, 0, 0.011], [-0.22, 0.035, 0.01], [0.3, 0.27, 0.05]];

export const rand = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
