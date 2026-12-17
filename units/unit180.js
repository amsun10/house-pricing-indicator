/**
 * 180㎡ 4室2厅3卫 (4#/5# · 6# · 8# 东西双拼) 懒加载 3D 建筑模块
 * 严格依据《180偶数层户型》(20.80m × 12.80m) 与《180奇数层户型》(20.80m × 12.30m) 工程图纸构建：
 * - 偶数层：西南向 14.4㎡ 挑空露台 (5000mm × 2900mm) · 套内 145.6㎡ · 赠送 38.1㎡
 * - 奇数层：南中双弧 14.3㎡ 挑空露台 (6000mm × 2400mm) · 套内 146.4㎡ · 赠送 33.7㎡
 * - 四面采光：独立入户电梯厅、4.7㎡家政间、1.8㎡八百库、5.8m大横厅(50.2㎡)、主卧270°L型6㎡转角飘窗
 */
export function createBuilding180(ctx) {
  const {
    THREE, CSS2DObject, STATE,
    px, pz, addBox, makeBevelBox, addWallX, addWallZ,
    addBayWindowNorth, addEnclosedFacadeX, addSheerCurtain,
    addFullGlassPocketSliders, placeRealFurniture, registerDoor,
    addModernDiningSet, addModernBed, addBedsideLamp, addModernVanity,
    addGlassWardrobe, addModernDesk, addHermanMillerAeron,
    addModernPlanterBox, addFramedArt,
    interactiveFloors, requestRender,
    SOFA_CREAM_OVERRIDES, CHAIR_OATMEAL_OVERRIDES
  } = ctx;

  const getWallH180 = () => (STATE.heightMode === 'structural' ? 3.00 : 3.15);
  const getFloorH180 = () => 3.15;

  function makeInteractiveFloor180(g, x1, z1, x2, z2, y, mat, roomId, unitTag, suppressInteract = false) {
    const m = addBox(g, x1, z1, x2, z2, y - 0.02, y, mat, true, true);
    if (!suppressInteract && m) {
      m.userData.roomId = roomId;
      m.userData.unit = unitTag;
      interactiveFloors.push(m);
    }
    return m;
  }

  function addSwingDoor180(parent, hingeX, hingeZ, width, height, orient, dir, openSign, mats, opts = {}) {
    const H = height;
    const thick = opts.thick || 0.045;
    const isGlass = Boolean(opts.glass);
    const mat = opts.mat || (isGlass ? mats.terraceGlass : mats.woodDoor);
    const pivot = new THREE.Group();
    pivot.position.set(px(hingeX), 0, pz(hingeZ));

    const hitMeshes = [];
    if (isGlass) {
      const fw = 0.032;
      const ft = Math.max(thick, 0.048);
      const addPart = (lx1, ly1, lz1, lx2, ly2, lz2, pMat) => {
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(Math.abs(lx2 - lx1), Math.abs(ly2 - ly1), Math.abs(lz2 - lz1)),
          pMat
        );
        m.position.set((lx1 + lx2) / 2, (ly1 + ly2) / 2, (lz1 + lz2) / 2);
        m.castShadow = pMat !== mat;
        m.receiveShadow = true;
        pivot.add(m);
        hitMeshes.push(m);
        return m;
      };
      const u0 = dir > 0 ? 0 : -width;
      const u1 = dir > 0 ? width : 0;
      const fMat = mats.frame;
      if (orient === 'x') {
        addPart(u0, 0.02, -ft / 2, u0 + fw, H - 0.02, ft / 2, fMat);
        addPart(u1 - fw, 0.02, -ft / 2, u1, H - 0.02, ft / 2, fMat);
        addPart(u0 + fw, 0.02, -ft / 2, u1 - fw, 0.02 + fw, ft / 2, fMat);
        addPart(u0 + fw, H - 0.02 - fw, -ft / 2, u1 - fw, H - 0.02, ft / 2, fMat);
        addPart(u0 + fw, 0.02 + fw, -0.012, u1 - fw, H - 0.02 - fw, 0.012, mat);
      } else {
        addPart(-ft / 2, 0.02, u0, ft / 2, H - 0.02, u0 + fw, fMat);
        addPart(-ft / 2, 0.02, u1 - fw, ft / 2, H - 0.02, u1, fMat);
        addPart(-ft / 2, 0.02, u0 + fw, ft / 2, 0.02 + fw, u1 - fw, fMat);
        addPart(-ft / 2, H - 0.02 - fw, u0 + fw, ft / 2, H - 0.02, u1 - fw, fMat);
        addPart(-0.012, 0.02 + fw, u0 + fw, 0.012, H - 0.02 - fw, u1 - fw, mat);
      }
    } else {
      const leaf = new THREE.Mesh(
        new THREE.BoxGeometry(orient === 'x' ? width : thick, H - 0.04, orient === 'x' ? thick : width),
        mat
      );
      leaf.position.set(
        orient === 'x' ? dir * (width / 2) : 0,
        (H - 0.04) / 2 + 0.02,
        orient === 'z' ? dir * (width / 2) : 0
      );
      leaf.castShadow = true;
      leaf.receiveShadow = true;
      pivot.add(leaf);
      hitMeshes.push(leaf);
    }

    const handleMat = isGlass ? mats.frame : (mats.champagneGold || mats.frame);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.03), handleMat);
    handle.position.set(
      orient === 'x' ? dir * (width - 0.08) : 0,
      1.02,
      orient === 'z' ? dir * (width - 0.08) : 0
    );
    pivot.add(handle);
    parent.add(pivot);

    registerDoor(hitMeshes, {
      isOpen: Boolean(opts.defaultOpen),
      isStorage800: Boolean(opts.isStorage800),
      update(anim) {
        pivot.rotation.y = openSign * anim * (Math.PI * 0.46);
      }
    });
  }

  function addBayWindowSouth(parent, x1, x2, zWall, depth, wallH, mats, sillH = 0.52) {
    const bayH = Math.min(wallH, 2.55);
    addBox(parent, x1, zWall, x2, zWall + depth, 0.0, sillH, mats.slab);
    addBox(parent, x1 + 0.03, zWall + depth - 0.04, x2 - 0.03, zWall + depth, sillH, bayH, mats.glass, false, false);
    addBox(parent, x1, zWall, x2, zWall + depth, bayH, bayH + 0.14, mats.wallExt);
    addBox(parent, x1, zWall, x1 + 0.10, zWall + depth, 0, bayH + 0.14, mats.wallExt);
    addBox(parent, x2 - 0.10, zWall, x2, zWall + depth, 0, bayH + 0.14, mats.wallExt);
  }

  function addCurvedTerrace180(g, x1, x2, z1, z2, cornerMode, mats, opts = {}) {
    const isOuterSW = cornerMode === 'sw';
    const r = isOuterSW ? 1.05 : 0.85;
    const shape = new THREE.Shape();
    if (isOuterSW) {
      // 偶数层 14.4㎡ 露台：X=x1(0.0) 对齐双拼分户隔断直角收口，外侧 X=x2(5.00) 做圆角外挑弧
      shape.moveTo(px(x1), pz(z1));
      shape.lineTo(px(x2), pz(z1));
      shape.lineTo(px(x2), pz(z2 - r));
      shape.absarc(px(x2 - r), pz(z2 - r), r, 0, Math.PI * 0.5, false);
      shape.lineTo(px(x1), pz(z2));
      shape.closePath();
    } else {
      // 奇数层 14.3㎡ 南中双弧：两侧外角均做顺滑圆弧收边
      shape.moveTo(px(x1), pz(z1));
      shape.lineTo(px(x2), pz(z1));
      shape.lineTo(px(x2), pz(z2 - r));
      shape.absarc(px(x2 - r), pz(z2 - r), r, 0, Math.PI * 0.5, false);
      shape.lineTo(px(x1 + r), pz(z2));
      shape.absarc(px(x1 + r), pz(z2 - r), r, Math.PI * 0.5, Math.PI, false);
      shape.closePath();
    }

    const deckGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: false, curveSegments: 16 });
    deckGeo.rotateX(Math.PI / 2);
    const deck = new THREE.Mesh(deckGeo, mats.terraceDeck);
    deck.position.y = 0.0;
    deck.castShadow = true;
    deck.receiveShadow = true;
    g.add(deck);

    // 环绕式加高玻璃栏板 (高 1.52m，对齐 143㎡ 错层露台安全规范) + 香槟金顶扶手 + 贴合弧边外沿金属眉线
    const glassBot = 0.02;
    const glassTop = 1.46;
    const railTop = 1.52;
    const trimBot = -0.16;
    const trimTop = 0.02;

    const addArcRailingSegs = (cx, cz, aStart, aEnd) => {
      const segs = 12;
      const rGlass = r - 0.03;
      const rTrim = r - 0.02;
      for (let i = 0; i < segs; i++) {
        const a0 = aStart + (aEnd - aStart) * (i / segs);
        const a1 = aStart + (aEnd - aStart) * ((i + 1) / segs);
        const am = (a0 + a1) * 0.5;
        const chordGlass = 2 * rGlass * Math.sin(Math.abs(a1 - a0) * 0.5) + 0.012;
        const chordTrim = 2 * rTrim * Math.sin(Math.abs(a1 - a0) * 0.5) + 0.014;
        const rotY = -am + Math.PI / 2;

        const gx = px(cx + Math.cos(am) * rGlass);
        const gz = pz(cz + Math.sin(am) * rGlass);
        const glassMesh = new THREE.Mesh(new THREE.BoxGeometry(chordGlass, glassTop - glassBot, 0.026), mats.terraceGlass);
        glassMesh.position.set(gx, (glassBot + glassTop) / 2, gz);
        glassMesh.rotation.y = rotY;
        g.add(glassMesh);

        const railMesh = new THREE.Mesh(new THREE.BoxGeometry(chordGlass + 0.008, railTop - glassTop, 0.068), mats.champagneGold);
        railMesh.position.set(gx, (glassTop + railTop) / 2, gz);
        railMesh.rotation.y = rotY;
        railMesh.castShadow = true;
        g.add(railMesh);

        const tx = px(cx + Math.cos(am) * rTrim);
        const tz = pz(cz + Math.sin(am) * rTrim);
        const trimMesh = new THREE.Mesh(new THREE.BoxGeometry(chordTrim, trimTop - trimBot, 0.06), mats.champagneGold);
        trimMesh.position.set(tx, (trimBot + trimTop) / 2, tz);
        trimMesh.rotation.y = rotY;
        trimMesh.castShadow = true;
        g.add(trimMesh);
      }
    };

    const addStraightRailX = (sx1, sx2, sz) => {
      if (sx2 - sx1 <= 0.02) return;
      addBox(g, sx1, sz - 0.043, sx2, sz - 0.017, glassBot, glassTop, mats.terraceGlass, false, false);
      addBox(g, sx1, sz - 0.064, sx2, sz + 0.004, glassTop, railTop, mats.champagneGold);
      addBox(g, sx1, sz - 0.05, sx2, sz + 0.01, trimBot, trimTop, mats.champagneGold);
    };

    const addStraightRailZ = (sx, sz1, sz2, sideDir) => {
      if (sz2 - sz1 <= 0.02) return;
      const gcx = sideDir > 0 ? sx - 0.03 : sx + 0.03;
      const tcx = sideDir > 0 ? sx - 0.02 : sx + 0.02;
      addBox(g, gcx - 0.013, sz1, gcx + 0.013, sz2, glassBot, glassTop, mats.terraceGlass, false, false);
      addBox(g, gcx - 0.034, sz1, gcx + 0.034, sz2, glassTop, railTop, mats.champagneGold);
      addBox(g, tcx - 0.03, sz1, tcx + 0.03, sz2, trimBot, trimTop, mats.champagneGold);
    };

    const xL = isOuterSW ? x1 : x1 + r;
    const xR = x2 - r;
    addStraightRailX(xL, xR, z2);
    addArcRailingSegs(x2 - r, z2 - r, 0, Math.PI * 0.5);

    const zStartRight = opts.zStartRight !== undefined ? opts.zStartRight : z1;
    addStraightRailZ(x2, zStartRight, z2 - r, 1);

    if (isOuterSW) {
      if (!opts.hideCenterSideRail) {
        addStraightRailZ(x1, z1, z2, -1);
      }
    } else {
      addArcRailingSegs(x1 + r, z2 - r, Math.PI * 0.5, Math.PI);
      const zStartLeft = opts.zStartLeft !== undefined ? opts.zStartLeft : z1;
      addStraightRailZ(x1, zStartLeft, z2 - r, -1);
    }
  }

  function addMasterCornerBay(g, H, mats) {
    // 主卧 L 型无柱圆弧转角全景落地窗 (参考 143㎡ 取消外挑飘窗台，南向与东向均落地玻璃直达地面)
    const eastX = 20.80;
    const southZ = 11.40;
    const glassStartZ = 8.35;
    const r = 0.72;
    const cx = eastX - r;     // 20.08
    const cz = southZ - r;    // 10.68
    const bottomH = 0.55;
    const transomTop = 0.60;
    const winTop = 2.78;

    // 1) 转角落地窗圆弧木地板 (与矩形地板无缝拼接，不超出弧形玻璃)
    const extFloorShape = new THREE.Shape();
    extFloorShape.moveTo(px(cx), pz(cz));
    extFloorShape.lineTo(px(eastX), pz(cz));
    extFloorShape.absarc(px(cx), pz(cz), r, 0, Math.PI * 0.5, false);
    extFloorShape.lineTo(px(cx), pz(southZ));
    extFloorShape.closePath();
    const extFloorGeo = new THREE.ExtrudeGeometry(extFloorShape, { depth: 0.02, bevelEnabled: false, curveSegments: 12 });
    extFloorGeo.rotateX(Math.PI / 2);
    const extFloor = new THREE.Mesh(extFloorGeo, mats.woodFloor);
    extFloor.position.y = 0.0;
    extFloor.receiveShadow = true;
    g.add(extFloor);

    // 2) 南向全高落地幕墙 (X: 16.88..20.08, Z: 11.40，与 X=16.80 外墙平齐咬合)
    addBox(g, 16.88, southZ - 0.08, cx, southZ + 0.08, 0.0, 0.06, mats.wallExt);
    addBox(g, 16.88, southZ - 0.035, cx, southZ + 0.035, 0.06, 0.11, mats.frame);
    addBox(g, 16.88, southZ - 0.02, cx, southZ + 0.02, 0.11, bottomH, mats.glass, false, false);
    addBox(g, 16.88, southZ - 0.035, cx, southZ + 0.035, bottomH, transomTop, mats.frame);
    addBox(g, 16.88, southZ - 0.02, cx, southZ + 0.02, transomTop, winTop, mats.glass, false, false);
    addBox(g, 16.88, southZ - 0.035, cx, southZ + 0.035, winTop - 0.06, winTop, mats.frame);
    if (H > winTop) addBox(g, 16.88, southZ - 0.08, cx, southZ + 0.08, winTop, H, mats.wallExt);
    [16.91, 18.46, cx].forEach(mx => {
      addBox(g, mx - 0.03, southZ - 0.035, mx + 0.03, southZ + 0.035, 0.06, winTop, mats.frame);
    });

    // 3) 东南无柱圆弧全景转角 (中心 20.08, 10.68, 半径 r=0.72, 12 段光滑落地玻璃幕墙)
    const segs = 12;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * (Math.PI * 0.5);
      const a1 = ((i + 1) / segs) * (Math.PI * 0.5);
      const am = (a0 + a1) * 0.5;
      const chord = 2 * r * Math.sin(Math.abs(a1 - a0) * 0.5) + 0.012;
      const rotY = -am + Math.PI / 2;
      const ax = px(cx + Math.cos(am) * r);
      const az = pz(cz + Math.sin(am) * r);
      const addSeg = (y1, y2, thick, mat, shadow = true) => {
        if (y2 <= y1) return;
        const m = new THREE.Mesh(new THREE.BoxGeometry(chord, y2 - y1, thick), mat);
        m.position.set(ax, (y1 + y2) / 2, az);
        m.rotation.y = rotY;
        m.castShadow = shadow;
        m.receiveShadow = shadow;
        g.add(m);
      };
      addSeg(0.0, 0.06, 0.14, mats.wallExt);
      addSeg(0.06, 0.11, 0.07, mats.frame);
      addSeg(0.11, bottomH, 0.04, mats.glass, false);
      addSeg(bottomH, transomTop, 0.07, mats.frame);
      addSeg(transomTop, winTop, 0.04, mats.glass, false);
      addSeg(winTop - 0.06, winTop, 0.07, mats.frame);
      if (H > winTop) addSeg(winTop, H, 0.14, mats.wallExt);
    }

    // 4) 东向全高落地幕墙 (X: 20.80, Z: 8.35..10.68，齐平东侧床头外墙，无外挑飘窗台)
    addBox(g, eastX - 0.08, glassStartZ, eastX + 0.08, cz, 0.0, 0.06, mats.wallExt);
    addBox(g, eastX - 0.035, glassStartZ, eastX + 0.035, cz, 0.06, 0.11, mats.frame);
    addBox(g, eastX - 0.02, glassStartZ, eastX + 0.02, cz, 0.11, bottomH, mats.glass, false, false);
    addBox(g, eastX - 0.035, glassStartZ, eastX + 0.035, cz, bottomH, transomTop, mats.frame);
    addBox(g, eastX - 0.02, glassStartZ, eastX + 0.02, cz, transomTop, winTop, mats.glass, false, false);
    addBox(g, eastX - 0.035, glassStartZ, eastX + 0.035, cz, winTop - 0.06, winTop, mats.frame);
    if (H > winTop) addBox(g, eastX - 0.08, glassStartZ, eastX + 0.08, cz, winTop, H, mats.wallExt);
    [glassStartZ + 0.04, (glassStartZ + cz) / 2, cz].forEach(mz => {
      addBox(g, eastX - 0.035, mz - 0.03, eastX + 0.035, mz + 0.03, 0.06, winTop, mats.frame);
    });
  }

  function buildUnit180(mats, unitTag = 'east', floorType = STATE.floorType, suppressInteract = false) {
    const g = new THREE.Group();
    const isEven = floorType === 'even';
    const H = getWallH180();

    // 1. 分区楼板与面层 (总宽 20.80m × 深 12.30 / 12.80m)
    addBox(g, 0.0, 0.0, 2.30, 1.85, -0.18, 0.0, mats.slab); // 电梯核心筒基座 (Z: 0..1.85)
    makeInteractiveFloor180(g, 2.30, 0.0, 5.75, 3.00, 0.0, mats.foyerTile || mats.tileFloor, 'foyer', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 1.70, 1.85, 2.30, 3.00, 0.0, mats.foyerTile || mats.tileFloor, 'foyer', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 5.75, 1.50, 8.90, 3.00, 0.0, mats.wetTile, 'utility', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 8.90, 3.00, 11.90, 6.30, 0.0, mats.tileFloor, 'kitchen', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 11.90, 3.00, 13.80, 6.30, 0.0, mats.wetTile, 'bath_guest2', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 13.80, 3.00, 16.80, 6.30, 0.0, mats.wetTile, 'bath_master', unitTag, suppressInteract);
    addBox(g, 0.00, 1.85, 1.70, 6.30, -0.18, 0.0, mats.slab); // 楼梯间结构底板
    makeInteractiveFloor180(g, 0.00, 1.85, 1.70, 6.30, 0.0, mats.foyerTile || mats.tileFloor, 'foyer', unitTag, true);
    addBox(g, 1.70, 3.00, 3.30, 3.90, -0.18, 0.0, mats.slab); // 1600×900 外部设备采光井 (与户内玄关完全隔断)
    makeInteractiveFloor180(g, 1.70, 3.90, 3.30, 5.00, 0.0, mats.tileFloor, 'storage', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 3.30, 3.00, 5.75, 6.30, 0.0, mats.tileFloor, 'foyer', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 0.00, 6.30, 1.70, 9.90, 0.0, mats.wetTile, 'bath_guest1', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 1.70, 5.00, 3.30, 6.30, 0.0, mats.woodFloor, 'bed1', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 1.70, 6.30, 5.00, isEven ? 9.90 : 10.55, 0.0, mats.woodFloor, 'bed1', unitTag, suppressInteract);

    const livingSouthZ = isEven ? 11.40 : 11.30;
    makeInteractiveFloor180(g, 5.00, 6.30, 10.80, livingSouthZ, 0.0, mats.tileFloor, 'living', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 5.75, 3.00, 8.90, 6.30, 0.0, mats.tileFloor, 'living', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 10.80, 6.30, 16.80, 7.50, 0.0, mats.woodFloor, 'hallway', unitTag, suppressInteract);

    const b2SouthZ = isEven ? 11.40 : 9.90;
    const b3SouthZ = isEven ? 11.10 : 9.90;
    makeInteractiveFloor180(g, 10.80, 7.50, 13.80, b2SouthZ, 0.0, mats.woodFloor, 'bed2', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 13.80, 7.50, 16.80, b3SouthZ, 0.0, mats.woodFloor, 'bed3', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 16.80, 4.30, 18.90, 5.60, 0.0, mats.woodFloor, 'master', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 16.80, 5.60, 20.80, 10.68, 0.0, mats.woodFloor, 'master', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 16.80, 10.68, 20.08, 11.40, 0.0, mats.woodFloor, 'master', unitTag, suppressInteract);

    // 2. 私梯电梯核心筒 (x=0..2.31, z=0..1.85) + 独立入户区外置紧急出口防火门 (x=1.70, z=1.85..3.00，对齐143㎡与户型图) + 楼梯间 (x=0..1.70, z=1.85..6.30)
    addWallZ(g, 0.09, 0.18, 0.00, 6.30, H, mats.wallCore, mats);
    addWallX(g, 0.09, 0.18, 0.18, 2.31, H, mats.wallCore, mats);
    addWallX(g, 1.76, 0.18, 0.18, 2.31, H, mats.wallCore, mats);
    addWallZ(g, 2.24, 0.14, 0.18, 1.67, H, mats.wallCore, mats, [{ zStart: 0.40, zEnd: 1.45, sillH: 0.0, topH: 2.25, type: 'portal' }]);
    // 电梯门套、不锈钢双开轿门、呼梯屏与轿厢内景
    addBox(g, 2.31, 0.36, 2.35, 0.42, 0.0, 2.28, mats.champagneGold);
    addBox(g, 2.31, 1.43, 2.35, 1.49, 0.0, 2.28, mats.champagneGold);
    addBox(g, 2.31, 0.36, 2.35, 1.49, 2.22, 2.28, mats.champagneGold);
    addBox(g, 2.33, 0.78, 2.355, 1.08, 2.32, 2.42, mats.frame);
    addBox(g, 2.35, 0.84, 2.36, 1.02, 2.34, 2.40, mats.rgbCyan, false, false); // 楼层数码屏
    addBox(g, 2.33, 1.52, 2.355, 1.60, 1.12, 1.32, mats.frame);
    addBox(g, 2.35, 1.55, 2.36, 1.57, 1.16, 1.28, mats.rgbCyan, false, false); // 外呼按键
    addBox(g, 2.21, 0.42, 2.28, 0.92, 0.01, 2.22, mats.champagneSilver);
    addBox(g, 2.21, 0.93, 2.28, 1.44, 0.01, 2.22, mats.champagneSilver);
    addBox(g, 0.25, 0.20, 2.16, 1.64, 0.0, 0.03, mats.sillStone); // 轿厢石材地坪
    addBox(g, 0.25, 0.20, 0.32, 1.64, 0.03, 2.20, mats.furnitureWood); // 轿厢胡桃木背板
    addBox(g, 0.34, 0.40, 0.38, 1.44, 0.90, 0.94, mats.champagneGold); // 轿厢金属扶手
    addBox(g, 2.37, 0.35, 2.98, 1.55, 0.002, 0.014, mats.sillStone, false, true); // 电梯前室迎宾石材波打线
    // 西侧共用楼梯间台阶与外置于独立入户前室的紧急出口防火门 (X=1.70, Z=2.02..2.84，向外推入楼梯间)
    addWallZ(g, 1.70, 0.14, 1.85, 6.30, H, mats.wallInt, mats, [
      { zStart: 2.02, zEnd: 2.84, sillH: 0.0, topH: 2.20, type: 'portal' },
      { zStart: 3.22, zEnd: 3.74, sillH: 1.05, topH: 2.40, type: 'window' }
    ]);
    addSwingDoor180(g, 1.70, 2.02, 0.80, 2.18, 'z', 1, -1, mats, { mat: mats.wallCore });
    {
      const exitMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.85, roughness: 0.3 });
      addBox(g, 1.77, 2.27, 1.79, 2.59, 2.28, 2.40, exitMat, false, false);
    }
    for (let si = 0; si < 9; si++) {
      const sz1 = 3.60 + si * 0.27;
      addBox(g, 0.20, sz1, 1.56, sz1 + 0.27, 0.0, (si + 1) * 0.175, mats.sillStone);
    }
    // 独立入户北向落地窗与东墙
    addEnclosedFacadeX(g, 2.25, 5.66, 0.00, 0.16, H, mats, { casementSide: 'left', casementW: 0.78 });
    addWallZ(g, 5.68, 0.16, 0.00, 3.09, H, mats.wallExt, mats);

    // 3. 家政间 & 厨房 & 北侧卫浴墙体 (公卫/主卫做真·内凹飘窗，家政间通顶落地大窗，转角平齐咬合)
    addEnclosedFacadeX(g, 5.70, 8.82, 1.48, 1.64, H, mats, { casementSide: 'right', casementW: 0.72 });
    addWallZ(g, 8.84, 0.16, 1.48, 2.92, H, mats.wallExt, mats);
    addWallX(g, 3.00, 0.16, 8.76, 11.90, H, mats.wallExt, mats, [
      { xStart: 9.35, xEnd: 11.45, sillH: 0.85, topH: 2.55, type: 'window' }
    ]);
    addBayWindowNorth(g, 11.90, 13.80, 3.00, 0.58, H, mats);
    addBayWindowNorth(g, 13.80, 16.80, 3.00, 0.58, H, mats);
    addWallZ(g, 16.80, 0.16, 3.10, 4.38, H, mats.wallExt, mats);

    // 4. 户内玄关 (6.8㎡, X:3.30..5.75) & 储藏室八百库 (3.90..5.00) & 外部设备采光井 (3.00..3.90) & 客卫 & 次卧1
    addWallX(g, 3.00, 0.18, 1.77, 5.60, H, mats.wallInt, mats, [{ xStart: 3.65, xEnd: 4.65, sillH: 0.0, topH: 2.25, type: 'portal' }]);
    addSwingDoor180(g, 3.65, 3.00, 0.96, 2.22, 'x', 1, -1, mats, { mat: mats.wallCore });
    addWallX(g, 3.90, 0.14, 1.77, 3.23, H, mats.wallInt, mats);
    addWallX(g, 5.00, 0.14, 1.77, 3.23, H, mats.wallInt, mats);
    addWallZ(g, 3.30, 0.14, 3.09, 6.38, H, mats.wallInt, mats, [
      { zStart: 4.02, zEnd: 4.92, sillH: 0.0, topH: 2.20, type: 'portal' },
      { zStart: 5.25, zEnd: 6.15, sillH: 0.0, topH: 2.20, type: 'portal' }
    ]);
    addSwingDoor180(g, 3.30, 4.02, 0.44, 2.18, 'z', 1, 1, mats, { isStorage800: true, mat: mats.storageDoor });
    addSwingDoor180(g, 3.30, 4.92, 0.44, 2.18, 'z', -1, -1, mats, { isStorage800: true, mat: mats.storageDoor });
    addSwingDoor180(g, 3.30, 5.25, 0.86, 2.18, 'z', 1, -1, mats);

    // 西外墙（客卫西墙与入户连接段）
    addWallZ(g, 0.09, 0.18, 6.30, 9.90, H, mats.wallExt, mats);
    addWallX(g, 6.30, 0.16, 0.18, 1.63, H, mats.wallInt, mats);
    addWallX(g, 6.30, 0.16, 3.37, 4.92, H, mats.wallInt, mats);
    addWallZ(g, 1.70, 0.14, 6.30, 9.90, H, mats.wallInt, mats, [{ zStart: 6.45, zEnd: 7.25, sillH: 0.0, topH: 2.15, type: 'portal' }]);
    addSwingDoor180(g, 1.70, 6.45, 0.78, 2.12, 'z', 1, -1, mats);
    addBayWindowSouth(g, 0.00, 1.77, 9.90, 0.58, H, mats);

    // 次卧1东墙与南向采光面 + 偶数层客厅通往西南露台侧小门 / 奇数层客厅东退转角外墙
    addWallZ(g, 5.00, 0.16, 6.22, isEven ? 9.90 : 10.47, H, mats.wallInt, mats);
    if (isEven) {
      addWallZ(g, 5.00, 0.16, 9.90, livingSouthZ + 0.08, H, mats.wallExt, mats, [
        { zStart: 10.18, zEnd: 11.06, sillH: 0.0, topH: 2.55, type: 'portal' }
      ]);
      addSwingDoor180(g, 5.00, 11.06, 0.88, 2.53, 'z', -1, 1, mats, { glass: true, mat: mats.glass });
      addFullGlassPocketSliders(g, 9.90, 1.77, 4.92, H, 1.77, 3.25, mats);
      addSheerCurtain(g, 1.82, 4.88, 9.75, H, mats);
    } else {
      addWallZ(g, 1.70, 0.14, 9.90, 10.63, H, mats.wallExt, mats);
      addWallZ(g, 5.00, 0.16, 10.47, livingSouthZ + 0.08, H, mats.wallExt, mats);
      addEnclosedFacadeX(g, 1.71, 4.98, 10.47, 10.63, H, mats, { casementSide: 'left', casementW: 0.78 });
      addSheerCurtain(g, 1.85, 4.85, 10.35, H, mats);
    }

    // 家政间南侧极简黑框茶玻三联动移门 (X: 5.76..7.80) + 东段平嵌黑玻双开门冰箱壁龛 (X: 7.80..8.76)
    addFullGlassPocketSliders(g, 3.00, 5.76, 7.80, H, 5.76, 6.70, mats);
    addBox(g, 7.80, 2.28, 7.88, 3.06, 0.0, H, mats.cabinetMat);
    addBox(g, 7.88, 2.26, 8.76, 2.34, 0.0, H, mats.wallInt);
    addBox(g, 7.88, 2.34, 8.76, 3.06, 2.24, H, mats.cabinetMat);

    // 5. 开放式中西双厨 (无转角立柱：西侧 X=8.90 与南侧 Z=6.30 均采用通顶暗装三联动茶玻移门，默认全开停靠北墙与东墙，点击可双向联动封闭至转角汇合)
    addWallZ(g, 11.90, 0.14, 3.08, 6.23, H, mats.wallInt, mats);
    addWallZ(g, 13.80, 0.14, 3.10, 6.23, H, mats.wallInt, mats);
    addWallX(g, 6.30, 0.14, 11.83, 16.72, H, mats.wallInt, mats, [
      { xStart: 12.25, xEnd: 13.05, sillH: 0.0, topH: 2.15, type: 'portal' }
    ]);
    {
      const kx = 8.90, kz = 6.30, leafH = H - 0.045;
      // L型无角柱连续暗装三联动顶轨 (西轨 8.852..8.948 × 3.08..6.348 + 南轨 8.948..11.83 × 6.252..6.348)
      addBox(g, kx - 0.048, 3.08, kx + 0.048, kz + 0.048, leafH, H, mats.frame);
      addBox(g, kx + 0.048, kz - 0.048, 11.83, kz + 0.048, leafH, H, mats.frame);

      const kHits = [];
      // 南侧 3 扇推拉 (沿 X 轴推拉，停靠东端 X: 10.83..11.83，关闭时向西延伸至 8.888)
      const sLeafW = 1.00, sParkX = 11.83 - sLeafW;
      const mkSouthLeaf = (lz, withHandle) => {
        const lg = new THREE.Group();
        const gl = addBox(lg, sParkX, lz - 0.008, sParkX + sLeafW, lz + 0.008, 0.03, leafH, mats.smokedGlass, false, false);
        addBox(lg, sParkX, lz - 0.012, sParkX + sLeafW, lz + 0.012, 0.01, 0.035, mats.frame);
        addBox(lg, sParkX, lz - 0.012, sParkX + sLeafW, lz + 0.012, leafH - 0.025, leafH, mats.frame);
        const fL = addBox(lg, sParkX, lz - 0.012, sParkX + 0.028, lz + 0.012, 0.035, leafH - 0.025, mats.frame);
        const fR = addBox(lg, sParkX + sLeafW - 0.028, lz - 0.012, sParkX + sLeafW, lz + 0.012, 0.035, leafH - 0.025, mats.frame);
        kHits.push(gl, fL, fR);
        if (withHandle) {
          const hd = addBox(lg, sParkX + 0.02, lz + 0.012, sParkX + 0.04, lz + 0.026, 0.96, 1.34, mats.frame);
          kHits.push(hd);
        }
        g.add(lg);
        return lg;
      };
      const ks1 = mkSouthLeaf(kz + 0.026, true);
      const ks2 = mkSouthLeaf(kz, false);
      const ks3 = mkSouthLeaf(kz - 0.026, false);
      const sSpan = sParkX - 8.888;

      // 西侧 3 扇推拉 (沿 Z 轴推拉，停靠北墙端 Z: 3.08..4.19，关闭时向南延伸至转角 6.338 与南侧严密扣合)
      const wLeafD = 1.11, wParkZ = 3.08;
      const mkWestLeaf = (lx, withHandle) => {
        const lg = new THREE.Group();
        const gl = addBox(lg, lx - 0.008, wParkZ, lx + 0.008, wParkZ + wLeafD, 0.03, leafH, mats.smokedGlass, false, false);
        addBox(lg, lx - 0.012, wParkZ, lx + 0.012, wParkZ + wLeafD, 0.01, 0.035, mats.frame);
        addBox(lg, lx - 0.012, wParkZ, lx + 0.012, wParkZ + wLeafD, leafH - 0.025, leafH, mats.frame);
        const fN = addBox(lg, lx - 0.012, wParkZ, lx + 0.012, wParkZ + 0.028, 0.035, leafH - 0.025, mats.frame);
        const fS = addBox(lg, lx - 0.012, wParkZ + wLeafD - 0.028, lx + 0.012, wParkZ + wLeafD, 0.035, leafH - 0.025, mats.frame);
        kHits.push(gl, fN, fS);
        if (withHandle) {
          const hd = addBox(lg, lx - 0.026, wParkZ + wLeafD - 0.04, lx - 0.012, wParkZ + wLeafD - 0.02, 0.96, 1.34, mats.frame);
          kHits.push(hd);
        }
        g.add(lg);
        return lg;
      };
      const kw1 = mkWestLeaf(kx + 0.026, false);
      const kw2 = mkWestLeaf(kx, false);
      const kw3 = mkWestLeaf(kx - 0.026, true);
      const wSpan = (kz + 0.038) - (wParkZ + wLeafD);

      registerDoor(kHits, {
        isOpen: true,
        update: (t) => {
          ks3.position.x = 0;
          ks2.position.x = -0.04 * t - (sSpan * 0.50) * (1 - t);
          ks1.position.x = -0.08 * t - sSpan * (1 - t);
          kw1.position.z = 0;
          kw2.position.z = 0.04 * t + (wSpan * 0.50) * (1 - t);
          kw3.position.z = 0.08 * t + wSpan * (1 - t);
        }
      });
    }
    addSwingDoor180(g, 12.25, 6.30, 0.78, 2.12, 'x', 1, 1, mats);

    // 6. 5.8m 大横厅南向巨幕玻璃与双层纱帘
    addEnclosedFacadeX(g, 5.02, 10.78, livingSouthZ - 0.08, livingSouthZ + 0.08, H, mats);
    addSheerCurtain(g, 5.10, 10.70, livingSouthZ - 0.22, H, mats);

    // 7. 次卧2 / 次卧3 / 主卧墙体与南向开窗 + 奇数层客厅通往南中露台侧小门
    addWallZ(g, 10.80, 0.16, 7.57, isEven ? 11.48 : b2SouthZ, H, mats.wallInt, mats);
    if (!isEven) {
      addWallZ(g, 10.80, 0.16, 9.90, livingSouthZ + 0.08, H, mats.wallExt, mats, [
        { zStart: 10.22, zEnd: 11.06, sillH: 0.0, topH: 2.55, type: 'portal' }
      ]);
      addSwingDoor180(g, 10.80, 11.06, 0.84, 2.53, 'z', -1, -1, mats, { glass: true, mat: mats.glass });
    }
    addWallZ(g, 13.80, 0.14, 7.57, isEven ? 11.02 : 9.98, H, mats.wallInt, mats);
    if (isEven) {
      addWallZ(g, 13.80, 0.14, 11.02, 11.48, H, mats.wallExt, mats);
    }
    addWallX(g, 7.50, 0.14, 10.72, 16.72, H, mats.wallInt, mats, [
      { xStart: 11.05, xEnd: 11.90, sillH: 0.0, topH: 2.15, type: 'portal' },
      { xStart: 15.65, xEnd: 16.50, sillH: 0.0, topH: 2.15, type: 'portal' }
    ]);
    addSwingDoor180(g, 11.05, 7.50, 0.82, 2.12, 'x', 1, -1, mats);
    addSwingDoor180(g, 16.50, 7.50, 0.82, 2.12, 'x', -1, 1, mats);

    if (isEven) {
      addEnclosedFacadeX(g, 10.82, 13.79, b2SouthZ - 0.08, b2SouthZ + 0.08, H, mats, { casementSide: 'left', casementW: 0.76 });
      addEnclosedFacadeX(g, 13.81, 16.78, b3SouthZ - 0.08, b3SouthZ + 0.08, H, mats, { casementSide: 'left', casementW: 0.78 });
      addSheerCurtain(g, 10.90, 13.70, b2SouthZ - 0.22, H, mats);
      addSheerCurtain(g, 13.90, 16.70, b3SouthZ - 0.22, H, mats);
    } else {
      addFullGlassPocketSliders(g, 9.90, 10.88, 13.73, H, 10.88, 12.20, mats);
      addEnclosedFacadeX(g, 13.81, 16.78, b3SouthZ - 0.08, b3SouthZ + 0.08, H, mats, { casementSide: 'left', casementW: 0.78 });
      addSheerCurtain(g, 10.90, 16.70, 9.72, H, mats);
    }

    // 主卧北入口墙 & 主卧直通主卫门 (X=16.80) & 东侧床头实墙 & L 型圆弧全景落地窗 (全角平齐咬合)
    addWallZ(g, 16.80, 0.16, 4.38, b3SouthZ, H, mats.wallInt, mats, [
      { zStart: 5.15, zEnd: 6.02, sillH: 0.0, topH: 2.15, type: 'portal' },
      { zStart: 6.45, zEnd: 7.38, sillH: 0.0, topH: 2.20, type: 'portal' }
    ]);
    addWallZ(g, 16.80, 0.16, b3SouthZ, 11.48, H, mats.wallExt, mats);
    addSwingDoor180(g, 16.80, 6.02, 0.83, 2.12, 'z', -1, 1, mats);
    addSwingDoor180(g, 16.80, 7.38, 0.88, 2.18, 'z', -1, -1, mats);
    addEnclosedFacadeX(g, 16.82, 18.88, 4.22, 4.38, H, mats, { casementSide: 'left', casementW: 0.72 });
    addWallZ(g, 18.90, 0.16, 4.22, 5.68, H, mats.wallExt, mats);
    addWallX(g, 5.60, 0.16, 18.98, 20.88, H, mats.wallExt, mats);
    addWallZ(g, 20.80, 0.16, 5.68, 8.35, H, mats.wallExt, mats); // 东侧床头实墙
    addMasterCornerBay(g, H, mats);
    addSheerCurtain(g, 16.90, 20.00, 11.18, H, mats);

    return g;
  }

  function buildBalcony180(mats, floorType = STATE.floorType) {
    const g = new THREE.Group();
    if (floorType === 'even') {
      const hideCenterSideRail = STATE.showEast && STATE.showWest;
      addCurvedTerrace180(g, 0.0, 5.00, 9.90, 12.80, 'sw', mats, {
        zStartRight: 11.40,
        hideCenterSideRail
      });
    } else {
      addCurvedTerrace180(g, 10.80, 16.80, 9.90, 12.30, 'center', mats, {
        zStartLeft: 11.30,
        zStartRight: 11.40
      });
    }
    return g;
  }

  function buildFurniture180(mats, floorType = STATE.floorType) {
    const g = new THREE.Group();
    const isEven = floorType === 'even';
    const darkGlassMat = mats.dividerFrame || mats.frame;
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.78 });

    // 精装卫生间共用组件：一字滑门玻璃淋浴房 / 实体智能陶瓷马桶 / 悬浮岩板镜柜台盆
    const addShower180 = (x1, x2, zLine, zWetWall, showerSideX) => {
      const mid = (x1 + x2) / 2;
      addBox(g, x1, zLine - 0.03, x2, zLine + 0.03, 0.015, 0.06, mats.sillStone);
      addBox(g, x1, zLine - 0.025, x2, zLine + 0.025, 2.08, 2.13, mats.frame);
      addBox(g, x1, zLine - 0.02, x1 + 0.03, zLine + 0.02, 0.06, 2.08, mats.frame);
      addBox(g, x2 - 0.03, zLine - 0.02, x2, zLine + 0.02, 0.06, 2.08, mats.frame);
      const fg = addBox(g, x1 + 0.03, zLine - 0.018, mid + 0.02, zLine - 0.004, 0.06, 2.08, mats.glass, false, false);
      const fm = addBox(g, mid + 0.005, zLine - 0.02, mid + 0.03, zLine, 0.06, 2.08, mats.frame);
      const sGrp = new THREE.Group();
      const sg = addBox(sGrp, mid - 0.02, zLine + 0.006, x2 - 0.03, zLine + 0.022, 0.06, 2.08, mats.glass, false, false);
      const sfL = addBox(sGrp, mid - 0.02, zLine + 0.004, mid + 0.005, zLine + 0.024, 0.06, 2.08, mats.frame);
      const sfR = addBox(sGrp, x2 - 0.055, zLine + 0.004, x2 - 0.03, zLine + 0.024, 0.06, 2.08, mats.frame);
      const sh = addBox(sGrp, x2 - 0.08, zLine + 0.022, x2 - 0.055, zLine + 0.042, 0.90, 1.32, mats.frame);
      g.add(sGrp);
      const slideDist = Math.max(0.22, (x2 - mid) * 0.72);
      registerDoor([sg, sfL, sfR, sh, fg, fm], { isOpen: false, update: (t) => { sGrp.position.x = -slideDist * t; } });
      const headX = showerSideX < mid ? showerSideX + 0.16 : showerSideX - 0.16;
      addBox(g, showerSideX - 0.02, zWetWall - 0.02, showerSideX + 0.02, zWetWall + 0.02, 0.95, 2.05, mats.frame);
      addBox(g, Math.min(showerSideX, headX), zWetWall - 0.02, Math.max(showerSideX, headX), zWetWall + 0.02, 2.02, 2.05, mats.frame);
      addBox(g, headX - 0.10, zWetWall - 0.10, headX + 0.10, zWetWall + 0.10, 1.98, 2.02, mats.furnitureAccent);
    };

    const addToilet180 = (cx, cz, faceXDir, customRotY = null) => {
      const tg = new THREE.Group();
      tg.position.set(px(cx), 0.015, pz(cz));
      tg.rotation.y = customRotY !== null ? customRotY : (faceXDir < 0 ? Math.PI : 0);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.125, 0.34, 22), mats.ceramic);
      ped.scale.set(1.38, 1.0, 0.94); ped.position.set(0.03, 0.17, 0);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.155, 0.09, 22), mats.ceramic);
      bowl.scale.set(1.26, 1.0, 0.96); bowl.position.set(0.04, 0.365, 0);
      const well = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.10, 0.02, 18), mats.glass);
      well.scale.set(1.22, 1.0, 0.88); well.position.set(0.05, 0.405, 0);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.032, 22), mats.ceramic);
      lid.scale.set(1.24, 1.0, 0.94); lid.position.set(0.04, 0.425, 0);
      const tank = makeBevelBox(0.18, 0.62, 0.37, 0.035, mats.ceramic);
      tank.position.set(-0.21, 0.43, 0);
      const flushBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.015, 14), mats.champagneGold);
      flushBtn.position.set(-0.21, 0.745, 0);
      tg.add(ped, bowl, well, lid, tank, flushBtn);
      g.add(tg);
    };

    const addBathVanity180 = (cx, cz, depthX, widthZ, faceXDir, doubleSink = false) => {
      const vg = new THREE.Group();
      vg.position.set(px(cx), 0.015, pz(cz));
      vg.rotation.y = faceXDir < 0 ? Math.PI : 0;
      const cab = makeBevelBox(depthX - 0.04, 0.50, widthZ - 0.02, 0.02, mats.furnitureMain);
      cab.position.set(0, 0.50, 0);
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.014, widthZ - 0.04), mats.champagneGold);
      seam.position.set((depthX - 0.04) / 2 + 0.002, 0.50, 0);
      const glow = new THREE.Mesh(new THREE.BoxGeometry(depthX * 0.55, 0.018, widthZ - 0.10), mats.warmGlow);
      glow.position.set(-0.04, 0.24, 0);
      const slabTop = makeBevelBox(depthX, 0.045, widthZ, 0.014, mats.rockSlab || mats.sillStone);
      slabTop.position.set(0.01, 0.775, 0);
      vg.add(cab, seam, glow, slabTop);
      const sinkOffsets = doubleSink ? [-widthZ * 0.24, widthZ * 0.24] : [0];
      sinkOffsets.forEach(so => {
        const rim = makeBevelBox(0.34, 0.025, 0.48, 0.03, mats.ceramic);
        rim.position.set(0.02, 0.798, so);
        const basin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.015, 0.42), mats.sillStone);
        basin.position.set(0.02, 0.808, so);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.020, 0.18, 12), mats.champagneGold);
        stem.position.set(-depthX / 2 + 0.10, 0.89, so);
        const spout = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.022), mats.champagneGold);
        spout.position.set(-depthX / 2 + 0.15, 0.97, so);
        vg.add(rim, basin, stem, spout);
      });
      const mCab = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.84, widthZ - 0.04), mats.furnitureWood);
      mCab.position.set(-depthX / 2 + 0.075, 1.48, 0);
      const mHalo = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.88, widthZ), mats.warmGlow);
      mHalo.position.set(-depthX / 2 + 0.018, 1.48, 0);
      const mGlass = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.68, widthZ - 0.06), mats.smokedGlass);
      mGlass.position.set(-depthX / 2 + 0.145, 1.56, 0);
      const mTrim = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, widthZ - 0.05), mats.champagneGold);
      mTrim.position.set(-depthX / 2 + 0.145, 1.21, 0);
      vg.add(mCab, mHalo, mGlass, mTrim);
      g.add(vg);
    };

    // 玄关高定悬空柜 + 换鞋卡座 + 八百库层板 + 家政间叠放洗烘与洗衣台
    addBox(g, 3.45, 5.76, 4.95, 6.20, 0.14, 2.48, mats.cabinetMat);
    addBox(g, 4.22, 5.74, 4.95, 6.18, 0.40, 0.44, mats.furnitureWood); // 嵌入式换鞋凳台面
    addBox(g, 4.26, 5.76, 4.91, 6.16, 1.46, 1.48, mats.warmGlow, false, false);
    addBox(g, 3.48, 5.78, 4.92, 6.18, 0.11, 0.135, mats.warmGlow, false, false);
    addFramedArt(g, 5.58, 1.60, 1.55, 0.72, 0.92, -Math.PI / 2, 'warmAbstract', mats);
    // 八百库 6 层金属层板 + 内部灯带 (Z: 3.98..4.94)
    addBox(g, 1.80, 3.98, 2.38, 4.94, 0.04, 2.42, mats.cabinetMat);
    addBox(g, 2.34, 4.02, 2.39, 4.90, 0.08, 2.38, mats.warmGlow, false, false);
    [0.44, 0.86, 1.28, 1.70, 2.12].forEach(sy => addBox(g, 1.82, 4.00, 2.39, 4.92, sy, sy + 0.02, mats.furnitureWood));
    // 家政间洗烘双叠木饰面高柜 + 洗衣池柜 + 紧邻开放厨房的平嵌黑玻双开门冰箱
    addBox(g, 5.84, 1.68, 6.62, 2.34, 0.02, 2.52, mats.furnitureWood);
    addBox(g, 5.90, 1.72, 6.56, 2.35, 0.04, 1.78, mats.ceramic);
    [0.48, 1.34].forEach(dy => {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 18), darkGlassMat);
      drum.rotation.x = Math.PI / 2;
      drum.position.set(px(6.23), dy, pz(2.36));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.014, 10, 20), steelMat);
      ring.position.set(px(6.23), dy, pz(2.37));
      g.add(drum, ring);
    });
    addBox(g, 6.66, 1.68, 7.74, 2.32, 0.02, 0.86, mats.cabinetMat);
    addBox(g, 6.66, 1.68, 7.74, 2.32, 0.86, 0.90, mats.rockSlab);
    addBox(g, 6.66, 1.68, 7.74, 2.18, 1.72, 2.52, mats.furnitureWood);
    addBox(g, 6.86, 1.80, 7.54, 2.22, 0.895, 0.906, darkGlassMat);
    addBox(g, 7.18, 1.74, 7.22, 1.78, 0.90, 1.12, steelMat);
    // 嵌入式零嵌黑晶双开门冰箱 (X: 7.88..8.74, Z: 2.34..3.05，正面朝南面向餐厅与开放式厨房)
    addBox(g, 7.88, 2.34, 8.74, 3.04, 0.02, 2.22, darkGlassMat);
    addBox(g, 8.30, 3.035, 8.32, 3.05, 0.04, 2.20, mats.champagneGold);
    addBox(g, 7.88, 3.035, 8.74, 3.048, 1.48, 1.50, mats.frame);

    // 10.5㎡ 开放式豪华中西双厨 (北侧洗涤备餐窗台让出 X=8.97 以利西向三联动移门停靠 + 东侧通顶吊柜与中厨烹饪区 + 弧形圆角奶白岩板中岛台)
    addBox(g, 8.97, 3.08, 11.82, 3.68, 0.02, 0.10, mats.frame);
    addBox(g, 8.97, 3.08, 11.82, 3.68, 0.10, 0.86, mats.cabinetMat);
    addBox(g, 8.97, 3.08, 11.82, 3.68, 0.86, 0.90, mats.rockSlab);
    addBox(g, 9.55, 3.16, 10.35, 3.60, 0.896, 0.908, darkGlassMat); // 纳米大单槽
    const kBase = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.03, 12), steelMat);
    kBase.position.set(px(9.95), 0.915, pz(3.14));
    const kCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(px(9.95), 0.92, pz(3.14)),
      new THREE.Vector3(px(9.95), 1.14, pz(3.14)),
      new THREE.Vector3(px(9.95), 1.22, pz(3.25)),
      new THREE.Vector3(px(9.95), 1.14, pz(3.33))
    ]);
    g.add(kBase, new THREE.Mesh(new THREE.TubeGeometry(kCurve, 14, 0.011, 10, false), steelMat));
    // 北窗西端装饰花艺摆件
    const kVase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 0.24, 16), mats.ceramic);
    kVase.position.set(px(9.15), 1.02, pz(3.40));
    const kBloom = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), mats.fabricWarm);
    kBloom.scale.set(1.0, 0.72, 1.0);
    kBloom.position.set(px(9.15), 1.21, pz(3.40));
    g.add(kVase, kBloom);
    placeRealFurniture(g, './models/espresso_machine/espresso_machine.glb', {
      x: 10.85, z: 3.38, y: 0.90, targetW: 0.30, targetD: 0.34, targetH: 0.36, rotY: 0,
      tintHex: 0xffffff, liftEmissive: 0x3b2f23, liftIntensity: 0.16, collidable: false
    });
    // 东侧烹饪主台面 + 岩板背墙 + 灶具锅具 + 超薄黑玻烟机 + 整排通高香槟木色吊柜与暖光灯带 + 嵌入式洗碗机
    addBox(g, 11.18, 3.68, 11.82, 6.21, 0.02, 0.10, mats.frame);
    addBox(g, 11.18, 3.68, 11.82, 6.21, 0.10, 0.86, mats.cabinetMat);
    addBox(g, 11.18, 3.68, 11.82, 6.21, 0.86, 0.90, mats.rockSlab);
    addBox(g, 11.79, 3.68, 11.82, 6.21, 0.90, 1.66, mats.rockSlab);
    addBox(g, 11.24, 4.22, 11.72, 5.04, 0.896, 0.916, darkGlassMat); // 燃气灶
    [4.44, 4.82].forEach((bz, bi) => {
      const grate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.018, 16), mats.frame);
      grate.position.set(px(11.48), 0.925, pz(bz));
      const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.022, 14), mats.champagneGold);
      burner.position.set(px(11.48), 0.927, pz(bz));
      g.add(grate, burner);
      if (bi === 0) {
        const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.105, 0.052, 18), darkGlassMat);
        pan.position.set(px(11.48), 0.96, pz(bz));
        g.add(pan);
      }
    });
    addBox(g, 11.30, 4.20, 11.82, 5.06, 1.54, 1.66, darkGlassMat); // 超薄吸油烟机机头
    addBox(g, 11.38, 3.68, 11.82, 6.21, 1.66, 2.52, mats.cabinetMat); // 整面齐平吊柜
    addBox(g, 11.38, 3.68, 11.82, 6.21, 2.52, 2.66, mats.wallInt); // 上方封板收口
    [4.20, 5.06, 5.64].forEach(sz => addBox(g, 11.37, sz - 0.008, 11.39, sz + 0.008, 1.67, 2.51, mats.frame)); // 吊柜分格线
    addBox(g, 11.40, 3.72, 11.44, 6.18, 1.645, 1.66, mats.warmGlow, false, false); // 吊柜底面洗墙灯带
    addBox(g, 11.16, 5.24, 11.18, 5.88, 0.105, 0.84, darkGlassMat); // 嵌入式黑玻洗碗机

    // 开放式厨房核心：奶白弧形圆角岩板中岛台 (X: 9.22..10.07, Z: 4.46..5.58)
    {
      const ix1 = 9.22, ix2 = 10.07, iz1 = 4.46, iz2 = 5.58, ir = 0.15;
      const makeIslandShape = (x1, x2, z1, z2, r) => {
        const s = new THREE.Shape();
        s.moveTo(px(x1 + r), pz(z1));
        s.lineTo(px(x2 - r), pz(z1));
        s.quadraticCurveTo(px(x2), pz(z1), px(x2), pz(z1 + r));
        s.lineTo(px(x2), pz(z2 - r));
        s.quadraticCurveTo(px(x2), pz(z2), px(x2 - r), pz(z2));
        s.lineTo(px(x1 + r), pz(z2));
        s.quadraticCurveTo(px(x1), pz(z2), px(x1), pz(z2 - r));
        s.lineTo(px(x1), pz(z1 + r));
        s.quadraticCurveTo(px(x1), pz(z1), px(x1 + r), pz(z1));
        s.closePath();
        return s;
      };
      const extrudeIsland = (shape, yBot, h, mat) => {
        const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 14 });
        geo.rotateX(Math.PI / 2);
        const m = new THREE.Mesh(geo, mat);
        m.position.y = yBot + h;
        m.castShadow = true;
        m.receiveShadow = true;
        g.add(m);
        return m;
      };
      extrudeIsland(makeIslandShape(ix1 + 0.04, ix2 - 0.04, iz1 + 0.04, iz2 - 0.04, ir - 0.03), 0.0, 0.09, mats.frame);
      addBox(g, ix1 + 0.035, iz1 + 0.18, ix1 + 0.05, iz2 - 0.18, 0.025, 0.045, mats.warmGlow, false, false);
      extrudeIsland(makeIslandShape(ix1, ix2, iz1, iz2, ir), 0.09, 0.76, mats.furnitureMain);
      extrudeIsland(makeIslandShape(ix1 - 0.01, ix2 + 0.01, iz1 - 0.01, iz2 + 0.01, ir + 0.01), 0.85, 0.05, mats.rockSlab);
      // 岛台面向厨房操作侧抽屉分割线
      [4.82, 5.20].forEach(dz => addBox(g, ix2 - 0.004, dz - 0.008, ix2 + 0.005, dz + 0.008, 0.12, 0.82, mats.frame));
      [0.36, 0.60].forEach(dy => addBox(g, ix2 - 0.004, iz1 + 0.16, ix2 + 0.005, iz2 - 0.16, dy, dy + 0.012, mats.frame));
      // 岛台内置迷你吧台水盆与极简龙头 + 托盘摆件
      addBox(g, 9.64, 4.78, 9.94, 5.16, 0.896, 0.906, darkGlassMat);
      const ibFaucet = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.20, 12), mats.frame);
      ibFaucet.position.set(px(9.96), 1.00, pz(4.97));
      const ibSpout = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.016, 0.016), mats.frame);
      ibSpout.position.set(px(9.91), 1.09, pz(4.97));
      const ibTray = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.014, 18), mats.champagneGold);
      ibTray.position.set(px(9.48), 0.907, pz(5.22));
      g.add(ibFaucet, ibSpout, ibTray);
    }

    // 50.2㎡ 5.8m大横厅客餐厅：8人圆桌与双环水晶吊灯 + 悬浮岩板电视柜 + 沙发背墙护墙挂画
    addModernDiningSet(g, 7.25, 4.85, mats);
    const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.022, 10, 32), mats.champagneGold);
    ringOuter.rotation.x = Math.PI / 2 - 0.14;
    ringOuter.position.set(px(7.25), 2.46, pz(4.85));
    const ringInner = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.018, 10, 28), mats.champagneGold);
    ringInner.rotation.x = Math.PI / 2 + 0.16;
    ringInner.position.set(px(7.25), 2.36, pz(4.85));
    const ringGlow1 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.011, 8, 32), mats.warmGlow);
    ringGlow1.rotation.x = Math.PI / 2 - 0.14;
    ringGlow1.position.set(px(7.25), 2.445, pz(4.85));
    const ringGlow2 = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.010, 8, 28), mats.warmGlow);
    ringGlow2.rotation.x = Math.PI / 2 + 0.16;
    ringGlow2.position.set(px(7.25), 2.345, pz(4.85));
    g.add(ringOuter, ringInner, ringGlow1, ringGlow2);

    addBox(g, 5.90, 7.10, 10.00, 10.45, 0.01, 0.025, mats.rugWarm, false, true);
    // 岩板悬浮电视背景墙 + 悬浮胡桃木电视地柜 + 极窄边框巨幕电视 (严格齐平 X=10.72 内墙，不超出 Z=7.43 过道口与奇数层 Z=9.90 边界)
    addBox(g, 10.67, 7.45, 10.72, 9.88, 0.34, 2.58, mats.rockSlab);
    addBox(g, 10.68, 7.43, 10.71, 7.45, 0.36, 2.56, mats.warmGlow, false, false);
    addBox(g, 10.68, 9.88, 10.71, 9.90, 0.36, 2.56, mats.warmGlow, false, false);
    addBox(g, 10.32, 7.45, 10.72, 9.88, 0.16, 0.34, mats.furnitureWood);
    addBox(g, 10.36, 7.50, 10.66, 9.84, 0.14, 0.16, mats.warmGlow, false, false);
    addBox(g, 10.62, 7.72, 10.67, 9.62, 0.88, 1.96, mats.dividerFrame);
    // 西墙沙发背景半高护墙木饰面 + 双联艺术挂画
    addBox(g, 5.08, 6.85, 5.14, 10.15, 0.02, 2.55, mats.furnitureMain);
    addFramedArt(g, 5.16, 1.68, 8.15, 0.82, 1.05, Math.PI / 2, 'warm', mats);
    addFramedArt(g, 5.16, 1.68, 9.20, 0.82, 1.05, Math.PI / 2, 'warmAbstract', mats);
    placeRealFurniture(g, './models/glam_velvet_sofa/glam_velvet_sofa.glb', {
      x: 6.45, z: 8.70, y: 0.025, targetW: 1.05, targetD: 3.00, targetH: 0.85,
      rotY: Math.PI / 2, materialOverrides: SOFA_CREAM_OVERRIDES
    });
    const tableGroup = new THREE.Group();
    const teaTop = makeBevelBox(1.05, 0.05, 1.65, 0.03, mats.rockSlab);
    teaTop.position.set(px(8.25), 0.38, pz(8.70));
    tableGroup.add(teaTop);
    const teaBase = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.35, 1.10), mats.furnitureAccent);
    teaBase.position.set(px(8.25), 0.18, pz(8.70));
    tableGroup.add(teaBase);
    g.add(tableGroup);
    placeRealFurniture(g, './models/sheen_chair/sheen_chair.glb', {
      x: 7.55, z: 6.95, y: 0.025, targetW: 0.82, targetD: 0.82, targetH: 0.80,
      rotY: -0.35, materialOverrides: CHAIR_OATMEAL_OVERRIDES
    });

    // 三大卧室 + 精装三卫 (确保奇数层 2.4m 进深次卧床不穿窗)
    // 1) 次卧1
    addBox(g, 2.55, 7.05, 4.75, 9.65, 0.01, 0.025, mats.rugWarm, false, true);
    addGlassWardrobe(g, 1.78, 7.45, 2.32, 9.50, 2.75, '+x', mats);
    addModernBed(g, 3.90, 8.35, 1.50, 2.00, -Math.PI / 2, mats);
    addBox(g, 4.50, 7.18, 4.88, 7.56, 0.02, 0.48, mats.furnitureWood);
    addBox(g, 4.50, 9.14, 4.88, 9.52, 0.02, 0.48, mats.furnitureWood);
    addBedsideLamp(g, 4.68, 7.36, 0.48, mats);
    addBedsideLamp(g, 4.68, 9.34, 0.48, mats);
    addFramedArt(g, 4.88, 1.68, 8.35, 0.90, 0.68, -Math.PI / 2, 'botanical', mats);
    if (!isEven) {
      addModernDesk(g, 3.05, 9.95, 1.15, 0.50, Math.PI, mats);
      addHermanMillerAeron(g, 3.05, 9.42, 0, mats);
    }

    // 2) 次卧2 & 次卧3
    if (isEven) {
      addBox(g, 11.10, 7.80, 13.00, 10.10, 0.01, 0.025, mats.rugWarm, false, true);
      addModernBed(g, 12.05, 8.85, 1.50, 2.00, 0, mats);
      addBox(g, 10.90, 7.88, 11.28, 8.28, 0.02, 0.48, mats.furnitureWood);
      addBedsideLamp(g, 11.09, 8.08, 0.48, mats);
      addGlassWardrobe(g, 13.18, 7.62, 13.72, 9.45, 2.75, '-x', mats);
      addFramedArt(g, 12.05, 1.68, 7.60, 0.90, 0.66, 0, 'warmAbstract', mats);
      addModernDesk(g, 13.15, 10.42, 1.15, 0.52, -Math.PI / 2, mats);
      addHermanMillerAeron(g, 12.55, 10.42, Math.PI / 2, mats);

      addBox(g, 14.55, 7.80, 16.50, 9.95, 0.01, 0.025, mats.rugWarm, false, true);
      addModernBed(g, 15.55, 8.82, 1.50, 2.00, 0, mats);
      addBox(g, 16.32, 7.88, 16.70, 8.28, 0.02, 0.48, mats.furnitureWood);
      addBedsideLamp(g, 16.51, 8.08, 0.48, mats);
      addGlassWardrobe(g, 13.88, 7.62, 14.44, 9.42, 2.75, '+x', mats);
      addFramedArt(g, 15.55, 1.68, 7.60, 0.90, 0.66, 0, 'warm', mats);
      addModernDesk(g, 14.45, 10.30, 1.10, 0.50, Math.PI / 2, mats);
      addHermanMillerAeron(g, 15.05, 10.30, -Math.PI / 2, mats);
    } else {
      addBox(g, 11.65, 7.65, 13.68, 9.35, 0.01, 0.025, mats.rugWarm, false, true);
      addModernBed(g, 12.70, 8.38, 1.35, 1.96, -Math.PI / 2, mats);
      addBox(g, 13.30, 9.10, 13.68, 9.50, 0.02, 0.48, mats.furnitureWood);
      addBedsideLamp(g, 13.49, 9.30, 0.48, mats);
      addFramedArt(g, 13.68, 1.65, 8.38, 0.85, 0.62, -Math.PI / 2, 'warmAbstract', mats);
      addModernDesk(g, 11.18, 8.75, 0.96, 0.48, Math.PI / 2, mats);

      addBox(g, 14.60, 7.65, 16.65, 9.35, 0.01, 0.025, mats.rugWarm, false, true);
      addModernBed(g, 15.65, 8.40, 1.38, 1.98, -Math.PI / 2, mats);
      addBox(g, 16.30, 9.12, 16.68, 9.52, 0.02, 0.48, mats.furnitureWood);
      addBedsideLamp(g, 16.49, 9.32, 0.48, mats);
      addGlassWardrobe(g, 13.88, 7.62, 14.42, 9.32, 2.75, '+x', mats);
      addFramedArt(g, 16.68, 1.65, 8.40, 0.85, 0.62, -Math.PI / 2, 'warm', mats);
    }

    // 3) 主卧 18.6㎡ (实墙床头 + 贴墙梳妆台 + L型圆弧转角休闲单椅/落地灯 + 双通顶茶玻衣帽间)
    addBox(g, 17.70, 5.75, 20.48, 8.60, 0.01, 0.025, mats.rugWarm, false, true);
    addModernBed(g, 19.60, 6.95, 2.00, 2.15, -Math.PI / 2, mats);
    addBox(g, 20.22, 5.62, 20.66, 5.98, 0.02, 0.48, mats.furnitureWood);
    addBox(g, 20.22, 7.92, 20.66, 8.28, 0.02, 0.48, mats.furnitureWood);
    addBedsideLamp(g, 20.42, 5.78, 0.48, mats);
    addBedsideLamp(g, 20.42, 8.10, 0.48, mats);
    addGlassWardrobe(g, 16.92, 7.65, 17.48, 9.95, 2.75, '+x', mats);
    {
      // 梳妆台紧贴主卧东侧衣帽区实墙 (X=18.82) 朝西摆放
      const vGrp = new THREE.Group();
      vGrp.position.set(px(18.58), 0, pz(4.95));
      vGrp.rotation.y = Math.PI;
      const vSlab = makeBevelBox(0.44, 0.026, 0.96, 0.012, mats.sillStone);
      vSlab.position.set(0, 0.745, 0);
      const vBody = makeBevelBox(0.40, 0.13, 0.92, 0.012, mats.furnitureMain);
      vBody.position.set(-0.01, 0.658, 0);
      const vMirror = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 24), mats.smokedGlass);
      vMirror.rotation.z = Math.PI / 2; vMirror.position.set(-0.19, 1.18, 0);
      const vHalo = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.012, 24), mats.warmGlow);
      vHalo.rotation.z = Math.PI / 2; vHalo.position.set(-0.205, 1.18, 0);
      const vStool = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.42, 18), mats.fabricWarm);
      vStool.position.set(0.34, 0.21, 0);
      vGrp.add(vSlab, vBody, vMirror, vHalo, vStool);
      g.add(vGrp);
    }
    addFramedArt(g, 20.66, 1.65, 6.95, 1.10, 0.78, -Math.PI / 2, 'warm', mats);
    placeRealFurniture(g, './models/sheen_chair/sheen_chair.glb', {
      x: 19.88, z: 10.02, y: 0.02, targetW: 0.80, targetD: 0.80, targetH: 0.78,
      rotY: -Math.PI * 0.78, materialOverrides: CHAIR_OATMEAL_OVERRIDES
    });
    // 转角极简落地灯
    {
      const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.55, 12), mats.champagneSilver);
      lampPole.position.set(px(20.42), 0.78, pz(10.42));
      const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 16), mats.frame);
      lampBase.position.set(px(20.42), 0.015, pz(10.42));
      const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.28, 18), mats.furnitureMain);
      lampShade.position.set(px(20.42), 1.52, pz(10.42));
      g.add(lampPole, lampBase, lampShade);
    }

    // 4) 精装三卫 (主卫双台盆+独立浴缸+淋浴房+智能马桶 / 公卫淋浴房+台盆+马桶 / 次卫淋浴房+台盆+马桶)
    addShower180(13.88, 15.08, 4.35, 3.12, 13.98);
    // 主卫独立椭圆形浴缸 + 落地金龙头
    {
      const tubGrp = new THREE.Group();
      tubGrp.position.set(px(15.96), 0.02, pz(3.62));
      const tubOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.36, 0.56, 24), mats.ceramic);
      tubOuter.scale.set(1.52, 1.0, 0.92); tubOuter.position.y = 0.28;
      const tubWater = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.02, 22), mats.glass);
      tubWater.scale.set(1.48, 1.0, 0.86); tubWater.position.y = 0.545;
      const fillerStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.78, 12), mats.champagneGold);
      fillerStem.position.set(0.62, 0.39, -0.36);
      const fillerSpout = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.025, 0.028), mats.champagneGold);
      fillerSpout.position.set(0.54, 0.77, -0.30);
      tubGrp.add(tubOuter, tubWater, fillerStem, fillerSpout);
      g.add(tubGrp);
    }
    addBathVanity180(14.12, 5.35, 0.52, 1.60, 1, true);
    addToilet180(15.20, 5.95, 1, Math.PI / 2);

    // 公卫
    addShower180(11.98, 13.72, 4.30, 3.12, 12.10);
    addBathVanity180(13.45, 5.20, 0.50, 0.96, -1, false);
    addToilet180(12.26, 4.92, 1);

    // 次卫（北端门向西推入，由北向南依次布置台盆、马桶与南侧淋浴房）
    addBathVanity180(0.45, 7.80, 0.50, 0.88, 1, false);
    addToilet180(0.48, 8.50, 1);
    addShower180(0.18, 1.60, 8.95, 9.45, 0.22);

    // 露台户外软装与花箱
    const txMid = isEven ? 2.50 : 13.80;
    const tzMid = isEven ? 11.45 : 11.15;
    placeRealFurniture(g, './models/pour_over_coffee/pour_over_coffee.glb', {
      x: txMid, z: tzMid, y: 0.72, targetW: 0.26, targetD: 0.26, targetH: 0.28, collidable: false
    });
    const oTable = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.38, 0.70, 20), mats.rockSlab);
    oTable.position.set(px(txMid), 0.35, pz(tzMid));
    g.add(oTable);
    placeRealFurniture(g, './models/sheen_chair/sheen_chair.glb', {
      x: txMid - 1.05, z: tzMid, y: 0.02, targetW: 0.78, targetD: 0.78, targetH: 0.80,
      rotY: Math.PI / 2, materialOverrides: CHAIR_OATMEAL_OVERRIDES
    });
    placeRealFurniture(g, './models/sheen_chair/sheen_chair.glb', {
      x: txMid + 1.05, z: tzMid, y: 0.02, targetW: 0.78, targetD: 0.78, targetH: 0.80,
      rotY: -Math.PI / 2, materialOverrides: CHAIR_OATMEAL_OVERRIDES
    });
    if (isEven) {
      addModernPlanterBox(g, 0.35, tzMid - 0.90, 1.05, tzMid - 0.20, 0.55, mats);
    } else {
      addModernPlanterBox(g, 15.75, 10.70, 16.45, 11.40, 0.55, mats);
    }

    return g;
  }

  function buildUpperGhost180(mats, floorType = STATE.floorType) {
    const g = new THREE.Group();
    const oppType = floorType === 'even' ? 'odd' : 'even';
    const H0 = getFloorH180();
    if (STATE.upperMode === 'solid') {
      const oppStruct = buildUnit180(mats, 'upper', oppType, true);
      const oppBal = buildBalcony180(mats, oppType);
      oppStruct.position.y = H0;
      oppBal.position.y = H0;
      g.add(oppStruct, oppBal);
    } else {
      const x1 = oppType === 'even' ? 0.0 : 10.80;
      const x2 = oppType === 'even' ? 5.00 : 16.80;
      const z2 = oppType === 'even' ? 12.80 : 12.30;
      const b = addBox(g, x1, 9.90, x2, z2, H0, H0 * 2, mats.ghostUpper, false, false);
      if (b) {
        const line = new THREE.LineSegments(new THREE.EdgesGeometry(b.geometry), new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.45 }));
        line.position.copy(b.position);
        g.add(line);
      }
    }
    return g;
  }

  function buildCeiling180(mats, floorType = STATE.floorType, shadowOnly = false) {
    const g = new THREE.Group();
    const H = getFloorH180();
    const isEven = floorType === 'even';
    const mat = shadowOnly
      ? new THREE.ShadowMaterial({ opacity: 0.0 })
      : mats.ceilingMat;
    const addCeil = (x1, z1, x2, z2) => {
      const m = addBox(g, x1, z1, x2, z2, H - 0.04, H + 0.08, mat, true, false);
      if (m && shadowOnly) {
        m.castShadow = true;
        m.colorWrite = false;
      }
    };
    addCeil(0.0, 0.0, 5.75, 3.00);
    addCeil(5.75, 1.50, 8.90, 3.00);
    addCeil(0.0, 3.00, 16.80, 6.30);
    addCeil(16.80, 4.30, 18.90, 5.60);
    addCeil(0.0, 6.30, 5.00, isEven ? 9.90 : 10.55);
    addCeil(5.00, 6.30, 10.80, isEven ? 11.40 : 11.30);
    addCeil(10.80, 6.30, 13.80, isEven ? 11.40 : 9.90);
    addCeil(13.80, 6.30, 16.80, isEven ? 11.10 : 9.90);
    addCeil(16.80, 5.60, 20.80, 11.40);
    return g;
  }

  function buildTerraceDivider180(mats) {
    const g = new THREE.Group();
    // 偶数层 SW 露台外分户墙中心 X=0 隔断 (Z=9.90..12.80，前端与露台栏杆齐平收口)
    const panel = addBox(g, -0.06, 9.90, 0.06, 12.80, 0.0, 2.60, mats.opaqueGlass, true, true);
    if (panel) {
      addBox(g, -0.08, 9.88, 0.08, 12.82, 2.60, 2.66, mats.champagneGold);
    }
    return g;
  }

  function getRooms(floorType = STATE.floorType) {
    const isEven = floorType === 'even';
    return [
      { id: 'elevator', name: '私梯电梯厅', area: '两户独梯', gift: '核心筒', tagCls: '', cx: 1.15, cz: 0.92, note: '180㎡ 独立私梯厅，刷卡入户直达独立入户前室' },
      { id: 'foyer', name: '独立入户·玄关', area: '13+6.8㎡', gift: '独立前室', tagCls: '', cx: 4.15, cz: 3.10, note: '13㎡独立入户前室衔接 6.8㎡玄关及 1.8㎡八百库收纳间' },
      { id: 'utility', name: '家政间', area: '4.7㎡', gift: '半赠送', tagCls: 'gift-half', cx: 6.85, cz: 2.25, note: '3150mm × 1500mm 独立家政空间，配极简黑框茶玻移门、洗烘叠放与平嵌黑玻冰箱位' },
      { id: 'storage', name: '储藏室 (八百库)', area: '1.8㎡', gift: '套内', tagCls: '', cx: 2.50, cz: 4.45, note: '1600mm × 1100mm 八百库，双开门支持点击开关' },
      { id: 'kitchen', name: '开放式厨房', area: '10.5㎡', gift: '套内', tagCls: '', cx: 10.35, cz: 4.65, note: '3.00m 无柱转角开放式中西双厨，配弧形圆角岩板中岛台、东西南北双向三联动玻璃移门（点击可双边联动封闭至转角）' },
      { id: 'bath_guest1', name: '次卫', area: '4.8㎡', gift: '含1.3㎡飘窗', tagCls: '', cx: 0.85, cz: 8.10, note: '西南次卧1独立卫浴，带南向 1.3㎡ 飘窗' },
      { id: 'bed1', name: '次卧 1', area: isEven ? '14.0㎡' : '16.4㎡', gift: isEven ? '连14.4㎡露台' : '南向套房', tagCls: '', cx: 3.35, cz: 8.20, note: isEven ? '3.30m 开间，偶数层直通西南 14.4㎡ 空中露台' : '3.30m 开间，奇数层南向扩展至 16.4㎡ 套房尺度' },
      { id: 'living', name: '5.8m 大横厅客餐厅', area: '50.2㎡', gift: '含南阳台半赠送', tagCls: 'gift-half', cx: 7.90, cz: 8.40, note: '5.80m 大开间 50.2㎡ 社交公区，客餐厨一体化四面采光' },
      { id: 'bath_guest2', name: '公卫', area: '5.2㎡', gift: '含1.4㎡飘窗', tagCls: '', cx: 12.85, cz: 4.65, note: '1900mm 宽干湿分离明卫，北向带 1.4㎡ 飘窗' },
      { id: 'bath_master', name: '主卫', area: '8.2㎡', gift: '含2.3㎡飘窗', tagCls: '', cx: 15.30, cz: 4.65, note: '3000mm 豪华主卫（由主卧套房直入），配双台盆、浴缸、淋浴房与 2.3㎡ 北向飘窗' },
      { id: 'hallway', name: '过道', area: '6.0㎡', gift: '套内', tagCls: '', cx: 13.80, cz: 6.90, note: '1.20m 宽静区动线走廊，串联公卫、次卧 2/3 与主卧套房' },
      { id: 'bed2', name: '次卧 2', area: isEven ? '13.1㎡' : '10.8㎡', gift: isEven ? '套内' : '连14.3㎡露台', tagCls: '', cx: 12.30, cz: 9.00, note: isEven ? '3.00m 南向阔绰次卧' : '奇数层直通南中 14.3㎡ 双弧空中露台' },
      { id: 'bed3', name: '次卧 3', area: isEven ? '11.2㎡' : '10.8㎡', gift: '通顶落地窗', tagCls: '', cx: 15.30, cz: 9.00, note: '3.00m 南向静卧，参考143㎡配置南向通顶全幅落地窗（无飘窗）' },
      { id: 'master', name: '主卧套房', area: '18.6㎡', gift: 'L型全景落地窗', tagCls: 'gift-full', cx: 18.80, cz: 8.40, note: '4.00m 开间主卧配步入衣帽间与 L 型无柱圆弧全景落地窗（无外挑飘窗），含北向落地窗' },
      isEven
        ? { id: 'terrace', name: '西南空中大露台', area: '14.4㎡', gift: '全赠送', tagCls: 'gift-full', cx: 2.50, cz: 11.40, note: '5000mm × 2900mm 偶数层西南转角 14.4㎡ 全赠送空中花园' }
        : { id: 'terrace', name: '南中双弧大露台', area: '14.3㎡', gift: '全赠送', tagCls: 'gift-full', cx: 13.80, cz: 11.10, note: '6000mm × 2400mm 奇数层南中双弧 14.3㎡ 全赠送空中花园' }
    ];
  }

  function getRoomZones(floorType = STATE.floorType) {
    const isEven = floorType === 'even';
    return [
      { id: 'elevator', short: '电梯厅', rects: [[0.0, 0.0, 2.30, 1.85]], fill: 'rgba(100,116,139,0.22)' },
      { id: 'foyer', short: '入户/玄关', rects: [[2.30, 0.0, 5.75, 3.00], [1.70, 1.85, 2.30, 3.00], [3.30, 3.00, 5.75, 6.30]], fill: 'rgba(99,102,241,0.16)' },
      { id: 'utility', short: '家政间', rects: [[5.75, 1.50, 8.90, 3.00]], fill: 'rgba(244,63,94,0.16)' },
      { id: 'storage', short: '八百库', rects: [[1.70, 3.90, 3.30, 5.00]], fill: 'rgba(245,158,11,0.24)' },
      { id: 'kitchen', short: '厨房', rects: [[8.90, 3.00, 11.90, 6.30]], fill: 'rgba(56,189,248,0.16)' },
      { id: 'bath_guest1', short: '客卫', rects: [[0.0, 6.30, 1.70, 9.90]], fill: 'rgba(56,189,248,0.15)' },
      { id: 'bed1', short: '次卧1', rects: [[1.70, 5.00, 3.30, 6.30], [1.70, 6.30, 5.00, isEven ? 9.90 : 10.55]], fill: 'rgba(148,163,184,0.16)' },
      { id: 'living', short: '5.8m横厅', rects: [[5.00, 6.30, 10.80, 11.40], [5.75, 3.00, 8.90, 6.30]], fill: 'rgba(99,102,241,0.18)' },
      { id: 'bath_guest2', short: '公卫', rects: [[11.90, 3.00, 13.80, 6.30]], fill: 'rgba(56,189,248,0.15)' },
      { id: 'bath_master', short: '主卫', rects: [[13.80, 3.00, 16.80, 6.30]], fill: 'rgba(56,189,248,0.15)' },
      { id: 'hallway', short: '过道', rects: [[10.80, 6.30, 16.80, 7.50]], fill: 'rgba(99,102,241,0.14)' },
      { id: 'bed2', short: '次卧2', rects: [[10.80, 7.50, 13.80, isEven ? 11.40 : 9.90]], fill: 'rgba(148,163,184,0.16)' },
      { id: 'bed3', short: '次卧3', rects: [[13.80, 7.50, 16.80, isEven ? 11.10 : 9.90]], fill: 'rgba(148,163,184,0.16)' },
      { id: 'master', short: '主卧', rects: [[16.80, 4.30, 18.90, 5.60], [16.80, 5.60, 20.80, 11.40]], fill: 'rgba(148,163,184,0.18)' },
      isEven
        ? { id: 'terrace', short: '14.4㎡露台', rects: [[0.0, 9.90, 5.00, 12.80]], fill: 'rgba(16,185,129,0.22)' }
        : { id: 'terrace', short: '14.3㎡露台', rects: [[10.80, 9.90, 16.80, 12.30]], fill: 'rgba(16,185,129,0.22)' }
    ];
  }

  function buildLabels180(onSelectRoom) {
    const g = new THREE.Group();
    const isWest = STATE.activeUnit === 'west';
    const ux = (x) => px(isWest ? -x : x);
    for (const r of getRooms()) {
      const el = document.createElement('div');
      el.className = `room-label ${r.tagCls}`;
      el.innerHTML = `<strong>${r.name}</strong><span class="sub">${r.area}</span>`;
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (onSelectRoom) onSelectRoom(r, STATE.activeUnit);
      });
      const obj = new CSS2DObject(el);
      obj.position.set(ux(r.cx), 1.45, pz(r.cz));
      g.add(obj);
    }
    return g;
  }

  function buildDims180() {
    const g = new THREE.Group();
    const zLine = pz(13.55);
    const addDim = (x1, x2, text, z = zLine) => {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(px(x1), 0.05, z),
        new THREE.Vector3(px(x2), 0.05, z)
      ]);
      g.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.75 })));
      const div = document.createElement('div');
      div.className = 'dim-label';
      div.textContent = text;
      const lbl = new CSS2DObject(div);
      lbl.position.set(px((x1 + x2) / 2), 0.14, z);
      g.add(lbl);
    };
    addDim(-20.80, 20.80, '180㎡ 双拼总宽 41600mm');
    if (STATE.showEast) {
      addDim(0.0, 5.00, '次卧/客卫 5000');
      addDim(5.00, 10.80, '横厅 5800');
      addDim(10.80, 16.80, '双南次卧 6000');
      addDim(16.80, 20.80, '主卧 4000');
    }
    return g;
  }

  function getCamPreset(presetKey, offset) {
    const isEven = STATE.floorType === 'even';
    const isWest = STATE.activeUnit === 'west';
    const sign = isWest ? -1 : 1;
    const base = {
      overview: { pos: [offset.x + 8.0, 28.0, offset.z + 36.0], target: [offset.x, 1.0, offset.z + 0.5] },
      top: { pos: [offset.x, 42.0, offset.z + 0.01], target: [offset.x, 0, offset.z] },
      living: { pos: [offset.x + sign * 8.0, 3.8, offset.z + 9.0], target: [offset.x + sign * 7.8, 1.2, offset.z + 1.5] },
      terrace: isEven
        ? { pos: [offset.x + sign * 2.5, 4.8, offset.z + 11.5], target: [offset.x + sign * 2.5, 0.8, offset.z + 5.0] }
        : { pos: [offset.x + sign * 13.8, 4.8, offset.z + 11.2], target: [offset.x + sign * 13.8, 0.8, offset.z + 4.8] },
      master: { pos: [offset.x + sign * 21.5, 4.4, offset.z + 6.5], target: [offset.x + sign * 18.8, 1.1, offset.z + 2.0] },
      entry: { pos: [offset.x + sign * 4.5, 4.8, offset.z - 8.5], target: [offset.x + sign * 4.2, 1.0, offset.z - 3.0] }
    };
    return base[presetKey] || base.overview;
  }

  function buildScene(mats, rootGroup, offset, onSelectRoom) {
    const wrap = new THREE.Group();
    wrap.position.set(offset.x + 10.40, 0, offset.z);
    const ceilShadowOnly = !STATE.showCeiling && STATE.realSunRoof;

    const structureGroup = STATE.showEast ? buildUnit180(mats, 'east') : new THREE.Group();
    const balconyGroup = STATE.showEast ? buildBalcony180(mats) : new THREE.Group();
    const furnitureGroup = STATE.showEast ? buildFurniture180(mats) : new THREE.Group();
    const upperGhostGroup = STATE.showEast ? buildUpperGhost180(mats) : new THREE.Group();
    const ceilingGroup = STATE.showEast ? buildCeiling180(mats, STATE.floorType, ceilShadowOnly) : new THREE.Group();
    wrap.add(structureGroup, balconyGroup, furnitureGroup, upperGhostGroup, ceilingGroup);

    const westUnitGroup = new THREE.Group();
    const westStructureGroup = STATE.showWest ? buildUnit180(mats, 'west') : new THREE.Group();
    const westBalconyGroup = STATE.showWest ? buildBalcony180(mats) : new THREE.Group();
    const westFurnitureGroup = STATE.showWest ? buildFurniture180(mats) : new THREE.Group();
    const westUpperGhostGroup = STATE.showWest ? buildUpperGhost180(mats) : new THREE.Group();
    const westCeilingGroup = STATE.showWest ? buildCeiling180(mats, STATE.floorType, ceilShadowOnly) : new THREE.Group();
    if (STATE.showWest) {
      westUnitGroup.add(westStructureGroup, westBalconyGroup, westFurnitureGroup, westUpperGhostGroup, westCeilingGroup);
      westUnitGroup.scale.x = -1;
      westUnitGroup.position.x = 2 * px(0) - 0.002;
      wrap.add(westUnitGroup);
    }

    const dividerGroup = (STATE.showEast && STATE.showWest && STATE.floorType === 'even')
      ? buildTerraceDivider180(mats)
      : new THREE.Group();
    wrap.add(dividerGroup);

    const labelGroup = buildLabels180(onSelectRoom);
    const dimGroup = buildDims180();
    wrap.add(labelGroup, dimGroup);
    rootGroup.add(wrap);

    return {
      wrap, structureGroup, balconyGroup, furnitureGroup, upperGhostGroup, ceilingGroup,
      westUnitGroup, westStructureGroup, westBalconyGroup, westFurnitureGroup, westUpperGhostGroup, westCeilingGroup,
      dividerGroup, labelGroup, dimGroup
    };
  }

  return { getRooms, getRoomZones, getCamPreset, buildScene };
}
