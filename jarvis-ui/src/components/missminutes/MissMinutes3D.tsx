import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';

export type CharacterState = 'idle' | 'wander' | 'wave' | 'spin' | 'alert';

interface MissMinutes3DProps {
  onStateChange?: (state: CharacterState) => void;
  hideControlDeck?: boolean;
  hideHeader?: boolean;
  forcedState?: CharacterState;
  forcedSpeech?: string;
}

const DIALOGUE_LINES: Record<string, string[]> = {
  idle: [
    '"For all time. Always."',
    '"Everything\'s running smooth on the Sacred Timeline!"',
    '"Just keepin\' an eye on the clock, sugar."',
    '"Tick-tock, Variant! Keep up that temporal focus!"',
  ],
  wander: [
    '"Just floatin\' through the temporal continuum!"',
    '"Checkin\' every branch of the Sacred Timeline!"',
    '"Look at me wander, sugar! Timeless and free!"',
    '"Don\'t mind me, Variant, just inspectin\' the clockwork!"',
  ],
  wave: [
    '"Hey y\'all! Welcome to the Time Variance Authority!"',
    '"Well look who dropped by! Howdy, Variant!"',
    '"So glad to see you! Don\'t step off the path now!"',
    '"Hey there, honey! Ready to log some sacred hours?"',
  ],
  spin: [
    '"Ta-da! Pretty spry for a timeless clock, ain\'t I?"',
    '"Always happy to be of service, partner!"',
    '"Round and round the timeline goes!"',
  ],
  alert: [
    '"WARNING! NEXUS EVENT DETECTED! PRUNE IMMEDIATELY!"',
    '"You\'re in BIG trouble now, Variant..."',
    '"You didn\'t really think you could hide from me, did you?"',
    '"The Time-Keepers are watching, sugar!"',
  ],
  poke: [
    '"Whoa there! Watch the clock hands, sugar!"',
    '"Heehee! That tickles my gears!"',
    '"Careful now, I\'m delicate TVA technology!"',
    '"Quit pokin\' me, honey, we got work to do!"',
  ],
};

