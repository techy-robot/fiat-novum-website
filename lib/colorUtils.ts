/**
 * Resolves a CSS variable (e.g. '--plasmic-token-brand-brand' or 'var(--token)')
 * into a computed RGB/Hex color string for external scripts, iframes, or canvas.
 */
export function resolveColor(colorInput: string): string {
  if (typeof window === 'undefined') {
    return colorInput;
  }

  let formatted = colorInput.trim();
  if (formatted.startsWith('--')) {
    formatted = `var(${formatted})`;
  }

  if (formatted.startsWith('var(')) {
    try {
      const tempEl = document.createElement('div');
      tempEl.style.color = formatted;
      document.body.appendChild(tempEl);
      const computedColor = window.getComputedStyle(tempEl).color;
      document.body.removeChild(tempEl);
      if (computedColor && computedColor !== '' && computedColor !== 'rgba(0, 0, 0, 0)') {
        return computedColor;
      }
    } catch {
      // Fallback if DOM computation fails
    }
  }

  return colorInput;
}
