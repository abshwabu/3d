import { Box3, Color, Group, Mesh, Vector3 } from 'three'
import type { Material } from 'three'

export interface LoadedProductModel {
  scene: Group
  tintableMaterials: Array<Material & { color: Color }>
  dispose: () => void
}

const TARGET_BOTTLE_HEIGHT = 2.68
const GLB_MAGIC = 0x46546c67 // 'glTF' in little-endian
const LIQUID_NAME_PATTERN = /liquid|fluid|juice|perfume|fragrance|amber/i

function isColorMaterial(material: Material): material is Material & { color: Color } {
  return 'color' in material && (material as { color?: unknown }).color instanceof Color
}

function disposeMaterial(material: Material) {
  for (const value of Object.values(material)) {
    if (
      value &&
      typeof value === 'object' &&
      'isTexture' in value &&
      typeof value.dispose === 'function'
    ) {
      value.dispose()
    }
  }
  material.dispose()
}

function isValidGltfBuffer(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 12) return false
  const view = new DataView(buffer)
  // Check binary GLB magic header ('glTF')
  if (view.getUint32(0, true) === GLB_MAGIC) {
    return true
  }
  // Also allow plain JSON .gltf starting with '{' (ignoring leading whitespace)
  const bytes = new Uint8Array(buffer, 0, Math.min(32, buffer.byteLength))
  for (const byte of bytes) {
    if (byte === 0x20 || byte === 0x09 || byte === 0x0a || byte === 0x0d) continue
    return byte === 0x7b // '{'
  }
  return false
}

async function fetchValidatedModelBuffer(
  url: string,
  onProgress?: (percent: number | null) => void,
): Promise<ArrayBuffer> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Model fetch failed with HTTP ${response.status}`)
  }

  // Reject SPA HTML fallbacks (e.g. Vite returning index.html with 200 OK)
  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes('text/html')) {
    throw new Error('Model URL returned HTML instead of a valid GLB file')
  }

  const contentLength = Number(response.headers.get('content-length') ?? 0)
  let buffer: ArrayBuffer

  if (response.body && contentLength > 0) {
    const reader = response.body.getReader()
    const chunks: Uint8Array[] = []
    let received = 0

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      if (value) {
        chunks.push(value)
        received += value.byteLength
        onProgress?.(Math.min(100, Math.round((received / contentLength) * 100)))
      }
    }

    const merged = new Uint8Array(received)
    let offset = 0
    for (const chunk of chunks) {
      merged.set(chunk, offset)
      offset += chunk.byteLength
    }
    buffer = merged.buffer
  } else {
    onProgress?.(null)
    buffer = await response.arrayBuffer()
  }

  if (!isValidGltfBuffer(buffer)) {
    throw new Error('Fetched file does not have a valid GLB/glTF header')
  }

  return buffer
}

export async function loadProductModel(
  url: string,
  onProgress?: (percent: number | null) => void,
): Promise<LoadedProductModel> {
  const buffer = await fetchValidatedModelBuffer(url, onProgress)

  // Dynamically load GLTFLoader & DRACOLoader only after confirming a valid GLB/glTF payload
  const [{ GLTFLoader }, { DRACOLoader }] = await Promise.all([
    import('three/examples/jsm/loaders/GLTFLoader.js'),
    import('three/examples/jsm/loaders/DRACOLoader.js'),
  ])

  const dracoLoader = new DRACOLoader()
  dracoLoader.setDecoderPath('/draco/')

  const gltfLoader = new GLTFLoader()
  gltfLoader.setDRACOLoader(dracoLoader)

  try {
    const gltf = await new Promise<{ scene: Group }>((resolve, reject) => {
      gltfLoader.parse(buffer, '', resolve, reject)
    })

    const root = new Group()
    const model = gltf.scene

    let hasMesh = false
    const tintableMaterials: Array<Material & { color: Color }> = []
    const seen = new Set<Material>()

    model.traverse((node) => {
      if (!(node instanceof Mesh)) return
      hasMesh = true
      const materials = Array.isArray(node.material) ? node.material : [node.material]
      for (const mat of materials) {
        if (!mat || seen.has(mat)) continue
        seen.add(mat)
        if (
          isColorMaterial(mat) &&
          (LIQUID_NAME_PATTERN.test(node.name) || LIQUID_NAME_PATTERN.test(mat.name))
        ) {
          tintableMaterials.push(mat)
        }
      }
    })

    if (!hasMesh) {
      throw new Error('Loaded GLB contains no renderable meshes')
    }

    // Normalize scale and ground the GLB model on y = 0 so it matches camera framing and contact shadows
    const box = new Box3().setFromObject(model)
    const size = new Vector3()
    const center = new Vector3()
    box.getSize(size)
    box.getCenter(center)

    if (size.y > 0) {
      const scale = TARGET_BOTTLE_HEIGHT / size.y
      model.scale.setScalar(scale)
      model.position.set(
        -center.x * scale,
        -box.min.y * scale,
        -center.z * scale,
      )
    }

    root.add(model)

    const dispose = () => {
      model.traverse((node) => {
        if (!(node instanceof Mesh)) return
        node.geometry?.dispose()
        const materials = Array.isArray(node.material) ? node.material : [node.material]
        for (const mat of materials) {
          if (mat) disposeMaterial(mat)
        }
      })
      dracoLoader.dispose()
    }

    return {
      scene: root,
      tintableMaterials,
      dispose,
    }
  } catch (error) {
    dracoLoader.dispose()
    throw error
  }
}
