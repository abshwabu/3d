import { Box3, Color, Group, Mesh, Vector3 } from 'three'
import type { Material } from 'three'

export interface LoadedProductModel {
  scene: Group
  tintableMaterials: Array<Material & { color: Color }>
  dispose: () => void
}

const TARGET_BOTTLE_HEIGHT = 2.68
const LIQUID_NAME_PATTERN = /liquid|fluid|juice|perfume|fragrance|amber/i

function isColorMaterial(material: Material): material is Material & { color: Color } {
  return 'color' in material && (material as { color?: unknown }).color instanceof Color
}

function disposeMaterial(material: Material) {
  for (const value of Object.values(material)) {
    if (value && typeof value === 'object' && 'isTexture' in value && typeof value.dispose === 'function') {
      value.dispose()
    }
  }
  material.dispose()
}

export async function loadProductModel(
  url: string,
  onProgress?: (percent: number | null) => void,
): Promise<LoadedProductModel> {
  // Dynamically load GLTFLoader & DRACOLoader only when a GLB model is actually present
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
      gltfLoader.load(
        url,
        (loaded) => resolve(loaded),
        (event) => {
          if (event.lengthComputable && event.total > 0) {
            const percent = Math.min(100, Math.round((event.loaded / event.total) * 100))
            onProgress?.(percent)
          } else {
            onProgress?.(null)
          }
        },
        (error) => reject(error),
      )
    })

    const root = new Group()
    const model = gltf.scene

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

    const tintableMaterials: Array<Material & { color: Color }> = []
    const seen = new Set<Material>()

    model.traverse((node) => {
      if (!(node instanceof Mesh)) return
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
