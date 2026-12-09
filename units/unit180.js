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

    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(orient === 'x' ? width : thick, H - 0.04, orient === 'x' ? thick : width),
      mat
    );
    leaf.position.set(
      orient === 'x' ? dir * (width / 2) : 0,
      (H - 0.04) / 2 + 0.02,
      orient === 'z' ? dir * (width / 2) : 0
    );
    leaf.castShadow = !isGlass;
    leaf.receiveShadow = true;
    pivot.add(leaf);

    const handleMat = mats.champagneGold || mats.frame;
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.03), handleMat);
    handle.position.set(
      orient === 'x' ? dir * (width - 0.08) : 0,
      1.02,
      orient === 'z' ? dir * (width - 0.08) : 0
    );
    pivot.add(handle);
    parent.add(pivot);

    registerDoor([leaf], {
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

  function addCurvedTerrace180(g, x1, x2, z1, z2, cornerMode, mats) {
    const r = 1.05;
    const shape = new THREE.Shape();
    if (cornerMode === 'sw') {
      // 西南转角弧（偶数层 14.4㎡）
      shape.moveTo(px(x1), pz(z1));
      shape.lineTo(px(x2), pz(z1));
      shape.lineTo(px(x2), pz(z2));
      shape.lineTo(px(x1 + r), pz(z2));
      shape.absarc(px(x1 + r), pz(z2 - r), r, Math.PI * 0.5, Math.PI, false);
      shape.closePath();
    } else {
      // 南中双弧（奇数层 14.3㎡）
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

    // 环绕玻璃栏板 + 香槟金外沿装饰条
    const xL = cornerMode === 'sw' ? x1 + r : x1 + r;
    const xR = cornerMode === 'sw' ? x2 : x2 - r;
    addBox(g, xL, z2 - 0.05, xR, z2 - 0.01, 0.02, 1.15, mats.terraceGlass, false, false);
    addBox(g, xL, z2 - 0.07, xR, z2 + 0.01, 1.15, 1.20, mats.champagneGold);
    addBox(g, x1 + 0.01, z1, x1 + 0.05, z2 - r, 0.02, 1.15, mats.terraceGlass, false, false);
    if (cornerMode !== 'sw') {
      addBox(g, x2 - 0.05, z1, x2 - 0.01, z2 - r, 0.02, 1.15, mats.terraceGlass, false, false);
    } else {
      addBox(g, x2 - 0.05, z1, x2 - 0.01, z2, 0.02, 1.15, mats.terraceGlass, false, false);
    }
    addBox(g, x1, z2 - 0.06, x2, z2 + 0.04, -0.16, 0.02, mats.champagneGold);
  }

  function addMasterCornerBay(g, H, mats) {
    // 主卧 6㎡ 270° L 型转角飘窗（包裹东侧 z:5.60..11.40 与南侧 x:16.80..20.80）
    const sillH = 0.48;
    const bayH = Math.min(H, 2.55);
    addBox(g, 20.80, 5.60, 21.45, 11.40, 0.0, sillH, mats.slab);
    addBox(g, 16.80, 11.40, 21.45, 12.05, 0.0, sillH, mats.slab);
    // 外立面转角全景玻璃
    addBox(g, 21.41, 5.60, 21.45, 11.98, sillH, bayH, mats.glass, false, false);
    addBox(g, 16.80, 11.99, 21.45, 12.04, sillH, bayH, mats.glass, false, false);
    // 飘窗顶檐与立挺
    addBox(g, 20.80, 5.60, 21.46, 12.06, bayH, bayH + 0.14, mats.wallExt);
    addBox(g, 16.80, 11.40, 21.46, 12.06, bayH, bayH + 0.14, mats.wallExt);
    addBox(g, 21.38, 5.60, 21.46, 5.68, sillH, bayH + 0.14, mats.frame);
    addBox(g, 16.80, 11.97, 16.88, 12.05, sillH, bayH + 0.14, mats.frame);
  }

  function buildUnit180(mats, unitTag = 'east', floorType = STATE.floorType, suppressInteract = false) {
    const g = new THREE.Group();
    const isEven = floorType === 'even';
    const H = getWallH180();

    // 1. 分区楼板与面层 (总宽 20.80m × 深 12.30 / 12.80m)
    addBox(g, 0.0, 0.0, 2.30, 3.00, -0.18, 0.0, mats.slab); // 电梯核心筒基座
    makeInteractiveFloor180(g, 2.30, 0.0, 5.75, 3.00, 0.0, mats.tileFloor, 'foyer', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 5.75, 1.50, 8.90, 3.00, 0.0, mats.wetTile, 'utility', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 8.90, 3.00, 11.90, 6.30, 0.0, mats.tileFloor, 'kitchen', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 11.90, 3.00, 13.80, 6.30, 0.0, mats.wetTile, 'bath_guest2', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 13.80, 3.00, 16.80, 6.30, 0.0, mats.wetTile, 'bath_master', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 1.70, 3.90, 3.30, 5.00, 0.0, mats.tileFloor, 'storage', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 3.30, 3.00, 5.75, 6.30, 0.0, mats.tileFloor, 'foyer', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 0.00, 6.30, 1.70, 9.90, 0.0, mats.wetTile, 'bath_guest1', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 1.70, 6.30, 5.00, isEven ? 9.90 : 10.55, 0.0, mats.woodFloor, 'bed1', unitTag, suppressInteract);

    const livingSouthZ = isEven ? 11.40 : 11.30;
    makeInteractiveFloor180(g, 5.00, 6.30, 10.80, livingSouthZ, 0.0, mats.tileFloor, 'living', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 5.75, 3.00, 8.90, 6.30, 0.0, mats.tileFloor, 'living', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 10.80, 6.30, 16.80, 7.50, 0.0, mats.woodFloor, 'hallway', unitTag, suppressInteract);

    const b2SouthZ = isEven ? 11.40 : 9.90;
    const b3SouthZ = isEven ? 11.10 : 9.90;
    makeInteractiveFloor180(g, 10.80, 7.50, 13.80, b2SouthZ, 0.0, mats.woodFloor, 'bed2', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 13.80, 7.50, 16.80, b3SouthZ, 0.0, mats.woodFloor, 'bed3', unitTag, suppressInteract);
    makeInteractiveFloor180(g, 16.80, 4.30, 20.80, 11.40, 0.0, mats.woodFloor, 'master', unitTag, suppressInteract);

    // 2. 独立入户电梯核心筒 (x=0..2.30, z=0..3.00) + 前室弧形外墙
    addWallX(g, 0.08, 0.18, 0.0, 2.30, H, mats.wallCore, mats);
    addWallZ(g, 0.09, 0.18, 0.0, 3.00, H, mats.wallCore, mats);
    addWallX(g, 2.91, 0.18, 0.0, 2.30, H, mats.wallCore, mats);
    addWallZ(g, 2.24, 0.14, 0.0, 3.00, H, mats.wallCore, mats, [{ zStart: 0.70, zEnd: 1.95, sillH: 0.0, topH: 2.25, type: 'door' }]);
    // 电梯门扇
    addBox(g, 2.20, 0.72, 2.27, 1.33, 0.0, 2.22, mats.champagneSilver);
    addBox(g, 2.20, 1.35, 2.27, 1.94, 0.0, 2.22, mats.champagneSilver);
    // 独立入户北窗与东墙
    addWallX(g, 0.08, 0.16, 2.30, 5.75, H, mats.wallExt, mats, [{ xStart: 2.85, xEnd: 4.95, sillH: 0.45, topH: 2.55, type: 'window' }]);
    addWallZ(g, 5.68, 0.16, 0.0, 3.00, H, mats.wallExt, mats);

    // 3. 家政间 & 厨房 & 北侧卫浴墙体
    addWallX(g, 1.56, 0.16, 5.75, 8.90, H, mats.wallExt, mats, [{ xStart: 6.10, xEnd: 8.55, sillH: 0.45, topH: 2.55, type: 'window' }]);
    addWallZ(g, 8.84, 0.16, 1.50, 3.00, H, mats.wallExt, mats);
    addWallX(g, 3.00, 0.16, 8.90, 16.80, H, mats.wallExt, mats, [
      { xStart: 9.35, xEnd: 11.45, sillH: 0.85, topH: 2.55, type: 'window' },
      { xStart: 12.25, xEnd: 13.45, sillH: 0.55, topH: 2.50, type: 'window' },
      { xStart: 14.20, xEnd: 16.40, sillH: 0.55, topH: 2.50, type: 'window' }
    ]);
    addBayWindowNorth(g, 11.95, 13.75, 3.00, 0.58, H, mats);
    addBayWindowNorth(g, 13.85, 16.75, 3.00, 0.58, H, mats);
    addBayWindowNorth(g, 16.85, 18.85, 4.30, 0.58, H, mats);

    // 4. 储藏室八百库 & 玄关 & 客卫 & 次卧1
    addWallX(g, 3.00, 0.18, 2.30, 5.75, H, mats.wallInt, mats, [{ xStart: 3.65, xEnd: 4.65, sillH: 0.0, topH: 2.25, type: 'door' }]);
    addSwingDoor180(g, 3.65, 3.00, 0.96, 2.22, 'x', 1, -1, mats, { mat: mats.wallCore });
    addWallZ(g, 1.70, 0.14, 3.90, 5.00, H, mats.wallInt, mats);
    addWallX(g, 3.90, 0.14, 1.70, 3.30, H, mats.wallInt, mats);
    addWallX(g, 5.00, 0.14, 1.70, 3.30, H, mats.wallInt, mats);
    addWallZ(g, 3.30, 0.14, 3.90, 6.30, H, mats.wallInt, mats, [{ zStart: 4.02, zEnd: 4.92, sillH: 0.0, topH: 2.20, type: 'door' }]);
    addSwingDoor180(g, 3.30, 4.02, 0.44, 2.18, 'z', 1, 1, mats, { isStorage800: true, mat: mats.storageDoor });
    addSwingDoor180(g, 3.30, 4.92, 0.44, 2.18, 'z', -1, -1, mats, { isStorage800: true, mat: mats.storageDoor });

    // 西外墙（客卫西墙与入户连接段）
    addWallZ(g, 0.09, 0.18, 6.30, 9.90, H, mats.wallExt, mats);
    addWallX(g, 6.30, 0.16, 0.0, 5.00, H, mats.wallInt, mats, [{ xStart: 3.65, xEnd: 4.55, sillH: 0.0, topH: 2.20, type: 'door' }]);
    addSwingDoor180(g, 3.65, 6.30, 0.86, 2.18, 'x', 1, -1, mats);
    addWallZ(g, 1.70, 0.14, 6.30, 9.90, H, mats.wallInt, mats, [{ zStart: 8.65, zEnd: 9.45, sillH: 0.0, topH: 2.15, type: 'door' }]);
    addSwingDoor180(g, 1.70, 8.65, 0.78, 2.12, 'z', 1, 1, mats);
    addBayWindowSouth(g, 0.08, 1.66, 9.90, 0.58, H, mats);

    // 次卧1东墙与南向采光面
    addWallZ(g, 5.00, 0.16, 6.30, isEven ? 9.90 : 10.55, H, mats.wallInt, mats);
    if (isEven) {
      addFullGlassPocketSliders(g, 9.90, 1.70, 5.00, H, 1.70, 3.25, mats);
      addSheerCurtain(g, 1.78, 4.92, 9.75, H, mats);
    } else {
      addWallX(g, 10.55, 0.16, 1.70, 5.00, H, mats.wallExt, mats, [{ xStart: 1.95, xEnd: 4.75, sillH: 0.18, topH: 2.85, type: 'window' }]);
      addSheerCurtain(g, 1.85, 4.85, 10.35, H, mats);
    }

    // 5. 厨房 / 公卫 / 主卫 内部隔墙
    addWallZ(g, 8.90, 0.14, 3.00, 6.30, H, mats.wallInt, mats, [{ zStart: 3.55, zEnd: 5.75, sillH: 0.0, topH: 2.25, type: 'portal' }]);
    // 厨房西向三联动黑框玻璃移门（沿 Z 轴开合）
    {
      const kLeaf1 = addBox(g, 8.87, 3.55, 8.90, 4.68, 0.03, 2.22, mats.smokedGlass, false, false);
      const kLeaf2 = addBox(g, 8.91, 4.62, 8.94, 5.75, 0.03, 2.22, mats.smokedGlass, false, false);
      addBox(g, 8.86, 3.55, 8.95, 5.75, 2.20, 2.25, mats.frame);
      if (kLeaf1 && kLeaf2) {
        registerDoor([kLeaf1, kLeaf2], {
          isOpen: true,
          update: (t) => {
            kLeaf1.position.z = pz(3.55 + 1.13 / 2 + 0.02 * (1 - t));
            kLeaf2.position.z = pz(4.62 + 1.13 / 2 - 0.92 * t);
          }
        });
      }
    }
    addWallZ(g, 11.90, 0.14, 3.00, 6.30, H, mats.wallInt, mats);
    addWallZ(g, 13.80, 0.14, 3.00, 6.30, H, mats.wallInt, mats);
    addWallX(g, 6.30, 0.14, 8.90, 16.80, H, mats.wallInt, mats, [
      { xStart: 12.25, xEnd: 13.05, sillH: 0.0, topH: 2.15, type: 'door' },
      { xStart: 15.10, xEnd: 15.95, sillH: 0.0, topH: 2.15, type: 'door' }
    ]);
    addSwingDoor180(g, 12.25, 6.30, 0.78, 2.12, 'x', 1, 1, mats);
    addSwingDoor180(g, 15.10, 6.30, 0.82, 2.12, 'x', 1, 1, mats);

    // 6. 5.8m 大横厅南向巨幕玻璃与双层纱帘
    addEnclosedFacadeX(g, 5.00, 10.80, livingSouthZ - 0.08, livingSouthZ + 0.08, H, mats);
    addSheerCurtain(g, 5.10, 10.70, livingSouthZ - 0.22, H, mats);

    // 7. 次卧2 / 次卧3 / 主卧墙体与南向开窗
    addWallZ(g, 10.80, 0.16, 7.50, b2SouthZ, H, mats.wallInt, mats);
    addWallZ(g, 13.80, 0.14, 7.50, b3SouthZ, H, mats.wallInt, mats);
    addWallX(g, 7.50, 0.14, 10.80, 16.80, H, mats.wallInt, mats, [
      { xStart: 11.05, xEnd: 11.90, sillH: 0.0, topH: 2.15, type: 'door' },
      { xStart: 15.65, xEnd: 16.50, sillH: 0.0, topH: 2.15, type: 'door' }
    ]);
    addSwingDoor180(g, 11.05, 7.50, 0.82, 2.12, 'x', 1, -1, mats);
    addSwingDoor180(g, 16.50, 7.50, 0.82, 2.12, 'x', -1, 1, mats);

    if (isEven) {
      addWallX(g, b2SouthZ, 0.16, 10.80, 13.80, H, mats.wallExt, mats, [{ xStart: 11.05, xEnd: 13.55, sillH: 0.18, topH: 2.85, type: 'window' }]);
      addWallX(g, b3SouthZ, 0.16, 13.80, 16.80, H, mats.wallExt, mats, [{ xStart: 14.05, xEnd: 16.55, sillH: 0.48, topH: 2.65, type: 'window' }]);
      addBayWindowSouth(g, 13.85, 16.75, b3SouthZ, 0.56, H, mats);
    } else {
      addFullGlassPocketSliders(g, 9.90, 10.80, 13.80, H, 10.80, 12.20, mats);
      addWallX(g, 9.90, 0.16, 13.80, 16.80, H, mats.wallExt, mats, [{ xStart: 14.05, xEnd: 16.55, sillH: 0.45, topH: 2.65, type: 'window' }]);
      addBayWindowSouth(g, 13.85, 16.75, 9.90, 0.56, H, mats);
    }
    addSheerCurtain(g, 10.90, 16.70, (isEven ? 11.15 : 9.72), H, mats);

    // 主卧北入口墙 & 东外墙 & L 型 6㎡ 转角飘窗
    addWallZ(g, 16.80, 0.16, 4.30, 11.40, H, mats.wallInt, mats, [{ zStart: 6.45, zEnd: 7.38, sillH: 0.0, topH: 2.20, type: 'door' }]);
    addSwingDoor180(g, 16.80, 6.45, 0.88, 2.18, 'z', 1, 1, mats);
    addWallX(g, 4.30, 0.16, 16.80, 18.90, H, mats.wallExt, mats, [{ xStart: 17.10, xEnd: 18.60, sillH: 0.52, topH: 2.55, type: 'window' }]);
    addWallZ(g, 18.90, 0.16, 4.30, 5.60, H, mats.wallExt, mats);
    addWallX(g, 5.60, 0.16, 18.90, 20.80, H, mats.wallExt, mats);
    addWallZ(g, 20.80, 0.16, 5.60, 11.40, H, mats.wallExt, mats, [{ zStart: 6.00, zEnd: 11.20, sillH: 0.48, topH: 2.55, type: 'window' }]);
    addWallX(g, 11.40, 0.16, 16.80, 20.80, H, mats.wallExt, mats, [{ xStart: 17.00, xEnd: 20.60, sillH: 0.48, topH: 2.55, type: 'window' }]);
    addMasterCornerBay(g, H, mats);
    addSheerCurtain(g, 16.90, 20.70, 11.22, H, mats);

    return g;
  }

  function buildBalcony180(mats, floorType = STATE.floorType) {
    const g = new THREE.Group();
    if (floorType === 'even') {
      addCurvedTerrace180(g, 0.0, 5.00, 9.90, 12.80, 'sw', mats);
    } else {
      addCurvedTerrace180(g, 10.80, 16.80, 9.90, 12.30, 'center', mats);
    }
    return g;
  }

  function buildFurniture180(mats, floorType = STATE.floorType) {
    const g = new THREE.Group();
    const isEven = floorType === 'even';

    // 玄关高定悬空柜 + 储藏室层板 + 家政间洗烘叠放
    addBox(g, 3.42, 4.65, 3.92, 6.20, 0.08, 2.45, mats.cabinetMat);
    addBox(g, 1.82, 4.02, 2.38, 4.90, 0.05, 2.40, mats.cabinetMat);
    addBox(g, 5.95, 1.72, 6.75, 2.42, 0.02, 1.82, mats.ceramic); // 洗烘一体叠放

    // 10.5㎡ 豪华L型厨房 + 中岛备餐台
    addBox(g, 9.02, 3.15, 11.78, 3.78, 0.0, 0.86, mats.cabinetMat);
    addBox(g, 9.02, 3.15, 11.78, 3.78, 0.86, 0.90, mats.rockSlab);
    addBox(g, 11.12, 3.78, 11.78, 5.95, 0.0, 0.86, mats.cabinetMat);
    addBox(g, 11.12, 3.78, 11.78, 5.95, 0.86, 0.90, mats.rockSlab);
    addBox(g, 9.05, 5.10, 9.75, 5.95, 0.0, 2.15, mats.champagneSilver); // 双开门冰箱

    // 50.2㎡ 5.8m大横厅客餐厅：北侧8人餐桌 + 南侧丝绒L型沙发 + 岩板电视背景墙
    addModernDiningSet(g, 7.40, 4.75, mats);
    addBox(g, 5.85, 6.80, 10.05, 10.35, 0.01, 0.025, mats.rugWarm, false, true);
    // 岩板悬浮电视墙（东/西靠墙依格局摆放：东面墙x=10.65挂电视，西侧摆L型主沙发）
    addBox(g, 10.52, 6.95, 10.74, 10.15, 0.32, 2.55, mats.rockSlab);
    addBox(g, 10.46, 7.60, 10.52, 9.45, 0.92, 1.98, mats.dividerFrame);
    placeRealFurniture(g, './models/glam_velvet_sofa/glam_velvet_sofa.glb', {
      x: 6.45, z: 8.55, y: 0.025, targetW: 1.05, targetD: 3.15, targetH: 0.85,
      rotY: Math.PI / 2, materialOverrides: SOFA_CREAM_OVERRIDES
    });
    const tableGroup = new THREE.Group();
    const teaTop = makeBevelBox(1.05, 0.05, 1.65, 0.03, mats.rockSlab);
    teaTop.position.set(px(8.25), 0.38, pz(8.55));
    tableGroup.add(teaTop);
    const teaBase = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.35, 1.10), mats.furnitureAccent);
    teaBase.position.set(px(8.25), 0.18, pz(8.55));
    tableGroup.add(teaBase);
    g.add(tableGroup);
    placeRealFurniture(g, './models/sheen_chair/sheen_chair.glb', {
      x: 7.55, z: 6.95, y: 0.025, targetW: 0.82, targetD: 0.82, targetH: 0.80,
      rotY: -0.35, materialOverrides: CHAIR_OATMEAL_OVERRIDES
    });

    // 三大卧室 + 卫浴洁具
    addModernBed(g, 3.35, 7.75, 1.50, 2.05, 0, mats); // 次卧1
    addGlassWardrobe(g, 1.85, 6.42, 4.10, 6.95, 2.75, '+z', mats);
    addBox(g, 0.18, 6.50, 1.55, 7.05, 0.45, 0.84, mats.rockSlab); // 客卫洗手台

    addModernBed(g, 12.25, 8.95, 1.50, 2.00, 0, mats); // 次卧2
    addModernDesk(g, 13.05, 7.90, 1.15, 0.55, Math.PI, mats);
    addModernBed(g, 15.35, 8.95, 1.50, 2.00, 0, mats); // 次卧3
    addHermanMillerAeron(g, 14.35, 8.20, 0.25, mats);

    // 主卧 18.6㎡ + 步入式衣帽间 + 8.2㎡主卫双台盆+浴缸
    addModernBed(g, 19.35, 8.55, 2.00, 2.15, -Math.PI / 2, mats);
    addBedsideLamp(g, 20.35, 7.25, 0.50, mats);
    addBedsideLamp(g, 20.35, 9.85, 0.50, mats);
    addGlassWardrobe(g, 16.92, 4.45, 17.52, 6.35, 2.75, '+x', mats);
    addModernVanity(g, 18.30, 5.95, mats);
    addFramedArt(g, 20.66, 1.65, 8.55, 1.10, 0.78, -Math.PI / 2, 'warm', mats);

    addBox(g, 14.00, 3.20, 15.80, 3.78, 0.48, 0.85, mats.rockSlab); // 主卫双台盆
    addBox(g, 15.85, 3.25, 16.65, 4.95, 0.02, 0.58, mats.ceramic); // 主卫独立浴缸
    addBox(g, 12.05, 3.20, 13.65, 3.75, 0.48, 0.85, mats.rockSlab); // 公卫台盆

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
    addModernPlanterBox(g, isEven ? 0.35 : 11.15, tzMid - 0.90, isEven ? 1.05 : 11.85, tzMid - 0.20, 0.55, mats);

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
    const zMax = floorType === 'even' ? 11.40 : 11.30;
    const mat = shadowOnly
      ? new THREE.ShadowMaterial({ opacity: 0.0 })
      : mats.ceilingMat;
    const mesh = addBox(g, 0.0, 2.80, 20.80, zMax, H - 0.04, H + 0.08, mat, true, false);
    if (mesh && shadowOnly) {
      mesh.castShadow = true;
      mesh.colorWrite = false;
    }
    return g;
  }

  function buildTerraceDivider180(mats) {
    const g = new THREE.Group();
    // 偶数层 SW 露台外分户、奇数层分户墙中心 X=0 隔断
    const panel = addBox(g, -0.06, 9.90, 0.06, 12.65, 0.0, 2.60, mats.opaqueGlass, true, true);
    if (panel) {
      addBox(g, -0.08, 9.88, 0.08, 12.67, 2.60, 2.66, mats.champagneGold);
    }
    return g;
  }

  function getRooms(floorType = STATE.floorType) {
    const isEven = floorType === 'even';
    return [
      { id: 'elevator', name: '私梯电梯厅', area: '两户独梯', gift: '核心筒', tagCls: '', cx: 1.15, cz: 1.50, note: '180㎡ 独立私梯厅，刷卡入户直达前室' },
      { id: 'foyer', name: '独立入户·玄关', area: '13+6.8㎡', gift: '独立前室', tagCls: '', cx: 4.15, cz: 3.10, note: '13㎡独立入户前室衔接 6.8㎡玄关及 1.8㎡八百库收纳间' },
      { id: 'utility', name: '家政间', area: '4.7㎡', gift: '半赠送', tagCls: 'gift-half', cx: 7.35, cz: 2.25, note: '3150mm × 1500mm 独立家政空间，可叠放洗烘设备' },
      { id: 'storage', name: '储藏室 (八百库)', area: '1.8㎡', gift: '套内', tagCls: '', cx: 2.50, cz: 4.45, note: '1600mm × 1100mm 八百库，双开门支持点击开关' },
      { id: 'kitchen', name: '厨房', area: '10.5㎡', gift: '套内', tagCls: '', cx: 10.40, cz: 4.65, note: '3.00m 宽敞明厨，紧邻家政间并直连大横厅' },
      { id: 'bath_guest1', name: '次卫', area: '4.8㎡', gift: '含1.3㎡飘窗', tagCls: '', cx: 0.85, cz: 8.10, note: '西南次卧1独立卫浴，带南向 1.3㎡ 飘窗' },
      { id: 'bed1', name: '次卧 1', area: isEven ? '14.0㎡' : '16.4㎡', gift: isEven ? '连14.4㎡露台' : '南向套房', tagCls: '', cx: 3.35, cz: 8.20, note: isEven ? '3.30m 开间，偶数层直通西南 14.4㎡ 空中露台' : '3.30m 开间，奇数层南向扩展至 16.4㎡ 套房尺度' },
      { id: 'living', name: '5.8m 大横厅客餐厅', area: '50.2㎡', gift: '含南阳台半赠送', tagCls: 'gift-half', cx: 7.90, cz: 8.40, note: '5.80m 大开间 50.2㎡ 社交公区，客餐厨一体化四面采光' },
      { id: 'bath_guest2', name: '公卫', area: '5.2㎡', gift: '含1.4㎡飘窗', tagCls: '', cx: 12.85, cz: 4.65, note: '1900mm 宽干湿分离明卫，北向带 1.4㎡ 飘窗' },
      { id: 'bath_master', name: '主卫', area: '8.2㎡', gift: '含2.3㎡飘窗', tagCls: '', cx: 15.30, cz: 4.65, note: '3000mm 双台盆+浴缸豪华主卫，北向带 2.3㎡ 飘窗' },
      { id: 'hallway', name: '过道', area: '6.0㎡', gift: '套内', tagCls: '', cx: 13.80, cz: 6.90, note: '1.20m 宽静区动线走廊' },
      { id: 'bed2', name: '次卧 2', area: isEven ? '13.1㎡' : '10.8㎡', gift: isEven ? '套内' : '连14.3㎡露台', tagCls: '', cx: 12.30, cz: 9.00, note: isEven ? '3.00m 南向阔绰次卧' : '奇数层直通南中 14.3㎡ 双弧空中露台' },
      { id: 'bed3', name: '次卧 3', area: isEven ? '11.2㎡' : '10.8㎡', gift: '含1.8㎡飘窗', tagCls: '', cx: 15.30, cz: 9.00, note: '3.00m 南向静卧，南侧带全幅飘窗' },
      { id: 'master', name: '主卧套房', area: '18.6㎡', gift: '含6㎡转角飘窗', tagCls: 'gift-full', cx: 18.80, cz: 8.40, note: '4.00m 开间主卧配步入衣帽间与 270° 6㎡ 转角飘窗，含 1.4㎡ 北窗' },
      isEven
        ? { id: 'terrace', name: '西南空中大露台', area: '14.4㎡', gift: '全赠送', tagCls: 'gift-full', cx: 2.50, cz: 11.40, note: '5000mm × 2900mm 偶数层西南转角 14.4㎡ 全赠送空中花园' }
        : { id: 'terrace', name: '南中双弧大露台', area: '14.3㎡', gift: '全赠送', tagCls: 'gift-full', cx: 13.80, cz: 11.10, note: '6000mm × 2400mm 奇数层南中双弧 14.3㎡ 全赠送空中花园' }
    ];
  }

  function getRoomZones(floorType = STATE.floorType) {
    const isEven = floorType === 'even';
    return [
      { id: 'elevator', short: '电梯厅', rects: [[0.0, 0.0, 2.30, 3.00]], fill: 'rgba(100,116,139,0.22)' },
      { id: 'foyer', short: '入户/玄关', rects: [[2.30, 0.0, 5.75, 6.30]], fill: 'rgba(99,102,241,0.16)' },
      { id: 'utility', short: '家政间', rects: [[5.75, 1.50, 8.90, 3.00]], fill: 'rgba(244,63,94,0.16)' },
      { id: 'storage', short: '八百库', rects: [[1.70, 3.90, 3.30, 5.00]], fill: 'rgba(245,158,11,0.24)' },
      { id: 'kitchen', short: '厨房', rects: [[8.90, 3.00, 11.90, 6.30]], fill: 'rgba(56,189,248,0.16)' },
      { id: 'bath_guest1', short: '客卫', rects: [[0.0, 6.30, 1.70, 9.90]], fill: 'rgba(56,189,248,0.15)' },
      { id: 'bed1', short: '次卧1', rects: [[1.70, 6.30, 5.00, isEven ? 9.90 : 10.55]], fill: 'rgba(148,163,184,0.16)' },
      { id: 'living', short: '5.8m横厅', rects: [[5.00, 6.30, 10.80, 11.40], [5.75, 3.00, 8.90, 6.30]], fill: 'rgba(99,102,241,0.18)' },
      { id: 'bath_guest2', short: '公卫', rects: [[11.90, 3.00, 13.80, 6.30]], fill: 'rgba(56,189,248,0.15)' },
      { id: 'bath_master', short: '主卫', rects: [[13.80, 3.00, 16.80, 6.30]], fill: 'rgba(56,189,248,0.15)' },
      { id: 'hallway', short: '过道', rects: [[10.80, 6.30, 16.80, 7.50]], fill: 'rgba(99,102,241,0.14)' },
      { id: 'bed2', short: '次卧2', rects: [[10.80, 7.50, 13.80, isEven ? 11.40 : 9.90]], fill: 'rgba(148,163,184,0.16)' },
      { id: 'bed3', short: '次卧3', rects: [[13.80, 7.50, 16.80, isEven ? 11.10 : 9.90]], fill: 'rgba(148,163,184,0.16)' },
      { id: 'master', short: '主卧', rects: [[16.80, 4.30, 20.80, 11.40]], fill: 'rgba(148,163,184,0.18)' },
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
