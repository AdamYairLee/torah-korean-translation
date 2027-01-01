import {shapeDavid,fringes,barefoot} from "./portrait.js?v=3.32.0";
import {formalWardrobe} from "./formal.js?v=3.16.1";
import {mobileDavid} from "./mobileGraphics.js?v=3.29.0";
import {fabric,millinery,wares,special} from "./attire.js?v=3.16.0";
import {mergeGeometries} from "./BufferGeometryUtils.js";
// Positions and normals were smoothed in bind space in both sets of GLBs.
// Use the baked folds without sharpening every pore or turning skin metallic.
export function finishHuman(model,mobile){
  model.traverse(part=>{
    if(!part.isMesh)return;
    for(const mat of Array.isArray(part.material)?part.material:[part.material]){
      if(!mat?.isMeshStandardMaterial)continue;
      mat.flatShading=false;
      mat.roughness=Math.max(.84,mat.roughness);
      mat.metalness=mat.metalnessMap ? .44 : 0;
      if(mat.normalMap){
        const k=mobile ? .26 : .34;
        mat.normalScale.set(k,Math.sign(mat.normalScale.y)*k);
      }
      if(mat.map)mat.map.anisotropy=mobile?1:2;
    }
  });
  return model;
}
import {equipDavid} from "./gear.js?v=3.28.0";
import { GLTFLoader } from "./GLTFLoader.js";

const MOBILE_DAVID_MODELS = new Set([
  "david_animated_optimized.glb",
]);
function davidAssetPath(path) {
  const fileName = path.split("/").pop();
  return document.body?.classList.contains("mobile-device") &&
    MOBILE_DAVID_MODELS.has(fileName)
    ? `./assets/models/mobile/${fileName}`
    : path;
}

