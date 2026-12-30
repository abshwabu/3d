import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { Ref } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export type SectionId = 'hero' | 'details' | 'cta'

export interface ScrollRigState {
  camX: number
  camY: number
  camZ: number
  targetX: number
  targetY: number
  targetZ: number
  bottleX: number
  bottleY: number
  bottleZ: number
  bottleRotY: number
  bottleTiltZ: number
  scrollVersion: number
}

function getInitialRig(): ScrollRigState {
  const isDesktop = typeof window !== 'undefined' ? window.innerWidth >= 768 : true

  if (isDesktop) {
    return {
      camX: 0.45,
      camY: 1.88,
      camZ: 5.95,
      targetX: 0.25,
      targetY: 1.16,
      targetZ: 0,
      bottleX: 0.62,
      bottleY: 0,
      bottleZ: 0,
      bottleRotY: 0,
      bottleTiltZ: 0,
      scrollVersion: 0,
    }
  }

  return {
    camX: 0.35,
    camY: 1.92,
    camZ: 6.65,
    targetX: 0,
    targetY: 1.32,
    targetZ: 0,
    bottleX: 0,
    bottleY: -0.05,
    bottleZ: 0,
    bottleRotY: 0,
    bottleTiltZ: 0,
    scrollVersion: 0,
  }
}

export function useScrollChoreography(containerRef: Ref<HTMLElement | null>) {
  const rig: ScrollRigState = getInitialRig()
  const activeSection = ref<SectionId>('hero')

  let mm: gsap.MatchMedia | null = null

  function updateActiveSection(progress: number) {
    if (progress < 0.34) {
      activeSection.value = 'hero'
    } else if (progress < 0.72) {
      activeSection.value = 'details'
    } else {
      activeSection.value = 'cta'
    }
  }

  onMounted(() => {
    const container = containerRef.value
    if (!container) return

    mm = gsap.matchMedia()

    mm.add(
      {
        isDesktop: '(min-width: 768px)',
        isMobile: '(max-width: 767px)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const { isDesktop, reduceMotion } = context.conditions ?? {
          isDesktop: true,
          reduceMotion: false,
        }

        // Static, calm studio pose when user prefers reduced motion
        if (reduceMotion) {
          if (isDesktop) {
            Object.assign(rig, {
              camX: 0.45,
              camY: 1.88,
              camZ: 5.95,
              targetX: 0.25,
              targetY: 1.16,
              targetZ: 0,
              bottleX: 0.58,
              bottleY: 0,
              bottleZ: 0,
              bottleRotY: 0,
              bottleTiltZ: 0,
            })
          } else {
            Object.assign(rig, {
              camX: 0.35,
              camY: 1.92,
              camZ: 6.65,
              targetX: 0,
              targetY: 1.32,
              targetZ: 0,
              bottleX: 0,
              bottleY: -0.05,
              bottleZ: 0,
              bottleRotY: 0,
              bottleTiltZ: 0,
            })
          }
          rig.scrollVersion += 1

          ScrollTrigger.create({
            trigger: container,
            start: 'top top',
            end: 'bottom bottom',
            onUpdate: (self) => {
              updateActiveSection(self.progress)
            },
          })

          return
        }

        // Keyframe poses for Hero -> Details -> CTA
        const heroPose = isDesktop
          ? {
              camX: 0.45,
              camY: 1.88,
              camZ: 5.95,
              targetX: 0.25,
              targetY: 1.16,
              targetZ: 0,
              bottleX: 0.62,
              bottleY: 0,
              bottleZ: 0,
              bottleRotY: 0,
              bottleTiltZ: 0,
            }
          : {
              camX: 0.35,
              camY: 1.92,
              camZ: 6.65,
              targetX: 0,
              targetY: 1.32,
              targetZ: 0,
              bottleX: 0,
              bottleY: -0.05,
              bottleZ: 0,
              bottleRotY: 0,
              bottleTiltZ: 0,
            }

        const detailsPose = isDesktop
          ? {
              camX: -1.35,
              camY: 2.38,
              camZ: 3.95,
              targetX: -0.22,
              targetY: 1.36,
              targetZ: 0.1,
              bottleX: -0.68,
              bottleY: -0.04,
              bottleZ: 0.18,
              bottleRotY: Math.PI * 0.68,
              bottleTiltZ: 0.03,
            }
          : {
              camX: -0.85,
              camY: 2.32,
              camZ: 4.55,
              targetX: 0,
              targetY: 1.48,
              targetZ: 0.1,
              bottleX: 0,
              bottleY: 0.05,
              bottleZ: 0.2,
              bottleRotY: Math.PI * 0.65,
              bottleTiltZ: 0.025,
            }

        const ctaPose = isDesktop
          ? {
              camX: 0.62,
              camY: 1.48,
              camZ: 5.25,
              targetX: 0.22,
              targetY: 1.12,
              targetZ: 0.05,
              bottleX: 0.56,
              bottleY: 0,
              bottleZ: 0.12,
              bottleRotY: Math.PI * 2,
              bottleTiltZ: 0,
            }
          : {
              camX: 0.4,
              camY: 1.56,
              camZ: 6.1,
              targetX: 0,
              targetY: 1.24,
              targetZ: 0.05,
              bottleX: 0,
              bottleY: -0.04,
              bottleZ: 0.1,
              bottleRotY: Math.PI * 2,
              bottleTiltZ: 0,
            }

        Object.assign(rig, heroPose)
        rig.scrollVersion += 1

        const tl = gsap.timeline({
          defaults: { ease: 'power1.inOut' },
          scrollTrigger: {
            trigger: container,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.85,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              rig.scrollVersion += 1
              updateActiveSection(self.progress)
            },
          },
        })

        // Segment 1: Hero -> Details
        tl.to(rig, {
          ...detailsPose,
          duration: 1,
        })

        // Segment 2: Details -> Call to Action
        tl.to(rig, {
          ...ctaPose,
          duration: 1,
        })
      },
    )
  })

  onBeforeUnmount(() => {
    mm?.revert()
    mm = null
  })

  return {
    rig,
    activeSection,
  }
}
