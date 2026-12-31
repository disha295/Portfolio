import { createContext, useContext } from "react";

// The page's sections hand their elements to the 3D engine through this registry
export const createRegistry = () => ({ still: null, skills: null, stories: new Map(), api: null, onLost: null });
export const CollectionContext = createContext(null);
export const useCollection = () => useContext(CollectionContext);

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
