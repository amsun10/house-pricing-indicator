// ============================================================================
// 嘉宏·万流江宁 2#（二栋）235㎡ 四代住宅按需加载 3D 模块
// 由 floorplan-3d.html 在切换至 2# 235㎡ 时通过 import('./units/unit235.js') 动态按需加载
// ============================================================================

export function createBuilding235(ctx) {
  const {
    THREE, CSS2DObject, STATE, SITE_235_OFFSET,
    px, pz, addBox, makeBevelBox, addWallX, addWallZ,
    addEnclosedFacadeX, placeRealFurniture, registerDoor,
    swayingItems, interactiveFloors, requestRender,
    SOFA_CREAM_OVERRIDES, CHAIR_OATMEAL_OVERRIDES
  } = ctx;

  const TOTAL_W = 22.90;
  const TOTAL_D = 14.65;
  const floorX = (x, floorType = STATE.floorType) => (floorType === 'even' ? TOTAL_W - x : x);

  const getSingleFloorH = () => 3.20;
  const getWallH235 = () => (STATE.heightMode === 'structural' ? 3.05 : 3.20);
  const getDoubleH = () => (STATE.heightMode === 'structural' ? 6.25 : 6.40);
  const getDoubleTotalH = () => 6.40;

  const ODD_ROOMS = [
    { id: 'elevator', name: '两梯一户双私梯', area: '2500主梯+1400副梯', gift: '两梯一户', tagCls: '', cx: 14.55, cz: 3.45, hLabel: '3.20m', note: '严格按户型图还原两梯一户：北侧 2500mm 担架主梯向西(-X)直开入户厅，中段 1050mm 礼宾小前室，南侧 2125×1400mm 副梯向北(-Z)开门汇入入户厅；双轿厢均设胡桃木镜面内壁、香槟金扶手、COP楼层屏与可点击对开夹壁门' },
    { id: 'foyer', name: '独立入户区域', area: '17.7㎡', gift: '双梯独立前室', tagCls: '', cx: 11.8, cz: 3.20, hLabel: '3.20m', note: '北向突出 2.20m 独立私家前室（含通顶玄关衣帽柜、换鞋凳与普拉达绿奢石端景），双电梯均汇入此厅后南入玄关' },
    { id: 'north_balcony', name: '北阳台', area: '8.0㎡', gift: '半赠送', tagCls: 'gift-half', cx: 8.28, cz: 3.08, hLabel: '3.20m', note: '4.55m × 1.75m 北向观景生活阳台（半赠送），配置洗烘叠放机位与家政柜，南连厨房' },
    { id: 'kitchen', name: '厨房', area: '11.0㎡', gift: '套内', tagCls: '', cx: 8.28, cz: 5.20, hLabel: '3.20m', note: '4.55m × 2.50m 阔绰中西双厨（含岛台/操作台与嵌入式高柜），南向全幅玻璃移门直通餐厅' },
    { id: 'entry_hall', name: '玄关', area: '7.4㎡', gift: '套内', tagCls: '', cx: 11.7, cz: 6.90, hLabel: '3.20m', note: '3.40m 宽阔入户玄关过渡厅，西通 61.2㎡ 挑高客餐厅，东接南北静区过道' },
    { id: 'living', name: '6.4m 挑高客厅', area: '61.2㎡(含餐厅)', gift: '双层挑高 · 9.4㎡弧形飘窗', tagCls: 'double-h', cx: 3.05, cz: 7.40, hLabel: '6.40m 挑高', note: '6.00m × 8.50m 两层通高墅厅（6.40m 超高挑空），西北配 9.4㎡ 全赠送弧形转角飘窗，北-西北弧-西-南三面配 6.40m 暗藏窗帘盒与高定双层S-Fold纱+布帘' },
    { id: 'dining', name: 'LDKB 餐厅区', area: '61.2㎡(东跨)', gift: '含南边厅半赠送', tagCls: 'gift-half', cx: 8.00, cz: 9.05, hLabel: '3.20m (衔挑高)', note: '4.00m × 5.20m 阔绰餐厅区（可摆 8 人大圆桌），北连厨房、西无界贯通 6.40m 挑高客厅' },
    { id: 'terrace', name: '双弧空中露台', area: '18.0㎡', gift: '全赠送 · 6.4m挑空', tagCls: 'gift-full', cx: 3.00, cz: 13.15, hLabel: '6.40m 挑空', note: '6.00m × 3.00m 四代宅全赠送空中院落（双圆角设计），上方 6.40m 通高挑空，采用香槟金多道凹槽铝板收边与冰蓝灰弧形玻璃护栏' },
    { id: 'bed1', name: '次卧 1 (南向套)', area: '12.6㎡', gift: '含 2.7㎡ 飘窗', tagCls: '', cx: 11.70, cz: 9.85, hLabel: '3.20m', note: '3.40m 面宽南向次卧，配 2.7㎡ 观景飘窗、窗帘盒双层纱帘、通顶玻璃衣柜与书桌' },
    { id: 'bath_g2', name: '客卫 2', area: '4.4㎡', gift: '套内', tagCls: '', cx: 14.61, cz: 8.95, hLabel: '3.20m', note: '服务过道与次卧区的独立客卫，干湿分离设计' },
    { id: 'bath_g1', name: '客卫 1', area: '4.9㎡', gift: '含南飘窗', tagCls: '', cx: 14.61, cz: 10.75, hLabel: '3.20m', note: '2.10m 净宽南向明卫，配南向采光窗与淋浴房' },
    { id: 'bed2', name: '次卧 2 (南向房)', area: '11.9㎡', gift: '含 2.6㎡ 飘窗', tagCls: '', cx: 17.36, cz: 9.85, hLabel: '3.20m', note: '3.08m 面宽南向次卧，配 2.6㎡ 飘窗、窗帘盒双层纱帘与通顶定制衣柜' },
    { id: 'hallway', name: '静区过道', area: '5.9㎡', gift: '套内', tagCls: '', cx: 16.40, cz: 7.55, hLabel: '3.20m', note: '串联玄关、公卫、客卫、双次卧与主卧的动静分区走廊' },
    { id: 'bath_pub', name: '公卫', area: '5.7㎡', gift: '套内', tagCls: '', cx: 17.36, cz: 5.75, hLabel: '3.20m', note: '2.87m 宽阔公卫，紧邻主卫与过道' },
    { id: 'bath_master', name: '主卫', area: '10.9㎡', gift: '北向明卫', tagCls: '', cx: 17.36, cz: 3.45, hLabel: '3.20m', note: '3.08m 宽奢华主卫，双台盆 + 独立观景浴缸 + 淋浴房 + 智能马桶间' },
    { id: 'master', name: '主卧奢华套房', area: '39.2㎡', gift: '含东向半赠送区', tagCls: 'gift-half', cx: 20.90, cz: 6.90, hLabel: '3.20m', note: '4.00m × 9.45m 总统级主卧套房（南/东/北三面均配高定双层窗帘盒+S-Fold纱帘、双排通顶玻璃衣帽间与中岛 + 10.9㎡ 主卫）' }
  ];

  const ODD_ZONES = [
    { id: 'elevator', short: '两梯一户', rects: [[13.30, 2.20, 15.82, 4.70], [13.40, 5.75, 15.53, 7.15]], fill: 'rgba(100,116,139,0.22)' },
    { id: 'foyer', short: '独立入户', rects: [[10.55, 0.00, 13.30, 5.75], [13.30, 4.70, 15.30, 5.75]], fill: 'rgba(99,102,241,0.18)' },
    { id: 'north_balcony', short: '北阳台', rects: [[6.00, 2.20, 10.55, 3.95]], fill: 'rgba(59,130,246,0.18)' },
    { id: 'kitchen', short: '厨房', rects: [[6.00, 3.95, 10.55, 6.45]], fill: 'rgba(56,189,248,0.18)' },
    { id: 'entry_hall', short: '玄关', rects: [[10.00, 5.75, 13.40, 8.05]], fill: 'rgba(99,102,241,0.16)' },
    { id: 'living', short: '6.4m客厅', rects: [[0.00, 3.15, 6.00, 11.65]], fill: 'rgba(245,158,11,0.20)' },
    { id: 'dining', short: '餐厅', rects: [[6.00, 6.45, 10.00, 11.65]], fill: 'rgba(99,102,241,0.16)' },
    { id: 'terrace', short: '18㎡露台', rects: [[0.00, 11.65, 6.00, 14.65]], fill: 'rgba(244,63,94,0.20)' },
    { id: 'bed1', short: '次卧1', rects: [[10.00, 8.05, 13.40, 11.65]], fill: 'rgba(148,163,184,0.18)' },
    { id: 'bath_g2', short: '客卫2', rects: [[13.40, 8.05, 15.82, 9.85]], fill: 'rgba(56,189,248,0.16)' },
    { id: 'bath_g1', short: '客卫1', rects: [[13.40, 9.85, 15.82, 11.65]], fill: 'rgba(56,189,248,0.16)' },
    { id: 'bed2', short: '次卧2', rects: [[15.82, 8.05, 18.90, 11.65]], fill: 'rgba(148,163,184,0.18)' },
    { id: 'hallway', short: '过道', rects: [[13.40, 7.15, 18.90, 8.05], [15.82, 6.60, 18.90, 7.15]], fill: 'rgba(99,102,241,0.15)' },
    { id: 'bath_pub', short: '公卫', rects: [[15.82, 4.95, 18.90, 6.60]], fill: 'rgba(56,189,248,0.15)' },
    { id: 'bath_master', short: '主卫', rects: [[15.82, 2.20, 18.90, 4.95]], fill: 'rgba(56,189,248,0.16)' },
    { id: 'master', short: '主卧套房', rects: [[18.90, 2.20, 22.90, 11.65]], fill: 'rgba(148,163,184,0.20)' }
  ];

  function getRooms(floorType = STATE.floorType) {
    return ODD_ROOMS.map(r => ({ ...r, cx: floorX(r.cx, floorType) }));
  }

  function getRoomZones(floorType = STATE.floorType) {
    return ODD_ZONES.map(z => ({
      ...z,
      rects: z.rects.map(([x1, z1, x2, z2]) => {
        const fx1 = floorX(x1, floorType), fx2 = floorX(x2, floorType);
        return [Math.min(fx1, fx2), z1, Math.max(fx1, fx2), z2];
      })
    }));
  }

  function getCamPreset(key) {
    const fx = (x) => px(floorX(x));
    const ox = SITE_235_OFFSET.x, oz = SITE_235_OFFSET.z;
    if (STATE.showTowerFacade235 && key === 'overview') {
      return { pos: [ox - 24.0, 26.0, oz + 38.0], target: [ox, 9.5, oz] };
    }
    const map = {
      overview: { pos: [ox + (STATE.floorType === 'odd' ? -15.5 : 15.5), 20.5, oz + 25.5], target: [ox, 1.5, oz + 0.2] },
      top: { pos: [ox, 32.0, oz + 0.01], target: [ox, 0, oz] },
      living: { pos: [ox + fx(1.5), 3.1, oz + pz(11.0)], target: [ox + fx(3.8), 2.5, oz + pz(6.2)] },
      terrace: { pos: [ox + fx(-3.2), 5.8, oz + pz(20.5)], target: [ox + fx(3.0), 1.8, oz + pz(12.8)] },
      master: { pos: [ox + fx(23.5), 5.2, oz + pz(15.0)], target: [ox + fx(20.8), 1.1, oz + pz(8.2)] },
      entry: { pos: [ox + fx(11.8), 7.5, oz + pz(-5.5)], target: [ox + fx(10.5), 1.1, oz + pz(4.5)] }
    };
    return map[key] || map.overview;
  }

  // -------------------------------------------------------------------------
  // 幕墙、圆弧线脚与双层窗帘辅助函数
  // -------------------------------------------------------------------------
  function addArcSegmentChain(parent, x0, z0, xCtrl, zCtrl, x1, z1, segCount, builder) {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(px(x0), 0, pz(z0)),
      new THREE.Vector3(px(xCtrl), 0, pz(zCtrl)),
      new THREE.Vector3(px(x1), 0, pz(z1))
    );
    const pts = curve.getPoints(segCount);
    for (let i = 0; i < pts.length - 1; i++) {
      const p1 = pts[i], p2 = pts[i + 1];
      const len = p1.distanceTo(p2);
      const angle = Math.atan2(p2.z - p1.z, p2.x - p1.x);
      builder((p1.x + p2.x) / 2, (p1.z + p2.z) / 2, len, angle, i);
    }
  }

  function addChampagneFlutedTrimBar(parent, cx, cz, len, angle, yBase, height, mats) {
    const grp = new THREE.Group();
    grp.position.set(cx, yBase, cz);
    grp.rotation.y = -angle;
    const body = new THREE.Mesh(new THREE.BoxGeometry(len + 0.015, height, 0.08), mats.champagneGold);
    body.position.y = height / 2;
    body.castShadow = true;
    grp.add(body);
    [0.25, 0.52, 0.78].forEach(f => {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(len + 0.018, 0.025, 0.095), mats.champagneSilver);
      rib.position.y = height * f;
      grp.add(rib);
    });
    parent.add(grp);
  }

  function addSuperFluidPier(parent, x, z, H, mats) {
    if (!STATE.showFacadeTrim235) return;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, H, 16), mats.champagneGold);
    col.position.set(px(x), H / 2, pz(z));
    col.castShadow = true;
    const stone = new THREE.Mesh(new THREE.BoxGeometry(0.16, H, 0.12), mats.pradaGreen);
    stone.position.set(px(x + 0.16), H / 2, pz(z));
    stone.castShadow = true;
    parent.add(col, stone);
  }

  function addGlassWardrobe235(g, x1, z1, x2, z2, yTop, mats, facing = '+z') {
    const y0 = 0.02;
    addBox(g, x1, z1, x2, z2, y0, 0.09, mats.furnitureMain);
    addBox(g, x1, z1, x2, z2, yTop - 0.04, yTop, mats.furnitureMain);
    addBox(g, x1 + 0.02, z1 + 0.02, x2 - 0.02, z2 - 0.02, 0.09, yTop - 0.04, mats.furnitureWood);
    if (facing === '+z' || facing === '-z') {
      const dz = facing === '+z' ? z2 - 0.015 : z1 + 0.015;
      addBox(g, x1, dz - 0.012, x2, dz + 0.012, 0.09, yTop - 0.04, mats.wardrobeGlass, false, false);
      const doors = Math.max(2, Math.round(Math.abs(x2 - x1) / 0.55));
      const dw = (x2 - x1) / doors;
      for (let i = 0; i <= doors; i++) {
        const sx = x1 + i * dw;
        addBox(g, sx - 0.012, dz - 0.018, sx + 0.012, dz + 0.018, 0.09, yTop - 0.04, mats.champagneGold);
      }
    } else {
      const dx = facing === '+x' ? x2 - 0.015 : x1 + 0.015;
      addBox(g, dx - 0.012, z1, dx + 0.012, z2, 0.09, yTop - 0.04, mats.wardrobeGlass, false, false);
      const doors = Math.max(2, Math.round(Math.abs(z2 - z1) / 0.55));
      const dw = (z2 - z1) / doors;
      for (let i = 0; i <= doors; i++) {
        const sz = z1 + i * dw;
        addBox(g, dx - 0.018, sz - 0.012, dx + 0.018, sz + 0.012, 0.09, yTop - 0.04, mats.champagneGold);
      }
    }
    addBox(g, (x1 + x2) / 2 - 0.02, (z1 + z2) / 2 - 0.02, (x1 + x2) / 2 + 0.02, (z1 + z2) / 2 + 0.02, yTop - 0.10, yTop - 0.07, mats.warmGlow, false, false);
  }

  function addLuxuryCurtain(parent, opts) {
    const { axis = 'x', start, end, trackPos, yBot = 0.03, yTop, mats, inwardSign = 1, hasDrape = true, pelmet = true } = opts;
    const totalSpan = Math.abs(end - start);
    if (totalSpan < 0.7) return;
    const pMin = Math.min(start, end), pMax = Math.max(start, end);
    const halfW = totalSpan / 2 - 0.002;
    const curTop = yTop - 0.03;
    const sheerPleats = Math.max(8, Math.round(halfW * 7));
    const drapePleats = Math.max(4, Math.round(halfW * 4.5));
    const drapeTrack = trackPos + inwardSign * 0.065;

    if (pelmet) {
      if (axis === 'x') {
        addBox(parent, pMin - 0.04, trackPos - 0.04, pMax + 0.04, drapeTrack + inwardSign * 0.06, curTop + 0.01, yTop + 0.02, mats.furnitureMain, false, false);
        addBox(parent, pMin, trackPos - 0.015, pMax, trackPos + 0.015, curTop + 0.005, curTop + 0.015, mats.warmGlow, false, false);
      } else {
        addBox(parent, trackPos - 0.04, pMin - 0.04, drapeTrack + inwardSign * 0.06, pMax + 0.04, curTop + 0.01, yTop + 0.02, mats.furnitureMain, false, false);
        addBox(parent, trackPos - 0.015, pMin, trackPos + 0.015, pMax, curTop + 0.005, curTop + 0.015, mats.warmGlow, false, false);
      }
    }

    const buildWaveMesh = (w, anchorDir, pleats, mat, amp = 0.026) => {
      const segs = Math.max(48, pleats * 10);
      const positions = [], uvs = [], indices = [];
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const along = anchorDir * u * w;
        const wave = Math.sin(u * Math.PI * 2 * pleats) * amp;
        if (axis === 'x') positions.push(along, yBot, wave, along, curTop, wave);
        else positions.push(wave, yBot, along, wave, curTop, along);
        uvs.push(u, 0, u, 1);
      }
      for (let i = 0; i < segs; i++) {
        const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        if (anchorDir > 0) indices.push(a, c, b, b, c, d);
        else indices.push(a, b, c, b, d, c);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, mat);
      mesh.renderOrder = mat === mats.sheerCurtain ? 2 : 1;
      mesh.castShadow = mat !== mats.sheerCurtain;
      mesh.receiveShadow = true;
      return mesh;
    };

    const sheerL = new THREE.Group(), sheerR = new THREE.Group();
    if (axis === 'x') { sheerL.position.set(px(pMin), 0, pz(trackPos)); sheerR.position.set(px(pMax), 0, pz(trackPos)); }
    else { sheerL.position.set(px(trackPos), 0, pz(pMin)); sheerR.position.set(px(trackPos), 0, pz(pMax)); }
    const sMeshL = buildWaveMesh(halfW, 1, sheerPleats, mats.sheerCurtain, 0.024);
    const sMeshR = buildWaveMesh(halfW, -1, sheerPleats, mats.sheerCurtain, 0.024);
    sheerL.add(sMeshL); sheerR.add(sMeshR);
    parent.add(sheerL, sheerR);

    const hitMeshes = [sMeshL, sMeshR];
    let drapeL = null, drapeR = null;
    if (hasDrape) {
      drapeL = new THREE.Group(); drapeR = new THREE.Group();
      if (axis === 'x') { drapeL.position.set(px(pMin), 0, pz(drapeTrack)); drapeR.position.set(px(pMax), 0, pz(drapeTrack)); }
      else { drapeL.position.set(px(drapeTrack), 0, pz(pMin)); drapeR.position.set(px(drapeTrack), 0, pz(pMax)); }
      const dMeshL = buildWaveMesh(halfW, 1, drapePleats, mats.drapeCurtain, 0.034);
      const dMeshR = buildWaveMesh(halfW, -1, drapePleats, mats.drapeCurtain, 0.034);
      drapeL.add(dMeshL); drapeR.add(dMeshR);
      parent.add(drapeL, drapeR);
      hitMeshes.push(dMeshL, dMeshR);
    }

    registerDoor(hitMeshes, {
      isOpen: STATE.curtainsOpen, isCurtain: true, excludeFromAllDoors: true,
      update: (t) => {
        const sx = 1.0 - 0.84 * t, sDepth = 1.0 + 0.35 * t;
        if (axis === 'x') { sheerL.scale.set(sx, 1, sDepth); sheerR.scale.set(sx, 1, sDepth); }
        else { sheerL.scale.set(sDepth, 1, sx); sheerR.scale.set(sDepth, 1, sx); }
        if (hasDrape && drapeL && drapeR) {
          const dSpan = 0.24 - 0.11 * t, dDepth = 1.2 + 0.35 * t;
          if (axis === 'x') { drapeL.scale.set(dSpan, 1, dDepth); drapeR.scale.set(dSpan, 1, dDepth); }
          else { drapeL.scale.set(dDepth, 1, dSpan); drapeR.scale.set(dDepth, 1, dSpan); }
        }
      }
    });
  }

  function addCurvedCornerCurtain(parent, cx, cz, radius, angStart, angEnd, yBot, yTop, mats) {
    const arcLen = Math.abs(angEnd - angStart) * radius;
    const pleats = Math.max(8, Math.round(arcLen * 6));
    const segs = Math.max(48, pleats * 10);
    const curTop = yTop - 0.03;
    const positions = [], uvs = [], indices = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const ang = angStart + (angEnd - angStart) * u;
      const rWave = radius + Math.sin(u * Math.PI * 2 * pleats) * 0.024;
      positions.push(px(cx + Math.cos(ang) * rWave), yBot, pz(cz + Math.sin(ang) * rWave), px(cx + Math.cos(ang) * rWave), curTop, pz(cz + Math.sin(ang) * rWave));
      uvs.push(u, 0, u, 1);
    }
    for (let i = 0; i < segs; i++) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
    const cornerX = px(cx - radius), cornerZ = pz(cz - radius);
    const localPos = [];
    for (let i = 0; i < positions.length; i += 3) {
      localPos.push(positions[i] - cornerX, positions[i + 1], positions[i + 2] - cornerZ);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(localPos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mats.sheerCurtain);
    mesh.renderOrder = 2; mesh.receiveShadow = true;
    const curvePivot = new THREE.Group();
    curvePivot.position.set(cornerX, 0, cornerZ);
    curvePivot.add(mesh);
    parent.add(curvePivot);

    const railPts = [];
    for (let i = 0; i <= 16; i++) {
      const ang = angStart + (angEnd - angStart) * (i / 16);
      railPts.push(new THREE.Vector3(px(cx + Math.cos(ang) * radius), curTop + 0.02, pz(cz + Math.sin(ang) * radius)));
    }
    parent.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 20, 0.025, 8, false), mats.furnitureMain));
    const glowPts = railPts.map(p => new THREE.Vector3(p.x, curTop + 0.005, p.z));
    parent.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(glowPts), 20, 0.012, 6, false), mats.warmGlow));

    registerDoor([mesh], {
      isOpen: STATE.curtainsOpen, isCurtain: true, excludeFromAllDoors: true,
      update: (t) => { const s = 1.0 - 0.82 * t; curvePivot.scale.set(s, 1, s); }
    });
  }

  // -------------------------------------------------------------------------
  // 主户型结构建造 (含两梯一户真轿厢、6.40m 弧形幕墙、双层窗帘、18㎡双弧露台)
  // -------------------------------------------------------------------------
  function buildUnit235(mats, floorType = STATE.floorType, suppressInteract = false) {
    const g = new THREE.Group();
    const H = getWallH235();
    const DH = getDoubleH();
    const DTH = getDoubleTotalH();
    const SLAB = STATE.heightMode === 'structural' ? -0.15 : -0.12;
    const EXT = 0.20, INT = 0.12;

    const regFloor = (mesh, roomId) => {
      if (mesh && !suppressInteract) {
        mesh.userData = { roomId };
        interactiveFloors.push(mesh);
      }
    };

    // A. 结构楼板与分室地面
    addBox(g, 10.55, 0.00, 13.30, 5.75, SLAB, 0.0, mats.slab);
    addBox(g, 13.30, 2.20, 15.82, 7.15, SLAB, 0.0, mats.slab);
    regFloor(addBox(g, 10.65, 0.10, 13.30, 5.75, 0.0, 0.015, mats.foyerTile, false, true), 'foyer');
    regFloor(addBox(g, 13.30, 4.70, 15.40, 5.75, 0.0, 0.015, mats.foyerTile, false, true), 'foyer');

    addBox(g, 6.00, 2.20, 10.55, 6.45, SLAB, 0.0, mats.slab);
    regFloor(addBox(g, 6.08, 2.28, 10.48, 3.95, 0.0, 0.015, mats.wetTile, false, true), 'north_balcony');
    regFloor(addBox(g, 6.08, 3.95, 10.48, 6.45, 0.0, 0.015, mats.tileFloor, false, true), 'kitchen');

    (() => {
      const shape = new THREE.Shape();
      const r = 1.35;
      shape.moveTo(px(r), pz(3.15));
      shape.lineTo(px(6.00), pz(3.15));
      shape.lineTo(px(6.00), pz(11.65));
      shape.lineTo(px(0.00), pz(11.65));
      shape.lineTo(px(0.00), pz(3.15 + r));
      shape.absarc(px(r), pz(3.15 + r), r, Math.PI, Math.PI * 1.5, false);
      shape.closePath();

      const slabGeo = new THREE.ExtrudeGeometry(shape, { depth: Math.abs(SLAB), bevelEnabled: false, curveSegments: 20 });
      slabGeo.rotateX(Math.PI / 2);
      const slabMesh = new THREE.Mesh(slabGeo, mats.slab);
      slabMesh.position.y = 0; slabMesh.receiveShadow = true;
      g.add(slabMesh);

      const flGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.016, bevelEnabled: false, curveSegments: 20 });
      flGeo.rotateX(Math.PI / 2);
      const flMesh = new THREE.Mesh(flGeo, mats.tileFloor);
      flMesh.position.y = 0.016; flMesh.receiveShadow = true;
      g.add(flMesh);
      regFloor(flMesh, 'living');
    })();

    (() => {
      const r = 1.05;
      const shape = new THREE.Shape();
      shape.moveTo(px(0.00), pz(11.65));
      shape.lineTo(px(6.00), pz(11.65));
      shape.lineTo(px(6.00), pz(14.65 - r));
      shape.absarc(px(6.00 - r), pz(14.65 - r), r, 0, Math.PI * 0.5, false);
      shape.lineTo(px(r), pz(14.65));
      shape.absarc(px(r), pz(14.65 - r), r, Math.PI * 0.5, Math.PI, false);
      shape.closePath();

      const slabGeo = new THREE.ExtrudeGeometry(shape, { depth: Math.abs(SLAB), bevelEnabled: false, curveSegments: 18 });
      slabGeo.rotateX(Math.PI / 2);
      const slabMesh = new THREE.Mesh(slabGeo, mats.slab);
      slabMesh.position.y = 0; slabMesh.castShadow = true; slabMesh.receiveShadow = true;
      g.add(slabMesh);

      const deckGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.014, bevelEnabled: false, curveSegments: 18 });
      deckGeo.rotateX(Math.PI / 2);
      const deckMesh = new THREE.Mesh(deckGeo, mats.terraceDeck);
      deckMesh.position.y = 0.010; deckMesh.receiveShadow = true;
      g.add(deckMesh);
      regFloor(deckMesh, 'terrace');
    })();

    addBox(g, 6.00, 6.45, 10.00, 11.65, SLAB, 0.0, mats.slab);
    regFloor(addBox(g, 6.00, 6.45, 10.00, 11.65, 0.0, 0.016, mats.tileFloor, false, true), 'dining');

    addBox(g, 10.00, 5.75, 13.40, 11.65, SLAB, 0.0, mats.slab);
    regFloor(addBox(g, 10.00, 5.75, 13.40, 8.05, 0.0, 0.015, mats.foyerTile, false, true), 'entry_hall');
    regFloor(addBox(g, 10.00, 8.05, 13.40, 11.65, 0.0, 0.015, mats.woodFloor, false, true), 'bed1');

    addBox(g, 13.40, 6.60, 18.90, 11.65, SLAB, 0.0, mats.slab);
    regFloor(addBox(g, 13.40, 7.15, 18.90, 8.05, 0.0, 0.015, mats.tileFloor, false, true), 'hallway');
    regFloor(addBox(g, 15.82, 6.60, 18.90, 7.15, 0.0, 0.015, mats.tileFloor, false, true), 'hallway');
    regFloor(addBox(g, 13.40, 8.05, 15.82, 9.85, 0.0, 0.014, mats.wetTile, false, true), 'bath_g2');
    regFloor(addBox(g, 13.40, 9.85, 15.82, 11.65, 0.0, 0.014, mats.wetTile, false, true), 'bath_g1');
    regFloor(addBox(g, 15.82, 8.05, 18.90, 11.65, 0.0, 0.015, mats.woodFloor, false, true), 'bed2');

    addBox(g, 15.82, 2.20, 22.90, 11.65, SLAB, 0.0, mats.slab);
    regFloor(addBox(g, 15.82, 2.20, 18.90, 4.95, 0.0, 0.014, mats.wetTile, false, true), 'bath_master');
    regFloor(addBox(g, 15.82, 4.95, 18.90, 6.60, 0.0, 0.014, mats.wetTile, false, true), 'bath_pub');
    regFloor(addBox(g, 18.90, 2.20, 22.90, 11.65, 0.0, 0.015, mats.woodFloor, false, true), 'master');

    // B. 独立入户区 (17.7㎡) & 两梯一户双真轿厢核心筒
    addWallX(g, 0.12, 0.24, 10.55, 13.30, H, mats.wallCore, mats, [
      { xStart: 11.35, xEnd: 12.45, sillH: 0.0, topH: 2.30, type: 'door', matDoor: mats.darkBronze, openAngle: Math.PI * 0.35 }
    ]);
    addWallZ(g, 10.65, EXT, 0.12, 5.75, H, mats.wallExt, mats);
    addWallZ(g, 13.20, EXT, 0.12, 2.20, H, mats.wallCore, mats);

    // 北主梯 (2500mm 深: Z:2.20..4.70, 向西 -X 开门)
    (() => {
      const z1 = 2.20, z2 = 4.70, dNorth = 2.85, dSouth = 4.05, doorW = dSouth - dNorth;
      addBox(g, 13.30, z1, 15.82, z1 + 0.16, 0.0, H - 0.002, mats.wallCore);
      addBox(g, 13.30, z2 - 0.16, 15.82, z2, 0.0, H - 0.002, mats.wallCore);
      addBox(g, 15.66, z1 + 0.16, 15.82, z2 - 0.16, 0.0, H - 0.002, mats.wallCore);
      addBox(g, 13.30, z1 + 0.16, 13.48, dNorth, 0.0, H - 0.002, mats.wallCore);
      addBox(g, 13.30, dSouth, 13.48, z2 - 0.16, 0.0, H - 0.002, mats.wallCore);
      addBox(g, 13.30, dNorth, 13.48, dSouth, 2.25, H - 0.002, mats.wallCore);

      addBox(g, 13.45, z1 + 0.22, 15.62, z2 - 0.22, 0.005, 0.016, mats.sillStone, false, true);
      addBox(g, 15.60, z1 + 0.24, 15.64, z2 - 0.24, 0.016, 2.24, mats.walnutWood);
      addBox(g, 15.56, dNorth + 0.10, 15.60, dSouth - 0.10, 0.85, 2.10, mats.champagneGold);
      addBox(g, 15.55, dNorth + 0.14, 15.57, dSouth - 0.14, 0.89, 2.06, mats.sillStone);
      addBox(g, 13.50, z1 + 0.22, 15.60, z1 + 0.25, 0.016, 2.24, mats.walnutWood);
      addBox(g, 13.50, z2 - 0.25, 15.60, z2 - 0.22, 0.016, 2.24, mats.walnutWood);
      addBox(g, 13.55, z1 + 0.26, 15.55, z2 - 0.26, 2.20, 2.25, mats.warmGlow, false, false);
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.85, 10), mats.champagneGold);
      rail.rotation.x = Math.PI / 2; rail.position.set(px(15.48), 0.92, pz((z1 + z2) / 2)); g.add(rail);
      addBox(g, 13.26, dSouth + 0.10, 13.31, dSouth + 0.24, 1.15, 1.48, mats.frame);
      addBox(g, 13.25, dSouth + 0.13, 13.27, dSouth + 0.21, 1.32, 1.44, mats.rgbCyan, false, false);

      addBox(g, 13.26, dNorth - 0.05, 13.34, dNorth, 0.0, 2.28, mats.champagneGold);
      addBox(g, 13.26, dSouth, 13.34, dSouth + 0.05, 0.0, 2.28, mats.champagneGold);
      addBox(g, 13.26, dNorth - 0.05, 13.34, dSouth + 0.05, 2.22, 2.28, mats.champagneGold);
      const leafN = addBox(g, 13.33, dNorth, 13.37, (dNorth + dSouth) / 2 - 0.004, 0.016, 2.22, mats.darkBronze);
      const leafS = addBox(g, 13.33, (dNorth + dSouth) / 2 + 0.004, 13.37, dSouth, 0.016, 2.22, mats.darkBronze);
      registerDoor([leafN, leafS], {
        isOpen: false,
        update: (t) => { leafN.position.z = -(doorW * 0.44) * t; leafS.position.z = (doorW * 0.44) * t; }
      });
    })();

    // 中段 1050mm 礼宾小前室 + 东侧管井
    addBox(g, 15.42, 4.70, 15.82, 5.75, 0.0, H - 0.002, mats.wallCore);

    // 南副梯 (2125×1400mm: Z:5.75..7.15, X:13.40..15.525, 向北 -Z 开门)
    (() => {
      const x1 = 13.40, x2 = 15.525, z1 = 5.75, z2 = 7.15;
      const dWest = 13.95, dEast = 14.98, doorW = dEast - dWest;
      addBox(g, x1, z1, x1 + 0.16, z2, 0.0, H - 0.002, mats.wallCore);
      addBox(g, x2 - 0.16, z1, x2, z2, 0.0, H - 0.002, mats.wallCore);
      addBox(g, x1 + 0.16, z2 - 0.16, x2 - 0.16, z2, 0.0, H - 0.002, mats.wallCore);
      addBox(g, x1 + 0.16, z1, dWest, z1 + 0.18, 0.0, H - 0.002, mats.wallCore);
      addBox(g, dEast, z1, x2 - 0.16, z1 + 0.18, 0.0, H - 0.002, mats.wallCore);
      addBox(g, dWest, z1, dEast, z1 + 0.18, 2.25, H - 0.002, mats.wallCore);
      addBox(g, x2, z1, 15.82, z2, 0.0, H - 0.002, mats.wallCore);

      addBox(g, x1 + 0.18, z1 + 0.18, x2 - 0.18, z2 - 0.18, 0.005, 0.016, mats.sillStone, false, true);
      addBox(g, x1 + 0.20, z2 - 0.20, x2 - 0.20, z2 - 0.16, 0.016, 2.24, mats.walnutWood);
      addBox(g, dWest + 0.08, z2 - 0.23, dEast - 0.08, z2 - 0.20, 0.85, 2.10, mats.champagneGold);
      addBox(g, x1 + 0.22, z1 + 0.20, x2 - 0.22, z2 - 0.22, 2.20, 2.25, mats.warmGlow, false, false);
      addBox(g, dEast + 0.08, z1 - 0.04, dEast + 0.22, z1 + 0.01, 1.15, 1.48, mats.frame);
      addBox(g, dEast + 0.11, z1 - 0.05, dEast + 0.19, z1 - 0.03, 1.32, 1.44, mats.rgbCyan, false, false);

      addBox(g, dWest - 0.05, z1 - 0.04, dWest, z1 + 0.04, 0.0, 2.28, mats.champagneGold);
      addBox(g, dEast, z1 - 0.04, dEast + 0.05, z1 + 0.04, 0.0, 2.28, mats.champagneGold);
      addBox(g, dWest - 0.05, z1 - 0.04, dEast + 0.05, z1 + 0.04, 2.22, 2.28, mats.champagneGold);
      const leafW = addBox(g, dWest, z1 + 0.03, (dWest + dEast) / 2 - 0.004, z1 + 0.07, 0.016, 2.22, mats.darkBronze);
      const leafE = addBox(g, (dWest + dEast) / 2 + 0.004, z1 + 0.03, dEast, z1 + 0.07, 0.016, 2.22, mats.darkBronze);
      registerDoor([leafW, leafE], {
        isOpen: false,
        update: (t) => { leafW.position.x = -(doorW * 0.44) * t; leafE.position.x = (doorW * 0.44) * t; }
      });
    })();

    // 入户装甲大门 (Z=5.75)
    addWallX(g, 5.75, EXT, 10.55, 13.40, H, mats.wallExt, mats, [
      { xStart: 11.10, xEnd: 12.50, sillH: 0.0, topH: 2.42, type: 'door', matDoor: mats.walnutWood, openAngle: -Math.PI * 0.40 }
    ]);

    // C. 北阳台 & 厨房
    addWallX(g, 2.28, EXT, 6.00, 10.55, H, mats.wallExt, mats, [
      { xStart: 6.45, xEnd: 10.10, sillH: 0.06, topH: 2.75, type: 'window' }
    ]);
    addWallZ(g, 6.00, EXT, 2.28, 6.45, H, mats.wallExt, mats);
    addWallZ(g, 10.50, INT, 2.28, 5.75, H, mats.wallInt, mats);
    addWallX(g, 3.95, INT, 6.05, 10.45, H, mats.wallInt, mats, [
      { xStart: 6.45, xEnd: 10.10, sillH: 0.0, topH: 2.65, type: 'sliding' }
    ]);
    addWallX(g, 6.45, INT, 6.05, 10.05, H, mats.wallInt, mats, [
      { xStart: 6.45, xEnd: 9.75, sillH: 0.0, topH: 2.72, type: 'sliding' }
    ]);

    // D. 6.40m 挑高客厅 + NW 弧形飘窗幕墙 + 三面双层窗帘 + 18㎡ 双弧露台
    (() => {
      const sillH = 0.45, midTransomY = 3.16, winTop = DH - 0.12;
      addBox(g, 0.00, 4.50, 0.55, 11.65, 0.0, sillH, mats.wallExt);
      addBox(g, 0.02, 4.50, 0.60, 11.65, sillH, sillH + 0.05, mats.sillStone);
      addBox(g, 0.02, 4.50, 0.08, 11.65, sillH + 0.05, winTop, mats.glass, false, false);
      addBox(g, 0.00, 4.50, 0.10, 11.65, sillH + 0.05, sillH + 0.10, mats.frame);
      addBox(g, 0.00, 4.50, 0.12, 11.65, midTransomY, midTransomY + 0.12, mats.frame);
      addBox(g, 0.00, 4.50, 0.12, 11.65, winTop, DH, mats.wallExt);
      [4.55, 6.30, 8.10, 9.90, 11.60].forEach(mz => addBox(g, 0.00, mz - 0.03, 0.10, mz + 0.03, sillH + 0.05, winTop, mats.frame));

      addBox(g, 1.35, 3.15, 6.00, 3.70, 0.0, sillH, mats.wallExt);
      addBox(g, 1.35, 3.17, 6.00, 3.75, sillH, sillH + 0.05, mats.sillStone);
      addBox(g, 1.35, 3.17, 6.00, 3.23, sillH + 0.05, winTop, mats.glass, false, false);
      addBox(g, 1.35, 3.15, 6.00, 3.25, sillH + 0.05, sillH + 0.10, mats.frame);
      addBox(g, 1.35, 3.15, 6.00, 3.27, midTransomY, midTransomY + 0.12, mats.frame);
      addBox(g, 1.35, 3.15, 6.00, 3.27, winTop, DH, mats.wallExt);
      [1.40, 2.95, 4.50, 5.95].forEach(mx => addBox(g, mx - 0.03, 3.15, mx + 0.03, 3.25, sillH + 0.05, winTop, mats.frame));

      addArcSegmentChain(g, 0.04, 4.50, 0.04, 3.19, 1.35, 3.19, 12, (cx, cz, len, ang) => {
        const mk = (y1, y2, thick, mat) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(len + 0.015, y2 - y1, thick), mat);
          m.position.set(cx, (y1 + y2) / 2, cz); m.rotation.y = -ang;
          m.castShadow = true; m.receiveShadow = true; g.add(m);
        };
        mk(0.0, sillH, 0.12, mats.wallExt);
        mk(sillH + 0.05, sillH + 0.10, 0.10, mats.frame);
        mk(sillH + 0.08, winTop, 0.04, mats.glass);
        mk(midTransomY, midTransomY + 0.12, 0.11, mats.frame);
        mk(winTop, DH, 0.12, mats.wallExt);
        if (STATE.showFacadeTrim235) {
          addChampagneFlutedTrimBar(g, cx, cz, len, ang, midTransomY - 0.06, 0.24, mats);
          addChampagneFlutedTrimBar(g, cx, cz, len, ang, DH - 0.08, 0.28, mats);
        }
      });

      addLuxuryCurtain(g, { axis: 'x', start: 1.38, end: 5.88, trackPos: 3.84, yBot: 0.03, yTop: DH - 0.08, mats, inwardSign: 1, hasDrape: true });
      addCurvedCornerCurtain(g, 1.35, 4.50, 0.67, Math.PI, Math.PI * 1.5, 0.03, DH - 0.08, mats);
      addLuxuryCurtain(g, { axis: 'z', start: 4.50, end: 11.36, trackPos: 0.68, yBot: 0.03, yTop: DH - 0.08, mats, inwardSign: 1, hasDrape: true });
    })();

    (() => {
      const z = 11.65, midY = 3.16, topY = DH - 0.10;
      addBox(g, 0.08, z - 0.04, 5.92, z + 0.04, 0.0, 0.05, mats.frame);
      addBox(g, 0.08, z - 0.05, 5.92, z + 0.05, midY, midY + 0.12, mats.frame);
      addBox(g, 0.08, z - 0.05, 5.92, z + 0.05, topY, DH, mats.wallExt);
      addBox(g, 0.10, z - 0.02, 1.60, z + 0.02, 0.05, midY, mats.glass, false, false);
      addBox(g, 4.40, z - 0.02, 5.90, z + 0.02, 0.05, midY, mats.glass, false, false);
      [0.10, 1.60, 4.40, 5.90].forEach(mx => addBox(g, mx - 0.03, z - 0.04, mx + 0.03, z + 0.04, 0.05, topY, mats.frame));

      const slideL = new THREE.Group(), slideR = new THREE.Group();
      const gl = addBox(slideL, 1.62, z - 0.015, 3.00, z + 0.015, 0.05, midY, mats.glass, false, false);
      const fL = addBox(slideL, 2.97, z - 0.03, 3.01, z + 0.03, 0.05, midY, mats.frame);
      const gr = addBox(slideR, 3.00, z + 0.015, 4.38, z + 0.045, 0.05, midY, mats.glass, false, false);
      const fR = addBox(slideR, 2.99, z + 0.005, 3.03, z + 0.055, 0.05, midY, mats.frame);
      g.add(slideL, slideR);
      registerDoor([gl, fL, gr, fR], {
        isOpen: false,
        update: (t) => { slideL.position.x = -1.25 * t; slideR.position.x = 1.25 * t; }
      });

      addBox(g, 0.10, z - 0.02, 5.90, z + 0.02, midY + 0.12, topY, mats.glass, false, false);
      addBox(g, 2.98, z - 0.03, 3.02, z + 0.03, midY + 0.12, topY, mats.frame);
      addLuxuryCurtain(g, { axis: 'x', start: 0.25, end: 5.75, trackPos: 11.42, yBot: 0.03, yTop: DH - 0.08, mats, inwardSign: -1, hasDrape: true });
    })();

    // 18㎡ 双弧露台护栏与 6.40m 悬挑底衬
    (() => {
      const curbH = 0.14, railH = 1.18, r = 1.05;
      const addStraightRail = (x1, z1, x2, z2) => {
        if (Math.abs(z1 - z2) < 0.01) {
          addBox(g, x1, z1 - 0.04, x2, z1 + 0.04, 0, curbH, mats.wallExt);
          addBox(g, x1, z1 - 0.016, x2, z1 + 0.016, curbH, railH, mats.terraceGlass, false, false);
          addBox(g, x1, z1 - 0.03, x2, z1 + 0.03, railH, railH + 0.04, mats.frame);
          for (let rx = Math.min(x1, x2) + 0.9; rx < Math.max(x1, x2) - 0.4; rx += 1.2) {
            addBox(g, rx - 0.018, z1 - 0.045, rx + 0.018, z1 - 0.018, curbH, railH, mats.frame);
          }
        } else {
          addBox(g, x1 - 0.04, z1, x1 + 0.04, z2, 0, curbH, mats.wallExt);
          addBox(g, x1 - 0.016, z1, x1 + 0.016, z2, curbH, railH, mats.terraceGlass, false, false);
          addBox(g, x1 - 0.03, z1, x1 + 0.03, z2, railH, railH + 0.04, mats.frame);
        }
        if (STATE.showFacadeTrim235) {
          const len = Math.hypot(x2 - x1, z2 - z1);
          const ang = Math.atan2(pz(z2) - pz(z1), px(x2) - px(x1));
          addChampagneFlutedTrimBar(g, px((x1 + x2) / 2), pz((z1 + z2) / 2), len, ang, -0.18, 0.28, mats);
        }
      };
      const addArcRail = (x0, z0, xc, zc, x1, z1) => {
        addArcSegmentChain(g, x0, z0, xc, zc, x1, z1, 10, (cx, cz, len, ang, idx) => {
          const mk = (y1, y2, thick, mat, zOff = 0) => {
            const m = new THREE.Mesh(new THREE.BoxGeometry(len + 0.015, y2 - y1, thick), mat);
            m.position.set(cx + Math.sin(ang) * zOff, (y1 + y2) / 2, cz - Math.cos(ang) * zOff);
            m.rotation.y = -ang;
            g.add(m);
          };
          mk(0, curbH, 0.08, mats.wallExt);
          mk(curbH, railH, 0.03, mats.terraceGlass);
          mk(railH, railH + 0.04, 0.06, mats.frame);
          if (idx % 3 === 1) mk(curbH, railH, 0.025, mats.frame, -0.028);
          if (STATE.showFacadeTrim235) addChampagneFlutedTrimBar(g, cx, cz, len, ang, -0.18, 0.28, mats);
        });
      };

      addStraightRail(0.04, 11.65, 0.04, 14.65 - r);
      addArcRail(0.04, 14.65 - r, 0.04, 14.61, r, 14.61);
      addStraightRail(r, 14.61, 6.00 - r, 14.61);
      addArcRail(6.00 - r, 14.61, 5.96, 14.61, 5.96, 14.65 - r);
      addStraightRail(5.96, 14.65 - r, 5.96, 11.65);

      if (STATE.showCeiling || STATE.showUpperGhost || STATE.showTowerFacade235) {
        const capShape = new THREE.Shape();
        capShape.moveTo(px(0.00), pz(11.70));
        capShape.lineTo(px(6.00), pz(11.70));
        capShape.lineTo(px(6.00), pz(14.65 - r));
        capShape.absarc(px(6.00 - r), pz(14.65 - r), r, 0, Math.PI * 0.5, false);
        capShape.lineTo(px(r), pz(14.65));
        capShape.absarc(px(r), pz(14.65 - r), r, Math.PI * 0.5, Math.PI, false);
        capShape.closePath();
        const capGeo = new THREE.ExtrudeGeometry(capShape, { depth: 0.03, bevelEnabled: false, curveSegments: 18 });
        capGeo.rotateX(Math.PI / 2);
        const capMesh = new THREE.Mesh(capGeo, mats.walnutWood);
        capMesh.position.y = DTH - 0.16;
        capMesh.castShadow = true;
        g.add(capMesh);
      }
    })();

    // E. 餐厅、静区卧卫墙体、飘窗及全屋窗帘
    addEnclosedFacadeX(g, 6.00, 10.00, 11.55, 11.65, H, mats, { casementSide: 'left', casementW: 0.85 });
    addLuxuryCurtain(g, { axis: 'x', start: 6.15, end: 9.88, trackPos: 11.42, yBot: 0.03, yTop: H - 0.04, mats, inwardSign: -1, hasDrape: true });

    addWallZ(g, 10.00, INT, 8.05, 11.65, H, mats.wallInt, mats);
    addWallX(g, 8.05, INT, 10.00, 18.90, H, mats.wallInt, mats, [
      { xStart: 10.25, xEnd: 11.15, sillH: 0.0, topH: 2.20, type: 'door' },
      { xStart: 13.70, xEnd: 14.50, sillH: 0.0, topH: 2.15, type: 'door' },
      { xStart: 16.05, xEnd: 16.95, sillH: 0.0, topH: 2.20, type: 'door' }
    ]);

    addWallZ(g, 13.40, INT, 8.05, 11.65, H, mats.wallInt, mats);
    addWallZ(g, 15.82, INT, 2.20, 11.65, H, mats.wallInt, mats);
    addWallX(g, 9.85, INT, 13.46, 15.76, H, mats.wallInt, mats, [
      { xStart: 14.90, xEnd: 15.65, sillH: 0.0, topH: 2.15, type: 'door' }
    ]);

    addWallX(g, 11.60, EXT, 10.00, 18.90, H, mats.wallExt, mats, [
      { xStart: 10.25, xEnd: 13.15, sillH: 0.50, topH: 2.72, type: 'window' },
      { xStart: 13.85, xEnd: 15.40, sillH: 0.85, topH: 2.60, type: 'window' },
      { xStart: 16.05, xEnd: 18.65, sillH: 0.50, topH: 2.72, type: 'window' }
    ]);
    addBox(g, 10.25, 11.65, 13.15, 12.18, 0.0, 0.50, mats.wallExt);
    addBox(g, 10.25, 11.45, 13.15, 12.18, 0.50, 0.54, mats.sillStone);
    addBox(g, 16.05, 11.65, 18.65, 12.18, 0.0, 0.50, mats.wallExt);
    addBox(g, 16.05, 11.45, 18.65, 12.18, 0.50, 0.54, mats.sillStone);
    addLuxuryCurtain(g, { axis: 'x', start: 10.28, end: 13.12, trackPos: 11.55, yBot: 0.54, yTop: H - 0.04, mats, inwardSign: -1, hasDrape: true });
    addLuxuryCurtain(g, { axis: 'x', start: 16.08, end: 18.62, trackPos: 11.55, yBot: 0.54, yTop: H - 0.04, mats, inwardSign: -1, hasDrape: true });

    addWallX(g, 2.28, EXT, 15.82, 22.90, H, mats.wallExt, mats, [
      { xStart: 16.20, xEnd: 18.50, sillH: 0.55, topH: 2.65, type: 'window' },
      { xStart: 19.30, xEnd: 22.40, sillH: 0.55, topH: 2.68, type: 'window' }
    ]);
    addWallX(g, 4.95, INT, 15.82, 18.90, H, mats.wallInt, mats);
    addWallX(g, 6.60, INT, 15.82, 18.90, H, mats.wallInt, mats, [
      { xStart: 17.80, xEnd: 18.60, sillH: 0.0, topH: 2.15, type: 'door' }
    ]);
    addWallZ(g, 18.90, INT, 2.28, 11.65, H, mats.wallInt, mats, [
      { zStart: 3.10, zEnd: 4.00, sillH: 0.0, topH: 2.18, type: 'door' },
      { zStart: 6.75, zEnd: 7.65, sillH: 0.0, topH: 2.25, type: 'door', openAngle: Math.PI * 0.44 }
    ]);

    addEnclosedFacadeX(g, 18.90, 22.86, 11.55, 11.65, H, mats, { casementSide: 'right', casementW: 0.88 });
    addLuxuryCurtain(g, { axis: 'x', start: 19.05, end: 22.66, trackPos: 11.42, yBot: 0.03, yTop: H - 0.04, mats, inwardSign: -1, hasDrape: true });
    addWallZ(g, 22.84, EXT, 2.28, 11.65, H, mats.wallExt, mats, [
      { zStart: 6.50, zEnd: 10.80, sillH: 0.45, topH: 2.75, type: 'window' }
    ]);
    addLuxuryCurtain(g, { axis: 'z', start: 6.52, end: 10.78, trackPos: 22.62, yBot: 0.46, yTop: H - 0.04, mats, inwardSign: -1, hasDrape: true });
    addLuxuryCurtain(g, { axis: 'x', start: 19.32, end: 22.38, trackPos: 2.48, yBot: 0.56, yTop: H - 0.04, mats, inwardSign: 1, hasDrape: true });

    if (STATE.showFacadeTrim235) {
      addSuperFluidPier(g, 6.00, 11.72, DH, mats);
      addSuperFluidPier(g, 10.00, 11.72, H, mats);
      addSuperFluidPier(g, 18.90, 11.72, H, mats);
      addSuperFluidPier(g, 22.84, 11.72, H, mats);
      addChampagneFlutedTrimBar(g, px(14.45), pz(11.72), 16.90, 0, -0.18, 0.26, mats);
    }

    if (floorType === 'even') {
      const wrap = new THREE.Group();
      wrap.add(g);
      wrap.scale.x = -1;
      return wrap;
    }
    return g;
  }

  // -------------------------------------------------------------------------
  // 室内软装与家具摆位
  // -------------------------------------------------------------------------
  function buildFurniture235(mats, floorType = STATE.floorType) {
    const g = new THREE.Group();
    const H = getWallH235(), DH = getDoubleH();

    addBox(g, 1.35, 5.20, 4.95, 9.60, 0.016, 0.028, mats.rugWarm, false, true);
    placeRealFurniture(g, './models/glam_velvet_sofa/glam_velvet_sofa.glb', {
      x: 2.15, z: 7.20, y: 0.028, targetW: 1.15, targetD: 3.10, targetH: 0.84, rotY: Math.PI / 2,
      lightStyle: false, materialOverrides: SOFA_CREAM_OVERRIDES
    });
    placeRealFurniture(g, './models/coffee_table_round_01/coffee_table_round_01_1k.gltf', {
      x: 3.65, z: 7.20, y: 0.028, targetW: 1.25, targetD: 1.25, targetH: 0.42,
      tintHex: 0xf8f6f2, liftEmissive: 0x3b352d, liftIntensity: 0.22
    });
    placeRealFurniture(g, './models/ceramic_vase_02/ceramic_vase_02_1k.gltf', {
      x: 3.55, z: 7.12, y: 0.45, targetW: 0.18, targetD: 0.18, targetH: 0.28, collidable: false
    });
    placeRealFurniture(g, './models/pour_over_coffee/pour_over_coffee.glb', {
      x: 3.82, z: 7.35, y: 0.45, targetW: 0.18, targetD: 0.18, targetH: 0.20, collidable: false
    });
    placeRealFurniture(g, './models/mid_century_lounge_chair/mid_century_lounge_chair_1k.gltf', {
      x: 3.45, z: 9.20, y: 0.028, targetW: 0.85, targetD: 0.85, targetH: 0.78, rotY: Math.PI * 0.82
    });
    placeRealFurniture(g, './models/sheen_chair/sheen_chair.glb', {
      x: 3.55, z: 5.20, y: 0.028, targetW: 0.84, targetD: 0.68, targetH: 0.76, rotY: -Math.PI * 0.22,
      lightStyle: false, materialOverrides: CHAIR_OATMEAL_OVERRIDES
    });
    placeRealFurniture(g, './models/potted_plant_02/potted_plant_02_1k.gltf', {
      x: 1.25, z: 4.35, y: 0.02, targetW: 0.58, targetD: 0.58, targetH: 1.65, modernPot: true
    });

    // 6.40m 通顶普拉达绿+雪山岩板挑高电视背景墙
    addBox(g, 5.86, 4.10, 5.92, 6.38, 0.02, DH - 0.05, mats.rockSlab);
    addBox(g, 5.82, 4.12, 5.86, 4.45, 0.02, DH - 0.05, mats.pradaGreen);
    addBox(g, 5.82, 6.02, 5.86, 6.36, 0.02, DH - 0.05, mats.pradaGreen);
    addBox(g, 5.84, 4.46, 5.86, 4.49, 0.05, DH - 0.08, mats.warmGlow, false, false);
    addBox(g, 5.84, 5.98, 5.86, 6.01, 0.05, DH - 0.08, mats.warmGlow, false, false);
    addBox(g, 5.38, 4.25, 5.86, 6.22, 0.22, 0.48, mats.walnutWood);
    addBox(g, 5.36, 4.23, 5.86, 6.24, 0.48, 0.52, mats.rockSlab);
    addBox(g, 5.79, 4.55, 5.84, 5.95, 0.78, 1.98, mats.frame);

    // 6.40m 环状香槟金艺术吊灯
    (() => {
      const cx = px(3.15), cz = pz(7.20), topY = DH - 0.05;
      [0.0, 0.45, -0.45].forEach((ox, idx) => {
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 2.5 + idx * 0.25, 6), mats.champagneGold);
        cord.position.set(cx + ox, topY - (2.5 + idx * 0.25) / 2, cz);
        g.add(cord);
      });
      [1.15, 0.82, 0.50].forEach((rad, idx) => {
        const ringY = topY - 1.55 - idx * 0.58;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.022, 12, 48), mats.champagneGold);
        ring.rotation.x = Math.PI / 2; ring.rotation.z = idx * 0.14; ring.position.set(cx, ringY, cz);
        const glow = new THREE.Mesh(new THREE.TorusGeometry(rad - 0.01, 0.012, 8, 40), mats.warmGlow);
        glow.rotation.x = Math.PI / 2; glow.rotation.z = idx * 0.14; glow.position.set(cx, ringY - 0.015, cz);
        g.add(ring, glow);
      });
    })();

    // 餐厅区
    const dtX = 7.95, dtZ = 9.00;
    const dTop = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.045, 36), mats.rockSlab);
    dTop.position.set(px(dtX), 0.76, pz(dtZ)); dTop.castShadow = true;
    const dBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.74, 24), mats.walnutWood);
    dBase.position.set(px(dtX), 0.37, pz(dtZ)); dBase.castShadow = true;
    g.add(dTop, dBase);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      placeRealFurniture(g, './models/sheen_chair/sheen_chair.glb', {
        x: dtX + Math.cos(ang) * 1.12, z: dtZ + Math.sin(ang) * 1.12, y: 0.02,
        targetW: 0.52, targetD: 0.54, targetH: 0.80, rotY: -ang - Math.PI / 2,
        lightStyle: false, materialOverrides: CHAIR_OATMEAL_OVERRIDES
      });
    }
    addBox(g, 9.48, 7.90, 9.94, 10.60, 0.02, 0.86, mats.walnutWood);
    addBox(g, 9.46, 7.88, 9.94, 10.62, 0.86, 0.90, mats.rockSlab);
    addGlassWardrobe235(g, 9.52, 7.92, 9.94, 10.58, H - 0.08, mats, '-x');

    // 18㎡ 露台软装
    const swingPivot = new THREE.Group();
    swingPivot.position.set(px(1.35), 2.05, pz(13.10));
    const swStand = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 0.04, 24), mats.frame);
    swStand.position.set(px(1.35), 0.03, pz(13.10));
    const swPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 2.05, 12), mats.frame);
    swPole.position.set(px(1.05), 1.02, pz(13.10));
    const swBasket = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 12, 0, Math.PI * 1.4), mats.fabricWarm);
    swBasket.position.y = -0.95; swBasket.rotation.y = Math.PI * 0.3;
    swingPivot.add(swBasket);
    g.add(swStand, swPole, swingPivot);
    swayingItems.push({ pivot: swingPivot, phase: 0.4 });

    placeRealFurniture(g, './models/coffee_table_round_01/coffee_table_round_01_1k.gltf', {
      x: 3.10, z: 13.15, y: 0.02, targetW: 0.92, targetD: 0.92, targetH: 0.42
    });
    placeRealFurniture(g, './models/mid_century_lounge_chair/mid_century_lounge_chair_1k.gltf', {
      x: 4.35, z: 12.95, y: 0.02, targetW: 0.82, targetD: 0.82, targetH: 0.76, rotY: -Math.PI * 0.65
    });
    addBox(g, 1.85, 14.08, 4.35, 14.48, 0.96, 1.02, mats.rockSlab);
    addBox(g, 1.95, 14.22, 2.02, 14.36, 0.02, 0.96, mats.frame);
    addBox(g, 4.18, 14.22, 4.25, 14.36, 0.02, 0.96, mats.frame);
    placeRealFurniture(g, './models/potted_plant_04/potted_plant_04_1k.gltf', {
      x: 5.25, z: 13.85, y: 0.02, targetW: 0.48, targetD: 0.48, targetH: 0.92, modernPot: true
    });
    placeRealFurniture(g, './models/potted_plant_02/potted_plant_02_1k.gltf', {
      x: 5.35, z: 12.35, y: 0.02, targetW: 0.56, targetD: 0.56, targetH: 1.45, modernPot: true
    });

    // 厨房与北阳台
    addBox(g, 6.10, 4.05, 6.72, 6.38, 0.02, 0.86, mats.cabinetMat);
    addBox(g, 6.10, 4.05, 6.75, 6.38, 0.86, 0.90, mats.rockSlab);
    addBox(g, 9.80, 4.05, 10.42, 6.38, 0.02, 2.55, mats.walnutWood);
    addBox(g, 7.65, 4.75, 8.95, 5.75, 0.02, 0.86, mats.cabinetMat);
    addBox(g, 7.60, 4.72, 9.00, 5.78, 0.86, 0.91, mats.rockSlab);
    addBox(g, 6.15, 2.38, 7.60, 3.05, 0.02, 0.88, mats.furnitureMain);
    addBox(g, 9.40, 2.38, 10.40, 3.05, 0.02, 1.75, mats.furnitureMain);

    // 独立入户区 (东墙端景避让北消防门)
    addGlassWardrobe235(g, 10.76, 0.45, 11.34, 3.85, H - 0.10, mats, '+x');
    addBox(g, 12.60, 0.45, 13.08, 1.85, 0.02, 0.45, mats.fabricWarm);
    addBox(g, 13.04, 0.55, 13.10, 1.75, 0.85, 2.25, mats.pradaGreen);

    // 主卧 39.2㎡ + 主卫 10.9㎡
    addBox(g, 19.05, 8.20, 19.18, 11.10, 0.02, 2.65, mats.walnutWood);
    addBox(g, 19.18, 8.75, 21.38, 10.65, 0.18, 0.46, mats.fabricWarm);
    addBox(g, 19.18, 8.70, 19.35, 10.70, 0.46, 1.15, mats.furnitureMain);
    addBox(g, 19.18, 8.25, 19.65, 8.68, 0.32, 0.52, mats.walnutWood);
    addBox(g, 19.18, 10.72, 19.65, 11.15, 0.32, 0.52, mats.walnutWood);
    placeRealFurniture(g, './models/mid_century_lounge_chair/mid_century_lounge_chair_1k.gltf', {
      x: 22.05, z: 10.65, y: 0.02, targetW: 0.82, targetD: 0.82, targetH: 0.78, rotY: -Math.PI * 0.72
    });
    addGlassWardrobe235(g, 18.96, 2.50, 19.56, 6.20, H - 0.08, mats, '+x');
    addGlassWardrobe235(g, 22.22, 2.50, 22.78, 6.20, H - 0.08, mats, '-x');
    addBox(g, 20.55, 3.70, 21.25, 5.20, 0.02, 0.88, mats.walnutWood);
    addBox(g, 20.52, 3.68, 21.28, 5.22, 0.88, 0.92, mats.wardrobeGlass);

    addBox(g, 16.45, 2.38, 18.15, 3.15, 0.06, 0.62, mats.ceramic);
    addBox(g, 15.90, 3.40, 16.50, 4.88, 0.42, 0.85, mats.rockSlab);
    addBox(g, 17.75, 3.85, 18.85, 4.90, 0.02, 2.25, mats.glass, false, false);

    // 次卧 1 / 次卧 2 / 客卫
    addBox(g, 10.80, 9.15, 12.35, 11.10, 0.16, 0.44, mats.fabricWarm);
    addBox(g, 10.75, 11.00, 12.40, 11.15, 0.44, 1.08, mats.furnitureMain);
    addGlassWardrobe235(g, 12.76, 8.15, 13.32, 10.45, H - 0.08, mats, '-x');
    addBox(g, 10.10, 8.30, 10.70, 9.65, 0.72, 0.76, mats.furnitureWood);

    addBox(g, 16.95, 9.15, 18.45, 11.10, 0.16, 0.44, mats.fabricWarm);
    addBox(g, 16.90, 11.00, 18.50, 11.15, 0.44, 1.08, mats.furnitureMain);
    addGlassWardrobe235(g, 15.90, 8.15, 16.45, 10.45, H - 0.08, mats, '+x');

    addBox(g, 13.50, 10.70, 14.10, 11.55, 0.42, 0.84, mats.rockSlab);
    addBox(g, 13.50, 8.15, 14.10, 9.05, 0.42, 0.84, mats.rockSlab);
    addBox(g, 15.92, 5.15, 16.52, 6.45, 0.42, 0.84, mats.rockSlab);

    if (floorType === 'even') {
      const wrap = new THREE.Group();
      wrap.add(g);
      wrap.scale.x = -1;
      return wrap;
    }
    return g;
  }

  function buildCeiling235(mats, floorType = STATE.floorType, shadowOnly = false) {
    const g = new THREE.Group();
    const singleTop = getSingleFloorH(), singleBot = Math.min(getWallH235(), singleTop - 0.12);
    const doubleTop = getDoubleTotalH(), doubleBot = Math.min(getDoubleH(), doubleTop - 0.12);
    const cMat = shadowOnly ? new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }) : mats.ceilingMat;

    addBox(g, 6.00, 2.20, 10.55, 6.45, singleBot, singleTop, cMat, true, false);
    addBox(g, 10.55, 0.00, 15.82, 7.15, singleBot, singleTop, cMat, true, false);
    addBox(g, 6.00, 6.45, 18.90, 11.65, singleBot, singleTop, cMat, true, false);
    addBox(g, 15.82, 2.20, 22.90, 11.65, singleBot, singleTop, cMat, true, false);
    addBox(g, 0.00, 3.15, 6.00, 11.65, doubleBot, doubleTop, cMat, true, false);

    if (shadowOnly) g.traverse(o => { if (o.isMesh) o.raycast = () => {}; });
    if (floorType === 'even') {
      const wrap = new THREE.Group();
      wrap.add(g);
      wrap.scale.x = -1;
      return wrap;
    }
    return g;
  }

  function buildInterlockedUpperShell(mats, floorType) {
    const g = new THREE.Group();
    const H = getWallH235(), DH = getDoubleH(), DTH = getDoubleTotalH();
    const isEven = floorType === 'even';
    const livX1 = isEven ? 16.90 : 0.00;
    const livX2 = isEven ? 22.90 : 6.00;
    const midX1 = 6.00, midX2 = 16.90;

    addBox(g, midX1, 2.20, midX2, 11.65, -0.15, 0.0, mats.slab);
    addWallX(g, 11.60, 0.18, midX1, midX2, H, mats.wallExt, mats, [
      { xStart: midX1 + 0.50, xEnd: midX1 + 3.60, sillH: 0.50, topH: 2.72, type: 'window' },
      { xStart: midX1 + 4.40, xEnd: midX1 + 6.90, sillH: 0.50, topH: 2.72, type: 'window' },
      { xStart: midX1 + 7.50, xEnd: midX2 - 0.50, sillH: 0.50, topH: 2.72, type: 'window' }
    ]);
    addWallX(g, 2.28, 0.18, midX1, midX2, H, mats.wallExt, mats, [
      { xStart: midX1 + 0.60, xEnd: midX2 - 0.60, sillH: 0.55, topH: 2.65, type: 'window' }
    ]);
    addBox(g, midX1, 2.20, midX2, 11.65, H, getSingleFloorH(), mats.slab);
    if (STATE.showFacadeTrim235) {
      addChampagneFlutedTrimBar(g, px((midX1 + midX2) / 2), pz(11.72), midX2 - midX1, 0, -0.18, 0.26, mats);
    }

    addBox(g, livX1, 3.15, livX2, 11.65, -0.15, 0.0, mats.slab);
    addBox(g, livX1 + 0.04, 11.60, livX2 - 0.04, 11.66, 0.0, DH - 0.10, mats.glass, false, false);
    addBox(g, livX1, 11.58, livX2, 11.68, 3.16, 3.28, mats.frame);
    addBox(g, livX1, 11.58, livX2, 11.68, DH - 0.10, DH, mats.wallExt);
    const outerSideX = isEven ? 22.84 : 0.06;
    addBox(g, outerSideX - 0.04, 3.15, outerSideX + 0.04, 11.65, 0.45, DH - 0.10, mats.glass, false, false);
    addBox(g, outerSideX - 0.06, 3.15, outerSideX + 0.06, 11.65, 3.16, 3.28, mats.frame);
    addBox(g, livX1, 3.15, livX2, 11.65, DH, DTH, mats.slab);

    const r = 1.05;
    const tShape = new THREE.Shape();
    tShape.moveTo(px(livX1), pz(11.65));
    tShape.lineTo(px(livX2), pz(11.65));
    tShape.lineTo(px(livX2), pz(14.65 - r));
    tShape.absarc(px(livX2 - r), pz(14.65 - r), r, 0, Math.PI * 0.5, false);
    tShape.lineTo(px(livX1 + r), pz(14.65));
    tShape.absarc(px(livX1 + r), pz(14.65 - r), r, Math.PI * 0.5, Math.PI, false);
    tShape.closePath();
    const tSlabGeo = new THREE.ExtrudeGeometry(tShape, { depth: 0.16, bevelEnabled: false, curveSegments: 16 });
    tSlabGeo.rotateX(Math.PI / 2);
    const tSlab = new THREE.Mesh(tSlabGeo, mats.slab);
    tSlab.position.y = 0; tSlab.castShadow = true; tSlab.receiveShadow = true;
    g.add(tSlab);

    addBox(g, livX1 + r, 14.59, livX2 - r, 14.63, 0.14, 1.18, mats.terraceGlass, false, false);
    addBox(g, livX1 + r, 14.57, livX2 - r, 14.65, 1.18, 1.22, mats.frame);
    addBox(g, livX1 + 0.02, 11.65, livX1 + 0.06, 14.65 - r, 0.14, 1.18, mats.terraceGlass, false, false);
    addBox(g, livX2 - 0.06, 11.65, livX2 - 0.02, 14.65 - r, 0.14, 1.18, mats.terraceGlass, false, false);
    if (STATE.showFacadeTrim235) {
      addChampagneFlutedTrimBar(g, px((livX1 + livX2) / 2), pz(14.62), 6.00 - 2 * r, 0, -0.18, 0.28, mats);
      addSuperFluidPier(g, livX1, 11.72, DTH, mats);
      addSuperFluidPier(g, livX2, 11.72, DTH, mats);
    }
    return g;
  }

  function buildUpperStack(mats) {
    const g = new THREE.Group();
    const upperType = STATE.floorType === 'odd' ? 'even' : 'odd';
    const H0 = getSingleFloorH();

    if (STATE.upperMode === 'solid') {
      const upper = buildInterlockedUpperShell(mats, upperType);
      upper.position.y = H0;
      g.add(upper);
    } else {
      const x1 = upperType === 'even' ? 16.90 : 0.00;
      const x2 = upperType === 'even' ? 22.90 : 6.00;
      const b = addBox(g, x1, 3.15, x2, 14.65, H0, H0 * 3, mats.ghostUpper, false, false);
      if (b) {
        const line = new THREE.LineSegments(new THREE.EdgesGeometry(b.geometry), new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.45 }));
        line.position.copy(b.position);
        g.add(line);
      }
    }
    return g;
  }

  function buildTowerFacade(mats) {
    const g = new THREE.Group();
    const H0 = getSingleFloorH();
    const oppType = STATE.floorType === 'odd' ? 'even' : 'odd';
    for (let fl = 1; fl <= 5; fl++) {
      const ft = (fl % 2 === 0) ? STATE.floorType : oppType;
      const shell = buildInterlockedUpperShell(mats, ft);
      shell.position.y = fl * H0;
      g.add(shell);
    }
    const capX1 = oppType === 'even' ? 0.0 : 6.00;
    const capX2 = oppType === 'even' ? 16.90 : 22.90;
    addBox(g, capX1, 2.20, capX2, 11.65, 6 * H0, 6 * H0 + getSingleFloorH(), mats.wallExt);
    addBox(g, capX1, 11.60, capX2, 11.66, 6 * H0 + 0.45, 6 * H0 + getWallH235() - 0.15, mats.glass, false, false);
    if (STATE.showFacadeTrim235) {
      addChampagneFlutedTrimBar(g, px((capX1 + capX2) / 2), pz(11.72), capX2 - capX1, 0, 6 * H0 - 0.18, 0.26, mats);
    }

    const roofY = 6 * H0 + getSingleFloorH();
    addBox(g, 0.0, 2.20, 22.90, 11.65, roofY, roofY + 0.35, mats.wallExt);
    addBox(g, 0.0, 2.15, 22.90, 11.72, roofY + 0.35, roofY + 0.55, mats.champagneGold);
    addBox(g, 0.0, 2.20, 5.20, 11.65, roofY + 0.55, roofY + 1.55, mats.champagneGold);
    addBox(g, 17.70, 2.20, 22.90, 11.65, roofY + 0.55, roofY + 1.55, mats.champagneGold);
    addBox(g, 5.20, 2.20, 17.70, 11.65, roofY + 0.55, roofY + 1.05, mats.champagneSilver);
    return g;
  }

  function buildLabels235(onSelectRoom) {
    const g = new THREE.Group();
    for (const r of getRooms()) {
      const el = document.createElement('div');
      el.className = `room-label ${r.tagCls}`;
      el.innerHTML = `<strong>${r.name}</strong><span class="sub">${r.area} · ${r.hLabel}</span>`;
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        onSelectRoom(r);
      });
      const obj = new CSS2DObject(el);
      const yPos = r.id === 'living' ? 3.40 : (r.id === 'terrace' ? 1.80 : 1.50);
      obj.position.set(px(r.cx), yPos, pz(r.cz));
      g.add(obj);
    }
    return g;
  }

  function addDimLine(parent, p1, p2, text) {
    const geo = new THREE.BufferGeometry().setFromPoints([p1, p2]);
    parent.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.78 })));
    const div = document.createElement('div');
    div.className = 'dim-label';
    div.textContent = text;
    const lbl = new CSS2DObject(div);
    lbl.position.copy(p1).add(p2).multiplyScalar(0.5);
    parent.add(lbl);
  }

  function buildDims235() {
    const g = new THREE.Group();
    const y = 0.06;
    const fx = (x) => px(floorX(x));

    addDimLine(g, new THREE.Vector3(px(0), y, pz(15.35)), new THREE.Vector3(px(22.90), y, pz(15.35)), '总面宽 22900mm');
    addDimLine(g, new THREE.Vector3(fx(0), y, pz(14.90)), new THREE.Vector3(fx(6.00), y, pz(14.90)), '露台/客厅 6000');
    addDimLine(g, new THREE.Vector3(fx(6.00), y, pz(12.25)), new THREE.Vector3(fx(10.00), y, pz(12.25)), '餐厅 4000');
    addDimLine(g, new THREE.Vector3(fx(10.00), y, pz(12.25)), new THREE.Vector3(fx(13.40), y, pz(12.25)), '次卧1 3400');
    addDimLine(g, new THREE.Vector3(fx(13.40), y, pz(12.25)), new THREE.Vector3(fx(15.825), y, pz(12.25)), '客卫 2425');
    addDimLine(g, new THREE.Vector3(fx(15.825), y, pz(12.25)), new THREE.Vector3(fx(18.90), y, pz(12.25)), '次卧2 3075');
    addDimLine(g, new THREE.Vector3(fx(18.90), y, pz(12.25)), new THREE.Vector3(fx(22.90), y, pz(12.25)), '主卧 4000');

    const sideX = STATE.floorType === 'odd' ? -0.90 : 23.80;
    addDimLine(g, new THREE.Vector3(px(sideX), y, pz(0.00)), new THREE.Vector3(px(sideX), y, pz(14.65)), '总进深 14650mm');
    addDimLine(g, new THREE.Vector3(fx(6.00), y, pz(11.65)), new THREE.Vector3(fx(6.00), y, pz(14.65)), '露台深 3000');
    addDimLine(g, new THREE.Vector3(fx(6.00), y, pz(1.85)), new THREE.Vector3(fx(10.55), y, pz(1.85)), '北阳台/厨房 4550');
    return g;
  }

  function buildHeightBar235() {
    const g = new THREE.Group();
    const livingSideX = STATE.floorType === 'odd' ? -0.85 : 23.75;
    const quietSideX = STATE.floorType === 'odd' ? 23.75 : -0.85;

    const drawBar = (wx, wz, hTotal, text, colorHex, bg) => {
      const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(wx, 0, wz), new THREE.Vector3(wx, hTotal, wz)]);
      g.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: colorHex })));
      [0, hTotal].forEach(yy => {
        const tick = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(wx - 0.22, yy, wz), new THREE.Vector3(wx + 0.22, yy, wz)]);
        g.add(new THREE.Line(tick, new THREE.LineBasicMaterial({ color: colorHex })));
      });
      const div = document.createElement('div');
      div.className = 'dim-label';
      div.style.background = bg;
      div.style.color = '#fff';
      div.textContent = text;
      const lbl = new CSS2DObject(div);
      lbl.position.set(wx, hTotal / 2, wz);
      g.add(lbl);
    };

    drawBar(px(livingSideX), pz(8.0), getDoubleTotalH(), '客厅挑高 6.40m (2层通高)', 0xf59e0b, 'rgba(217, 119, 6, 0.92)');
    drawBar(px(quietSideX), pz(7.0), getSingleFloorH(), '静区标准层高 3.20m', 0x818cf8, 'rgba(79, 70, 229, 0.92)');
    return g;
  }

  function buildScene(mats, rootGroup, onSelectRoom) {
    const ceilShadowOnly = !STATE.showCeiling && STATE.realSunRoof;
    const siteRoot = new THREE.Group();
    siteRoot.position.set(SITE_235_OFFSET.x, 0, SITE_235_OFFSET.z);

    const structureGroup = buildUnit235(mats, STATE.floorType, false);
    const furnitureGroup = buildFurniture235(mats, STATE.floorType);
    const ceilingGroup = buildCeiling235(mats, STATE.floorType, ceilShadowOnly);
    const upperStackGroup = STATE.showUpperGhost ? buildUpperStack(mats) : new THREE.Group();
    const towerGroup = STATE.showTowerFacade235 ? buildTowerFacade(mats) : new THREE.Group();
    const labelGroup = buildLabels235(onSelectRoom);
    const dimGroup = buildDims235();
    const heightBarGroup = buildHeightBar235();

    siteRoot.add(
      structureGroup, furnitureGroup, ceilingGroup,
      upperStackGroup, towerGroup, labelGroup, dimGroup, heightBarGroup
    );
    rootGroup.add(siteRoot);
    return {
      siteRoot,
      structureGroup, furnitureGroup, ceilingGroup,
      upperStackGroup, towerGroup, labelGroup, dimGroup, heightBarGroup
    };
  }

  return {
    TOTAL_W,
    TOTAL_D,
    getRooms,
    getRoomZones,
    getCamPreset,
    buildScene
  };
}
