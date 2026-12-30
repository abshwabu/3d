/**
 * Checks strictly whether the browser can create a WebGL context.
 * Returns false only when WebGL context creation actually fails.
 */
export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false
  }

  try {
    const canvas = document.createElement('canvas')
    const gl =
      canvas.getContext('webgl2') ??
      canvas.getContext('webgl') ??
      canvas.getContext('experimental-webgl')

    return gl !== null
  } catch {
    return false
  }
}