// 다비드 확정 디자인 기반 절차형 저폴리곤 플레이어 모델.
// 정면/후면 천을 분리하고, 양옆은 허리띠까지 열어 네 귀퉁이를 유지한다.
export function createDavidModel({
  THREE,
  material,
  groundOffset,
  height,
  scene,
  runtime,
}) {
  const T = THREE;
  const player = new T.Group();
  player.name = "DavidFinalPlayableModel";
  player.userData.velocity = new T.Vector3();
  player.userData.verticalVelocity = 0;
  player.userData.grounded = true;
  player.userData.walkPhase = 0;
  player.userData.lastSafePosition = new T.Vector3();

  const skin = material(0xc9895a);
  const skinLight = material(0xe3a06a);
  const tunic = material(0xc8a06c);
  const outer = material(0xeee7d7);
  const outerShade = material(0xded4bf);
  // Keep belt, fringes and sandals on the exact same rig, including when seated.
  let festive=false,wear=[0,0,0],headwear,preview=null;
  const wardrobe=[];
  let activeLook=wear,tailoring;
  player.userData.currentAttire=()=>activeLook;
  const flow={value:new T.Vector3()};
  let cords;
  player.userData.drape=(dt,speed,phase,riding)=>{
    const v=flow.value;
    v.x+=((riding?.38:speed)-v.x)*(1-Math.exp(-dt*8));
    v.y=phase;v.z=(v.z+dt)%628.31853;
  };
  function updateLayers(){
    const [hat,,outfit]=activeLook,bare=!!player.userData.barefoot;
    for(const draw of draws)draw(hat,outfit>=7,bare);
    tailoring?.wear(outfit,bare);
    if(cords)cords.visible=outfit<7;
  }
  function dress(){
    const look=preview||[wear[0],festive?special:wear[1],wear[2]];
    activeLook=look;headwear?.(look[0]);updateLayers();
    outer.color.setHex(wares[1][look[1]].tint);
    outerShade.color.setHex(look[1]===special?0xc99746:0xded4bf);
    tunic.color.setHex(wares[2][look[2]].tint);
    for(const piece of wardrobe)piece.mesh.material=fabric(piece,look[2]>=7?[look[0],0,0]:look);
  }
  player.userData.setFinery=enabled=>{
    if(enabled===festive)return;
    festive=enabled;dress();
  };
  player.userData.changeClothes=(items,trial=null)=>{
    wear=items;preview=trial;dress();
  };
  const belt = material(0x65401f);
  const hair = material(0x7e2d16);
  const hairDark = material(0x57200f);
  const wrap = material(0xc7a77c);
  const wrapLight = material(0xd9bc91);
  const sandal = material(0x6e421e);
  const dark = material(0x201811);
  const eyeWhite = material(0xf5eadc);
  const blue = material(0x176a9b);
  const cordWhite = material(0xf4efe2);
  const wood = material(0x6f4a28);

  const bodyRoot = new T.Group();
  bodyRoot.name = "DavidBodyRoot";
  player.add(bodyRoot);
  player.userData.bodyRoot = bodyRoot;

  const addMesh = (parent, geometry, mat, position, scale, rotation) => {
    const mesh = new T.Mesh(geometry, mat);
    if (position) mesh.position.set(...position);
    if (scale) mesh.scale.set(...scale);
    if (rotation) mesh.rotation.set(...rotation);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // 발과 샌들
  const limbs = {};
  const footwear=[];
  const bareParts=[];
  const draws=[];
  player.userData.setBarefoot=bare=>{
    player.userData.barefoot=bare;
    for(const item of footwear)item.visible=!bare;
    for(const item of bareParts)item.visible=bare;
    if(headwear)updateLayers();
  };
  // Partition both GLBs in neutral bind space once. A contiguous draw
  // interval selects just the visible parts, including mobile CPU skinning.
  function separateSandals(model,root){
    const left=model.getObjectByName("L_Foot"),right=model.getObjectByName("R_Foot");
    if(!left || !right)return;
    root.updateMatrixWorld(true);
    const inverse=root.matrixWorld.clone().invert();
    model.traverse(mesh=>{
      if(!mesh.isSkinnedMesh)return;
      const g=mesh.geometry,base=g.index?.array,v=new T.Vector3();
      const original=[],shoes=[],face=[],wrap=[],p=g.attributes.position;
      const transform=inverse.clone().multiply(mesh.matrixWorld);
      const rest=new Float32Array(p.count*3);
      for(let j=0;j<p.count;j++)v.fromBufferAttribute(p,j).applyMatrix4(transform).toArray(rest,j*3);
      for(let j=0;j<(base?.length??p.count);j+=3){
        const a=base?.[j]??j,b=base?.[j+1]??j+1,c=base?.[j+2]??j+2;
        const x=Math.abs(rest[3*a]+rest[3*b]+rest[3*c])/3;
        const y=(rest[3*a+1]+rest[3*b+1]+rest[3*c+1])/3;
        const z=(rest[3*a+2]+rest[3*b+2]+rest[3*c+2])/3;
        const group=y < -42.8?shoes:y>74+T.MathUtils.clamp(z*.49,-9,6.9)?wrap:
          y>59.4||(x>32&&y<16.2&&y>0)?face:original;
        group.push(a,b,c);
      }
      if(!shoes.length)return;
      shapeDavid(g,rest,transform);
      g.setIndex(shoes.concat(original,face,wrap));
      const feet=shoes.length,neck=feet+original.length,cap=neck+face.length;
      draws.push((hat,formal,bare)=>{
        const start=formal?neck:bare?feet:0;
        g.setDrawRange(start,(hat?cap:g.index.count)-start);
      });
      tailoring=formalWardrobe(mesh,transform,document.body.classList.contains("mobile-device"));
    });
    if(!draws.length)return;
    for(const [side,bone] of [[1,left],[-1,right]]){
      const foot=new T.Group();
      foot.name="BareFoot";
      root.add(foot);
      const joint=bone.getWorldPosition(new T.Vector3()).applyMatrix4(inverse);
      foot.position.set(joint.x,-58,joint.z);
      const sole=barefoot(side,document.body.classList.contains("mobile-device"));
      foot.add(new T.Mesh(sole,new T.MeshStandardMaterial({color:skin.color,roughness:.76})));
      bone.attach(foot);
      bareParts.push(foot);
    }
    player.userData.setBarefoot(!!player.userData.barefoot);
  }
  for (const side of [-1, 1]) {
    const leg = new T.Group();
    leg.name = side < 0 ? "LeftLegRig" : "RightLegRig";
    leg.position.set(10 * side, -29, 0);
    bodyRoot.add(leg);
    addMesh(
      leg,
      new T.CylinderGeometry(4.4, 5.2, 27, 7),
      skin,
      [0, -13.5, 0],
    );
    addMesh(
      leg,
      new T.BoxGeometry(11.5, 5, 18),
      sandal,
      [0, -29, 3.5],
    );
    addMesh(
      leg,
      new T.BoxGeometry(9.5, 2.2, 15),
      skinLight,
      [0, -26.4, 3.2],
    );
    const strap = addMesh(
      leg,
      new T.TorusGeometry(5, 1.25, 5, 10, Math.PI),
      sandal,
      [0, -25.8, 5.2],
      [1, 0.65, 1],
      [Math.PI / 2, 0, 0],
    );
    strap.rotation.z = Math.PI;
    footwear.push(...leg.children.filter(p=>p.material===sandal));
    const foot=addMesh(leg,new T.SphereGeometry(1,8,6),skin,[0,-28,3],[5,3,8]);
    foot.visible=false;
    bareParts.push(foot);
    limbs[side < 0 ? "leftLeg" : "rightLeg"] = leg;
  }

  // 갈색 속옷: 옆의 열린 틈에서 허리띠까지 계속 보인다.
  addMesh(
    bodyRoot,
    new T.CylinderGeometry(18.5, 23.5, 72, 8),
    tunic,
    [0, 3, 0],
  );

  // 팔: 어깨 피벗 기준으로 걷기/달리기 애니메이션과 연결.
  for (const side of [-1, 1]) {
    const arm = new T.Group();
    arm.name = side < 0 ? "LeftArmRig" : "RightArmRig";
    arm.position.set(25.5 * side, 42, 0);
    bodyRoot.add(arm);
    addMesh(
      arm,
      new T.CylinderGeometry(7.4, 5.8, 31, 7),
      tunic,
      [0, -14, 0],
      null,
      [0, 0, -0.08 * side],
    );
    addMesh(
      arm,
      new T.CylinderGeometry(5.1, 4.4, 24, 7),
      skin,
      [1.1 * side, -40, 0],
    );
    addMesh(
      arm,
      new T.DodecahedronGeometry(5.3, 1),
      skinLight,
      [1.1 * side, -54, 0],
      [0.76, 1.05, 0.7],
    );
    limbs[side < 0 ? "leftArm" : "rightArm"] = arm;
  }
  limbs.leftArm.rotation.z = -0.12;
  limbs.rightArm.rotation.z = 0.12;
  player.userData.limbs = limbs;
  // Remove our additive pose before each mixer update, including landing.
  let rig=null;
  const posed=[];
  player.userData.restoreFallPose=()=>{
    // Riding and equipment can pose the same thigh or arm twice.
    // Unwind the overlays in reverse so dismount returns to the mixer pose.
    while(posed.length){
      const [joint,q,pos]=posed.pop();
      if(q)joint.quaternion.copy(q);
      if(pos)joint.position.copy(pos);
    }
  };
  player.userData.poseClimb=(u,gap,rise,crawl,phase,elapsed)=>{
    const blend=T.MathUtils.smoothstep(elapsed,0,.13)*(1-T.MathUtils.smoothstep(u,.7,1));
    if(!blend)return;
    const remember=bone=>{if(bone)posed.push([bone,bone.quaternion.clone()]);};
    const bend=(bone,angle)=>{
      if(!bone)return;
      remember(bone);
      const axis=new T.Vector3(1,0,0).applyQuaternion(player.getWorldQuaternion(new T.Quaternion()))
        .applyQuaternion(bone.parent.getWorldQuaternion(new T.Quaternion()).invert());
      bone.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis,angle*blend));
    };
    const knee=Math.sin(Math.PI*u);
    bend(rig?.Spine01,.59*knee+.19*crawl);
    for(const [side,key,limb] of [[1,"L_","left"],[-1,"R_","right"]]){
      const step=(.5+.5*side*Math.sin(phase))*crawl;
      bend(rig?rig[key+"Thigh"]:limbs[limb+"Leg"],-(side>0?1.55:.79)*knee-.23*crawl-.74*step);
      bend(rig?.[key+"Calf"],(side>0?1.36:.82)*knee+.35*crawl+1.04*step);
      const arm=rig?.[key+"Upperarm"],elbow=rig?.[key+"Forearm"],hand=rig?.[key+"Hand"];
      if(!hand || !elbow || !arm){bend(limbs[limb+"Arm"],-2.35);continue;}
      // Aim both hands at the stationary stone lip until the hips clear it.
      const target=player.localToWorld(new T.Vector3(side*9,T.MathUtils.lerp(Math.min(21,rise-groundOffset),19-10*side*Math.sin(phase),crawl),gap+1).divideScalar(player.scale.x));
      remember(arm);remember(elbow);
      const start=posed.length-2;
      for(let k=0;k<4;k++)for(const bone of [elbow,arm]){
        const pivot=bone.getWorldPosition(new T.Vector3());
        const inv=bone.parent.getWorldQuaternion(new T.Quaternion()).invert();
        const a=hand.getWorldPosition(new T.Vector3()).sub(pivot).applyQuaternion(inv).normalize();
        const b=target.clone().sub(pivot).applyQuaternion(inv).normalize();
        bone.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(a,b));
      }
      arm.quaternion.slerp(posed[start][1],1-blend);
      elbow.quaternion.slerp(posed[start+1][1],1-blend);
    }
  };
  // Keep the takeoff foot planted in the animation cycle. Resolve a
  // two-sided jump in player space, independent of imported bone axes.
  const v0=new T.Vector3(),v1=new T.Vector3(),basis=new T.Quaternion();
  const parentInverse=new T.Quaternion(),adjust=new T.Quaternion();
  player.userData.poseJump=(velocity,airTime,landing=0,riding=false)=>{
    const lift=T.MathUtils.smoothstep(airTime,0,.12);
    const tuck=1-T.MathUtils.smoothstep(-velocity,15,230);
    const amount=landing || lift;
    if(!amount)return;
    player.getWorldQuaternion(basis);
    function aim(joint,end,x,y,z){
      if(!joint || !end)return;
      const q=joint.quaternion;
      posed.push([joint,q.clone()]);
      joint.parent.getWorldQuaternion(parentInverse).invert();
      joint.getWorldPosition(v0);
      end.getWorldPosition(v1).sub(v0).normalize().applyQuaternion(parentInverse);
      v0.set(x,y,z).normalize().applyQuaternion(basis).applyQuaternion(parentInverse);
      q.premultiply(adjust.setFromUnitVectors(v1,v0)).slerp(posed.at(-1)[1],1-amount);
    }
    for(const [side,key,limb] of [[1,"L_","left"],[-1,"R_","right"]]){
      if(!rig){
        for(const [joint,angle] of [[limbs[limb+"Arm"],side*.8],[limbs[limb+"Leg"],-side*.72]]){
          posed.push([joint,joint.quaternion.clone()]);
          if(riding && joint===limbs[limb+"Leg"]){
            joint.rotation.x=-.88;joint.rotation.z=-side*.68;
          }else joint.rotation.x+=angle*amount*tuck;
        }
        continue;
      }
      const thigh=rig[key+"Thigh"],calf=rig[key+"Calf"];
      const arm=rig[key+"Upperarm"],elbow=rig[key+"Forearm"];
      if(riding){
        aim(thigh,calf,side*1.12,-.54,1);
        aim(calf,rig[key+"Foot"],side*.15,-1,-.35);
        aim(arm,elbow,side*.34,-.85,.52);
        aim(elbow,rig[key+"Hand"],-side*.12,-.35,.85);
        continue;
      }
      const front=side>0;
      aim(thigh,calf,side*.12,-1,landing ? .46 : front ? .22+1.5*tuck : -.12-.24*tuck);
      aim(calf,rig[key+"Foot"],side*.06,-1,landing?-.46:front?-.21-.48*tuck:-.16-1.4*tuck);
      aim(arm,elbow,side*(landing ? .62 : .92-.48*tuck),-.72,
        landing ? .44 : front ? -.75*tuck : .95*tuck);
      aim(elbow,rig[key+"Hand"],side*.16,landing?-.4:front?-.63:.62*tuck,.84);
    }
  };
  player.userData.poseFall=time=>{
    const mix=Math.min(1,time*9);
    const bend=(joint,axis,value)=>{
      if(!joint)return;
      posed.push([joint,joint.quaternion.clone()]);
      const world=player.getWorldQuaternion(new T.Quaternion());
      const local=joint.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(world);
      joint.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis.applyQuaternion(local),value*mix));
    };
    for(const [side,key,limb] of [[1,"L_","left"],[-1,"R_","right"]]){
      const swing=side*Math.sin(15*time);
      bend(rig?rig[key+"Upperarm"]:limbs[limb+"Arm"],new T.Vector3(0,0,1),side*(1.25+.61*swing));
      bend(rig?.[key+"Forearm"],new T.Vector3(1,0,0),-.65+.37*swing);
      bend(rig?rig[key+"Thigh"]:limbs[limb+"Leg"],new T.Vector3(1,0,0),.46*swing);
    }
  };

  // 네 귀퉁이 겉옷: 앞/뒤 두 장이며 좌우 옆면은 만들지 않는다.
  // 판의 폭은 허리 아래에서만 넓어지고, 옆선은 y=3(허리띠)까지 완전히 열린다.
  const makePanelGeometry = (front) => {
    const z = front ? 15.7 : -15.7;
    const outward = front ? 1 : -1;
    const vertices = new Float32Array([
      -20, 47, z, 20, 47, z, 19, 4, z + 0.7 * outward,
      -24, -18, z + 1.2 * outward, 24, -18, z + 1.2 * outward,
      -19, 4, z + 0.7 * outward,
    ]);
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.BufferAttribute(vertices, 3));
    if (front) geometry.setIndex([0, 2, 1, 2, 3, 4]);
    else geometry.setIndex([0, 1, 2, 2, 4, 3]);
    geometry.computeVertexNormals();
    return geometry;
  };
  const panels = [];
  for (const front of [true, false]) {
    const panel = addMesh(
      bodyRoot,
      makePanelGeometry(front),
      front ? outer : outerShade,
    );
    panel.name = front ? "FourCornerGarmentFront" : "FourCornerGarmentBack";
    panels.push(panel);

    // 확정 기준도의 하늘색 이중 테두리.
    const z = front ? 17.05 : -17.05;
    for (const y of [-13.4, -10.5]) {
      addMesh(
        bodyRoot,
        new T.BoxGeometry(45.5, 1.25, 0.8),
        blue,
        [0, y, z],
      );
    }
  }

  // 어깨 연결은 위쪽에만 짧게 두고 옆 허리 부분은 비워 둔다.
  for (const side of [-1, 1]) {
    addMesh(
      bodyRoot,
      new T.BoxGeometry(8.5, 10, 31),
      outer,
      [16.5 * side, 42, 0],
    );
  }

  // 허리띠: 겉옷 두 장을 고정하되 열린 옆 틈을 가리지 않는 가는 끈.
  addMesh(
    bodyRoot,
    new T.TorusGeometry(19.8, 2.25, 6, 24),
    belt,
    [0, 3, 0],
    [1, 1, 0.82],
    [Math.PI / 2, 0, 0],
  );
  addMesh(
    bodyRoot,
    new T.TorusGeometry(19.2, 1.5, 5, 24),
    belt,
    [0, 1.3, 0],
    [1, 1, 0.82],
    [Math.PI / 2, 0, 0],
  );

  // 네 귀퉁이마다 흰 실 3가닥 + תכלת 1가닥.
  const tzitzit = [];
  for (const x of [-21, 21]) {
    for (const z of [-17.2, 17.2]) {
      const corner = new T.Group();
      corner.name = `Tzitzit_${x < 0 ? "L" : "R"}_${z < 0 ? "B" : "F"}`;
      corner.position.set(x, -17, z);
      bodyRoot.add(corner);
      addMesh(
        corner,
        new T.CylinderGeometry(1.6, 1.6, 4.5, 6),
        cordWhite,
        [0, -1.8, 0],
      );
      addMesh(
        corner,
        new T.TorusGeometry(1.75, 0.55, 5, 10),
        blue,
        [0, -3.4, 0],
        null,
        [Math.PI / 2, 0, 0],
      );
      for (let thread = 0; thread < 4; thread++) {
        const threadMesh = addMesh(
          corner,
          new T.CylinderGeometry(0.48, 0.38, 18 + (thread % 2) * 2, 5),
          thread === 1 ? blue : cordWhite,
          [(thread - 1.5) * 1.5, -12.5, 0],
        );
        threadMesh.rotation.z = (thread - 1.5) * 0.025;
      }
      tzitzit.push(corner);
    }
  }
  player.userData.tzitzit = tzitzit;

  // 목과 얼굴
  addMesh(
    bodyRoot,
    new T.CylinderGeometry(7, 7.8, 12, 8),
    skin,
    [0, 52, 0],
  );
  const head = addMesh(
    bodyRoot,
    new T.DodecahedronGeometry(19.2, 1),
    skinLight,
    [0, 71, 0],
    [0.94, 1.07, 0.92],
  );
  head.name = "DavidHead";
  addMesh(
    bodyRoot,
    new T.ConeGeometry(3.2, 9.5, 5),
    skinLight,
    [0, 69, 18.4],
    null,
    [Math.PI / 2, 0, 0],
  );

  // 눈과 눈썹: 확정 정면의 큰 갈색 눈과 단정한 인상.
  for (const side of [-1, 1]) {
    addMesh(
      bodyRoot,
      new T.SphereGeometry(4.2, 9, 7),
      eyeWhite,
      [6.8 * side, 74, 16],
      [1, 0.72, 0.28],
    );
    addMesh(
      bodyRoot,
      new T.SphereGeometry(2.35, 8, 6),
      dark,
      [6.8 * side, 73.8, 17.25],
      [0.85, 1, 0.35],
    );
    addMesh(
      bodyRoot,
      new T.BoxGeometry(8, 1.55, 1.4),
      hairDark,
      [6.5 * side, 81.1, 16.3],
      null,
      [0, 0, -0.12 * side],
    );
    addMesh(
      bodyRoot,
      new T.DodecahedronGeometry(3.9, 0),
      skin,
      [18.1 * side, 71, 0],
      [0.5, 1, 0.72],
    );
  }

  // 곱슬머리 덩어리
  for (let ring = 0; ring < 2; ring++) {
    const count = 13 + ring * 3;
    for (let index = 0; index < count; index++) {
      const angle = (index / count) * Math.PI * 2;
      const rearBias = Math.cos(angle);
      if (ring === 0 && rearBias > 0.72) continue;
      addMesh(
        bodyRoot,
        new T.IcosahedronGeometry(3.8 - ring * 0.25, 1),
        index % 2 ? hair : hairDark,
        [
          Math.sin(angle) * (18.2 - ring),
          82 - ring * 6,
          Math.cos(angle) * (17.8 - ring) - 3,
        ],
        [1.05, 0.88, 1],
      );
    }
  }

  // 머리수건: 낮은 다각형 돔과 겹친 띠.
  addMesh(
    bodyRoot,
    new T.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.62),
    wrapLight,
    [0, 89, -1.5],
    [22, 17, 21],
  );
  for (let band = 0; band < 4; band++) {
    const ring = addMesh(
      bodyRoot,
      new T.TorusGeometry(20.5 - band * 1.2, 2.7, 6, 18),
      band % 2 ? wrapLight : wrap,
      [0, 85.5 + band * 3.1, -1.2],
      [1, 1, 0.93],
      [Math.PI / 2, 0, 0.06 * (band - 1.5)],
    );
    ring.name = `HeadWrapBand${band + 1}`;
  }

  // 다비드가 항상 들고 다니는 장비는 각각 하나의 장착 그룹만 사용한다.
  // 지팡이는 다비드(로컬 높이 164)보다 짧은 152로 제한하고, 아랫끝을
  // 발바닥선(-58)에 맞춰 땅 밑으로 내려가지 않게 한다.
  const staffLocalLength = 152;
  const staffEquipment = new T.Group();
  staffEquipment.name = "DavidStaffEquipment";
  staffEquipment.position.set(-29, -58, 8);
  bodyRoot.add(staffEquipment);
  const staffFallback = addMesh(
    staffEquipment,
    new T.CylinderGeometry(4.6, 3.1, staffLocalLength, 8),
    wood,
    [0, staffLocalLength / 2, 0],
    null,
    [0, 0, -0.025],
  );
  staffFallback.name = "ShepherdStaffFallback";
  player.userData.staff = staffEquipment;
  player.userData.staffVisual = staffEquipment;
  player.userData.staffSwing = 0;

  const clubLocalLength = 46;
  const clubEquipment = new T.Group();
  clubEquipment.name = "DavidLeftWaistClubEquipment";
  clubEquipment.position.set(25, 4, -9);
  bodyRoot.add(clubEquipment);
  const clubFallback = addMesh(
    clubEquipment,
    new T.CylinderGeometry(4.1, 5.4, clubLocalLength, 7),
    sandal,
    [0, 0, 0],
    null,
    [0, 0, 0],
  );
  clubFallback.name = "DavidLeftWaistClubFallback";
  player.userData.waistClub = clubEquipment;

  player.scale.setScalar(height / 164);
  // The imported avatar and attached equipment share a sole plane at -58.
  player.userData.bodyBaseY=58-groundOffset/player.scale.y;
  bodyRoot.position.y=player.userData.bodyBaseY;
  player.userData.groundOffset = groundOffset;
  scene.add(player);
  runtime.player = player;

  // 불꽃은 플레이어가 아니라 지팡이 끝의 자식이다. 따라서 손뼈의
  // 걷기/달리기 모션과 직접 타격 피벗을 모두 동일하게 상속한다.
  const torch = new T.Group();
  torch.name = "DavidStaffTopFlame";
  torch.position.set(0, staffLocalLength + 0.5, 0);
  // Anchor only. The scene keeps the actual light alive even when the
  // staff is hidden, so dusk does not change the lighting shader.
  const glow = new T.Object3D();
  glow.intensity = 0;
  glow.position.y = 16;
  torch.add(glow);
  torch.userData = {
    glow,
    phase: Math.PI * 2 * Math.random(),
  };
  staffEquipment.add(torch);
  runtime.staffNightLight = torch;

  const prepareStaticEquipment = (
    path,
    equipment,
    fallback,
    targetLength,
    rotationZ,
    alignBottom,
  ) => {
    new GLTFLoader().load(
      // The compact equipment retains the baked wood normals and pivots.
      document.body.classList.contains("mobile-device")
        ? path.replace("/models/","/models/mobile/").replace("_game.glb","_313.glb")
        : path.replace("/models/","/models/mobile/"),
      (equipmentGltf) => {
        const equipmentModel = equipmentGltf.scene;
        equipmentModel.rotation.set(0, 0, rotationZ);
        equipmentModel.updateMatrixWorld(true);

        let equipmentBox = new T.Box3().setFromObject(equipmentModel);
        const equipmentSize = equipmentBox.getSize(new T.Vector3());
        const equipmentScale = targetLength / Math.max(equipmentSize.y, 0.001);
        equipmentModel.scale.multiplyScalar(equipmentScale);
        equipmentModel.updateMatrixWorld(true);

        equipmentBox = new T.Box3().setFromObject(equipmentModel);
        const equipmentCenter = equipmentBox.getCenter(new T.Vector3());
        equipmentModel.position.x -= equipmentCenter.x;
        equipmentModel.position.z -= equipmentCenter.z;
        equipmentModel.position.y -= alignBottom
          ? equipmentBox.min.y
          : equipmentCenter.y;
        equipmentModel.updateMatrixWorld(true);

        equipmentModel.traverse((object) => {
          if (!object.isMesh) return;
          // 작은 상시 장비의 그림자 패스를 생략해 주인공 렌더 부담을
          // 줄이되, 장면 조명과 텍스처 표현은 그대로 유지한다.
          object.castShadow = false;
          object.receiveShadow = false;
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          for (const equipmentMaterial of materials) {
            if (!equipmentMaterial) continue;
            equipmentMaterial.side = T.FrontSide;
            equipmentMaterial.transparent = false;
            equipmentMaterial.depthWrite = true;
            equipmentMaterial.roughness = Math.max(
              0.7,
              equipmentMaterial.roughness ?? 0.7,
            );
            if (equipmentMaterial.map) {
              equipmentMaterial.map.colorSpace = T.SRGBColorSpace;
              equipmentMaterial.map.anisotropy = 1;
            }
            equipmentMaterial.needsUpdate = true;
          }
        });

        equipment.add(equipmentModel);
        fallback.visible = false;
        fallback.geometry?.dispose?.();
        fallback.removeFromParent();
        equipment.userData.optimizedModel = equipmentModel;
      },
      undefined,
      (error) => {
        console.warn(`장비 모델을 불러오지 못해 대체 모델을 유지합니다: ${path}`, error);
      },
    );
  };

  prepareStaticEquipment(
    "./assets/models/david_staff_game.glb",
    staffEquipment,
    staffFallback,
    staffLocalLength,
    0,
    true,
  );
  prepareStaticEquipment(
    "./assets/models/david_waist_club_game.glb",
    clubEquipment,
    clubFallback,
    clubLocalLength,
    Math.PI / 2,
    false,
  );

  // 동일한 스킨 메시 하나에서 걷기/달리기 클립만 전환한다.
  // 모델을 교체하지 않으므로 이동 상태가 바뀌어도 외형과 재질은 유지된다.
  // 로드에 실패하면 위 절차형 캐릭터가 그대로 안전한 대체 모델로 남는다.
  const fallbackChildren = [...bodyRoot.children];
  let finishAvatar;
  player.userData.avatarReady=new Promise(done=>{finishAvatar=done});
  new GLTFLoader().load(
    davidAssetPath("./assets/models/david_animated_optimized.glb")+"?v=3.12.0",
    (gltf) => {
      const importedRoot = new T.Group();
      importedRoot.name = "DavidAnimatedRoot";
      const importedModel = gltf.scene;
      importedModel.name = "DavidAnimatedModel";

      // Tripo 파일은 이미 Y-up이다. 축을 다시 돌리면 캐릭터가 옆으로
      // 눕기 때문에 원본 축을 그대로 유지한다.
      importedModel.rotation.set(0, 0, 0);
      importedRoot.add(importedModel);
      importedRoot.updateMatrixWorld(true);

      let box = new T.Box3().setFromObject(importedRoot);
      const size = box.getSize(new T.Vector3());
      const targetLocalHeight = 164;
      const fitScale = targetLocalHeight / Math.max(size.y, 0.001);
      importedModel.scale.setScalar(fitScale);
      importedRoot.updateMatrixWorld(true);

      box = new T.Box3().setFromObject(importedRoot);
      const center = box.getCenter(new T.Vector3());
      importedModel.position.x -= center.x;
      importedModel.position.z -= center.z;
      importedModel.position.y += -58 - box.min.y;

      importedModel.traverse((object) => {
        if (!object.isMesh) return;
        // The only player avatar is already hidden explicitly for first
        // person. A bind-pose sphere is unsafe for an animated skinned mesh.
        if(object.isSkinnedMesh)object.frustumCulled=false;
        object.castShadow = true;
        object.receiveShadow = true;
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        for (const importedMaterial of materials) {
          if (!importedMaterial) continue;
          importedMaterial.side = T.FrontSide;
          importedMaterial.transparent = false;
          importedMaterial.depthWrite = true;
          importedMaterial.roughness = Math.max(
            0.68,
            importedMaterial.roughness ?? 0.68,
          );
          if (importedMaterial.map) {
            importedMaterial.map.colorSpace = T.SRGBColorSpace;
            importedMaterial.map.anisotropy = 2;
            importedMaterial.map.needsUpdate = true;
          }
          importedMaterial.needsUpdate = true;
        }
      });

      finishHuman(importedModel,document.body.classList.contains("mobile-device"));
      separateSandals(importedModel,importedRoot);
      importedModel.traverse(mesh=>{
        if(mesh.isSkinnedMesh && mesh.material.isMeshStandardMaterial)
          wardrobe.push({mesh,plain:mesh.material,motion:flow,small:document.body.classList.contains("mobile-device")});
      });
      if(document.body.classList.contains("mobile-device")){
        // Three calls the scene hook after updating all bones and before
        // uploading dynamic attributes. Never upload a hidden first-person pose.
        try {
          if(!wardrobe.length)throw Error("Missing mobile David mesh");
          const poses=wardrobe.map(piece=>mobileDavid(piece.mesh));
          // The podium borrows the same rig in an isolated scene.
          const refresh=player.userData.refreshMobileSurface=()=>{
            if(player.visible && player.parent && importedRoot.visible){
              for(const update of poses)update();
              tailoring?.update();
            }
          };
          const prior=scene.onBeforeRender;
          scene.onBeforeRender=function(renderer,world,camera,target){
            prior.call(this,renderer,world,camera,target);
            refresh();
          };
        } catch(error) {
          console.warn("Keeping the built-in shepherd",error);
          finishAvatar(false);
          wardrobe.length=0;
          return;
        }
      }
      // 지팡이와 몽둥이는 유지하고 절차형 몸체만 교체한다.
      fallbackChildren.forEach((child) => {
        child.visible =
          child === staffEquipment || child === clubEquipment;
      });
      bodyRoot.add(importedRoot);
      rig={};
      importedModel.traverse(node=>{if(node.isBone)rig[node.name]=node;});
      if(rig.Hip)cords=fringes(bodyRoot,rig.Hip,document.body.classList.contains("mobile-device"),flow);
      if(rig.Head)headwear=millinery(bodyRoot,rig.Head,document.body.classList.contains("mobile-device"));
      dress();
      for(const piece of wardrobe)if(!piece.small)bindDavidPalette(THREE,piece);
      player.userData.importedAvatar = importedRoot;
      finishAvatar(true);
      player.userData.importedAvatarBaseY = importedRoot.position.y;

      const prepareLoopingClip = (sourceClip, removeForwardMotion = false) => {
        if (!sourceClip) return null;
        const clip = sourceClip.clone();
        clip.name = `${sourceClip.name}_game`;
        // Both exports start at 1/24 s. Without shifting every track
        // the mixer freezes on the first pose once per stride cycle.
        const offset=Math.min(...clip.tracks.map(track=>track.times[0]));
        for (const track of clip.tracks) {
          track.shift(-offset);
          const valueSize = track.getValueSize();
          const keyCount = track.times.length;
          if (keyCount < 2) continue;

          // Tripo's in-place export still leaves accumulated forward travel on
          // Hip.position. Root is rotated -90 degrees around X, so the local Y
          // component is forward travel (not character height). Keeping it
          // makes every repeat snap the whole skeleton back to its first step.
          if (
            removeForwardMotion &&
            /(^|\.)Hip\.position$/.test(track.name) &&
            valueSize === 3
          ) {
            // Walking and running have different initial root offsets.
            // Anchor both to the same standing hip before cross-fading.
            const forward = rig.Hip?.position.y ?? track.values[1];
            for (let key = 0; key < keyCount; key++) {
              track.values[key * 3 + 1] = forward;
            }
          }

          // Spread only the residual end-to-start offset across the
          // last quarter. Interpolating every final key toward frame zero
          // previously suppressed the last stride and held the last key.
          const n=keyCount-1, last=n*valueSize;
          const turn=valueSize===4 && /\.quaternion$/.test(track.name);
          const first=new T.Quaternion(),correction=new T.Quaternion(),q=new T.Quaternion();
          if(turn)correction.fromArray(track.values,last).invert()
            .multiply(first.fromArray(track.values,0));
          const start=Math.max(0,n-Math.ceil(n/4));
          for(let k=start+1;k<=n;k++){
            const blend=T.MathUtils.smoothstep(k,start,n);
            if(turn){
              q.fromArray(track.values,k*4).multiply(first.identity().slerp(correction,blend))
                .normalize().toArray(track.values,k*4);
            }else{
              for(let j=0;j<valueSize;j++)
                track.values[k*valueSize+j]+=(track.values[j]-track.values[last+j])*blend;
            }
          }
        }
        clip.resetDuration();
        return clip;
      };

      const clips = gltf.animations || [];
      const walkClip =
        clips.find((clip) => /walk/i.test(clip.name)) ||
        clips.reduce(
          (best, clip) =>
            !best || clip.duration > best.duration ? clip : best,
          null,
        );
      const runClip =
        clips.find((clip) => /run/i.test(clip.name)) ||
        clips.reduce(
          (best, clip) =>
            !best || clip.duration < best.duration ? clip : best,
          null,
        );
      const gameWalkClip = prepareLoopingClip(walkClip, true);
      const gameRunClip = prepareLoopingClip(runClip, true);
      const mixer = new T.AnimationMixer(importedModel);
      const walkAction = gameWalkClip ? mixer.clipAction(gameWalkClip) : null;
      const runAction =
        gameRunClip && runClip !== walkClip
          ? mixer.clipAction(gameRunClip)
          : null;
      for (const action of [walkAction, runAction]) {
        if (!action) continue;
        action.setLoop(T.LoopRepeat, Infinity);
        // fadeIn() multiplies its fade curve by action.weight. Keeping the
        // base weight at 0 makes every animation permanently contribute 0,
        // even while the mixer and clip time are advancing.
        action.setEffectiveWeight(1);
        action.play();
        action.enabled = false;
      }

      player.userData.animationMixer = mixer;
      player.userData.walkAction = walkAction;
      player.userData.runAction = runAction;
      player.userData.locomotionState = "idle";
      player.userData.specialSlingReady = false;
      player.userData.specialSlingPlaying = false;
      player.userData.specialSlingAction = null;

      player.userData.gearPose=equipDavid(bodyRoot,rig,posed,staffEquipment,clubEquipment);

      player.userData.updateLocomotionAnimation = (
        delta,
        moving,
        running,
      ) => {
        if (player.userData.specialSlingPlaying) {
          mixer.update(Math.min(delta, 0.05));
          return;
        }
        if(!player.userData.grounded && !player.userData.climb)return;
        const nextState = moving ? (running ? "run" : "walk") : "idle";
        if (nextState !== player.userData.locomotionState) {
          player.userData.locomotionState = nextState;
          const fade = 0.18;
          if (nextState === "walk") {
            walkAction?.reset().setEffectiveWeight(1).fadeIn(fade).play();
            runAction?.fadeOut(fade);
          } else if (nextState === "run") {
            runAction?.reset().setEffectiveWeight(1).fadeIn(fade).play();
            walkAction?.fadeOut(fade);
          } else {
            walkAction?.fadeOut(fade);
            runAction?.fadeOut(fade);
          }
        }
        mixer.update(Math.min(delta, 0.05));
      };

      // The supplied finisher GLB shares David's exact bone names. Only its
      // animation channels are loaded; the million-vertex duplicate mesh and
      // textures were removed from the game asset. This keeps the cinematic
      // pose compatible with the established David model at negligible cost.
      new GLTFLoader().load(
        "./assets/models/david_special_sling_animation.glb",
        (specialGltf) => {
          const sourceClip = specialGltf.animations?.[0];
          if (!sourceClip) return;
          const specialClip = sourceClip.clone();
          specialClip.name = "DavidSpecialSlingFinisher";
          // Never allow source root motion to move the playable collision body.
          for (const track of specialClip.tracks) {
            if (!/(^|\.)(Root|Hip)\.position$/.test(track.name)) continue;
            const valueSize = track.getValueSize();
            for (let key = 1; key < track.times.length; key++) {
              for (let component = 0; component < valueSize; component++) {
                track.values[key * valueSize + component] =
                  track.values[component];
              }
            }
          }
          specialClip.resetDuration();
          const specialAction = mixer.clipAction(specialClip, importedModel);
          specialAction.setLoop(T.LoopOnce, 1);
          specialAction.clampWhenFinished = true;
          specialAction.enabled = false;
          player.userData.specialSlingAction = specialAction;
          player.userData.specialSlingReady = true;
          player.userData.playSpecialSlingAnimation = () => {
            walkAction?.fadeOut(0.08);
            runAction?.fadeOut(0.08);
            player.userData.locomotionState = "special";
            player.userData.specialSlingPlaying = true;
            specialAction.enabled = true;
            specialAction
              .reset()
              // 1.48 seconds of source animation now fills the 2.96-second
              // charge shot. The throw phase is accelerated separately when
              // the cinematic cuts behind David.
              .setEffectiveTimeScale(0.5)
              .setEffectiveWeight(1)
              .fadeIn(0.08)
              .play();
          };
          player.userData.releaseSpecialSlingAnimation = () => {
            if (!player.userData.specialSlingPlaying) return;
            specialAction.setEffectiveTimeScale(1.35);
          };
          player.userData.stopSpecialSlingAnimation = () => {
            specialAction.fadeOut(0.12);
            specialAction.stop();
            specialAction.enabled = false;
            player.userData.specialSlingPlaying = false;
            player.userData.locomotionState = "idle";
          };
        },
        undefined,
        (error) =>
          console.warn("다비드 돌팔매 필살기 애니메이션 로딩 실패:", error),
      );
    },
    undefined,
    (error) => {
      finishAvatar(false);
      console.warn(
        "애니메이션 다비드 모델을 불러오지 못해 기존 절차형 모델을 사용합니다.",
        error,
      );
    },
  );

  return player;
}

