/** Which texture photo stands in for each sand origin (until real product photos arrive). */
export const sandTexture = (origin: string) => {
  if (origin.includes("קטיף")) return "/textures/shore-sm.webp";
  if (origin.includes("עזה")) return "/textures/furrow-sm.webp";
  return "/textures/dust-sm.webp";
};
