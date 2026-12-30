export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false
  }

  // Allow explicit fallback verification via ?webgl=0
  const params = new URLSearchParams(window.location.search)
  if (params.get('webgl') === '0') {
    return false
  }

  if (!window.WebGLRenderingContext && !window.WebGL2RenderingContext) {
    return false
  }

  try {
    const canvas = document.createElement('canvas')
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ??
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false })

    if (!gl) {
      return false
    }

    // Release the probe context immediately so we do not hold an extra WebGL context
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}
