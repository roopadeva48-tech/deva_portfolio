import * as THREE from 'three';

export interface SeatedGirlRig {
  girlFigure: THREE.Group;
  headGroup: THREE.Group;
  torsoMesh: THREE.Mesh;
  leftEyelid: THREE.Mesh;
  rightEyelid: THREE.Mesh;
  hairStrands: { mesh: THREE.Mesh; baseRotZ: number; baseRotX: number; phase: number }[];
  interactiveMeshes: THREE.Object3D[];
}

/**
 * Builds a true 360° volumetric 3D girl seated on the globe's suitcase:
 * - Sculpted LatheGeometry torso (yellow t-shirt) & wide-leg purple-blue pants
 * - Crisp white 3D sneakers dangling over the suitcase edge
 * - Expressive 3D face with glossy eyes, catchlights, curved smile & rotating blinking eyelids
 * - Individual CatmullRomCurve3 wavy hair strands that sway gently in the breeze
 */
export function buildSeatedGirl3D(suitcaseHeight: number): SeatedGirlRig {
  const girlFigure = new THREE.Group();
  // Positioned so her hips rest flush on top of the suitcase and knees reach the front edge
  girlFigure.position.set(0, suitcaseHeight, 0.08);

  // --- MATERIALS ---
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xf5c4a6,
    roughness: 0.48,
    metalness: 0.02,
  });
  const eyelidMat = new THREE.MeshStandardMaterial({
    color: 0xf0b896,
    roughness: 0.52,
    side: THREE.DoubleSide,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.58,
    metalness: 0.02,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x5c59a8,
    roughness: 0.65,
    metalness: 0.03,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x362015,
    roughness: 0.42,
    metalness: 0.08,
  });
  const shoeUpperMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.4,
    metalness: 0.04,
  });
  const shoeSoleMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.6,
  });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x3d2114, roughness: 0.18 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x110b08, roughness: 0.1 });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0xd46a6a, roughness: 0.35 });
  const blushMat = new THREE.MeshStandardMaterial({
    color: 0xf48c8c,
    roughness: 0.75,
    transparent: true,
    opacity: 0.38,
  });
  const watchStrapMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
  const watchDialMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.4 });

  // --- 1. SEATED HIPS, THIGHS, LOWER LEGS & WHITE SNEAKERS ---
  const hips = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 24, 18),
    pantsMat
  );
  hips.scale.set(1.08, 0.58, 0.85);
  hips.position.set(0, 0.1, 0.02);
  hips.castShadow = true;
  girlFigure.add(hips);

  // Waistband
  const waistband = new THREE.Mesh(
    new THREE.CylinderGeometry(0.165, 0.185, 0.07, 24),
    pantsMat
  );
  waistband.scale.set(1.12, 1, 0.82);
  waistband.position.set(0, 0.19, 0);
  girlFigure.add(waistband);

  // Thighs resting on suitcase top
  const thighGeo = new THREE.CylinderGeometry(0.095, 0.088, 0.38, 18);
  [-0.125, 0.125].forEach((tx) => {
    const thigh = new THREE.Mesh(thighGeo, pantsMat);
    thigh.rotation.x = Math.PI / 2;
    thigh.position.set(tx, 0.09, 0.19);
    thigh.castShadow = true;
    girlFigure.add(thigh);

    // Rounded knee joint
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 16), pantsMat);
    knee.position.set(tx, 0.09, 0.37);
    girlFigure.add(knee);

    // Lower leg dangling down over front of suitcase
    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.084, 0.095, 0.42, 18),
      pantsMat
    );
    shin.position.set(tx, -0.13, 0.38);
    shin.castShadow = true;
    girlFigure.add(shin);

    // Ankle
    const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.04, 0.08, 12), skinMat);
    ankle.position.set(tx, -0.35, 0.38);
    girlFigure.add(ankle);

    // Crisp White 3D Sneaker
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(tx, -0.41, 0.42);

    const heel = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.095, 0.16), shoeUpperMat);
    heel.position.set(0, 0.04, -0.02);
    heel.castShadow = true;
    shoeGroup.add(heel);

    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.064, 16, 14), shoeUpperMat);
    toe.scale.set(0.98, 0.72, 1.35);
    toe.position.set(0, 0.035, 0.065);
    shoeGroup.add(toe);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.032, 0.24), shoeSoleMat);
    sole.position.set(0, -0.015, 0.02);
    shoeGroup.add(sole);

    girlFigure.add(shoeGroup);
  });

  // --- 2. SCULPTED TORSO (YELLOW T-SHIRT) ---
  const torsoProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.165, 0.0),
    new THREE.Vector2(0.155, 0.14),
    new THREE.Vector2(0.185, 0.28),
    new THREE.Vector2(0.195, 0.38),
    new THREE.Vector2(0.13, 0.44),
    new THREE.Vector2(0.065, 0.45),
    new THREE.Vector2(0.0, 0.45),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoProfile, 28);
  const torsoMesh = new THREE.Mesh(torsoGeo, shirtMat);
  torsoMesh.scale.set(1.12, 1, 0.78);
  torsoMesh.position.set(0, 0.21, -0.01);
  torsoMesh.castShadow = true;
  girlFigure.add(torsoMesh);

  // Relaxed seated arms resting on her lap + left wristwatch
  function createArm(isLeft: boolean) {
    const sign = isLeft ? -1 : 1;
    const armGroup = new THREE.Group();
    armGroup.position.set(sign * 0.21, 0.59, -0.01);

    // Short yellow sleeve
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.068, 0.15, 16), shirtMat);
    sleeve.position.set(sign * 0.03, -0.06, 0.01);
    sleeve.rotation.z = sign * 0.26;
    sleeve.rotation.x = -0.18;
    armGroup.add(sleeve);

    // Upper arm + forearm curved naturally down to lap
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sign * 0.04, -0.1, 0.02),
      new THREE.Vector3(sign * 0.065, -0.25, 0.08),
      new THREE.Vector3(sign * 0.02, -0.39, 0.21),
    ]);
    const armTube = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 14, 0.042, 12, false), skinMat);
    armTube.castShadow = true;
    armGroup.add(armTube);

    // Hand resting on thigh
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.046, 14, 14), skinMat);
    hand.scale.set(0.95, 0.72, 1.15);
    hand.position.set(sign * 0.015, -0.4, 0.235);
    armGroup.add(hand);

    if (isLeft) {
      const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.028, 16), watchStrapMat);
      strap.rotation.x = 0.65;
      strap.position.set(sign * 0.035, -0.35, 0.175);
      armGroup.add(strap);

      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.012, 14), watchDialMat);
      dial.rotation.z = Math.PI / 2;
      dial.position.set(sign * 0.075, -0.35, 0.18);
      armGroup.add(dial);
    }

    return armGroup;
  }

  girlFigure.add(createArm(true));
  girlFigure.add(createArm(false));

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.074, 0.13, 18), skinMat);
  neck.position.set(0, 0.68, -0.01);
  girlFigure.add(neck);

  // --- 3. HEAD GROUP (360° SCULPTED FACE, BLINKING EYELIDS, SWAYING WAVY HAIR) ---
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.89, 0);
  girlFigure.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.215, 36, 36), skinMat);
  headMesh.scale.set(0.96, 1.04, 0.94);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Ears
  [-0.198, 0.198].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 14), skinMat);
    ear.scale.set(0.55, 1.0, 0.78);
    ear.position.set(ex, -0.01, -0.01);
    headGroup.add(ear);
  });

  // Expressive Eyes + Rotating Skin Eyelids for realistic human blinking
  const eyelids: THREE.Mesh[] = [];
  [-0.074, 0.074].forEach((ex) => {
    const eyeSocket = new THREE.Group();
    eyeSocket.position.set(ex, 0.02, 0.172);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.044, 18, 18), eyeWhiteMat);
    sclera.scale.set(1.0, 1.12, 0.65);
    eyeSocket.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.03, 18, 18), irisMat);
    iris.scale.set(1.0, 1.08, 0.65);
    iris.position.set(0, 0, 0.015);
    eyeSocket.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 14), pupilMat);
    pupil.scale.set(1, 1, 0.6);
    pupil.position.set(0, 0, 0.028);
    eyeSocket.add(pupil);

    // Primary & secondary catchlights for Pixar life-like sparkle
    const glint1 = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 10), eyeWhiteMat);
    glint1.position.set(0.011, 0.013, 0.036);
    eyeSocket.add(glint1);

    const glint2 = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 8, 8), eyeWhiteMat);
    glint2.position.set(-0.008, -0.009, 0.036);
    eyeSocket.add(glint2);

    // Upper Eyelid Cap (rotates forward & down to cover the eye cleanly when blinking!)
    const eyelidGeo = new THREE.SphereGeometry(0.048, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.52);
    const eyelid = new THREE.Mesh(eyelidGeo, eyelidMat);
    eyelid.scale.set(1.02, 1.12, 0.72);
    // Resting open: tilted back behind upper brow; Blinking: rotates forward (+1.45 rad)
    eyelid.rotation.x = -0.35;
    eyeSocket.add(eyelid);
    eyelids.push(eyelid);

    headGroup.add(eyeSocket);

    // Curved Eyebrow above eye
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ex - 0.032, 0.075, 0.178),
      new THREE.Vector3(ex, 0.088, 0.186),
      new THREE.Vector3(ex + 0.032, 0.075, 0.178),
    ]);
    const brow = new THREE.Mesh(new THREE.TubeGeometry(browCurve, 10, 0.008, 8, false), hairMat);
    headGroup.add(brow);
  });

  // Cute Nose, Rosy Blush & Warm Curved Smile
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 14, 14), skinMat);
  nose.scale.set(1.05, 0.85, 1.0);
  nose.position.set(0, -0.022, 0.205);
  headGroup.add(nose);

  [-0.115, 0.115].forEach((cx) => {
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 12), blushMat);
    blush.scale.set(1.25, 0.65, 0.45);
    blush.position.set(cx, -0.042, 0.168);
    headGroup.add(blush);
  });

  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.048, -0.068, 0.182),
    new THREE.Vector3(-0.02, -0.084, 0.195),
    new THREE.Vector3(0.02, -0.084, 0.195),
    new THREE.Vector3(0.048, -0.068, 0.182),
  ]);
  const smileMesh = new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 14, 0.009, 8, false), lipMat);
  headGroup.add(smileMesh);

  // --- 4. REALISTIC 3D WAVY HAIR (CROWN + PARTED BANGS + SWAYING TUBE STRANDS) ---
  // Back/Top Hair Cap (never encroaches on face!)
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.228, 32, 28, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCap.rotation.x = -0.38;
  hairCap.position.set(0, 0.02, -0.02);
  headGroup.add(hairCap);

  // Side-parted swept bangs framing forehead cleanly
  [-1, 1].forEach((side) => {
    const bangCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.015, 0.195, 0.11),
      new THREE.Vector3(side * 0.11, 0.17, 0.125),
      new THREE.Vector3(side * 0.19, 0.08, 0.075),
      new THREE.Vector3(side * 0.21, -0.02, 0.01),
    ]);
    const bang = new THREE.Mesh(new THREE.TubeGeometry(bangCurve, 16, 0.055, 12, false), hairMat);
    bang.scale.set(1, 0.85, 0.9);
    headGroup.add(bang);
  });

  // 14 Individual Wavy 3D Hair Strands cascading down back & shoulders (sway gently in wind!)
  const hairStrands: { mesh: THREE.Mesh; baseRotZ: number; baseRotX: number; phase: number }[] = [];
  const strandAngles = [-2.6, -2.25, -1.9, -1.55, -1.2, -0.85, -0.5, 0.5, 0.85, 1.2, 1.55, 1.9, 2.25, 2.6];

  strandAngles.forEach((ang, idx) => {
    const isBack = Math.abs(ang) > 1.4;
    const radius = isBack ? 0.175 : 0.185;
    const sx = Math.sin(ang) * radius;
    const sz = -Math.cos(ang) * radius - 0.03;
    const length = isBack ? 0.46 : 0.38;

    const waveCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(Math.sin(ang) * 0.03, -length * 0.33, -0.025),
      new THREE.Vector3(-Math.sin(ang) * 0.02, -length * 0.66, 0.02),
      new THREE.Vector3(Math.sin(ang) * 0.025, -length, -0.01),
    ]);
    const strandGeo = new THREE.TubeGeometry(waveCurve, 18, 0.048, 10, false);
    const strandMesh = new THREE.Mesh(strandGeo, hairMat);
    strandMesh.position.set(sx, 0.05, sz);
    strandMesh.castShadow = true;

    const baseRotZ = Math.sin(ang) * 0.08;
    const baseRotX = isBack ? 0.12 : 0.04;
    strandMesh.rotation.z = baseRotZ;
    strandMesh.rotation.x = baseRotX;
    headGroup.add(strandMesh);

    hairStrands.push({
      mesh: strandMesh,
      baseRotZ,
      baseRotX,
      phase: idx * 0.55,
    });
  });

  return {
    girlFigure,
    headGroup,
    torsoMesh,
    leftEyelid: eyelids[0],
    rightEyelid: eyelids[1],
    hairStrands,
    interactiveMeshes: [torsoMesh, headMesh, hips],
  };
}