// PC David owns one tailored material. Read exactly the same 41 bone matrices
// as Three's skinning chunk, without up to sixteen texture fetches per vertex
// in both the sun and colour passes. Preserve the stock path for other rigs.
function bindDavidPalette(T,{mesh,tailored}){
  const rig=mesh.skeleton,n=rig?.bones.length;
  if(!tailored||mesh.material!==tailored||mesh.customDepthMaterial||n!==41)return;
  let source,view;
  const palette={get value(){
    // Three may repack this array when a different pass asks for a texture.
    if(source!==rig.boneMatrices){
      source=rig.boneMatrices;
      view=source.subarray(0,16*n);
    }
    return view;
  }};
  function bind(material){
    const apply=material.onBeforeCompile,base=material.customProgramCacheKey();
    material.customProgramCacheKey=()=>base+'-uniform-david-'+n;
    material.onBeforeCompile=function(shader,renderer){
      apply.call(this,shader,renderer);
      // The colour pass has already blended and bound the joint matrices
      // for normals. Reuse that affine transform on the dressed position.
      // Depth-only shaders have no normal chunk and keep the stock path.
      if(material===tailored&&shader.vertexShader.includes('#include <skinnormal_vertex>')){
        shader.vertexShader=shader.vertexShader.replace('#include <skinning_vertex>',`
          #ifdef USE_SKINNING
           transformed=(skinMatrix*vec4(transformed,1.)).xyz;
          #endif`);
      }
      shader.uniforms.davidBones=palette;
      shader.vertexShader=shader.vertexShader.replace('#include <skinning_pars_vertex>',`
        #ifdef USE_SKINNING
         uniform mat4 bindMatrix,bindMatrixInverse;
         uniform highp mat4 davidBones[${n}];
         mat4 getBoneMatrix(const in float joint){return davidBones[int(joint)];}
        #endif`);
    };
  }
  bind(tailored);
  mesh.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
  bind(mesh.customDepthMaterial);
}
