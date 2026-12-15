import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface PostmanWalk3DProps {
  phase: 'walking' | 'delivering';
  className?: string;
}

/**
 * Articulated Three.js 3D Postman with realistic GTA-style biomechanical walk gait:
 * - Hip sway + double-frequency vertical stride bob
 * - Counter-rotating shoulders & torso
 * - Articulated hip -> knee -> ankle stride with heel-strike & toe-off
 * - Articulated shoulder -> elbow -> wrist arm swing holding a wax-sealed letter
 * - Walks smoothly in 3D perspective down the cobblestone path, then stops & extends letter
 */
export const PostmanWalk3D: React.FC<PostmanWalk3DProps> = ({
  phase,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();

    // Camera angled slightly down to match the cobblestone garden path perspective
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(0.15, 1.55, 5.4);
    camera.lookAt(0, 0.85, -1.0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // --- WARM SUNLIT GARDEN LIGHTING ---
    const ambient = new THREE.AmbientLight(0xfffbeb, 1.35);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(0xfff5d6, 2.1);
    sunLight.position.set(4, 8, 5);
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.75);
    fillLight.position.set(-4, 3, 2);
    scene.add(fillLight);

    // --- MATERIALS ---
    const uniformMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.68, metalness: 0.05 });
    const uniformDarkMat = new THREE.MeshStandardMaterial({ color: 0x152943, roughness: 0.72 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1bfa0, roughness: 0.52 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.55 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    const tieMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
    const leatherMat = new THREE.MeshStandardMaterial({ color: 0x7c3f1d, roughness: 0.55, metalness: 0.08 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3, metalness: 0.75 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x291d16, roughness: 0.5 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.2 });

    // --- ARTICULATED HUMANOID RIG ---
    const postmanRoot = new THREE.Group();
    scene.add(postmanRoot);

    // Ground contact shadow directly beneath his boots
    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.46, 28),
      new THREE.MeshBasicMaterial({
        color: 0x0f172a,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
      })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.01;
    postmanRoot.add(shadowDisc);

    // Pelvis / Hips root (all body parts descend or ascend from here)
    const pelvisGroup = new THREE.Group();
    pelvisGroup.position.set(0, 0.92, 0);
    postmanRoot.add(pelvisGroup);

    const pelvisMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.2), uniformDarkMat);
    pelvisGroup.add(pelvisMesh);

    // --- ARTICULATED LEGS (Hip -> Thigh -> Knee -> Shin -> Ankle -> Boot) ---
    function createLeg(side: -1 | 1) {
      const hipJoint = new THREE.Group();
      hipJoint.position.set(side * 0.1, -0.04, 0);

      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.3, 8, 14), uniformMat);
      thigh.position.set(0, -0.2, 0);
      hipJoint.add(thigh);

      const kneeJoint = new THREE.Group();
      kneeJoint.position.set(0, -0.41, 0);
      hipJoint.add(kneeJoint);

      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.3, 8, 14), uniformMat);
      shin.position.set(0, -0.19, 0);
      kneeJoint.add(shin);

      const ankleJoint = new THREE.Group();
      ankleJoint.position.set(0, -0.4, 0);
      kneeJoint.add(ankleJoint);

      const bootUpper = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.08, 0.21), bootMat);
      bootUpper.position.set(0, -0.02, 0.045);
      ankleJoint.add(bootUpper);

      const bootToe = new THREE.Mesh(new THREE.SphereGeometry(0.054, 12, 10), bootMat);
      bootToe.scale.set(0.95, 0.68, 1.25);
      bootToe.position.set(0, -0.025, 0.14);
      ankleJoint.add(bootToe);

      return { hipJoint, kneeJoint, ankleJoint };
    }

    const leftLeg = createLeg(-1);
    const rightLeg = createLeg(1);
    pelvisGroup.add(leftLeg.hipJoint);
    pelvisGroup.add(rightLeg.hipJoint);

    // --- TORSO, JACKET, TIE & LEATHER MAIL SATCHEL ---
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 0.08, 0);
    pelvisGroup.add(torsoGroup);

    const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.165, 0.5, 20), uniformMat);
    jacket.scale.set(1.12, 1, 0.72);
    jacket.position.set(0, 0.25, 0);
    torsoGroup.add(jacket);

    // White collar & red tie
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.06, 16), shirtMat);
    collar.position.set(0, 0.5, 0.02);
    torsoGroup.add(collar);

    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.02), tieMat);
    tie.position.set(0, 0.35, 0.13);
    torsoGroup.add(tie);

    // Brass jacket buttons
    [0.34, 0.23, 0.12].forEach((by) => {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), brassMat);
      btn.position.set(0.03, by, 0.135);
      torsoGroup.add(btn);
    });

    // Leather mail satchel & strap
    const satchelStrap = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 8, 24), leatherMat);
    satchelStrap.scale.set(0.9, 1.35, 0.72);
    satchelStrap.rotation.z = -0.58;
    satchelStrap.position.set(0, 0.24, 0);
    torsoGroup.add(satchelStrap);

    const satchelBag = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.22), leatherMat);
    satchelBag.position.set(-0.22, 0.02, -0.02);
    satchelBag.rotation.z = 0.12;
    torsoGroup.add(satchelBag);

    const satchelBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.04, 0.05), brassMat);
    satchelBuckle.position.set(-0.295, 0.03, -0.02);
    torsoGroup.add(satchelBuckle);

    // --- ARTICULATED ARMS (Shoulder -> Upper Arm -> Elbow -> Forearm -> Hand) ---
    function createArm(side: -1 | 1) {
      const shoulderJoint = new THREE.Group();
      shoulderJoint.position.set(side * 0.23, 0.45, 0);

      const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.22, 8, 12), uniformMat);
      upperArm.position.set(0, -0.14, 0);
      shoulderJoint.add(upperArm);

      const elbowJoint = new THREE.Group();
      elbowJoint.position.set(0, -0.29, 0);
      shoulderJoint.add(elbowJoint);

      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.2, 8, 12), uniformMat);
      forearm.position.set(0, -0.12, 0);
      elbowJoint.add(forearm);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 12), skinMat);
      hand.position.set(0, -0.25, 0);
      elbowJoint.add(hand);

      return { shoulderJoint, elbowJoint, hand };
    }

    const leftArm = createArm(-1);
    const rightArm = createArm(1);
    torsoGroup.add(leftArm.shoulderJoint);
    torsoGroup.add(rightArm.shoulderJoint);

    // Wax-sealed Airmail Letter held cleanly in his right hand
    const letterGroup = new THREE.Group();
    letterGroup.position.set(0, -0.27, 0.08);
    letterGroup.rotation.x = 0.35;
    const envelopeMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.015, 0.115),
      new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.4 })
    );
    letterGroup.add(envelopeMesh);
    const waxSeal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.018, 12),
      tieMat
    );
    waxSeal.position.set(0, 0.005, 0);
    letterGroup.add(waxSeal);
    rightArm.elbowJoint.add(letterGroup);

    // --- HEAD & POSTMAN CAP ---
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.56, 0.01);
    torsoGroup.add(headGroup);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.08, 14), skinMat);
    neck.position.set(0, 0.01, 0);
    headGroup.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 24, 24), skinMat);
    head.scale.set(0.95, 1.05, 0.98);
    head.position.set(0, 0.14, 0.01);
    headGroup.add(head);

    // Hair & expressive eyes
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hair.rotation.x = -0.45;
    hair.position.set(0, 0.15, -0.01);
    headGroup.add(hair);

    [-0.048, 0.048].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 10), eyeMat);
      eye.position.set(ex, 0.15, 0.125);
      headGroup.add(eye);
    });

    // Postman Cap with Gold Badge & Visor
    const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.138, 0.08, 22), uniformMat);
    capCrown.position.set(0, 0.25, 0);
    capCrown.rotation.x = -0.12;
    headGroup.add(capCrown);

    const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.142, 0.025, 22), uniformDarkMat);
    capBand.position.set(0, 0.215, 0.005);
    capBand.rotation.x = -0.12;
    headGroup.add(capBand);

    const capVisor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.145, 0.145, 0.015, 18, 1, false, -Math.PI * 0.38, Math.PI * 0.76),
      uniformDarkMat
    );
    capVisor.position.set(0, 0.2, 0.04);
    capVisor.rotation.x = 0.12;
    headGroup.add(capVisor);

    const capBadge = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), brassMat);
    capBadge.scale.set(1, 1, 0.45);
    capBadge.position.set(0, 0.245, 0.145);
    headGroup.add(capBadge);

    // --- 60 FPS BIOMECHANICAL GTA WALK CYCLE & DELIVERY POSE ---
    const startTime = performance.now();
    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = (performance.now() - startTime) * 0.001;
      const isDelivering = phaseRef.current === 'delivering';

      // Walk forward along the cobblestone path in 3D space (-5.0 -> +0.85)
      const walkProgress = Math.min(1, elapsed / 2.0);
      const easedWalk = 1 - Math.pow(1 - walkProgress, 2);
      const pathZ = -4.6 + easedWalk * 5.45;
      const pathX = -0.55 + easedWalk * 0.62;
      postmanRoot.position.set(pathX, 0, pathZ);

      // Angle slightly along the path while walking, then face camera when delivering
      const targetRootYaw = isDelivering ? 0.08 : 0.18;
      postmanRoot.rotation.y = THREE.MathUtils.lerp(postmanRoot.rotation.y, targetRootYaw, 0.08);

      // Stride speed ramps down smoothly to 0 when stopping to post the letter
      const strideSpeed = isDelivering ? 0 : 7.6;
      const p = elapsed * strideSpeed;

      if (!isDelivering) {
        // --- GTA-STYLE REALISTIC HUMAN WALK GAIT ---
        const sinP = Math.sin(p);
        const cosP = Math.cos(p);

        // Pelvis: subtle double-frequency vertical bob + hip yaw & tilt
        pelvisGroup.position.y = 0.91 + Math.abs(sinP) * 0.032;
        pelvisGroup.rotation.y = sinP * 0.09;
        pelvisGroup.rotation.z = cosP * 0.035;

        // Counter-rotating shoulders/torso
        torsoGroup.rotation.y = -sinP * 0.11;
        torsoGroup.rotation.x = 0.055; // Slight natural forward walk lean

        // Left Leg (Hip swing + natural knee bend during swing + ankle pitch)
        leftLeg.hipJoint.rotation.x = sinP * 0.56;
        leftLeg.kneeJoint.rotation.x = Math.max(0.06, -cosP * 0.72 + 0.22);
        leftLeg.ankleJoint.rotation.x = -sinP * 0.22;

        // Right Leg (180° out of phase)
        rightLeg.hipJoint.rotation.x = -sinP * 0.56;
        rightLeg.kneeJoint.rotation.x = Math.max(0.06, cosP * 0.72 + 0.22);
        rightLeg.ankleJoint.rotation.x = sinP * 0.22;

        // Left Arm (swings opposite to left leg)
        leftArm.shoulderJoint.rotation.x = -sinP * 0.46;
        leftArm.shoulderJoint.rotation.z = -0.08;
        leftArm.elbowJoint.rotation.x = -0.35 - Math.max(0, sinP) * 0.25;

        // Right Arm (swings gently while carrying the letter)
        rightArm.shoulderJoint.rotation.x = sinP * 0.36 - 0.15;
        rightArm.shoulderJoint.rotation.z = 0.08;
        rightArm.elbowJoint.rotation.x = -0.45 - Math.max(0, -sinP) * 0.2;

        // Head stabilization
        headGroup.rotation.y = -torsoGroup.rotation.y * 0.6;
        headGroup.rotation.x = -0.04;
      } else {
        // --- STOPS SMOOTHLY & EXTENDS LETTER TO POST/DELIVER ---
        pelvisGroup.position.y = THREE.MathUtils.lerp(pelvisGroup.position.y, 0.92, 0.12);
        pelvisGroup.rotation.y = THREE.MathUtils.lerp(pelvisGroup.rotation.y, 0, 0.12);
        pelvisGroup.rotation.z = THREE.MathUtils.lerp(pelvisGroup.rotation.z, 0, 0.12);

        torsoGroup.rotation.y = THREE.MathUtils.lerp(torsoGroup.rotation.y, -0.14, 0.1);
        torsoGroup.rotation.x = THREE.MathUtils.lerp(torsoGroup.rotation.x, 0.08, 0.1);

        // Planted standing stance
        leftLeg.hipJoint.rotation.x = THREE.MathUtils.lerp(leftLeg.hipJoint.rotation.x, -0.12, 0.12);
        leftLeg.kneeJoint.rotation.x = THREE.MathUtils.lerp(leftLeg.kneeJoint.rotation.x, 0.12, 0.12);
        leftLeg.ankleJoint.rotation.x = THREE.MathUtils.lerp(leftLeg.ankleJoint.rotation.x, 0, 0.12);

        rightLeg.hipJoint.rotation.x = THREE.MathUtils.lerp(rightLeg.hipJoint.rotation.x, 0.1, 0.12);
        rightLeg.kneeJoint.rotation.x = THREE.MathUtils.lerp(rightLeg.kneeJoint.rotation.x, 0.08, 0.12);
        rightLeg.ankleJoint.rotation.x = THREE.MathUtils.lerp(rightLeg.ankleJoint.rotation.x, 0, 0.12);

        leftArm.shoulderJoint.rotation.x = THREE.MathUtils.lerp(leftArm.shoulderJoint.rotation.x, 0.08, 0.12);
        leftArm.elbowJoint.rotation.x = THREE.MathUtils.lerp(leftArm.elbowJoint.rotation.x, -0.22, 0.12);

        // Right arm smoothly extends forward to deliver/post the letter!
        rightArm.shoulderJoint.rotation.x = THREE.MathUtils.lerp(rightArm.shoulderJoint.rotation.x, -1.15, 0.12);
        rightArm.shoulderJoint.rotation.z = THREE.MathUtils.lerp(rightArm.shoulderJoint.rotation.z, -0.12, 0.12);
        rightArm.elbowJoint.rotation.x = THREE.MathUtils.lerp(rightArm.elbowJoint.rotation.x, -0.25, 0.12);

        headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, 0.1, 0.1);
        headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, 0.04, 0.1);
        letterGroup.visible = false; // Handed off to the flying letter stage
      }

      renderer.render(scene, camera);
    };

    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 z-20 pointer-events-none select-none ${className}`}
    />
  );
};
