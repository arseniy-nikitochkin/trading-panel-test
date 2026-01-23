  // Get CSS variables
  const root = document.documentElement;
  export function getCSSVar(varName: string) {
      return getComputedStyle(root).getPropertyValue(varName).trim();
  }