export function MissMinutes3D({
  onStateChange,
  hideControlDeck = false,
  hideHeader = false,
  forcedState,
  forcedSpeech,
}: MissMinutes3DProps = {}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const speechBubbleRef = useRef<HTMLDivElement>(null);

  const [currentState, setCurrentState] = useState<CharacterState>('idle');
  const [speechText, setSpeechText] = useState<string>(
    '"Hey y\'all! Welcome to the Time Variance Authority!"'
  );
  const [isAlertMode, setIsAlertMode] = useState<boolean>(false);
  const [varianceText, setVarianceText] = useState<string>('0.00% [STABLE]');

  // Three.js and animation references preserved across renders
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const missMinutesGroupRef = useRef<THREE.Group | null>(null);
  const bodyGroupRef = useRef<THREE.Group | null>(null);
  const leftPupilRef = useRef<THREE.Group | null>(null);
  const rightPupilRef = useRef<THREE.Group | null>(null);
  const leftEyelidRef = useRef<THREE.Mesh | null>(null);
  const rightEyelidRef = useRef<THREE.Mesh | null>(null);
  const leftBrowRef = useRef<THREE.Mesh | null>(null);
  const rightBrowRef = useRef<THREE.Mesh | null>(null);
  const mouthCheerfulRef = useRef<THREE.Group | null>(null);
  const mouthGrinRef = useRef<THREE.Group | null>(null);
  const mouthAlertRef = useRef<THREE.Group | null>(null);
  const hourHandRef = useRef<THREE.Group | null>(null);
  const minuteHandRef = useRef<THREE.Group | null>(null);
  const leftArmPivotRef = useRef<THREE.Group | null>(null);
  const rightArmPivotRef = useRef<THREE.Group | null>(null);
  const leftForearmPivotRef = useRef<THREE.Group | null>(null);
  const rightForearmPivotRef = useRef<THREE.Group | null>(null);
  const leftLegPivotRef = useRef<THREE.Group | null>(null);
  const rightLegPivotRef = useRef<THREE.Group | null>(null);
  const outerGlowRingRef = useRef<THREE.Mesh | null>(null);
  const innerGlowRingRef = useRef<THREE.Mesh | null>(null);
  const particleSystemRef = useRef<THREE.Points | null>(null);
  const frontWarmLightRef = useRef<THREE.PointLight | null>(null);

  const materialsRef = useRef<Record<string, THREE.Material>>({});
  const activeTimelinesRef = useRef<gsap.core.Timeline[]>([]);
  const isPokingRef = useRef<boolean>(false);
  const isAlertModeRef = useRef<boolean>(false);
  const currentStateRef = useRef<CharacterState>('idle');
  const mouseNDCRef = useRef<THREE.Vector2>(new THREE.Vector2(0, 0));
  const targetLookRef = useRef<THREE.Vector2>(new THREE.Vector2(0, 0));
  const speechTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const blinkTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animFrameIdRef = useRef<number | null>(null);

  const setCharacterStateRef = useRef<((state: CharacterState) => void) | null>(null);
  const triggerPokeReactionRef = useRef<(() => void) | null>(null);

  // Trigger retro TVA dialogue bubble
  const triggerSpeech = useCallback((category: string) => {
    const lines = DIALOGUE_LINES[category] || DIALOGUE_LINES.idle;
    const chosen = lines[Math.floor(Math.random() * lines.length)];
    setSpeechText(chosen);

    const bubble = speechBubbleRef.current;
    if (!bubble) return;

    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
    gsap.killTweensOf(bubble);
    gsap.to(bubble, {
      opacity: 1,
      scale: 1,
      y: 0,
      duration: 0.35,
      ease: 'back.out(1.7)',
    });

    speechTimeoutRef.current = setTimeout(() => {
      gsap.to(bubble, {
        opacity: 0,
        scale: 0.92,
        y: -6,
        duration: 0.3,
        ease: 'power2.in',
      });
    }, 3600);
  }, []);

  // Clear running GSAP state timelines
  const clearActiveTimelines = useCallback(() => {
    activeTimelinesRef.current.forEach((tl) => tl.kill());
    activeTimelinesRef.current = [];
  }, []);

  // Switch facial expression
  const setExpression = useCallback((type: 'cheerful' | 'grin' | 'alert') => {
    if (mouthCheerfulRef.current) mouthCheerfulRef.current.visible = type === 'cheerful';
    if (mouthGrinRef.current) mouthGrinRef.current.visible = type === 'grin';
    if (mouthAlertRef.current) mouthAlertRef.current.visible = type === 'alert';

    const leftBrow = leftBrowRef.current;
    const rightBrow = rightBrowRef.current;
    const leftEyelid = leftEyelidRef.current;
    const rightEyelid = rightEyelidRef.current;

    if (!leftBrow || !rightBrow || !leftEyelid || !rightEyelid) return;

    if (type === 'cheerful') {
      gsap.to(leftBrow.position, { y: 0.69, duration: 0.25 });
      gsap.to(rightBrow.position, { y: 0.69, duration: 0.25 });
      gsap.to(leftBrow.rotation, { z: 0.12, duration: 0.25 });
      gsap.to(rightBrow.rotation, { z: -0.12, duration: 0.25 });
      gsap.to([leftEyelid.scale, rightEyelid.scale], { y: 0.01, duration: 0.2 });
    } else if (type === 'grin') {
      gsap.to(leftBrow.position, { y: 0.65, duration: 0.25 });
      gsap.to(rightBrow.position, { y: 0.65, duration: 0.25 });
      gsap.to(leftBrow.rotation, { z: 0.04, duration: 0.25 });
      gsap.to(rightBrow.rotation, { z: -0.04, duration: 0.25 });
      gsap.to([leftEyelid.scale, rightEyelid.scale], { y: 0.01, duration: 0.2 });
    } else if (type === 'alert') {
      gsap.to(leftBrow.position, { y: 0.56, duration: 0.2 });
      gsap.to(rightBrow.position, { y: 0.56, duration: 0.2 });
      gsap.to(leftBrow.rotation, { z: -0.34, duration: 0.2 });
      gsap.to(rightBrow.rotation, { z: 0.34, duration: 0.2 });
      gsap.to([leftEyelid.scale, rightEyelid.scale], { y: 0.36, duration: 0.2 });
    }
  }, []);

  // Toggle TVA Alert theme palette
  const applyAlertPalette = useCallback(
    (enableAlert: boolean) => {
      setIsAlertMode(enableAlert);
      isAlertModeRef.current = enableAlert;
      setVarianceText(enableAlert ? '99.8% [CRITICAL]' : '0.00% [STABLE]');

      const mats = materialsRef.current;
      const clockFace = mats.clockFace as THREE.MeshStandardMaterial | undefined;
      const clockRim = mats.clockRim as THREE.MeshStandardMaterial | undefined;
      const glowAccent = mats.glowAccent as THREE.MeshBasicMaterial | undefined;
      const frontLight = frontWarmLightRef.current;
      const particles = particleSystemRef.current;

      if (enableAlert) {
        if (clockFace) {
          gsap.to(clockFace.emissive, { r: 0.9, g: 0.05, b: 0.0, duration: 0.35 });
          gsap.to(clockFace, { emissiveIntensity: 0.45, duration: 0.35 });
        }
        if (clockRim) gsap.to(clockRim.color, { r: 0.95, g: 0.12, b: 0.02, duration: 0.35 });
        if (glowAccent) gsap.to(glowAccent.color, { r: 1.0, g: 0.15, b: 0.05, duration: 0.35 });
        if (frontLight) gsap.to(frontLight.color, { r: 1.0, g: 0.15, b: 0.05, duration: 0.35 });
        if (particles) {
          const pMat = particles.material as THREE.PointsMaterial;
          gsap.to(pMat.color, { r: 1.0, g: 0.2, b: 0.05, duration: 0.35 });
        }
      } else {
        if (clockFace) {
          gsap.to(clockFace.emissive, { r: 1.0, g: 0.33, b: 0.0, duration: 0.4 });
          gsap.to(clockFace, { emissiveIntensity: 0.16, duration: 0.4 });
        }
        if (clockRim) gsap.to(clockRim.color, { r: 1.0, g: 0.41, b: 0.0, duration: 0.4 });
        if (glowAccent) gsap.to(glowAccent.color, { r: 1.0, g: 0.67, b: 0.17, duration: 0.4 });
        if (frontLight) gsap.to(frontLight.color, { r: 1.0, g: 0.53, b: 0.07, duration: 0.4 });
        if (particles) {
          const pMat = particles.material as THREE.PointsMaterial;
          gsap.to(pMat.color, { r: 1.0, g: 0.6, b: 0.13, duration: 0.4 });
        }
      }
    },
    []
  );

  // Set Character State (idle, wave, spin, alert)
  const setCharacterState = useCallback(
    (state: CharacterState) => {
      setCurrentState(state);
      currentStateRef.current = state;
      onStateChange?.(state);

      const missMinutesGroup = missMinutesGroupRef.current;
      const bodyGroup = bodyGroupRef.current;
      const leftArmPivot = leftArmPivotRef.current;
      const rightArmPivot = rightArmPivotRef.current;
      const leftForearmPivot = leftForearmPivotRef.current;
      const rightForearmPivot = rightForearmPivotRef.current;
      const leftLegPivot = leftLegPivotRef.current;
      const rightLegPivot = rightLegPivotRef.current;

      if (
        !missMinutesGroup ||
        !bodyGroup ||
        !leftArmPivot ||
        !rightArmPivot ||
        !leftForearmPivot ||
        !rightForearmPivot ||
        !leftLegPivot ||
        !rightLegPivot
      )
        return;

      clearActiveTimelines();

      // Reset base transforms smoothly
      gsap.to(missMinutesGroup.rotation, { x: 0, y: 0, z: 0, duration: 0.45, ease: 'power2.out' });
      gsap.to(bodyGroup.scale, { x: 1, y: 1, z: 1, duration: 0.35 });
      gsap.to(bodyGroup.rotation, { x: 0, y: 0, z: 0, duration: 0.4 });

      if (state === 'wander') {
        applyAlertPalette(false);
        setExpression('cheerful');
        triggerSpeech('wander');

        // Organic wandering loop across the 3D space
        const wanderTl = gsap.timeline({ repeat: -1 });
        wanderTl
          .to(missMinutesGroup.position, {
            x: 1.4,
            y: 0.35,
            z: 0.2,
            duration: 4.8,
            ease: 'sine.inOut',
          })
          .to(bodyGroup.rotation, { z: -0.1, duration: 2.4, ease: 'sine.inOut' }, 0)
          .to(missMinutesGroup.position, {
            x: -1.4,
            y: -0.12,
            z: -0.2,
            duration: 5.6,
            ease: 'sine.inOut',
          })
          .to(bodyGroup.rotation, { z: 0.1, duration: 2.8, ease: 'sine.inOut' }, 4.8)
          .to(missMinutesGroup.position, {
            x: 0,
            y: 0.18,
            z: 0,
            duration: 4.2,
            ease: 'sine.inOut',
          })
          .to(bodyGroup.rotation, { z: 0, duration: 2.1, ease: 'sine.inOut' }, 10.4);
        activeTimelinesRef.current.push(wanderTl);

        // Swimming/floating arm motion
        const swimArmsTl = gsap.timeline({ repeat: -1, yoyo: true });
        swimArmsTl
          .to(leftArmPivot.rotation, { z: -0.65, x: 0.35, duration: 1.8, ease: 'sine.inOut' }, 0)
          .to(leftForearmPivot.rotation, { z: 0.55, duration: 1.8, ease: 'sine.inOut' }, 0)
          .to(rightArmPivot.rotation, { z: 0.65, x: -0.35, duration: 1.8, ease: 'sine.inOut' }, 0)
          .to(rightForearmPivot.rotation, { z: -0.55, duration: 1.8, ease: 'sine.inOut' }, 0);
        activeTimelinesRef.current.push(swimArmsTl);

        // Gentle kicking legs
        const swimLegsTl = gsap.timeline({ repeat: -1, yoyo: true });
        swimLegsTl
          .to(leftLegPivot.rotation, { x: 0.28, z: -0.12, duration: 1.1, ease: 'sine.inOut' }, 0)
          .to(rightLegPivot.rotation, { x: -0.28, z: 0.12, duration: 1.1, ease: 'sine.inOut' }, 0);
        activeTimelinesRef.current.push(swimLegsTl);
      } else if (state === 'idle') {
        applyAlertPalette(false);
        setExpression('grin');
        triggerSpeech('idle');

        // Hover & Gentle Squash/Stretch
        const floatTl = gsap.timeline({ repeat: -1, yoyo: true });
        floatTl
          .to(missMinutesGroup.position, { y: 0.22, duration: 1.45, ease: 'sine.inOut' }, 0)
          .to(bodyGroup.scale, { x: 1.025, y: 0.975, duration: 1.45, ease: 'sine.inOut' }, 0)
          .to(bodyGroup.rotation, { z: 0.045, duration: 2.1, ease: 'sine.inOut' }, 0);
        activeTimelinesRef.current.push(floatTl);

        // Relaxed Arm Sway
        const armsTl = gsap.timeline({ repeat: -1, yoyo: true });
        armsTl
          .to(leftArmPivot.rotation, { z: -0.18, x: 0.1, duration: 1.5, ease: 'sine.inOut' }, 0)
          .to(leftForearmPivot.rotation, { z: 0.25, duration: 1.5, ease: 'sine.inOut' }, 0)
          .to(rightArmPivot.rotation, { z: 0.18, x: -0.1, duration: 1.5, ease: 'sine.inOut' }, 0)
          .to(rightForearmPivot.rotation, { z: -0.25, duration: 1.5, ease: 'sine.inOut' }, 0);
        activeTimelinesRef.current.push(armsTl);

        // Dangling Shoes Sway
        const legsTl = gsap.timeline({ repeat: -1, yoyo: true });
        legsTl
          .to(leftLegPivot.rotation, { x: 0.14, z: -0.05, duration: 1.3, ease: 'sine.inOut' }, 0)
          .to(rightLegPivot.rotation, { x: -0.14, z: 0.05, duration: 1.3, ease: 'sine.inOut' }, 0);
        activeTimelinesRef.current.push(legsTl);
      } else if (state === 'wave') {
        applyAlertPalette(false);
        setExpression('cheerful');
        triggerSpeech('wave');

        // Upbeat Bounce
        const bounceTl = gsap.timeline({ repeat: -1, yoyo: true });
        bounceTl
          .to(missMinutesGroup.position, { y: 0.28, duration: 0.55, ease: 'power1.out' }, 0)
          .to(bodyGroup.scale, { x: 0.96, y: 1.05, duration: 0.55, ease: 'power1.out' }, 0)
          .to(bodyGroup.rotation, { z: -0.07, duration: 0.55, ease: 'sine.inOut' }, 0);
        activeTimelinesRef.current.push(bounceTl);

        // Left Arm on Hip (Sassy Retro Pose)
        gsap.to(leftArmPivot.rotation, { z: -0.42, x: 0.15, duration: 0.35 });
        gsap.to(leftForearmPivot.rotation, { z: 0.85, duration: 0.35 });

        // Right Arm Raised High + Enthusiastic Wave
        gsap.to(rightArmPivot.rotation, { z: 2.15, x: 0.25, duration: 0.4, ease: 'back.out(1.6)' });
        const waveTl = gsap.timeline({ repeat: -1, yoyo: true, delay: 0.2 });
        waveTl.fromTo(
          rightForearmPivot.rotation,
          { z: -0.45 },
          { z: 0.55, duration: 0.32, ease: 'sine.inOut' }
        );
        activeTimelinesRef.current.push(waveTl);

        // Cheerful Foot Kick
        const kickTl = gsap.timeline({ repeat: -1, yoyo: true });
        kickTl
          .to(leftLegPivot.rotation, { x: -0.25, z: -0.1, duration: 0.55, ease: 'sine.inOut' }, 0)
          .to(rightLegPivot.rotation, { x: 0.22, z: 0.1, duration: 0.55, ease: 'sine.inOut' }, 0);
        activeTimelinesRef.current.push(kickTl);
      } else if (state === 'spin') {
        applyAlertPalette(false);
        setExpression('cheerful');
        triggerSpeech('spin');

        const spinTl = gsap.timeline({
          onComplete: () => {
            setCharacterStateRef.current?.('idle');
          },
        });

        spinTl
          .to(missMinutesGroup.position, { y: 0.55, duration: 0.45, ease: 'power2.out' }, 0)
          .to(missMinutesGroup.rotation, { y: Math.PI * 2, duration: 0.85, ease: 'power2.inOut' }, 0)
          .to(rightArmPivot.rotation, { z: 1.4, duration: 0.4 }, 0)
          .to(leftArmPivot.rotation, { z: -1.4, duration: 0.4 }, 0)
          // Land & Theatrical Bow
          .to(missMinutesGroup.position, { y: -0.05, duration: 0.35, ease: 'bounce.out' }, 0.55)
          .to(bodyGroup.rotation, { x: 0.38, z: 0.06, duration: 0.45, ease: 'power2.out' }, 0.9)
          .to(rightArmPivot.rotation, { z: 0.65, x: -0.5, duration: 0.45 }, 0.9)
          .to(rightForearmPivot.rotation, { z: -0.8, duration: 0.45 }, 0.9)
          .to(leftArmPivot.rotation, { z: -1.1, x: 0.3, duration: 0.45 }, 0.9)
          .to(leftLegPivot.rotation, { x: -0.3, duration: 0.45 }, 0.9)
          // Hold bow briefly and rise back up
          .to(bodyGroup.rotation, { x: 0, z: 0, duration: 0.45, ease: 'back.out(1.5)' }, 1.65)
          .to(leftLegPivot.rotation, { x: 0, duration: 0.4 }, 1.65);

        activeTimelinesRef.current.push(spinTl);
      } else if (state === 'alert') {
        applyAlertPalette(true);
        setExpression('alert');
        triggerSpeech('alert');

        // Menacing Lean Forward
        gsap.to(bodyGroup.rotation, { x: 0.16, duration: 0.3 });
        gsap.to(leftArmPivot.rotation, { z: -0.55, x: -0.35, duration: 0.3 });
        gsap.to(leftForearmPivot.rotation, { z: 0.95, duration: 0.3 });
        gsap.to(rightArmPivot.rotation, { z: 0.55, x: -0.35, duration: 0.3 });
        gsap.to(rightForearmPivot.rotation, { z: -0.95, duration: 0.3 });

        // Temporal Glitch Jitter Loop
        const glitchTl = gsap.timeline({ repeat: -1, repeatDelay: 0.65 });
        glitchTl
          .to(missMinutesGroup.position, { x: 0.12, y: 0.26, duration: 0.05 })
          .to(bodyGroup.scale, { x: 1.12, y: 0.88, duration: 0.05 }, '<')
          .to(missMinutesGroup.position, { x: -0.14, y: 0.14, duration: 0.05 })
          .to(bodyGroup.scale, { x: 0.9, y: 1.12, duration: 0.05 }, '<')
          .to(missMinutesGroup.position, { x: 0.07, y: 0.22, duration: 0.05 })
          .to(missMinutesGroup.position, { x: 0, y: 0.18, duration: 0.08 })
          .to(bodyGroup.scale, { x: 1, y: 1, duration: 0.08 }, '<');
        activeTimelinesRef.current.push(glitchTl);
      }
    },
    [applyAlertPalette, clearActiveTimelines, onStateChange, setExpression, triggerSpeech]
  );

  // Click-to-poke boing reaction
  const triggerPokeReaction = useCallback(() => {
    if (isPokingRef.current) return;
    isPokingRef.current = true;

    triggerSpeech('poke');

    const mouthCheerful = mouthCheerfulRef.current;
    const mouthGrin = mouthGrinRef.current;
    const mouthAlert = mouthAlertRef.current;
    const bodyGroup = bodyGroupRef.current;
    const leftArmPivot = leftArmPivotRef.current;
    const rightArmPivot = rightArmPivotRef.current;

    const prevCheerful = mouthCheerful?.visible ?? true;
    const prevGrin = mouthGrin?.visible ?? false;
    const prevAlert = mouthAlert?.visible ?? false;

    if (mouthCheerful) mouthCheerful.visible = true;
    if (mouthGrin) mouthGrin.visible = false;
    if (mouthAlert) mouthAlert.visible = false;

    if (bodyGroup) {
      gsap.fromTo(
        bodyGroup.scale,
        { x: 1.24, y: 0.78, z: 1.15 },
        {
          x: 1,
          y: 1,
          z: 1,
          duration: 0.75,
          ease: 'elastic.out(1.25, 0.35)',
          onComplete: () => {
            isPokingRef.current = false;
            if (mouthCheerful) mouthCheerful.visible = prevCheerful;
            if (mouthGrin) mouthGrin.visible = prevGrin;
            if (mouthAlert) mouthAlert.visible = prevAlert;
          },
        }
      );
    }

    if (leftArmPivot && rightArmPivot) {
      gsap.to([leftArmPivot.rotation, rightArmPivot.rotation], {
        z: (i: number) => (i === 0 ? -1.35 : 1.35),
        duration: 0.16,
        yoyo: true,
        repeat: 1,
        ease: 'power2.out',
      });
    }
  }, [triggerSpeech]);

  useEffect(() => {
    setCharacterStateRef.current = setCharacterState;
    triggerPokeReactionRef.current = triggerPokeReaction;
  }, [setCharacterState, triggerPokeReaction]);

  useEffect(() => {
    if (forcedState) {
      setCharacterStateRef.current?.(forcedState);
    }
  }, [forcedState]);

  useEffect(() => {
    if (forcedSpeech && speechBubbleRef.current) {
      setSpeechText(forcedSpeech);
      const bubble = speechBubbleRef.current;
      gsap.killTweensOf(bubble);
      gsap.to(bubble, {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.35,
        ease: 'back.out(1.7)',
      });
      if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
      speechTimeoutRef.current = setTimeout(() => {
        gsap.to(bubble, {
          opacity: 0,
          scale: 0.92,
          y: -6,
          duration: 0.3,
          ease: 'power2.in',
        });
      }, 3600);
    }
  }, [forcedSpeech]);

  // Three.js Scene Setup & Lifecycle
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Procedural Clock Dial Canvas Texture
    const createClockDialTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d');
      if (!ctx) return new THREE.Texture();

      const cx = 512;
      const cy = 512;

      // Vibrant Retro Orange Radial Gradient
      const grad = ctx.createRadialGradient(cx, cy - 60, 60, cx, cy, 490);
      grad.addColorStop(0, '#ff8811');
      grad.addColorStop(0.65, '#ff6200');
      grad.addColorStop(0.92, '#e04800');
      grad.addColorStop(1, '#b83200');

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1024, 1024);

      // Pinstripe rings
      ctx.strokeStyle = 'rgba(255, 225, 160, 0.35)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, 452, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(80, 20, 0, 0.35)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 355, 0, Math.PI * 2);
      ctx.stroke();

      // 60 Minute Tick Marks
      for (let i = 0; i < 60; i++) {
        const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
        const isHour = i % 5 === 0;
        const outerR = 442;
        const innerR = isHour ? 404 : 422;

        ctx.strokeStyle = isHour ? '#fff4d6' : 'rgba(45, 14, 2, 0.75)';
        ctx.lineWidth = isHour ? 11 : 5;
        ctx.lineCap = 'round';

        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
        ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR);
        ctx.stroke();
      }

      // Retro Cartoon Numerals (1 - 12)
      ctx.font = 'bold 54px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const numRadius = 365;
      for (let n = 1; n <= 12; n++) {
        const angle = (n / 12) * Math.PI * 2 - Math.PI / 2;
        const nx = cx + Math.cos(angle) * numRadius;
        const ny = cy + Math.sin(angle) * numRadius;

        ctx.fillStyle = 'rgba(255, 220, 160, 0.55)';
        ctx.fillText(n.toString(), nx + 2, ny + 2);

        ctx.fillStyle = '#260b00';
        ctx.fillText(n.toString(), nx, ny);
      }

      const texture = new THREE.CanvasTexture(canvas);
      texture.anisotropy = 8;
      return texture;
    };

    // 2. Setup Three.js Scene, Camera, Renderer
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.fog = new THREE.FogExp2(0x120802, 0.045);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 6.4);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 3.5;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI * 0.72;
    controls.minPolarAngle = Math.PI * 0.25;
    controlsRef.current = controls;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffb36b, 0.55);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff0dd, 1.35);
    keyLight.position.set(3.5, 5, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const frontWarmLight = new THREE.PointLight(0xff8811, 1.1, 12);
    frontWarmLight.position.set(0, 0.5, 4.2);
    scene.add(frontWarmLight);
    frontWarmLightRef.current = frontWarmLight;

    const rimLight = new THREE.DirectionalLight(0xff5500, 1.4);
    rimLight.position.set(-4, 3, -4);
    scene.add(rimLight);

    // Subtle Glowing Floor Disc
    const floorGeo = new THREE.RingGeometry(0.4, 2.6, 64);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshBasicMaterial({
      color: 0xff6a00,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
    });
    const floorDisc = new THREE.Mesh(floorGeo, floorMat);
    floorDisc.position.y = -2.85;
    scene.add(floorDisc);

    // 3. Floating Temporal Particles
    const particleCount = 240;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 18;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xff9922,
      size: 0.065,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);
    particleSystemRef.current = particles;

    // 4. Build Miss Minutes Hierarchy
    const missMinutesGroup = new THREE.Group();
    scene.add(missMinutesGroup);
    missMinutesGroupRef.current = missMinutesGroup;

    const bodyGroup = new THREE.Group();
    missMinutesGroup.add(bodyGroup);
    bodyGroupRef.current = bodyGroup;

    // Materials
    const dialTexture = createClockDialTexture();
    const clockFaceMat = new THREE.MeshStandardMaterial({
      map: dialTexture,
      roughness: 0.35,
      metalness: 0.08,
      emissive: new THREE.Color('#ff5500'),
      emissiveIntensity: 0.16,
    });
    const clockRimMat = new THREE.MeshStandardMaterial({
      color: 0xff6a00,
      roughness: 0.28,
      metalness: 0.25,
      emissive: new THREE.Color('#ff4400'),
      emissiveIntensity: 0.22,
    });
    const clockBackMat = new THREE.MeshStandardMaterial({
      color: 0xd94800,
      roughness: 0.4,
      metalness: 0.2,
    });
    const rubberHoseMat = new THREE.MeshStandardMaterial({
      color: 0x161210,
      roughness: 0.55,
      metalness: 0.1,
    });
    const gloveWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xfffaf0,
      roughness: 0.35,
      metalness: 0.05,
      emissive: new THREE.Color('#ffedd5'),
      emissiveIntensity: 0.08,
    });
    const shoeOrangeMat = new THREE.MeshStandardMaterial({
      color: 0xff6a00,
      roughness: 0.3,
      metalness: 0.15,
      emissive: new THREE.Color('#ff4500'),
      emissiveIntensity: 0.18,
    });
    const eyeScleraMat = new THREE.MeshStandardMaterial({
      color: 0xfffdf7,
      roughness: 0.2,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.15,
    });
    const pupilDarkMat = new THREE.MeshStandardMaterial({
      color: 0x120905,
      roughness: 0.15,
    });
    const glowAccentMat = new THREE.MeshBasicMaterial({
      color: 0xffaa2b,
      transparent: true,
      opacity: 0.75,
    });

    materialsRef.current = {
      clockFace: clockFaceMat,
      clockRim: clockRimMat,
      clockBack: clockBackMat,
      rubberHose: rubberHoseMat,
      gloveWhite: gloveWhiteMat,
      shoeOrange: shoeOrangeMat,
      eyeSclera: eyeScleraMat,
      pupilDark: pupilDarkMat,
      glowAccent: glowAccentMat,
    };

    // Clock Body
    const clockRadius = 1.45;
    const clockDepth = 0.34;
    const bodyGeo = new THREE.CylinderGeometry(clockRadius, clockRadius, clockDepth, 64);
    bodyGeo.rotateX(Math.PI / 2);
    const clockBodyMesh = new THREE.Mesh(bodyGeo, [clockRimMat, clockFaceMat, clockBackMat]);
    clockBodyMesh.castShadow = true;
    clockBodyMesh.receiveShadow = true;
    clockBodyMesh.name = 'ClockBody';
    bodyGroup.add(clockBodyMesh);

    // Front & Back Torus Bezels
    const frontBezelGeo = new THREE.TorusGeometry(clockRadius, 0.075, 24, 64);
    const frontBezel = new THREE.Mesh(frontBezelGeo, clockRimMat);
    frontBezel.position.z = clockDepth / 2;
    bodyGroup.add(frontBezel);

    const backBezel = new THREE.Mesh(frontBezelGeo, clockBackMat);
    backBezel.position.z = -clockDepth / 2;
    bodyGroup.add(backBezel);

    // Glowing Halo Rings
    const outerRingGeo = new THREE.TorusGeometry(1.75, 0.018, 16, 80);
    const outerRing = new THREE.Mesh(outerRingGeo, glowAccentMat);
    outerRing.position.z = -0.15;
    bodyGroup.add(outerRing);
    outerGlowRingRef.current = outerRing;

    const innerRingGeo = new THREE.TorusGeometry(1.62, 0.01, 16, 80);
    const innerRing = new THREE.Mesh(innerRingGeo, glowAccentMat);
    innerRing.position.z = -0.12;
    bodyGroup.add(innerRing);
    innerGlowRingRef.current = innerRing;

    // Vintage Pocket-Watch Crown Loop
    const crownGroup = new THREE.Group();
    crownGroup.position.set(0, clockRadius + 0.12, 0);
    const stemMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 0.18, 16),
      clockRimMat
    );
    const bowRingMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.035, 16, 32),
      clockRimMat
    );
    bowRingMesh.position.y = 0.16;
    crownGroup.add(stemMesh, bowRingMesh);
    bodyGroup.add(crownGroup);

    // Clock Hands
    const handsGroup = new THREE.Group();
    handsGroup.position.z = clockDepth / 2 + 0.015;
    bodyGroup.add(handsGroup);

    const centerPin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.03, 20).rotateX(Math.PI / 2),
      rubberHoseMat
    );
    handsGroup.add(centerPin);

    const hourHand = new THREE.Group();
    const hourBlade = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.55, 0.015),
      rubberHoseMat
    );
    hourBlade.position.y = 0.25;
    hourHand.add(hourBlade);
    hourHand.rotation.z = 0.75;
    handsGroup.add(hourHand);
    hourHandRef.current = hourHand;

    const minuteHand = new THREE.Group();
    const minBlade = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.82, 0.015),
      rubberHoseMat
    );
    minBlade.position.y = 0.38;
    minuteHand.add(minBlade);
    minuteHand.rotation.z = -0.6;
    handsGroup.add(minuteHand);
    minuteHandRef.current = minuteHand;

    // Face Group
    const faceGroup = new THREE.Group();
    faceGroup.position.z = clockDepth / 2 + 0.035;
    bodyGroup.add(faceGroup);

    // Eye builder
    const createCartoonEye = (isLeft: boolean) => {
      const eyeContainer = new THREE.Group();
      const sign = isLeft ? -1 : 1;
      eyeContainer.position.set(sign * 0.42, 0.22, 0);

      const scleraGeo = new THREE.SphereGeometry(0.26, 32, 32);
      scleraGeo.scale(0.82, 1.25, 0.28);
      const scleraMesh = new THREE.Mesh(scleraGeo, eyeScleraMat);
      eyeContainer.add(scleraMesh);

      const rimGeo = new THREE.TorusGeometry(0.255, 0.016, 16, 40);
      rimGeo.scale(0.82, 1.25, 0.5);
      const rimMesh = new THREE.Mesh(rimGeo, rubberHoseMat);
      rimMesh.position.z = 0.02;
      eyeContainer.add(rimMesh);

      // Eyelashes
      for (let l = 0; l < 3; l++) {
        const lash = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.11, 0.02), rubberHoseMat);
        const angle = sign * (0.35 + l * 0.28);
        lash.position.set(Math.sin(angle) * 0.23, Math.cos(angle) * 0.33, 0.02);
        lash.rotation.z = -angle;
        eyeContainer.add(lash);
      }

      // Tracking pupil
      const pupilGroup = new THREE.Group();
      pupilGroup.position.z = 0.072;
      const pupilGeo = new THREE.SphereGeometry(0.115, 24, 24);
      pupilGeo.scale(0.82, 1.15, 0.22);
      const pupilMesh = new THREE.Mesh(pupilGeo, pupilDarkMat);
      pupilGroup.add(pupilMesh);

      const shineGeo = new THREE.SphereGeometry(0.036, 16, 16);
      shineGeo.scale(1, 1, 0.3);
      const shineMesh = new THREE.Mesh(shineGeo, eyeScleraMat);
      shineMesh.position.set(-0.035, 0.045, 0.025);
      pupilGroup.add(shineMesh);
      eyeContainer.add(pupilGroup);

      // Animated Eyelid
      const lidGeo = new THREE.SphereGeometry(0.268, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.55);
      lidGeo.scale(0.84, 1.27, 0.32);
      const eyelidMesh = new THREE.Mesh(lidGeo, clockRimMat);
      eyelidMesh.position.z = 0.015;
      eyelidMesh.scale.y = 0.01;
      eyeContainer.add(eyelidMesh);

      return { eyeContainer, pupilGroup, eyelidMesh };
    };

    const leftEye = createCartoonEye(true);
    leftPupilRef.current = leftEye.pupilGroup;
    leftEyelidRef.current = leftEye.eyelidMesh;
    faceGroup.add(leftEye.eyeContainer);

    const rightEye = createCartoonEye(false);
    rightPupilRef.current = rightEye.pupilGroup;
    rightEyelidRef.current = rightEye.eyelidMesh;
    faceGroup.add(rightEye.eyeContainer);

    // Eyebrows
    const createEyebrow = (isLeft: boolean) => {
      const sign = isLeft ? -1 : 1;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.16, -0.02, 0),
        new THREE.Vector3(0, 0.05, 0),
        new THREE.Vector3(0.16, -0.01, 0),
      ]);
      const browGeo = new THREE.TubeGeometry(curve, 20, 0.024, 12, false);
      const brow = new THREE.Mesh(browGeo, rubberHoseMat);
      brow.position.set(sign * 0.42, 0.65, 0.05);
      return brow;
    };
    const leftBrow = createEyebrow(true);
    const rightBrow = createEyebrow(false);
    leftBrowRef.current = leftBrow;
    rightBrowRef.current = rightBrow;
    faceGroup.add(leftBrow, rightBrow);

    // Cheeks
    const cheekGeo = new THREE.CircleGeometry(0.13, 24);
    cheekGeo.scale(1.2, 0.75, 1);
    const cheekMat = new THREE.MeshBasicMaterial({
      color: 0xff2a00,
      transparent: true,
      opacity: 0.35,
    });
    const leftCheek = new THREE.Mesh(cheekGeo, cheekMat);
    leftCheek.position.set(-0.68, -0.08, 0.01);
    const rightCheek = new THREE.Mesh(cheekGeo, cheekMat);
    rightCheek.position.set(0.68, -0.08, 0.01);
    faceGroup.add(leftCheek, rightCheek);

    // Mouth Expressions
    // A. Cheerful Open Smile
    const mouthCheerful = new THREE.Group();
    mouthCheerful.position.set(0, -0.36, 0.03);
    const smileShape = new THREE.Shape();
    smileShape.moveTo(-0.36, 0.08);
    smileShape.quadraticCurveTo(0, 0.02, 0.36, 0.08);
    smileShape.quadraticCurveTo(0.32, -0.34, 0, -0.34);
    smileShape.quadraticCurveTo(-0.32, -0.34, -0.36, 0.08);
    const smileMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(smileShape),
      new THREE.MeshBasicMaterial({ color: 0x2b0800 })
    );
    mouthCheerful.add(smileMesh);

    const tongueShape = new THREE.Shape();
    tongueShape.moveTo(-0.16, -0.22);
    tongueShape.quadraticCurveTo(0, -0.1, 0.16, -0.22);
    tongueShape.quadraticCurveTo(0.12, -0.32, 0, -0.32);
    tongueShape.quadraticCurveTo(-0.12, -0.32, -0.16, -0.22);
    const tongueMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(tongueShape),
      new THREE.MeshBasicMaterial({ color: 0xff5964 })
    );
    tongueMesh.position.z = 0.005;
    mouthCheerful.add(tongueMesh);
    faceGroup.add(mouthCheerful);
    mouthCheerfulRef.current = mouthCheerful;

    // B. Closed Grin
    const mouthGrin = new THREE.Group();
    mouthGrin.position.set(0, -0.32, 0.035);
    const grinCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 0.06, 0),
      new THREE.Vector3(-0.15, -0.11, 0),
      new THREE.Vector3(0.15, -0.11, 0),
      new THREE.Vector3(0.34, 0.06, 0),
    ]);
    const grinMesh = new THREE.Mesh(
      new THREE.TubeGeometry(grinCurve, 28, 0.025, 12, false),
      rubberHoseMat
    );
    mouthGrin.add(grinMesh);
    faceGroup.add(mouthGrin);
    mouthGrinRef.current = mouthGrin;

    // C. Sinister Alert Mouth
    const mouthAlert = new THREE.Group();
    mouthAlert.position.set(0, -0.38, 0.035);
    const alertCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.42, 0.14, 0),
      new THREE.Vector3(-0.2, -0.16, 0),
      new THREE.Vector3(0, -0.19, 0),
      new THREE.Vector3(0.2, -0.16, 0),
      new THREE.Vector3(0.42, 0.14, 0),
    ]);
    const alertMesh = new THREE.Mesh(
      new THREE.TubeGeometry(alertCurve, 32, 0.032, 12, false),
      new THREE.MeshBasicMaterial({ color: 0x1a0000 })
    );
    mouthAlert.add(alertMesh);
    mouthAlert.visible = false;
    faceGroup.add(mouthAlert);
    mouthAlertRef.current = mouthAlert;

    // Arms
    const createCartoonArm = (isLeft: boolean) => {
      const sign = isLeft ? -1 : 1;
      const shoulderPivot = new THREE.Group();
      shoulderPivot.position.set(sign * (clockRadius - 0.06), -0.12, 0);

      const shoulderBall = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 16, 16),
        rubberHoseMat
      );
      shoulderPivot.add(shoulderBall);

      const upperCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(sign * 0.25, -0.22, 0.05),
        new THREE.Vector3(sign * 0.45, -0.45, 0.08),
      ]);
      const upperArm = new THREE.Mesh(
        new THREE.TubeGeometry(upperCurve, 20, 0.052, 14, false),
        rubberHoseMat
      );
      upperArm.castShadow = true;
      shoulderPivot.add(upperArm);

      const forearmPivot = new THREE.Group();
      forearmPivot.position.set(sign * 0.45, -0.45, 0.08);
      shoulderPivot.add(forearmPivot);

      const lowerCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(sign * 0.18, -0.22, 0.06),
        new THREE.Vector3(sign * 0.32, -0.42, 0.1),
      ]);
      const lowerArm = new THREE.Mesh(
        new THREE.TubeGeometry(lowerCurve, 20, 0.052, 14, false),
        rubberHoseMat
      );
      lowerArm.castShadow = true;
      forearmPivot.add(lowerArm);

      // Glove
      const gloveGroup = new THREE.Group();
      gloveGroup.position.set(sign * 0.34, -0.45, 0.1);
      gloveGroup.rotation.z = sign * 0.35;

      const cuff = new THREE.Mesh(
        new THREE.TorusGeometry(0.095, 0.032, 14, 28),
        gloveWhiteMat
      );
      cuff.rotation.x = Math.PI / 2;
      gloveGroup.add(cuff);

      const palmGeo = new THREE.SphereGeometry(0.16, 24, 24);
      palmGeo.scale(1.05, 1.15, 0.65);
      const palm = new THREE.Mesh(palmGeo, gloveWhiteMat);
      palm.position.y = -0.14;
      palm.castShadow = true;
      gloveGroup.add(palm);

      // Glove lines
      for (let g = -1; g <= 1; g++) {
        const line = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.09, 0.01), rubberHoseMat);
        line.position.set(g * 0.042, -0.14, 0.102);
        line.rotation.z = -g * 0.12;
        gloveGroup.add(line);
      }

      // Thumb
      const thumbGeo = new THREE.SphereGeometry(0.065, 16, 16);
      thumbGeo.scale(0.8, 1.3, 0.75);
      const thumb = new THREE.Mesh(thumbGeo, gloveWhiteMat);
      thumb.position.set(-sign * 0.14, -0.12, 0.03);
      thumb.rotation.z = sign * 0.5;
      gloveGroup.add(thumb);

      // Fingers
      for (let f = -1; f <= 1; f++) {
        const fingerGeo = new THREE.SphereGeometry(0.052, 16, 16);
        fingerGeo.scale(0.75, 1.45, 0.75);
        const finger = new THREE.Mesh(fingerGeo, gloveWhiteMat);
        finger.position.set(f * 0.075, -0.29, 0.01);
        finger.rotation.z = -f * 0.15;
        gloveGroup.add(finger);
      }

      forearmPivot.add(gloveGroup);
      return { shoulderPivot, forearmPivot };
    };

    const leftArm = createCartoonArm(true);
    leftArmPivotRef.current = leftArm.shoulderPivot;
    leftForearmPivotRef.current = leftArm.forearmPivot;
    bodyGroup.add(leftArm.shoulderPivot);

    const rightArm = createCartoonArm(false);
    rightArmPivotRef.current = rightArm.shoulderPivot;
    rightForearmPivotRef.current = rightArm.forearmPivot;
    bodyGroup.add(rightArm.shoulderPivot);

    // Legs
    const createCartoonLeg = (isLeft: boolean) => {
      const sign = isLeft ? -1 : 1;
      const hipPivot = new THREE.Group();
      hipPivot.position.set(sign * 0.55, -clockRadius + 0.05, 0);

      const hipBall = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), rubberHoseMat);
      hipPivot.add(hipBall);

      const legCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(sign * 0.06, -0.45, 0.04),
        new THREE.Vector3(sign * 0.04, -0.92, 0),
      ]);
      const legMesh = new THREE.Mesh(
        new THREE.TubeGeometry(legCurve, 20, 0.055, 14, false),
        rubberHoseMat
      );
      legMesh.castShadow = true;
      hipPivot.add(legMesh);

      const shoeGroup = new THREE.Group();
      shoeGroup.position.set(sign * 0.05, -0.98, 0.12);
      shoeGroup.rotation.y = sign * 0.18;

      const sockCuff = new THREE.Mesh(
        new THREE.TorusGeometry(0.095, 0.035, 14, 24),
        gloveWhiteMat
      );
      sockCuff.rotation.x = Math.PI / 2;
      sockCuff.position.set(0, 0.08, -0.1);
      shoeGroup.add(sockCuff);

      const shoeGeo = new THREE.SphereGeometry(0.22, 24, 24);
      shoeGeo.scale(0.85, 0.65, 1.55);
      const shoeMesh = new THREE.Mesh(shoeGeo, shoeOrangeMat);
      shoeMesh.castShadow = true;
      shoeGroup.add(shoeMesh);

      const soleGeo = new THREE.CylinderGeometry(0.19, 0.2, 0.06, 24);
      soleGeo.scale(0.85, 1, 1.55);
      const soleMesh = new THREE.Mesh(soleGeo, gloveWhiteMat);
      soleMesh.position.y = -0.11;
      shoeGroup.add(soleMesh);

      hipPivot.add(shoeGroup);
      return hipPivot;
    };

    const leftLeg = createCartoonLeg(true);
    leftLegPivotRef.current = leftLeg;
    bodyGroup.add(leftLeg);

    const rightLeg = createCartoonLeg(false);
    rightLegPivotRef.current = rightLeg;
    bodyGroup.add(rightLeg);

    // Initial character state
    setCharacterStateRef.current?.('idle');

    // Natural periodic eye blinking
    const scheduleBlink = () => {
      const delay = (2.2 + Math.random() * 3.2) * 1000;
      blinkTimeoutRef.current = setTimeout(() => {
        const leftEyelid = leftEyelidRef.current;
        const rightEyelid = rightEyelidRef.current;
        if (leftEyelid && rightEyelid && !isAlertModeRef.current) {
          gsap.to([leftEyelid.scale, rightEyelid.scale], {
            y: 1,
            duration: 0.08,
            yoyo: true,
            repeat: 1,
            ease: 'power1.inOut',
          });
        }
        scheduleBlink();
      }, delay);
    };
    scheduleBlink();

    // 5. Mouse Interaction & Pointer Raycaster
    const raycaster = new THREE.Raycaster();
    const clickMouse = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const clientX = e.clientX - rect.left;
      const clientY = e.clientY - rect.top;
      mouseNDCRef.current.x = (clientX / rect.width) * 2 - 1;
      mouseNDCRef.current.y = -(clientY / rect.height) * 2 + 1;
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist < 6) {
        const rect = container.getBoundingClientRect();
        const clientX = e.clientX - rect.left;
        const clientY = e.clientY - rect.top;
        clickMouse.x = (clientX / rect.width) * 2 - 1;
        clickMouse.y = -(clientY / rect.height) * 2 + 1;

        raycaster.setFromCamera(clickMouse, camera);
        if (bodyGroupRef.current) {
          const intersects = raycaster.intersectObjects(bodyGroupRef.current.children, true);
          if (intersects.length > 0) {
            triggerPokeReactionRef.current?.();
          }
        }
      }
    };

    const handleWindowResize = () => {
      if (!container || !cameraRef.current || !rendererRef.current) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    window.addEventListener('resize', handleWindowResize);
    window.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    // 6. Animation Loop
    const clock = new THREE.Clock();

    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();

      // Smooth eye & head tilt interpolation toward cursor
      targetLookRef.current.x += (mouseNDCRef.current.x - targetLookRef.current.x) * 0.08;
      targetLookRef.current.y += (mouseNDCRef.current.y - targetLookRef.current.y) * 0.08;

      const leftPupil = leftPupilRef.current;
      const rightPupil = rightPupilRef.current;
      if (leftPupil && rightPupil) {
        leftPupil.position.x = targetLookRef.current.x * 0.065;
        leftPupil.position.y = targetLookRef.current.y * 0.075;
        rightPupil.position.x = targetLookRef.current.x * 0.065;
        rightPupil.position.y = targetLookRef.current.y * 0.075;
      }

      const mmGroup = missMinutesGroupRef.current;
      if (mmGroup && currentStateRef.current !== 'spin') {
        mmGroup.rotation.y = targetLookRef.current.x * 0.24;
        mmGroup.rotation.x = -targetLookRef.current.y * 0.14;
      }

      // Hands and temporal rings
      const minHand = minuteHandRef.current;
      const hrHand = hourHandRef.current;
      if (minHand && hrHand) {
        const speedMult = isAlertModeRef.current ? -4.5 : 1.0;
        minHand.rotation.z = -elapsed * 0.55 * speedMult;
        hrHand.rotation.z = -elapsed * 0.08 * speedMult + 0.7;
      }

      const oRing = outerGlowRingRef.current;
      const iRing = innerGlowRingRef.current;
      if (oRing && iRing) {
        oRing.rotation.z = elapsed * 0.25;
        iRing.rotation.z = -elapsed * 0.4;
        const pulse = 1 + Math.sin(elapsed * (isAlertModeRef.current ? 12 : 2.5)) * 0.025;
        oRing.scale.set(pulse, pulse, 1);
      }

      // Drift background particles
      const pSys = particleSystemRef.current;
      if (pSys) {
        pSys.rotation.y = elapsed * 0.04;
        pSys.position.y = Math.sin(elapsed * 0.5) * 0.25;
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    // 7. Cleanup
    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
      if (blinkTimeoutRef.current) clearTimeout(blinkTimeoutRef.current);

      window.removeEventListener('resize', handleWindowResize);
      window.removeEventListener('pointermove', handlePointerMove);
      if (renderer.domElement) {
        renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
        renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      }

      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }

      activeTimelinesRef.current.forEach((tl) => tl.kill());
      activeTimelinesRef.current = [];
    };
  }, []); // Run once on mount

  return (
    <div
      className={`tva-interface-root relative w-full h-full overflow-hidden ${
        isAlertMode ? 'alert-mode' : ''
      }`}
      style={{
        backgroundColor: 'var(--tva-dark, #120902)',
        fontFamily: "'Share Tech Mono', monospace",
        color: 'var(--tva-amber, #ffaa2b)',
        minHeight: '100vh',
      }}
    >
      {/* 3D WebGL Canvas */}
      <div
        ref={containerRef}
        id="canvas-container"
        className="fixed inset-0 w-full h-full z-[1] cursor-grab active:cursor-grabbing"
      />

      {/* CRT Scanline & Vignette Effects */}
      <div className="crt-flicker fixed inset-0 pointer-events-none z-[4]" />
      <div className="crt-overlay fixed inset-0 pointer-events-none z-[5]" />

      {/* Top Header HUD */}
      {!hideHeader && (
        <header className="fixed top-0 left-0 right-0 z-10 p-3 sm:p-5 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="tva-panel rounded-xl px-4 py-2.5 flex items-center gap-3 pointer-events-auto">
            <div className="w-8 h-8 rounded-lg border border-orange-400/60 bg-orange-500/20 flex items-center justify-center font-bold text-orange-300 text-sm tracking-tighter shadow-inner">
              TVA
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-sm sm:text-base tracking-wider text-orange-200 tva-glow-text uppercase">
                  Miss Minutes // Unit 01
                </h1>
                <span
                  id="status-dot"
                  className={`w-2 h-2 rounded-full ${
                    isAlertMode ? 'bg-red-500 animate-ping' : 'bg-orange-400 animate-ping'
                  }`}
                />
              </div>
              <p
                id="status-subtitle"
                className="text-[11px] sm:text-xs text-orange-400/80 tracking-widest uppercase"
              >
                {isAlertMode
                  ? 'NEXUS EVENT DETECTED • PRUNE PROTOCOL'
                  : 'Sacred Timeline Monitor • Online'}
              </p>
            </div>
          </div>

          {/* Telemetry / Interaction Hints */}
          <div className="tva-panel rounded-xl px-3.5 py-2 hidden md:flex items-center gap-4 text-xs pointer-events-auto">
            <div>
              <span className="text-orange-500/80 block text-[10px]">TIMELINE VARIANCE</span>
              <span
                id="variance-readout"
                className={`font-bold ${isAlertMode ? 'text-red-400' : 'text-orange-200'}`}
              >
                {varianceText}
              </span>
            </div>
            <div className="h-6 w-[1px] bg-orange-500/30" />
            <div>
              <span className="text-orange-500/80 block text-[10px]">INTERACTION</span>
              <span className="text-orange-200">DRAG TO ORBIT • CLICK TO POKE</span>
            </div>
          </div>
        </header>
      )}

      {/* Floating Dialogue Bubble */}
      <div
        ref={speechBubbleRef}
        id="speech-bubble"
        className="fixed top-16 sm:top-24 left-1/2 -translate-x-1/2 z-20 pointer-events-none opacity-0 scale-90 max-w-[90vw] sm:max-w-md"
        style={{
          position: 'fixed',
          top: '64px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 20,
          pointerEvents: 'none',
          opacity: 0,
          maxWidth: '90vw',
          width: '360px',
        }}
      >
        <div className="tva-panel rounded-2xl px-5 py-3 text-center border-orange-400/70">
          <p
            id="speech-text"
            className="text-sm sm:text-base text-orange-100 tva-glow-text tracking-wide"
          >
            {speechText}
          </p>
        </div>
      </div>

      {/* Bottom Control Deck */}
      {!hideControlDeck && (
        <footer
          style={{
            position: 'fixed',
            bottom: '72px',
            left: 0,
            right: 0,
            zIndex: 20,
            padding: '8px 10px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            pointerEvents: 'none',
            boxSizing: 'border-box',
          }}
        >
          <div
            className="tva-panel"
            style={{
              padding: '10px 12px',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '440px',
              pointerEvents: 'auto',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '6px',
                marginBottom: '8px',
                borderBottom: '1px solid rgba(255, 106, 0, 0.25)',
                fontSize: '10px',
                color: 'rgba(255, 170, 43, 0.8)',
                letterSpacing: '0.4px',
                textTransform: 'uppercase',
              }}
            >
              <span>Temporal Behavior Matrix</span>
              <span id="active-mode-label" style={{ color: '#ffd080', fontWeight: 700 }}>
                Mode:{' '}
                {currentState === 'idle'
                  ? 'Idle Float'
                  : currentState === 'wander'
                    ? 'Zero-G Wander'
                    : currentState === 'wave'
                      ? 'Cheerful Wave'
                      : currentState === 'spin'
                        ? 'Spin & Bow'
                        : 'TVA Alert / Glitch'}
              </span>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                gap: '4px',
                width: '100%',
              }}
            >
              <button
                id="btn-idle"
                onClick={() => setCharacterState('idle')}
                className={`tva-btn rounded-xl py-2 px-1 text-[11px] font-bold tracking-wider uppercase flex items-center justify-center gap-1 ${
                  currentState === 'idle' ? 'active' : ''
                }`}
              >
                <span>✦</span> Float
              </button>
              <button
                id="btn-wander"
                onClick={() => setCharacterState('wander')}
                className={`tva-btn rounded-xl py-2 px-1 text-[11px] font-bold tracking-wider uppercase flex items-center justify-center gap-1 ${
                  currentState === 'wander' ? 'active' : ''
                }`}
              >
                <span>🚀</span> Wander
              </button>
              <button
                id="btn-wave"
                onClick={() => setCharacterState('wave')}
                className={`tva-btn rounded-xl py-2 px-1 text-[11px] font-bold tracking-wider uppercase flex items-center justify-center gap-1 ${
                  currentState === 'wave' ? 'active' : ''
                }`}
              >
                <span>👋</span> Wave
              </button>
              <button
                id="btn-spin"
                onClick={() => setCharacterState('spin')}
                className={`tva-btn rounded-xl py-2 px-1 text-[11px] font-bold tracking-wider uppercase flex items-center justify-center gap-1 ${
                  currentState === 'spin' ? 'active' : ''
                }`}
              >
                <span>↻</span> Spin
              </button>
              <button
                id="btn-alert"
                onClick={() => setCharacterState('alert')}
                className={`tva-btn btn-alert rounded-xl py-2 px-1 text-[11px] font-bold tracking-wider uppercase flex items-center justify-center gap-1 ${
                  currentState === 'alert' ? 'active' : ''
                }`}
              >
                <span>⚠</span> Alert
              </button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
