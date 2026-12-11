/* WhiteBoard — a simple offline whiteboard PWA */
(() => {
  'use strict';

  const VERSION = '1.17.0';
  const STORE_KEY = 'whiteboard.v1';

  // ---------- Constants ----------
  const PALETTE = [
    '#111111', '#1f4fe0', '#e02424', '#16a34a',
    '#facc15', '#f97316', '#ec4899', '#7c3aed',
    '#9f1239', '#dc2626', '#f87171', '#fdba74',
    '#b7791f', '#92400e', '#713f12', '#3f2a1d',
    '#fde047', '#a3e635', '#4d7c0f', '#808000',
    '#2f855a', '#2dd4bf', '#7dd3fc', '#0e7490',
    '#1e1b8a', '#0b2545', '#b794f4', '#a21caf',
    '#f9a8d4', '#64748b', '#ffffff',
  ];
  const DEFAULT_MARKERS = ['#111111', '#1f4fe0', '#e02424'];
  const PEN_SIZES = [3, 6, 12];        // old 3-step sizes, used to migrate saved boards
  const ERASER_SIZES = [18, 40, 90];
  const PEN_RANGE = [1.5, 40];         // slider range, board units
  const ERASER_RANGE = [8, 150];
  const PEN_COUNT = DEFAULT_MARKERS.length;
  const ERASER = PEN_COUNT; // eraser sits right after the pens in the tray
  const LASER = ERASER + 1;  // then the laser pointer
  const HL = LASER + 1;      // highlighter
  const LASSO = HL + 1;      // lasso select
  const TEXT = LASSO + 1;    // text boxes
  const HL_PALETTE = ['#ffe14d', '#b5f25c', '#6fe3ff', '#ff94dc', '#ffb54d', '#c9a6ff', '#ff6b6b', '#9aa0a6'];
  const HL_RANGE = [8, 60];
  const TEXT_RANGE = [12, 120];
  const HL_ALPHA = 0.38;
  const TEXT_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", "PingFang TC", "Noto Sans TC", sans-serif';
  const TEXT_LH = 1.25; // line height, in font sizes

  const BOARDS = [
    { id: 'white', name: 'b_white', bg: '#ffffff', line: 'rgba(70,110,180,.22)', dark: false },
    { id: 'cream', name: 'b_cream', bg: '#fbf7ec', line: 'rgba(150,120,70,.22)', dark: false },
    { id: 'mint', name: 'b_mint', bg: '#eef7f1', line: 'rgba(60,130,90,.22)', dark: false },
    { id: 'sky', name: 'b_sky', bg: '#eef4fb', line: 'rgba(60,100,170,.22)', dark: false },
    { id: 'slate', name: 'b_slate', bg: '#2b3036', line: 'rgba(255,255,255,.14)', dark: true },
    { id: 'chalk', name: 'b_chalk', bg: '#24412f', line: 'rgba(255,255,255,.14)', dark: true },
    { id: 'black', name: 'b_black', bg: '#111214', line: 'rgba(255,255,255,.12)', dark: true },
  ];
  const PAPERS = [
    { id: 'plain', name: 'p_plain' },
    { id: 'grid', name: 'p_grid' },
    { id: 'dots', name: 'p_dots' },
    { id: 'lined', name: 'p_lined' },
    { id: 'iso', name: 'p_iso' },
    { id: 'staff', name: 'p_staff' },
  ];
  const GRID = 32;

  // ---------- i18n ----------
  const LANGS = [
    { id: 'zh-Hant', label: '中文' },
    { id: 'en', label: 'English' },
  ];
  const I18N = {
    'zh-Hant': {
      tools: '工具', penSizes: '筆尖大小', clearBoard: '清除白板', paper: '紙張', more: '更多', paperBoard: '紙張與白板顏色', toolbarEdit: '工具列', toolbarEditSub: '選擇要顯示的工具和順序', drawTools: '筆和工具', trayButtons: '按鈕', moveUp: '上移', moveDown: '下移', moreAlways: '「⋯ 更多」一定會顯示。關掉的按鈕可以在「更多」裡找到。', on: '開', off: '關', resetToolbar: '恢復預設',
      b_white: '白色', b_cream: '米色', b_mint: '淡綠', b_sky: '淡藍', b_slate: '石板', b_chalk: '黑板', b_black: '黑色',
      p_plain: '空白', p_grid: '方格', p_dots: '點陣', p_lined: '橫線', p_iso: '等角', p_staff: '五線譜',
      storageFull: '儲存空間已滿，無法自動儲存', alreadyEmpty: '白板已經是空的', cleared: '白板已清除',
      undo: '復原', redo: '重做', tapReset: '點此重設', pen: '筆', eraser: '橡皮擦',
      thin: '細', medium: '中', thick: '粗', customColor: '自訂顏色', boardColor: '白板顏色',
      shareBoard: '分享白板', exportImage: '存成照片', showAll: '顯示全部內容', saveFile: '儲存白板檔案', openFile: '開啟白板檔案',
      settings: '設定', help: '使用說明', install: '安裝 App', language: '語言', appearance: '外觀', a_light: '淺色', a_dark: '深色', a_system: '跟隨系統',
      penOnly: '觸控筆模式', penOnlySub: '只有觸控筆能畫，手指用來移動與縮放',
      penOnlyOn: '觸控筆模式：手指只能移動畫面', penOnlyOff: '手指也可以畫圖',
      pressure: '壓力感應', pressureSub: '觸控筆用力越大，線條越粗',
      twoFingerUndo: '雙指點擊復原', twoFingerUndoSub: '三指點擊重做',
      exported: '圖片已下載',
      savePhoto: '存成照片', insertPhoto: '插入照片', placeHint: '拖曳移動，雙指捏合或拉角落調整大小', deletePhoto: '刪除', photoDeleted: '照片已刪除', inkFollows: '筆跡跟著照片移動',
      myBoards: '我的白板', newBoard: '新增白板', boardWord: '白板', deleteConfirm: '確定刪除？', rename: '重新命名', boardDeleted: '已刪除白板',
      laser: '雷射筆', hideTray: '隱藏工具列', showTray: '顯示工具列',
      highlighter: '螢光筆', lasso: '圈選', text: '文字', copy: '複製', deleted: '已刪除', nothingSelected: '沒有圈到筆跡',
      selHint: '拖曳移動，拉角落或雙指縮放', smaller: '縮小', bigger: '放大', bold: '粗體', italic: '斜體', underline: '底線', textColorTip: '沒有選取時改整段；先選取幾個字，就只改那幾個字',
      shapeSnap: '形狀自動修正', shapeSnapSub: '畫完停住不放，自動變成直線、圓形、方形或三角形', cancel: '取消', photoFailed: '無法讀取這張照片', photoNotSaved: '照片暫時無法儲存，重新開啟App後可能會不見', loadFailed: '暫時讀不到白板內容，請關掉App再打開', photoHint: '長按圖片，再選「儲存到照片」', shareDots: '分享…', done: '完成', shareFailed: '分享失敗', shareFallback: '此瀏覽器不支援分享，已改為下載圖片',
      opened: '已開啟白板', badFile: '無法開啟這個檔案',
      helpBody: `<ul>
        <li><b>點一下筆</b>選擇它；再點一次已選的筆（或長按）可以<b>換顏色和粗細</b>。</li>
        <li>面板下面的<b>粗細滑桿</b>左右拉動調整粗細；再點一次已選的橡皮擦也能調它的大小。</li>
        <li>灰色的是<b>橡皮擦</b>；黑色紅頭的是<b>雷射筆</b>（預設關閉），簡報時指東西用，軌跡幾秒後自動消失，不會留在白板上。</li>
        <li><b>螢光筆</b>是半透明的，畫在字上面字還是看得清楚；點兩下可以換顏色和粗細。</li>
        <li><b>圈選</b>（紫色那支）：用手指或觸控筆把筆跡圈起來，就能整組拖曳移動、拉角落或雙指縮放，也可以複製或刪除。點框外面完成。</li>
        <li><b>文字</b>：選文字工具後點一下白板就能打字，點旁邊或「完成」結束；點已有的文字可以修改，把字刪光就會移除。打字時下面有<b>顏色、A− / A+、粗體 B、斜體 I、底線 U</b>：沒有選取時改整段，<b>先選取幾個字</b>再點就只改那幾個字。</li>
        <li><b>形狀自動修正</b>：畫完<b>停住不放</b>半秒，會變成整齊的直線、圓形、方形或三角形。</li>
        <li>手形按鈕是<b>觸控筆模式</b>：打開後只有觸控筆能畫，手指用來移動與縮放。</li>
        <li><b>雙指捏合</b>縮放、<b>雙指拖曳</b>移動白板。</li>
        <li><b>雙指點擊</b>復原，<b>三指點擊</b>重做。</li>
        <li>照片按鈕可以從相簿<b>插入照片</b>，調整好位置和大小後按「完成」。照片在筆跡下面，橡皮擦不會擦到照片。<b>長按照片</b>可以重新調整或刪除；打開「筆跡跟著照片移動」時，照片上的筆跡會一起移動、縮放和刪除。</li>
        <li>下載按鈕把白板<b>存成照片</b>：iPhone/iPad 上長按圖片，再選「儲存到照片」。</li>
        <li>垃圾桶會清除白板，可以馬上<b>復原</b>。</li>
        <li>「更多」裡的<b>我的白板</b>可以新增、切換、改名和刪除多個白板；<b>隱藏工具列</b>適合簡報，按右下角的按鈕再叫回來。</li>
        <li>在「設定 → 工具列」可以選擇要顯示哪些筆和按鈕、調整順序；暫時用不到的可以關掉，之後再打開。</li>
        <li>內容會自動儲存在這台裝置上，離線也能使用。</li>
      </ul>
      <p style="color:var(--ui-muted);font-size:13px;margin:0">鍵盤：1–3 選筆、M 螢光筆、S 圈選、T 文字、P 觸控筆模式、E 橡皮擦、L 雷射筆、H 隱藏工具列、[ ] 粗細、⌘/Ctrl+Z 復原、空白鍵+拖曳移動、⌘/Ctrl+0 重設縮放。</p>`,
    },
    en: {
      tools: 'Tools', penSizes: 'Pen size', clearBoard: 'Clear board', paper: 'Paper', more: 'More', paperBoard: 'Paper & Board Color', toolbarEdit: 'Toolbar', toolbarEditSub: 'Choose which tools show and their order', drawTools: 'Pens & tools', trayButtons: 'Buttons', moveUp: 'Move up', moveDown: 'Move down', moreAlways: '“⋯ More” always shows. Buttons you turn off are in the More menu.', on: 'On', off: 'Off', resetToolbar: 'Reset to default',
      b_white: 'White', b_cream: 'Cream', b_mint: 'Mint', b_sky: 'Sky', b_slate: 'Slate', b_chalk: 'Chalkboard', b_black: 'Black',
      p_plain: 'Plain', p_grid: 'Grid', p_dots: 'Dots', p_lined: 'Lined', p_iso: 'Isometric', p_staff: 'Music staff',
      storageFull: 'Storage is full — autosave failed', alreadyEmpty: 'The board is already empty', cleared: 'Board cleared',
      undo: 'Undo', redo: 'Redo', tapReset: 'tap to reset', pen: 'Pen', eraser: 'Eraser',
      thin: 'Thin', medium: 'Medium', thick: 'Thick', customColor: 'Custom color', boardColor: 'Board color',
      shareBoard: 'Share Board', exportImage: 'Save as Photo', showAll: 'Show All', saveFile: 'Save Board File', openFile: 'Open Board File',
      settings: 'Settings', help: 'Help', install: 'Install App', language: 'Language', appearance: 'Appearance', a_light: 'Light', a_dark: 'Dark', a_system: 'System',
      penOnly: 'Stylus mode', penOnlySub: 'Only a stylus draws; fingers pan and zoom',
      penOnlyOn: 'Stylus mode: fingers only move the board', penOnlyOff: 'Fingers can draw again',
      pressure: 'Pressure sensitivity', pressureSub: 'Press harder for thicker lines',
      twoFingerUndo: 'Two-finger tap to undo', twoFingerUndoSub: 'Three-finger tap to redo',
      exported: 'Image downloaded',
      savePhoto: 'Save as Photo', insertPhoto: 'Insert Photo', placeHint: 'Drag to move. Pinch or drag the corner to resize.', deletePhoto: 'Delete', photoDeleted: 'Photo deleted', inkFollows: 'Move ink with photo',
      myBoards: 'My Boards', newBoard: 'New Board', boardWord: 'Board', deleteConfirm: 'Delete?', rename: 'Rename', boardDeleted: 'Board deleted',
      laser: 'Laser Pointer', hideTray: 'Hide Toolbar', showTray: 'Show Toolbar',
      highlighter: 'Highlighter', lasso: 'Lasso', text: 'Text', copy: 'Copy', deleted: 'Deleted', nothingSelected: 'Nothing inside the loop',
      selHint: 'Drag to move. Drag the corner or pinch to resize.', smaller: 'Smaller', bigger: 'Bigger', bold: 'Bold', italic: 'Italic', underline: 'Underline', textColorTip: 'Nothing selected changes the whole box; select words to change just those',
      shapeSnap: 'Shape snapping', shapeSnapSub: 'Hold still at the end of a stroke to turn it into a line, circle, rectangle or triangle', cancel: 'Cancel', photoFailed: 'Couldn’t load this photo', photoNotSaved: 'The photo couldn’t be stored — it may be gone after reopening the app', loadFailed: 'Couldn’t read the board right now — close and reopen the app', photoHint: 'Touch and hold the image, then tap “Save to Photos”', shareDots: 'Share…', done: 'Done', shareFailed: 'Sharing failed', shareFallback: 'Sharing isn’t supported here — image downloaded instead',
      opened: 'Board opened', badFile: 'Can’t open this file',
      helpBody: `<ul>
        <li><b>Tap a pen</b> to use it; tap the selected pen again (or long-press) to <b>change its color and size</b>.</li>
        <li>Drag the <b>size slider</b> at the bottom of that panel to set the size; tap the selected eraser again to size it too.</li>
        <li>The gray block is the <b>eraser</b>; the black one with a red tip is the <b>laser pointer</b> (off by default) for presenting — its trail fades after a moment and is never saved.</li>
        <li>The <b>highlighter</b> is see-through, so text under it stays readable. Tap it again to change its color and size.</li>
        <li><b>Lasso</b> (the purple one): draw a loop around some ink to move it, resize it (drag the corner or pinch), copy or delete it. Tap outside to finish.</li>
        <li><b>Text</b>: pick the text tool and tap the board to type; tap elsewhere or Done when finished. Tap existing text to edit it — delete all of it to remove it. While typing, the bar has <b>colors, A− / A+, bold B, italic I and underline U</b>: with nothing selected they change the whole box; <b>select some words first</b> to change just those.</li>
        <li><b>Shape snapping</b>: at the end of a stroke, <b>hold still</b> for half a second and it becomes a clean line, circle, rectangle or triangle.</li>
        <li>The hand button turns on <b>stylus mode</b>: only a stylus draws, fingers move and zoom.</li>
        <li><b>Pinch</b> to zoom, <b>drag with two fingers</b> to move the board.</li>
        <li><b>Two-finger tap</b> to undo, <b>three-finger tap</b> to redo.</li>
        <li>The photo button <b>inserts a photo</b> from your library — position and size it, then tap Done. Photos sit under your ink, so the eraser never erases them. <b>Touch and hold a photo</b> to adjust or delete it; with “Move ink with photo” on, the ink on it moves, resizes and deletes along with it.</li>
        <li>The download button <b>saves the board as a photo</b>. On iPhone/iPad, touch and hold the image and tap “Save to Photos”.</li>
        <li>The trash can clears the board — you can <b>undo</b> right away.</li>
        <li><b>My Boards</b> in the More menu lets you create, switch, rename and delete boards. <b>Hide Toolbar</b> is handy for presenting — tap the button at the bottom right to bring it back.</li>
        <li>In <b>Settings → Toolbar</b> you choose which pens and buttons show and in what order — turn off what you don't need and bring it back any time.</li>
        <li>Your board is saved on this device automatically and works offline.</li>
      </ul>
      <p style="color:var(--ui-muted);font-size:13px;margin:0">Keyboard: 1–3 pens, M highlighter, S lasso, T text, P stylus mode, E eraser, L laser, H hide toolbar, [ ] size, ⌘/Ctrl+Z undo, Space+drag to pan, ⌘/Ctrl+0 reset zoom.</p>`,
    },
  };
  function detectLang() {
    const prefs = navigator.languages || [navigator.language || 'en'];
    for (const l of prefs) {
      const low = String(l).toLowerCase();
      if (low.startsWith('zh')) return 'zh-Hant';
      if (low.startsWith('en')) return 'en';
    }
    return 'en';
  }
  let lang = detectLang();
  const t = (k) => (I18N[lang] && I18N[lang][k]) ?? I18N.en[k] ?? k;

  // Toolbar layout: which tools/buttons show and in what order.
  const TRAY_TOOLS = ['p0', 'p1', 'p2', 'hl', 'eraser', 'lasso', 'text', 'laser'];
  const TRAY_BUTTONS = ['penonly', 'photo', 'save', 'clear'];
  function defaultToolbar() { return { tools: TRAY_TOOLS.slice(), buttons: TRAY_BUTTONS.slice(), off: ['laser'] }; }
  function cleanToolbar(tb) {
    const d = defaultToolbar();
    if (!tb || typeof tb !== 'object') return d;
    const pick = (list, all) => {
      const out = (Array.isArray(list) ? list : []).filter((x, i, a) => all.includes(x) && a.indexOf(x) === i);
      // tools added in a later version go to their default spot
      all.forEach((x, k) => {
        if (out.includes(x)) return;
        let at = 0;
        for (let j = k - 1; j >= 0; j--) { const q = out.indexOf(all[j]); if (q >= 0) { at = q + 1; break; } }
        out.splice(at, 0, x);
      });
      return out;
    };
    const off = (Array.isArray(tb.off) ? tb.off : d.off).filter((x, i, a) => (TRAY_TOOLS.includes(x) || TRAY_BUTTONS.includes(x)) && a.indexOf(x) === i);
    // at least one pen always stays
    if (['p0', 'p1', 'p2'].every(p => off.includes(p))) off.splice(off.indexOf('p0'), 1);
    return { tools: pick(tb.tools, TRAY_TOOLS), buttons: pick(tb.buttons, TRAY_BUTTONS), off };
  }
  const TOOL_IDS = { eraser: ERASER, laser: LASER, hl: HL, lasso: LASSO, text: TEXT };
  const toolIndex = (id) => id in TOOL_IDS ? TOOL_IDS[id] : +id.slice(1);
  const toolId = (i) => Object.keys(TOOL_IDS).find(k => TOOL_IDS[k] === i) || 'p' + i;
  const isShown = (id) => !state.toolbar.off.includes(id);
  const isPenId = (id) => /^p\d$/.test(id);

  // ---------- State ----------
  const state = {
    markers: DEFAULT_MARKERS.slice(),
    tool: 0,
    penWidth: 6,
    eraserWidth: 40,
    hlColor: HL_PALETTE[0],
    hlWidth: 22,
    textColor: '#111111',
    textSize: 28,
    board: 'white',      // board used in light mode
    darkBoard: 'slate',  // board used in dark mode
    paper: 'plain',
    settings: { penOnly: false, pressure: true, twoFingerUndo: true, appearance: 'light', inkFollowsPhoto: true, shapeSnap: true },
    lang: null, // null = follow device language
    strokes: [],
    images: [], // placed photos: {id, x, y, w, h} in board coordinates; pixels live in IndexedDB
    view: { x: 0, y: 0, s: 1 },
    boards: [],   // [{id, name, updated}] — each board's content is stored under its own key
    current: null,
    toolbar: defaultToolbar(),
  };
  let undoStack = [];
  let redoStack = [];

  // ---------- DOM ----------
  const $ = (s) => document.querySelector(s);
  const paperCv = $('#paper');
  const inkCv = $('#ink');
  const pctx = paperCv.getContext('2d');
  const ictx = inkCv.getContext('2d');
  const laserCv = $('#laser');
  const lctx = laserCv.getContext('2d');
  const markersEl = $('#markers');
  const popover = $('#popover');
  const toastEl = $('#toast');
  const zoomBadge = $('#zoom-badge');
  let dpr = 1, W = 0, H = 0;

  // ---------- Persistence ----------
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {};
      if (Array.isArray(d.markers) && d.markers.length >= PEN_COUNT) state.markers = d.markers.slice(0, PEN_COUNT);
      if (typeof d.tool === 'number') {
        // boards saved with 4 pens stored the eraser as tool 4
        const eraser = Array.isArray(d.markers) && d.markers.length === 4 ? 4 : ERASER;
        state.tool = d.tool === eraser ? ERASER : (d.tool === LASER && eraser !== LASER ? LASER : (d.tool < PEN_COUNT ? d.tool : 0));
        if (eraser === ERASER && [HL, LASSO, TEXT].includes(d.tool)) state.tool = d.tool;
      }
      if (isFinite(d.penWidth)) state.penWidth = clamp(d.penWidth, PEN_RANGE[0], PEN_RANGE[1]);
      else if (PEN_SIZES[d.penSize]) state.penWidth = PEN_SIZES[d.penSize];
      if (isFinite(d.eraserWidth)) state.eraserWidth = clamp(d.eraserWidth, ERASER_RANGE[0], ERASER_RANGE[1]);
      else if (ERASER_SIZES[d.eraserSize]) state.eraserWidth = ERASER_SIZES[d.eraserSize];
      if (BOARDS.some(b => b.id === d.board)) state.board = d.board;
      if (BOARDS.some(b => b.id === d.darkBoard)) state.darkBoard = d.darkBoard;
      if (typeof d.hlColor === 'string') state.hlColor = d.hlColor;
      if (isFinite(d.hlWidth)) state.hlWidth = clamp(d.hlWidth, HL_RANGE[0], HL_RANGE[1]);
      if (typeof d.textColor === 'string') state.textColor = d.textColor;
      if (isFinite(d.textSize)) state.textSize = clamp(d.textSize, TEXT_RANGE[0], TEXT_RANGE[1]);
      if (PAPERS.some(p => p.id === d.paper)) state.paper = d.paper;
      if (d.settings) Object.assign(state.settings, d.settings);
      if (d.lang && I18N[d.lang]) { state.lang = d.lang; lang = d.lang; }
      if (Array.isArray(d.strokes)) state.strokes = d.strokes;
      if (Array.isArray(d.images)) state.images = d.images.filter(im => im && im.id && isFinite(im.w) && isFinite(im.h));
      if (d.view && isFinite(d.view.s)) state.view = d.view;
      if (Array.isArray(d.boards) && d.boards.length) { state.boards = d.boards; state.current = d.current; }
      state.toolbar = cleanToolbar(d.toolbar);
      if (!isShown(toolId(state.tool))) state.tool = toolIndex(state.toolbar.tools.find(isShown));
    } catch (e) { console.warn('load failed', e); }
    // Older versions kept one board inside the main record: it becomes "Board 1".
    if (!state.boards.length) {
      const id = newBoardId();
      state.boards = [{ id, name: t('boardWord') + ' 1', updated: Date.now() }];
      state.current = id;
      boardReady = true; // the legacy content is already in memory
    } else {
      if (!state.boards.some(b => b.id === state.current)) state.current = state.boards[0].id;
      // the board's content is read from IndexedDB right after (see init)
    }
  }

  // ---------- Boards ----------
  const BOARD_FIELDS = ['strokes', 'images', 'view', 'paper', 'board', 'darkBoard'];
  const boardKey_ = (id) => STORE_KEY + '.board.' + id;
  const thumbKey = (id) => STORE_KEY + '.thumb.' + id;
  function newBoardId() { return 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  // Board content lives in IndexedDB (no 5 MB limit, shared by all boards). Point
  // lists are stored as Float32Arrays: copying those is much cheaper than JSON.
  const packCache = new WeakMap(); // point array -> Float32Array
  const pack = (arr) => {
    let f = packCache.get(arr);
    if (!f) { f = Float32Array.from(arr); packCache.set(arr, f); }
    return f;
  };
  const unpack = (v) => (v instanceof Float32Array || ArrayBuffer.isView(v)) ? Array.from(v, x => Math.round(x * 100) / 100) : v;
  function packBoard(board) {
    return { ...board, strokes: board.strokes.map(st => {
      const o = { ...st, p: pack(st.p) };
      if (st.r) o.r = pack(st.r);
      return o;
    }) };
  }
  function unpackBoard(d) {
    if (!d || !Array.isArray(d.strokes)) return d;
    for (const st of d.strokes) {
      const f = st.p;
      st.p = unpack(f);
      if (ArrayBuffer.isView(f)) packCache.set(st.p, f); // nothing to re-pack until it changes
      if (st.r) { const fr = st.r; st.r = unpack(fr); if (ArrayBuffer.isView(fr)) packCache.set(st.r, fr); }
    }
    return d;
  }
  const boardDB = { // defined lazily: kvStore lives further down
    put: (k, v) => kvStore('boards').put(k, v), get: (k) => kvStore('boards').get(k), del: (k) => kvStore('boards').del(k),
  };
  let boardReady = false; // don't save over a board that hasn't been read yet
  // Resolves to the board's data, or null if it has none; rejects if storage can't be read
  // (then nothing may be saved over it, and its photos must not be cleaned up).
  async function readBoardData(id) {
    let dbErr = null;
    try {
      const d = await boardDB.get(id);
      if (d) return unpackBoard(d);
    } catch (e) { dbErr = e; }
    // boards from versions before 1.16 are in localStorage: move them over
    let raw = null;
    try { raw = localStorage.getItem(boardKey_(id)); } catch (e) { /* ignore */ }
    if (raw) {
      try {
        const d = JSON.parse(raw);
        boardDB.put(id, packBoard(d)).then(() => localStorage.removeItem(boardKey_(id))).catch(() => {});
        return d;
      } catch (e) { /* unreadable */ }
    }
    if (dbErr) throw dbErr;
    return null;
  }
  let boardUnreadable = false; // reading failed: keep drawing in memory, don't overwrite storage
  async function loadBoard(id) {
    boardReady = false;
    boardUnreadable = false;
    let d = null, ok = false;
    try { d = await readBoardData(id); ok = true; } catch (e) { /* keeps retrying in the background */ }
    if (state.current !== id) return false; // switched again meanwhile
    if (!ok) { boardUnreadable = true; toast(t('loadFailed')); retryUnreadable(id); }
    applyBoardData(d);
    boardReady = true;
    return true;
  }
  // keep trying in the background; when it works, bring back what was stored
  function retryUnreadable(id) {
    setTimeout(async () => {
      if (!boardUnreadable || state.current !== id) return;
      try {
        const d = await readBoardData(id);
        if (!boardUnreadable || state.current !== id) return;
        boardUnreadable = false;
        if (d && !state.strokes.length && !state.images.length) { applyBoardData(d); applyTheme(); renderTray(); renderAll(); restorePhotos(); }
        else if (d) { // drawn meanwhile: keep both
          state.strokes = (d.strokes || []).concat(state.strokes);
          state.images = (d.images || []).filter(im => im && im.id && isFinite(im.w) && isFinite(im.h)).concat(state.images);
          renderAll(); restorePhotos();
        }
        save();
      } catch (e) { retryUnreadable(id); }
    }, 3000);
  }
  function applyBoardData(d) {
    d = d || {};
    state.strokes = Array.isArray(d.strokes) ? d.strokes : [];
    state.images = Array.isArray(d.images) ? d.images.filter(im => im && im.id && isFinite(im.w) && isFinite(im.h)) : [];
    state.view = d.view && isFinite(d.view.s) ? d.view : { x: 0, y: 0, s: 1 };
    if (PAPERS.some(p => p.id === d.paper)) state.paper = d.paper;
    if (BOARDS.some(b => b.id === d.board)) state.board = d.board;
    if (BOARDS.some(b => b.id === d.darkBoard)) state.darkBoard = d.darkBoard;
  }
  const currentBoardMeta = () => state.boards.find(b => b.id === state.current);
  let saveTimer = 0;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 400);
  }
  function saveNow() {
    clearTimeout(saveTimer);
    const main = {}, board = {};
    for (const k of Object.keys(state)) (BOARD_FIELDS.includes(k) ? board : main)[k] = state[k];
    if (boardReady) { const meta = currentBoardMeta(); if (meta) meta.updated = Date.now(); }
    try { localStorage.setItem(STORE_KEY, JSON.stringify(main)); } catch (e) { toast(t('storageFull')); }
    if (!boardReady || boardUnreadable) return Promise.resolve();
    return boardDB.put(state.current, packBoard(board)).catch(() => {
      // no IndexedDB: try the old way
      try { localStorage.setItem(boardKey_(state.current), JSON.stringify(board)); } catch (e) { toast(t('storageFull')); }
    });
  }
  window.addEventListener('pagehide', saveNow);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });

  // ---------- Helpers ----------
  const systemDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const isDarkMode = () => state.settings.appearance === 'dark' ||
    (state.settings.appearance === 'system' && !!(systemDark && systemDark.matches));
  const boardKey = () => isDarkMode() ? 'darkBoard' : 'board';
  const boardDef = () => BOARDS.find(b => b.id === state[boardKey()]) || BOARDS[0];
  // Black ink would vanish on a dark board (and white on a light one), so swap
  // them when drawing. Stored colors never change.
  function inkColor(c) {
    if (!c) return c;
    const l = luminance(c);
    if (boardDef().dark) return l < 0.15 ? '#f4f4f5' : c;
    return l > 0.92 ? '#111111' : c;
  }
  const isEraser = () => state.tool === ERASER;
  const isLaser = () => state.tool === LASER;
  const isHL = () => state.tool === HL;
  const isLasso = () => state.tool === LASSO;
  const isText = () => state.tool === TEXT;
  const toolColor = (i) => i < PEN_COUNT ? state.markers[i] : i === HL ? state.hlColor : i === TEXT ? state.textColor : null;
  function setToolColor(i, c) {
    if (i < PEN_COUNT) state.markers[i] = c;
    else if (i === HL) state.hlColor = c;
    else if (i === TEXT) state.textColor = c;
  }
  const curColor = () => toolColor(state.tool);
  const WIDTH_KEY = { [ERASER]: 'eraserWidth', [HL]: 'hlWidth', [TEXT]: 'textSize' };
  const widthKey = () => WIDTH_KEY[state.tool] || 'penWidth';
  const curWidth = () => state[widthKey()];
  const toWorld = (sx, sy) => ({ x: (sx - state.view.x) / state.view.s, y: (sy - state.view.y) / state.view.s });
  const r1 = (n) => Math.round(n * 10) / 10;

  function shade(hex, amt) {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c.split('').map(x => x + x).join('');
    const n = parseInt(c, 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }
  function luminance(hex) {
    const n = parseInt(hex.replace('#', ''), 16);
    return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  }

  // ---------- Canvas sizing ----------
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    W = window.innerWidth; H = window.innerHeight;
    for (const cv of [paperCv, inkCv, laserCv, lassoCv]) {
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
    }
    renderAll();
  }

  // ---------- Paper rendering ----------
  function drawPaper(ctx, w, h, view, paperId, board, scaleFactor) {
    ctx.save();
    ctx.setTransform(scaleFactor, 0, 0, scaleFactor, 0, 0);
    ctx.fillStyle = board.bg;
    ctx.fillRect(0, 0, w, h);
    if (paperId === 'plain') { ctx.restore(); return; }
    const s = view.s;
    let step = GRID * s;
    // keep patterns readable when zoomed far out
    let mult = 1;
    while (step * mult < 10) mult *= 2;
    step *= mult;
    const ox = ((view.x % step) + step) % step;
    const oy = ((view.y % step) + step) % step;
    ctx.strokeStyle = board.line;
    ctx.fillStyle = board.line;
    ctx.lineWidth = 1;

    if (paperId === 'grid') {
      ctx.beginPath();
      for (let x = ox; x <= w; x += step) { ctx.moveTo(Math.round(x) + .5, 0); ctx.lineTo(Math.round(x) + .5, h); }
      for (let y = oy; y <= h; y += step) { ctx.moveTo(0, Math.round(y) + .5); ctx.lineTo(w, Math.round(y) + .5); }
      ctx.stroke();
    } else if (paperId === 'dots') {
      const r = Math.max(1, Math.min(2.2, 1.4 * s));
      ctx.globalAlpha = 1.6;
      for (let x = ox; x <= w; x += step) for (let y = oy; y <= h; y += step) {
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (paperId === 'lined') {
      const ls = step * 1.25;
      const loy = ((view.y % ls) + ls) % ls;
      ctx.beginPath();
      for (let y = loy; y <= h; y += ls) { ctx.moveTo(0, Math.round(y) + .5); ctx.lineTo(w, Math.round(y) + .5); }
      ctx.stroke();
    } else if (paperId === 'iso') {
      const hstep = step; // horizontal spacing
      const vstep = hstep * Math.sqrt(3) / 2;
      const k = Math.tan(Math.PI / 6); // slope for 30° lines
      ctx.beginPath();
      // verticals
      for (let x = ox; x <= w; x += hstep) { ctx.moveTo(Math.round(x) + .5, 0); ctx.lineTo(Math.round(x) + .5, h); }
      // diagonals: y = ±k*x + c
      const span = h + w * k;
      const dstep = hstep * k * 2; // vertical distance between diagonal lines
      const o1 = (((view.y - view.x * k) % dstep) + dstep) % dstep;
      for (let c = o1 - span; c <= span; c += dstep) { ctx.moveTo(0, c); ctx.lineTo(w, c + w * k); }
      const o2 = (((view.y + view.x * k) % dstep) + dstep) % dstep;
      for (let c = o2 - span; c <= span + w * k; c += dstep) { ctx.moveTo(0, c); ctx.lineTo(w, c - w * k); }
      void vstep;
      ctx.stroke();
    } else if (paperId === 'staff') {
      const gap = 12 * s, group = gap * 4 + 72 * s;
      const goy = ((view.y % group) + group) % group - group;
      ctx.beginPath();
      for (let y = goy; y <= h; y += group) {
        for (let i = 0; i < 5; i++) {
          const yy = Math.round(y + 36 * s + i * gap) + .5;
          ctx.moveTo(0, yy); ctx.lineTo(w, yy);
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- Ink rendering ----------
  function strokeWidthAt(st, i) {
    if (!st.r) return st.w;
    const p = st.r[i];
    return st.w * (0.35 + 1.15 * p);
  }

  // Text boxes live in the stroke list ({T: text, c, w: font size, p: [x, y] top-left}).
  // flags: 'b' bold, 'i' italic, 'u' underline
  const fontFor = (size, f = '') => `${f.includes('i') ? 'italic ' : ''}${f.includes('b') ? 700 : 500} ${size}px ${TEXT_FONT}`;
  const measureCtx = document.createElement('canvas').getContext('2d');
  function textBox(st) {
    const lines = String(st.T).split('\n');
    const sty = st.cs ? charStyles(st) : null;
    let w = 0, at = 0;
    for (const l of lines) { w = Math.max(w, measureLine(measureCtx, l, at, sty, st.w)); at += l.length + 1; }
    return { x: st.p[0], y: st.p[1], w: Math.max(w, st.w * 0.3), h: lines.length * st.w * TEXT_LH };
  }
  // Per-character styles are stored as runs: cs = [[length, color, flags?], ...].
  function charStyles(st) {
    const text = String(st.T);
    const colors = new Array(text.length).fill(st.c), flags = new Array(text.length).fill('');
    if (Array.isArray(st.cs)) {
      let i = 0;
      for (const [n, c, f] of st.cs) for (let k = 0; k < n && i < text.length; k++, i++) { colors[i] = c; flags[i] = f || ''; }
    }
    return { colors, flags };
  }
  function toRuns(colors, flags) {
    const runs = [];
    colors.forEach((c, i) => {
      const f = flags[i] || '', last = runs[runs.length - 1];
      if (last && last[1] === c && (last[2] || '') === f) last[0]++;
      else runs.push(f ? [1, c, f] : [1, c]);
    });
    return runs;
  }
  // pieces of one line that share a style
  function lineSegments(line, at, sty) {
    const segs = [];
    let start = 0;
    for (let k = 1; k <= line.length; k++) {
      if (k < line.length && sty.colors[at + k] === sty.colors[at + start] && sty.flags[at + k] === sty.flags[at + start]) continue;
      segs.push({ text: line.slice(start, k), c: sty.colors[at + start], f: sty.flags[at + start] || '' });
      start = k;
    }
    return segs;
  }
  function measureLine(ctx, line, at, sty, size) {
    if (!sty) { ctx.font = fontFor(size); return ctx.measureText(line).width; }
    let w = 0;
    for (const sg of lineSegments(line, at, sty)) { ctx.font = fontFor(size, sg.f); w += ctx.measureText(sg.text).width; }
    return w;
  }
  function drawText(ctx, st) {
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.textBaseline = 'top';
    const size = st.w;
    const sty = st.cs ? charStyles(st) : null;
    let at = 0;
    String(st.T).split('\n').forEach((line, li) => {
      const y = st.p[1] + size * (TEXT_LH - 1) / 2 + li * size * TEXT_LH;
      const segs = sty ? lineSegments(line, at, sty) : [{ text: line, c: st.c, f: '' }];
      let x = st.p[0];
      for (const sg of segs) {
        ctx.font = fontFor(size, sg.f);
        ctx.fillStyle = inkColor(sg.c);
        ctx.fillText(sg.text, x, y);
        const w = ctx.measureText(sg.text).width;
        if (sg.f.includes('u') && w) ctx.fillRect(x, y + size * 1.02, w, Math.max(1, size * 0.07));
        x += w;
      }
      at += line.length + 1;
    });
  }
  // Bounds are cached; a stroke's point list is replaced (never edited) when it moves.
  const boundsCache = new WeakMap();
  function cachedBounds(st) {
    const c = boundsCache.get(st);
    if (c && c.p === st.p && c.w === st.w && c.T === st.T && c.cs === st.cs) return c.b;
    const b = itemBounds(st);
    boundsCache.set(st, { p: st.p, w: st.w, T: st.T, cs: st.cs, b });
    return b;
  }
  // world-space bounding box of any stroke or text
  function itemBounds(st) {
    if (st.T != null) { const b = textBox(st); return { minX: b.x, minY: b.y, maxX: b.x + b.w, maxY: b.y + b.h }; }
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const pad = st.w / 2;
    for (let i = 0; i < st.p.length; i += 2) {
      const x = st.p[i], y = st.p[i + 1];
      if (x - pad < minX) minX = x - pad;
      if (y - pad < minY) minY = y - pad;
      if (x + pad > maxX) maxX = x + pad;
      if (y + pad > maxY) maxY = y + pad;
    }
    return { minX, minY, maxX, maxY };
  }

  // A stroke's outline is built once as Path2D objects and reused on every redraw.
  // Pressure strokes are split into runs of segments that share a width: one
  // stroke() per run instead of one per segment, with the same picture.
  // Cached against the point list, which is replaced (never edited) once a stroke
  // is finished; the stroke being drawn grows, so its length is checked too.
  const pathCache = new WeakMap();
  const hasPath2D = typeof Path2D === 'function';
  function strokePaths(st) {
    const c = pathCache.get(st);
    if (c && c.p === st.p && c.n === st.p.length && c.r === st.r && c.w === st.w && c.k === st.k) return c.v;
    const v = buildPaths(st, Path2D);
    pathCache.set(st, { p: st.p, n: st.p.length, r: st.r, w: st.w, k: st.k, v });
    return v;
  }
  function buildPaths(st, PathType) {
    const p = st.p, n = p.length / 2;
    if (n === 1) {
      const dot = new PathType();
      dot.arc(p[0], p[1], strokeWidthAt(st, 0) / 2, 0, Math.PI * 2);
      return { dot };
    }
    if (st.k || !st.r) {
      const path = new PathType();
      path.moveTo(p[0], p[1]);
      if (st.k) {
        // snapped shape: straight edges (k 2 = closed)
        for (let i = 1; i < n; i++) path.lineTo(p[i * 2], p[i * 2 + 1]);
        if (st.k === 2) path.closePath();
      } else {
        for (let i = 1; i < n - 1; i++) {
          const mx = (p[i * 2] + p[i * 2 + 2]) / 2, my = (p[i * 2 + 1] + p[i * 2 + 3]) / 2;
          path.quadraticCurveTo(p[i * 2], p[i * 2 + 1], mx, my);
        }
        path.lineTo(p[(n - 1) * 2], p[(n - 1) * 2 + 1]);
      }
      return { runs: [{ w: st.w, path }] };
    }
    // pressure: the same pieces drawSegment draws, joined while the width stays the same
    const runs = [];
    let run = null;
    for (let i = 1; i < n; i++) {
      const w = strokeWidthAt(st, i);
      const x0 = p[(i - 1) * 2], y0 = p[(i - 1) * 2 + 1], x1 = p[i * 2], y1 = p[i * 2 + 1];
      if (!run || run.w !== w) {
        run = { w, path: new PathType() };
        runs.push(run);
        if (i === 1) run.path.moveTo(x0, y0);
        else run.path.moveTo((p[(i - 2) * 2] + x0) / 2, (p[(i - 2) * 2 + 1] + y0) / 2);
      }
      if (i === n - 1) run.path.quadraticCurveTo(x0, y0, x1, y1);
      else run.path.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
    }
    return { runs };
  }

  function drawStroke(ctx, st) {
    if (st.T != null) { drawText(ctx, st); return; }
    if (!st.p.length) return;
    if (!hasPath2D) { drawStrokeDirect(ctx, st); return; }
    // highlighter: see-through and multiplied, so ink underneath stays dark
    ctx.globalAlpha = st.h ? HL_ALPHA : 1;
    ctx.globalCompositeOperation = st.e ? 'destination-out' : st.h ? 'multiply' : 'source-over';
    ctx.strokeStyle = ctx.fillStyle = st.e ? '#000' : inkColor(st.c);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const v = strokePaths(st);
    if (v.dot) ctx.fill(v.dot);
    else {
      if (st.k) { ctx.lineJoin = 'miter'; ctx.miterLimit = 6; }
      for (const r of v.runs) { ctx.lineWidth = r.w; ctx.stroke(r.path); }
    }
    ctx.globalAlpha = 1;
  }

  // the old way, for browsers without Path2D
  function drawStrokeDirect(ctx, st) {
    const p = st.p;
    const n = p.length / 2;
    if (!n) return;
    // highlighter: see-through and multiplied, so ink underneath stays dark
    ctx.globalAlpha = st.h ? HL_ALPHA : 1;
    ctx.globalCompositeOperation = st.e ? 'destination-out' : st.h ? 'multiply' : 'source-over';
    ctx.strokeStyle = ctx.fillStyle = st.e ? '#000' : inkColor(st.c);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (n === 1) {
      ctx.beginPath();
      ctx.arc(p[0], p[1], strokeWidthAt(st, 0) / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      return;
    }
    if (st.k) {
      // snapped shape: straight edges, sharp corners (k 2 = closed)
      ctx.lineWidth = st.w;
      ctx.lineJoin = 'miter'; ctx.miterLimit = 6;
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      for (let i = 1; i < n; i++) ctx.lineTo(p[i * 2], p[i * 2 + 1]);
      if (st.k === 2) ctx.closePath();
      ctx.stroke();
      ctx.globalAlpha = 1;
      return;
    }
    if (!st.r) {
      ctx.lineWidth = st.w;
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      for (let i = 1; i < n - 1; i++) {
        const mx = (p[i * 2] + p[i * 2 + 2]) / 2, my = (p[i * 2 + 1] + p[i * 2 + 3]) / 2;
        ctx.quadraticCurveTo(p[i * 2], p[i * 2 + 1], mx, my);
      }
      ctx.lineTo(p[(n - 1) * 2], p[(n - 1) * 2 + 1]);
      ctx.stroke();
    } else {
      for (let i = 1; i < n; i++) drawSegment(ctx, st, i);
    }
    ctx.globalAlpha = 1;
  }

  // draws the smoothed piece of stroke ending around point i
  function drawSegment(ctx, st, i, live) {
    const p = st.p;
    const n = p.length / 2;
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = st.e ? 'destination-out' : 'source-over';
    ctx.strokeStyle = st.e ? '#000' : inkColor(st.c);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = strokeWidthAt(st, i);
    ctx.beginPath();
    const x0 = p[(i - 1) * 2], y0 = p[(i - 1) * 2 + 1];
    const x1 = p[i * 2], y1 = p[i * 2 + 1];
    if (i === 1) {
      ctx.moveTo(x0, y0);
    } else {
      const xa = p[(i - 2) * 2], ya = p[(i - 2) * 2 + 1];
      ctx.moveTo((xa + x0) / 2, (ya + y0) / 2);
    }
    if (i === n - 1 && !live) {
      ctx.quadraticCurveTo(x0, y0, x1, y1);
    } else {
      ctx.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
    }
    ctx.stroke();
  }

  // Draw only what can show in the canvas (or in the given world rectangle).
  function renderInk(ctx, view, strokes, scaleFactor, region) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.setTransform(scaleFactor * view.s, 0, 0, scaleFactor * view.s, scaleFactor * view.x, scaleFactor * view.y);
    drawVisible(ctx, strokes, region || viewRect(ctx, view, scaleFactor));
  }
  function viewRect(ctx, view, sf) {
    const x0 = -view.x / view.s, y0 = -view.y / view.s;
    return { minX: x0, minY: y0, maxX: x0 + ctx.canvas.width / (sf * view.s), maxY: y0 + ctx.canvas.height / (sf * view.s) };
  }
  function drawVisible(ctx, strokes, r) {
    const pad = 2;
    for (const st of strokes) {
      const b = cachedBounds(st);
      if (b.maxX < r.minX - pad || b.minX > r.maxX + pad || b.maxY < r.minY - pad || b.minY > r.maxY + pad) continue;
      drawStroke(ctx, st);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }
  // Redraw just one area of the ink layer (e.g. where a stroke was just added).
  function renderInkRegion(b) {
    if (placing || textEdit || snapView) { renderAll(); return; }
    const v = state.view;
    const x0 = Math.max(0, Math.floor((b.minX * v.s + v.x) * dpr) - 2), y0 = Math.max(0, Math.floor((b.minY * v.s + v.y) * dpr) - 2);
    const x1 = Math.min(inkCv.width, Math.ceil((b.maxX * v.s + v.x) * dpr) + 2), y1 = Math.min(inkCv.height, Math.ceil((b.maxY * v.s + v.y) * dpr) + 2);
    if (x1 <= x0 || y1 <= y0) return;
    ictx.save();
    ictx.setTransform(1, 0, 0, 1, 0, 0);
    ictx.globalCompositeOperation = 'source-over';
    ictx.beginPath(); ictx.rect(x0, y0, x1 - x0, y1 - y0); ictx.clip();
    ictx.clearRect(x0, y0, x1 - x0, y1 - y0);
    setInkTransform();
    const r = { minX: (x0 / dpr - v.x) / v.s, minY: (y0 / dpr - v.y) / v.s, maxX: (x1 / dpr - v.x) / v.s, maxY: (y1 / dpr - v.y) / v.s };
    drawVisible(ictx, state.strokes, r);
    ictx.restore();
  }

  function renderAll() {
    drawPaper(pctx, W, H, state.view, state.paper, boardDef(), dpr);
    drawPhotos(pctx, state.view, state.images, dpr);
    // items being moved or typed are drawn by their own layer instead
    const moving = placing && placing.inkOn ? placing.attached : null;
    const typing = textEdit ? textEdit.item : null;
    renderInk(ictx, state.view, moving || typing ? state.strokes.filter(st => st !== typing && !(moving && moving.has(st))) : state.strokes, dpr);
    if (drawing && current) drawStroke(ictx, current);
    updateZoomBadge();
    renderedView = { ...state.view };
    if (snapView) { snapView = null; paperCv.style.transform = inkCv.style.transform = ''; }
    boardEl.style.background = boardDef().bg;
  }
  // While pinching / panning, just move the canvases (the GPU does that for
  // free) and redraw everything properly once the fingers rest.
  const boardEl = document.getElementById('board');
  let renderedView = null, snapView = null, viewRaf = 0, settleTimer = 0;
  function scheduleViewRender() {
    settleSoon();
    if (viewRaf) return;
    viewRaf = requestAnimationFrame(() => { viewRaf = 0; renderMoving(); });
  }
  function settleSoon() {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      if (pinch || panMouse) { settleSoon(); return; } // still moving
      if (viewRaf) { cancelAnimationFrame(viewRaf); viewRaf = 0; }
      renderAll();
    }, 120);
  }
  function renderMoving() {
    if (drawing || placing || textEdit || !renderedView) { renderAll(); return; }
    if (!snapView) snapView = renderedView;
    const v = state.view, k = v.s / snapView.s;
    const tf = `translate(${v.x - snapView.x * k}px, ${v.y - snapView.y * k}px) scale(${k})`;
    paperCv.style.transform = inkCv.style.transform = tf;
    updateZoomBadge();
  }
  let rafPending = false;
  function scheduleRender() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => { rafPending = false; renderAll(); });
  }

  function setInkTransform() {
    const v = state.view;
    ictx.setTransform(dpr * v.s, 0, 0, dpr * v.s, dpr * v.x, dpr * v.y);
  }

  // ---------- History ----------
  function pushAction(a) {
    undoStack.push(a);
    if (undoStack.length > 500) undoStack.shift();
    redoStack = [];
  }
  // Changes that only touch some ink redraw just the area around it;
  // photos or the whole board redraw everything.
  function actionInk(a) {
    if (a.type === 'add') return [a.stroke, ...(a.removed || []).map(it => it.stroke)];
    if (a.type === 'multi-add') return a.items;
    if (a.type === 'multi-del') return a.items.map(it => it.stroke);
    if (a.type === 'edit') return a.changes.map(c => c.stroke);
    return null;
  }
  function inkArea(list, into) {
    const b = into || { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
    for (const st of list) {
      if (!st.p || !st.p.length) continue;
      const r = cachedBounds(st);
      const pad = st.T != null ? st.w * 0.25 : 0; // italic letters can lean past the measured box
      b.minX = Math.min(b.minX, r.minX - pad); b.minY = Math.min(b.minY, r.minY - pad);
      b.maxX = Math.max(b.maxX, r.maxX + pad); b.maxY = Math.max(b.maxY, r.maxY + pad);
    }
    return b;
  }
  function historyStep(a, apply) {
    const ink = actionInk(a);
    const area = ink ? inkArea(ink) : null;
    apply();
    if (ink) {
      inkArea(ink, area); // where it was and where it is now
      if (isFinite(area.minX)) renderInkRegion(area);
    } else renderAll();
    save();
  }
  // take strokes out of the board, by identity
  function removeStrokes(list) {
    const gone = new Set(list);
    state.strokes = state.strokes.filter(st => !gone.has(st));
  }
  function undo() {
    const a = undoStack.pop();
    if (!a) return;
    historyStep(a, () => {
      if (a.type === 'add') {
        const i = state.strokes.lastIndexOf(a.stroke);
        if (i >= 0) state.strokes.splice(i, 1);
        // ink this eraser stroke had fully wiped out comes back
        for (const it of a.removed || []) state.strokes.splice(Math.min(it.index, state.strokes.length), 0, it.stroke);
      }
      else if (a.type === 'image') state.images = state.images.filter(im => im !== a.image);
      else if (a.type === 'image-edit') {
        Object.assign(a.image, a.before);
        for (const s of a.strokes || []) Object.assign(s.stroke, s.before);
      } else if (a.type === 'image-del') {
        state.images.splice(Math.min(a.index, state.images.length), 0, a.image);
        for (const s of a.strokes || []) state.strokes.splice(Math.min(s.index, state.strokes.length), 0, s.stroke);
      }
      else if (a.type === 'clear') { state.strokes = a.strokes; state.images = a.images || []; }
      else if (a.type === 'edit') { for (const c of a.changes) Object.assign(c.stroke, c.before); }
      else if (a.type === 'multi-add') removeStrokes(a.items);
      else if (a.type === 'multi-del') { for (const it of a.items) state.strokes.splice(Math.min(it.index, state.strokes.length), 0, it.stroke); }
    });
    redoStack.push(a);
  }
  function redo() {
    const a = redoStack.pop();
    if (!a) return;
    historyStep(a, () => {
      if (a.type === 'add') {
        if (a.removed) removeStrokes(a.removed.map(it => it.stroke));
        state.strokes.push(a.stroke);
      }
      else if (a.type === 'image') state.images.push(a.image);
      else if (a.type === 'image-edit') {
        Object.assign(a.image, a.after);
        for (const s of a.strokes || []) Object.assign(s.stroke, s.after);
      } else if (a.type === 'image-del') {
        state.images = state.images.filter(im => im !== a.image);
        removeStrokes((a.strokes || []).map(s => s.stroke));
      }
      else if (a.type === 'clear') { state.strokes = []; state.images = []; }
      else if (a.type === 'edit') { for (const c of a.changes) Object.assign(c.stroke, c.after); }
      else if (a.type === 'multi-add') state.strokes.push(...a.items);
      else if (a.type === 'multi-del') removeStrokes(a.items.map(it => it.stroke));
    });
    undoStack.push(a);
  }
  function clearBoard() {
    commitText(); if (placing) endPlacing(true);
    if (!state.strokes.length && !state.images.length) { toast(t('alreadyEmpty')); return; }
    const action = { type: 'clear', strokes: state.strokes, images: state.images };
    pushAction(action);
    state.strokes = [];
    state.images = [];
    renderAll(); save();
    toast(t('cleared'), t('undo'), () => {
      if (undoStack[undoStack.length - 1] === action) undo();
    });
  }

  // ---------- Input ----------
  let textEdit = null; // the text box being typed in
  const pointers = new Map(); // id -> {x,y,type}
  let drawing = false;
  let current = null;
  let drawPointerId = null;
  let drawStartTime = 0;
  let pinch = null;
  let panMouse = null;
  let spaceDown = false;
  let tapCandidate = null;

  function canDrawWith(e) {
    if (e.pointerType === 'touch' && state.settings.penOnly) return false;
    if (e.pointerType === 'mouse' && (e.button === 1 || e.button === 2 || spaceDown)) return false;
    return true;
  }

  function startStroke(e) {
    if (snapView) { clearTimeout(settleTimer); renderAll(); }
    const w = toWorld(e.clientX, e.clientY);
    const usePressure = state.settings.pressure && e.pointerType === 'pen' && e.pressure > 0 && !isHL();
    current = {
      c: isEraser() ? undefined : curColor(),
      w: curWidth(),
      e: isEraser() ? 1 : undefined,
      h: isHL() ? 1 : undefined,
      p: [r1(w.x), r1(w.y)],
    };
    // A see-through stroke can't be drawn piece by piece (overlaps would darken),
    // so keep a copy of the ink and redraw the whole stroke over it each frame.
    hlBase = null;
    if (current.h) {
      hlBase = document.createElement('canvas');
      hlBase.width = inkCv.width; hlBase.height = inkCv.height;
      hlBase.getContext('2d').drawImage(inkCv, 0, 0);
    }
    if (usePressure) current.r = [r1(e.pressure)];
    drawing = true;
    drawPointerId = e.pointerId;
    drawStartTime = performance.now();
    snapped = false;
    armHold(e.clientX, e.clientY);
    setInkTransform();
    // draw a dot immediately so taps show up
    ictx.save();
    drawStroke(ictx, current);
    ictx.restore();
  }

  let hlBase = null, hlRaf = 0;
  function redrawHighlight() {
    hlRaf = 0;
    if (!drawing || !current || !hlBase) return;
    ictx.setTransform(1, 0, 0, 1, 0, 0);
    ictx.globalCompositeOperation = 'source-over';
    ictx.globalAlpha = 1;
    ictx.clearRect(0, 0, inkCv.width, inkCv.height);
    ictx.drawImage(hlBase, 0, 0);
    setInkTransform();
    drawStroke(ictx, current);
    ictx.globalCompositeOperation = 'source-over';
  }

  function extendStroke(e) {
    if (snapped) return; // shape is final until the pen lifts
    if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 6) armHold(e.clientX, e.clientY);
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    const list = events.length ? events : [e];
    setInkTransform();
    const minDist = 0.6 / state.view.s;
    for (const ev of list) {
      const w = toWorld(ev.clientX, ev.clientY);
      const p = current.p;
      const lx = p[p.length - 2], ly = p[p.length - 1];
      if (Math.hypot(w.x - lx, w.y - ly) < minDist) continue;
      p.push(r1(w.x), r1(w.y));
      if (current.r) current.r.push(r1(ev.pressure || 0.5));
      if (!current.h) drawSegment(ictx, current, p.length / 2 - 1, true);
    }
    ictx.globalCompositeOperation = 'source-over';
    if (current.h && !hlRaf) hlRaf = requestAnimationFrame(redrawHighlight);
  }

  function endStroke(cancel) {
    if (!drawing) return;
    disarmHold();
    hlBase = null;
    drawing = false;
    drawPointerId = null;
    const st = current;
    current = null;
    if (cancel) { renderAll(); return; }
    const area = cachedBounds(st);
    if (st.e) {
      // ink this eraser stroke finished wiping out is taken off the board
      const removed = wipeCovered(st);
      const touchesInk = state.strokes.some(o => !o.e && boxesOverlap(cachedBounds(o), area));
      if (touchesInk) pushAction({ type: 'add', stroke: st, removed: removed.length ? removed : undefined });
      else if (removed.length) pushAction({ type: 'multi-del', items: removed }); // nothing else under it: the eraser mark itself isn't needed
      if (touchesInk) state.strokes.push(st);
    } else {
      state.strokes.push(st);
      pushAction({ type: 'add', stroke: st });
    }
    // redraw the stroke's area to finish the tail with the final smoothing
    renderInkRegion(area);
    save();
  }

  // ---------- Erased ink ----------
  // The eraser paints "nothing" over the ink under it, so erased ink used to stay
  // on the board: drawn on every redraw and saved every time. Ink that eraser
  // strokes after it cover completely can't be seen any more and is removed (undo
  // brings it back). The test only removes a stroke when every part of it, with
  // its full width and a safety margin, sits inside one eraser stroke's path.
  const boxesOverlap = (a, b) => !(a.maxX < b.minX || a.minX > b.maxX || a.maxY < b.minY || a.minY > b.maxY);
  // The drawn centre line as quadratic pieces [x0, y0, cx, cy, x1, y1, width]
  // (the same pieces drawStroke draws).
  function strokePieces(st) {
    const p = st.p, n = p.length / 2, out = [];
    const mid = (i, j, k) => (p[i * 2 + k] + p[j * 2 + k]) / 2;
    if (n === 1) { out.push([p[0], p[1], p[0], p[1], p[0], p[1], strokeWidthAt(st, 0)]); return out; }
    if (st.r) {
      for (let i = 1; i < n; i++) {
        const x0 = i === 1 ? p[0] : mid(i - 2, i - 1, 0), y0 = i === 1 ? p[1] : mid(i - 2, i - 1, 1);
        const x1 = i === n - 1 ? p[i * 2] : mid(i - 1, i, 0), y1 = i === n - 1 ? p[i * 2 + 1] : mid(i - 1, i, 1);
        out.push([x0, y0, p[(i - 1) * 2], p[(i - 1) * 2 + 1], x1, y1, strokeWidthAt(st, i)]);
      }
      return out;
    }
    let x = p[0], y = p[1];
    for (let i = 1; i < n - 1; i++) {
      const x1 = mid(i, i + 1, 0), y1 = mid(i, i + 1, 1);
      out.push([x, y, p[i * 2], p[i * 2 + 1], x1, y1, st.w]);
      x = x1; y = y1;
    }
    const xe = p[(n - 1) * 2], ye = p[(n - 1) * 2 + 1];
    out.push([x, y, (x + xe) / 2, (y + ye) / 2, xe, ye, st.w]);
    return out;
  }
  const quadAt = (q, t) => {
    const u = 1 - t;
    return [u * u * q[0] + 2 * u * t * q[2] + t * t * q[4], u * u * q[1] + 2 * u * t * q[3] + t * t * q[5]];
  };
  // An eraser stroke as short straight pieces [x0, y0, x1, y1, reach]: each lies
  // within 0.25 of the real curve, and reach is how far from it the eraser surely clears.
  function eraserChords(er) {
    const out = [];
    for (const q of strokePieces(er)) {
      const ax = q[0] - 2 * q[2] + q[4], ay = q[1] - 2 * q[3] + q[5];
      const m = Math.max(1, Math.ceil(Math.sqrt(Math.hypot(ax, ay))));
      const reach = q[6] / 2 - 0.25;
      let prev = quadAt(q, 0);
      for (let k = 1; k <= m; k++) {
        const cur = quadAt(q, k / m);
        out.push([prev[0], prev[1], cur[0], cur[1], reach]);
        prev = cur;
      }
    }
    return out;
  }
  function chordDist(x, y, c) {
    const dx = c[2] - c[0], dy = c[3] - c[1], l2 = dx * dx + dy * dy;
    let t = l2 ? ((x - c[0]) * dx + (y - c[1]) * dy) / l2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return Math.hypot(x - (c[0] + t * dx), y - (c[1] + t * dy));
  }
  // Is every point of the stroke inside the erased area? budget limits the work.
  function fullyErased(st, chords, budget) {
    const STEP = 1, MARGIN = 0.5;
    for (const q of strokePieces(st)) {
      const len = Math.hypot(q[2] - q[0], q[3] - q[1]) + Math.hypot(q[4] - q[2], q[5] - q[3]);
      const m = Math.max(1, Math.ceil(len / STEP));
      const need = q[6] / 2 + STEP / 2 + MARGIN;
      for (let k = 0; k <= m; k++) {
        const [x, y] = quadAt(q, k / m);
        let ok = false;
        for (const c of chords) {
          if (--budget.left < 0) return false;
          if (c[4] - need > 0 && chordDist(x, y, c) <= c[4] - need) { ok = true; break; }
        }
        if (!ok) return false;
      }
    }
    return true;
  }
  // Take out ink that the new eraser stroke (with the erasers before it) wiped out.
  // Returns the removed strokes with their places, for undo.
  function wipeCovered(er) {
    if (!er.p.length) return [];
    const area = cachedBounds(er);
    const chordsOf = new Map();
    const chords = (e) => { let c = chordsOf.get(e); if (!c) { c = eraserChords(e); chordsOf.set(e, c); } return c; };
    const budget = { left: 3e6 };
    const removed = [];
    const list = state.strokes;
    for (let i = 0; i < list.length; i++) {
      const st = list[i];
      // text and snapped shapes (sharp corners reach past the line) are left alone
      if (st.e || st.T != null || st.k || !st.p || !st.p.length) continue;
      const b = cachedBounds(st);
      if (!boxesOverlap(b, area)) continue;
      // erasers drawn after this stroke, the new one included
      const cover = [];
      for (let j = i + 1; j < list.length; j++) if (list[j].e && !list[j].k && boxesOverlap(cachedBounds(list[j]), b)) cover.push(...chords(list[j]));
      cover.push(...chords(er));
      if (fullyErased(st, cover, budget)) removed.push({ stroke: st, index: i });
      if (budget.left < 0) break;
    }
    if (removed.length) removeStrokes(removed.map(it => it.stroke));
    return removed;
  }


  // ---------- Shape auto-correction ----------
  // Hold the pen still at the end of a stroke and it becomes a clean line,
  // circle/ellipse, rectangle, triangle or quadrilateral.
  let hold = null;
  let snapped = false;
  function armHold(x, y) {
    disarmHold();
    if (!state.settings.shapeSnap || isEraser() || isLaser()) return;
    hold = { x, y, timer: setTimeout(() => { hold = null; trySnap(); }, 500) };
  }
  function disarmHold() { if (hold) { clearTimeout(hold.timer); hold = null; } }

  function trySnap() {
    if (!drawing || !current || snapped) return;
    const shape = recognizeShape(current.p, 1 / state.view.s);
    if (!shape) return;
    snapped = true;
    current.p = shape.p.map(r1);
    current.k = shape.closed ? 2 : 1;
    delete current.r;
    if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) { /* ignore */ }
    renderAll();
  }

  function recognizeShape(flat, px) {
    const pts = [];
    for (let i = 0; i < flat.length; i += 2) pts.push({ x: flat[i], y: flat[i + 1] });
    if (pts.length < 4) return null;
    let len = 0, minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (i) len += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y);
      minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
    }
    const diag = Math.hypot(maxX - minX, maxY - minY);
    if (len < 30 * px || diag < 20 * px) return null; // too small to mean anything
    const a = pts[0], b = pts[pts.length - 1];
    const chord = Math.hypot(b.x - a.x, b.y - a.y);

    // straight line
    if (chord / len > 0.94) {
      let ang = Math.atan2(b.y - a.y, b.x - a.x);
      const step = Math.PI / 2;
      const nearest = Math.round(ang / step) * step;
      if (Math.abs(ang - nearest) < 8 * Math.PI / 180) ang = nearest;
      return { p: [a.x, a.y, a.x + Math.cos(ang) * chord, a.y + Math.sin(ang) * chord], closed: false };
    }
    // only closed shapes beyond this point
    if (chord > 0.25 * diag) return null;

    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    const rx = Math.max((maxX - minX) / 2, 1e-3), ry = Math.max((maxY - minY) / 2, 1e-3);
    const avgR = (rx + ry) / 2;
    let ellErr = 0, rectErr = 0;
    for (const p of pts) {
      const r = Math.hypot((p.x - cx) / rx, (p.y - cy) / ry);
      ellErr += Math.abs(r - 1);
      rectErr += Math.min(Math.abs(p.x - minX), Math.abs(p.x - maxX), Math.abs(p.y - minY), Math.abs(p.y - maxY)) / avgR;
    }
    ellErr /= pts.length; rectErr /= pts.length;

    const poly = cornersOf(pts, diag);
    const polyErr = poly ? polygonError(pts, poly) / avgR : Infinity;

    if (poly && poly.length === 3 && polyErr < 0.1) return { p: poly.flatMap(q => [q.x, q.y]), closed: true };
    const best = Math.min(ellErr, rectErr);
    if (best < 0.12 && best < 0.7 * Math.max(ellErr, rectErr)) {
      if (ellErr < rectErr) {
        const out = [], N = 72;
        for (let i = 0; i < N; i++) {
          const t = i / N * Math.PI * 2;
          out.push(cx + Math.cos(t) * rx, cy + Math.sin(t) * ry);
        }
        return { p: out, closed: true };
      }
      return { p: [minX, minY, maxX, minY, maxX, maxY, minX, maxY], closed: true };
    }
    if (poly && poly.length === 4 && polyErr < 0.1) return { p: poly.flatMap(q => [q.x, q.y]), closed: true };
    return null;
  }

  // Corner points of a roughly closed path: simplify, then drop corners that
  // are nearly straight or crowded together.
  function cornersOf(pts, diag) {
    // start the simplification at the point farthest from the first one,
    // so the pen's start/end overlap doesn't hide a corner
    let far = 0, fd = -1;
    for (let i = 0; i < pts.length; i++) {
      const d = Math.hypot(pts[i].x - pts[0].x, pts[i].y - pts[0].y);
      if (d > fd) { fd = d; far = i; }
    }
    const eps = 0.06 * diag;
    const v = [...rdp(pts.slice(0, far + 1), eps).slice(0, -1), ...rdp(pts.slice(far), eps).slice(0, -1)];
    let changed = true;
    while (changed && v.length > 2) {
      changed = false;
      for (let i = 0; i < v.length; i++) {
        const p0 = v[(i - 1 + v.length) % v.length], p1 = v[i], p2 = v[(i + 1) % v.length];
        const close = Math.hypot(p1.x - p2.x, p1.y - p2.y) < 0.12 * diag;
        const a1 = Math.atan2(p0.y - p1.y, p0.x - p1.x), a2 = Math.atan2(p2.y - p1.y, p2.x - p1.x);
        let ang = Math.abs(a1 - a2) * 180 / Math.PI;
        if (ang > 180) ang = 360 - ang;
        if (ang > 155 || close) { v.splice(i, 1); changed = true; break; }
      }
    }
    return v.length >= 3 ? v : null;
  }
  function rdp(pts, eps) {
    if (pts.length < 3) return pts.slice();
    const a = pts[0], b = pts[pts.length - 1];
    let idx = 0, dmax = 0;
    for (let i = 1; i < pts.length - 1; i++) {
      const d = segDist(pts[i], a, b);
      if (d > dmax) { dmax = d; idx = i; }
    }
    if (dmax <= eps) return [a, b];
    const left = rdp(pts.slice(0, idx + 1), eps), right = rdp(pts.slice(idx), eps);
    return [...left.slice(0, -1), ...right];
  }
  function segDist(p, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const l2 = dx * dx + dy * dy;
    let t = l2 ? ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2 : 0;
    t = clamp(t, 0, 1);
    return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
  }
  function polygonError(pts, poly) {
    let sum = 0;
    for (const p of pts) {
      let m = Infinity;
      for (let i = 0; i < poly.length; i++) m = Math.min(m, segDist(p, poly[i], poly[(i + 1) % poly.length]));
      sum += m;
    }
    return sum / pts.length;
  }


  // ---------- Lasso select ----------
  // Circle some ink to move, resize, copy or delete it as a group.
  let lassoPath = null;
  let textTap = null;
  const lassoCv = document.createElement('canvas');
  lassoCv.id = 'lasso';
  document.getElementById('board').appendChild(lassoCv);
  const sctx = lassoCv.getContext('2d');
  function lassoStart(e) {
    lassoPath = { id: e.pointerId, pts: [[e.clientX, e.clientY]] };
    drawLassoPath();
  }
  function lassoMove(e) {
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const ev of (events.length ? events : [e])) lassoPath.pts.push([ev.clientX, ev.clientY]);
    drawLassoPath();
  }
  function drawLassoPath() {
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.clearRect(0, 0, lassoCv.width, lassoCv.height);
    if (!lassoPath) return;
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pts = lassoPath.pts;
    sctx.beginPath();
    sctx.moveTo(pts[0][0], pts[0][1]);
    for (const [x, y] of pts) sctx.lineTo(x, y);
    sctx.closePath();
    sctx.fillStyle = 'rgba(37,99,235,.08)';
    sctx.fill();
    sctx.setLineDash([6, 5]);
    sctx.lineWidth = 1.6;
    sctx.strokeStyle = '#2563eb';
    sctx.stroke();
    sctx.setLineDash([]);
  }
  function lassoCancel() { lassoPath = null; drawLassoPath(); }
  function pointInPoly(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function lassoFinish() {
    const pts = lassoPath.pts;
    lassoCancel();
    if (pts.length < 3) return;
    // simplify the loop and test only strokes whose box overlaps it, on a sample of points
    const poly = [];
    for (const [x, y] of pts) {
      const w = toWorld(x, y), last = poly[poly.length - 1];
      if (!last || Math.hypot(w.x - last[0], w.y - last[1]) * state.view.s > 4) poly.push([w.x, w.y]);
    }
    if (poly.length < 3) return;
    const pb = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
    for (const [x, y] of poly) { pb.minX = Math.min(pb.minX, x); pb.maxX = Math.max(pb.maxX, x); pb.minY = Math.min(pb.minY, y); pb.maxY = Math.max(pb.maxY, y); }
    const picked = [];
    for (const st of state.strokes) {
      const b = cachedBounds(st);
      if (b.maxX < pb.minX || b.minX > pb.maxX || b.maxY < pb.minY || b.minY > pb.maxY) continue;
      if (st.T != null) {
        if (pointInPoly((b.minX + b.maxX) / 2, (b.minY + b.maxY) / 2, poly)) picked.push(st);
        continue;
      }
      const n = st.p.length / 2;
      const step = Math.max(1, Math.floor(n / 24)); // ~24 samples are plenty to decide
      let inside = 0, tested = 0;
      for (let i = 0; i < n; i += step) { tested++; if (pointInPoly(st.p[i * 2], st.p[i * 2 + 1], poly)) inside++; }
      if (tested && inside / tested >= 0.5) picked.push(st);
    }
    // eraser marks alone are not worth selecting
    if (!picked.some(st => !st.e)) { toastShort(t('nothingSelected')); return; }
    startSelection(picked);
  }

  function startSelection(items) {
    if (placing) endPlacing(true);
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const st of items) {
      const b = itemBounds(st);
      minX = Math.min(minX, b.minX); minY = Math.min(minY, b.minY);
      maxX = Math.max(maxX, b.maxX); maxY = Math.max(maxY, b.maxY);
    }
    const pad = 8 / state.view.s;
    const origin = { x: minX - pad, y: minY - pad, w: maxX - minX + pad * 2, h: maxY - minY + pad * 2 };
    const v = state.view;
    const box = { x: origin.x * v.s + v.x, y: origin.y * v.s + v.y, w: origin.w * v.s, h: origin.h * v.s };
    const layer = document.createElement('div');
    layer.className = 'place-layer sel';
    layer.innerHTML = `<div class="place-hint">${t('selHint')}</div>
      <div class="place-box"><span class="place-handle" aria-hidden="true"></span></div>
      <div class="place-bar"><div class="place-btns">
        <button class="pill danger" data-act="delete">${t('deletePhoto')}</button>
        <button class="pill" data-act="copy">${t('copy')}</button>
        <button class="pill primary" data-act="done">${t('done')}</button>
      </div></div>`;
    const boxEl = layer.querySelector('.place-box');
    const inkCanvas = document.createElement('canvas');
    inkCanvas.className = 'place-ink';
    boxEl.insertBefore(inkCanvas, boxEl.querySelector('.place-handle'));
    document.body.appendChild(layer);
    placing = { sel: true, aspect: origin.w / origin.h, box, origin, layer, boxEl, image: null, inkCanvas,
      attached: new Set(items), inkOn: true, pointers: new Map(), gesture: null };
    layoutPlaceBox();
    renderAll();
    const onTap = (sel, fn) => {
      const btn = layer.querySelector(sel);
      btn.addEventListener('click', fn);
      btn.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') return; swallowNextClick(); fn(); });
    };
    onTap('[data-act="done"]', () => endPlacing(true));
    onTap('[data-act="copy"]', copySelection);
    onTap('[data-act="delete"]', deleteSelection);
    layer.addEventListener('pointerdown', placeDown);
    layer.addEventListener('pointermove', placeMove);
    layer.addEventListener('pointerup', placeUp);
    layer.addEventListener('pointercancel', placeUp);
  }
  function copySelection() {
    const P = placing;
    if (!P || !P.sel) return;
    endPlacing(true);
    const off = 24 / state.view.s;
    const copies = state.strokes.filter(st => P.attached.has(st)).map(st => {
      const c = JSON.parse(JSON.stringify(st));
      c.p = c.p.map(v => r1(v + off));
      return c;
    });
    state.strokes.push(...copies);
    pushAction({ type: 'multi-add', items: copies });
    save();
    startSelection(copies);
  }
  function deleteSelection() {
    const P = placing;
    if (!P || !P.sel) return;
    placing = null;
    P.layer.remove();
    const items = [];
    state.strokes.forEach((st, i) => { if (P.attached.has(st)) items.push({ stroke: st, index: i }); });
    state.strokes = state.strokes.filter(st => !P.attached.has(st));
    const action = { type: 'multi-del', items };
    pushAction(action);
    renderAll(); save();
    toast(t('deleted'), t('undo'), () => { if (undoStack[undoStack.length - 1] === action) undo(); });
  }

  // ---------- Text boxes ----------
  function textAt(sx, sy) {
    const w = toWorld(sx, sy), pad = 6 / state.view.s;
    for (let i = state.strokes.length - 1; i >= 0; i--) {
      const st = state.strokes[i];
      if (st.T == null) continue;
      const b = textBox(st);
      if (w.x >= b.x - pad && w.x <= b.x + b.w + pad && w.y >= b.y - pad && w.y <= b.y + b.h + pad) return st;
    }
    return null;
  }
  const TEXT_COLORS = ['#111111', '#1f4fe0', '#e02424', '#16a34a', '#f59e0b', '#7c3aed', '#ec4899', '#8e8e93'];
  function openTextEditor(existing, sx, sy) {
    commitText();
    closePopover();
    let item = existing;
    if (!item) {
      const size = state.textSize;
      const w = toWorld(sx, sy);
      item = { T: '', c: state.textColor, w: size, p: [r1(w.x), r1(w.y - size * TEXT_LH / 2)] };
    }
    // the on-screen keyboard covers the lower part: move the board so the text sits near the top
    // (and put it back afterwards)
    const v = state.view;
    const top = item.p[1] * v.s + v.y;
    let restoreView = null;
    if (top > H * 0.42) { restoreView = { ...v }; state.view = { ...v, y: v.y - (top - Math.max(70, H * 0.22)) }; }
    // The textarea handles typing, the caret and selection; its own text is invisible.
    // A mirror underneath shows the real colors with the same layout.
    const mirror = document.createElement('div');
    mirror.className = 'text-mirror';
    const ta = document.createElement('textarea');
    ta.className = 'text-edit';
    ta.value = item.T;
    ta.rows = 1;
    ta.spellcheck = false;
    ta.setAttribute('autocapitalize', 'off');
    ta.setAttribute('aria-label', t('text'));
    const bar = buildTextBar();
    textEdit = {
      item, isNew: !existing, ta, mirror, bar, restoreView,
      before: existing ? { T: existing.T, c: existing.c, cs: existing.cs, w: existing.w } : null,
      ...charStyles(item), prev: item.T, typing: item.c, typingFlags: '',
    };
    const first = textEdit.flags[0];
    if (first && textEdit.flags.every(f => f === first)) textEdit.typingFlags = first;
    document.body.append(mirror, ta, bar);
    layoutTextEditor();
    renderAll();
    ta.addEventListener('input', onTextInput);
    ta.addEventListener('keydown', (e) => { if (e.key === 'Escape') commitText(); });
    ta.addEventListener('select', updateTextBar);
    document.addEventListener('selectionchange', updateTextBar);
    ta.focus({ preventScroll: true });
    ta.setSelectionRange(ta.value.length, ta.value.length);
    layoutTextEditor();
    placeTextBar();
  }
  // keep each character's color while text is typed or deleted
  function onTextInput() {
    const E = textEdit;
    const old = E.prev, now = E.ta.value;
    let p = 0;
    while (p < old.length && p < now.length && old[p] === now[p]) p++;
    let q = 0;
    while (q < old.length - p && q < now.length - p && old[old.length - 1 - q] === now[now.length - 1 - q]) q++;
    // new characters take the color of the text just before them (or the chosen color)
    const n = now.length - p - q;
    E.colors = [...E.colors.slice(0, p), ...new Array(n).fill(E.typing), ...E.colors.slice(old.length - q)];
    E.flags = [...E.flags.slice(0, p), ...new Array(n).fill(E.typingFlags), ...E.flags.slice(old.length - q)];
    E.prev = now;
    layoutTextEditor();
  }
  function buildTextBar() {
    const bar = document.createElement('div');
    bar.className = 'text-bar';
    bar.innerHTML = `<div class="tb-colors">${TEXT_COLORS.map(c => `<button class="tb-color" data-c="${c}" style="--c:${c}" aria-label="${c}"></button>`).join('')}</div>
      <div class="tb-tools">
        <button class="tb-size" data-size="-1" aria-label="${t('smaller')}">A−</button>
        <span class="tb-size-val"></span>
        <button class="tb-size big" data-size="1" aria-label="${t('bigger')}">A+</button>
        <span class="tb-gap"></span>
        <button class="tb-style" data-flag="b" aria-label="${t('bold')}"><b>B</b></button>
        <button class="tb-style" data-flag="i" aria-label="${t('italic')}"><i>I</i></button>
        <button class="tb-style" data-flag="u" aria-label="${t('underline')}"><u>U</u></button>
        <span class="tb-gap"></span>
        <button class="pill primary tb-done" data-done>${t('done')}</button>
      </div>
      <div class="tb-tip">${t('textColorTip')}</div>`;
    // keep the keyboard and the text selection while these are tapped
    bar.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    bar.addEventListener('mousedown', (e) => e.preventDefault());
    bar.addEventListener('pointerup', (e) => {
      const b = e.target.closest('button');
      if (!b || !textEdit) return;
      if (b.dataset.c) setTextColor(b.dataset.c);
      else if (b.dataset.size) setTextSize(+b.dataset.size);
      else if (b.dataset.flag) toggleTextFlag(b.dataset.flag);
      else if (b.hasAttribute('data-done')) commitText();
    });
    return bar;
  }
  function setTextColor(c) {
    const E = textEdit, ta = E.ta;
    const a = ta.selectionStart, b = ta.selectionEnd;
    if (a !== b) {
      // only the selected characters
      for (let i = a; i < b; i++) E.colors[i] = c;
      ta.setSelectionRange(a, b);
    } else {
      // nothing selected: the whole box, and what is typed next
      E.colors.fill(c);
      E.item.c = c;
      E.typing = c;
      state.textColor = c;
      renderTray();
    }
    layoutTextEditor();
  }
  function toggleTextFlag(flag) {
    const E = textEdit, ta = E.ta;
    const a = ta.selectionStart, b = ta.selectionEnd;
    const set = (f, on) => on ? (f.includes(flag) ? f : [...f + flag].sort().join('')) : f.replace(flag, '');
    if (a !== b) {
      // only the selected characters: if they all have it, remove it; otherwise add it
      const on = !E.flags.slice(a, b).every(f => f.includes(flag));
      for (let i = a; i < b; i++) E.flags[i] = set(E.flags[i], on);
      ta.setSelectionRange(a, b);
    } else {
      const on = !E.typingFlags.includes(flag);
      E.flags = E.flags.map(f => set(f, on));
      E.typingFlags = set(E.typingFlags, on);
    }
    layoutTextEditor();
  }
  function setTextSize(dir) {
    const E = textEdit;
    E.item.w = r1(clamp(E.item.w * (dir > 0 ? 1.2 : 1 / 1.2), 8, 300));
    state.textSize = clamp(E.item.w, TEXT_RANGE[0], TEXT_RANGE[1]);
    layoutTextEditor();
  }
  function updateTextBar() {
    if (!textEdit) return;
    const E = textEdit, ta = E.ta;
    const i = ta.selectionStart !== ta.selectionEnd ? ta.selectionStart : Math.max(0, ta.selectionStart - 1);
    const cur = (E.colors[i] || E.typing || '').toLowerCase();
    E.bar.querySelectorAll('.tb-color').forEach(b => b.classList.toggle('selected', b.dataset.c === cur));
    const sel = ta.selectionStart !== ta.selectionEnd ? E.flags.slice(ta.selectionStart, ta.selectionEnd) : [E.typingFlags];
    E.bar.querySelectorAll('.tb-style').forEach(b => b.classList.toggle('on', sel.length > 0 && sel.every(f => (f || '').includes(b.dataset.flag))));
    E.bar.querySelector('.tb-size-val').textContent = Math.round(E.item.w);
  }
  function placeTextBar() {
    if (!textEdit) return;
    const bar = textEdit.bar;
    const vp = window.visualViewport;
    const vTop = vp ? vp.offsetTop : 0, vH = vp ? vp.height : window.innerHeight;
    bar.style.top = Math.max(vTop + 8, vTop + vH - bar.offsetHeight - 8) + 'px';
  }
  if (window.visualViewport) { window.visualViewport.addEventListener('resize', placeTextBar); window.visualViewport.addEventListener('scroll', placeTextBar); }
  function layoutTextEditor() {
    if (!textEdit) return;
    const { item, ta, mirror } = textEdit;
    const v = state.view, fs = item.w * v.s;
    const lines = ta.value.split('\n');
    let mw = 0, at = 0;
    for (const l of lines) { mw = Math.max(mw, measureLine(measureCtx, l, at, textEdit, fs)); at += l.length + 1; }
    const box = {
      left: (item.p[0] * v.s + v.x) + 'px', top: (item.p[1] * v.s + v.y) + 'px', fontSize: fs + 'px',
      width: Math.min(W - 16, Math.max(fs * 2, mw + fs * 0.8)) + 'px', height: (lines.length * fs * TEXT_LH) + 'px',
    };
    Object.assign(ta.style, box);
    Object.assign(mirror.style, box);
    // styled copy of the text (same pieces the board will draw)
    let html = '';
    at = 0;
    lines.forEach((l, li) => {
      for (const sg of lineSegments(l, at, textEdit)) {
        const f = sg.f;
        html += `<span style="color:${inkColor(sg.c || item.c)};font-weight:${f.includes('b') ? 700 : 500};font-style:${f.includes('i') ? 'italic' : 'normal'}${f.includes('u') ? `;text-decoration:underline;text-decoration-thickness:${Math.max(1, fs * 0.07)}px;text-underline-offset:${fs * 0.06}px` : ''}">${escapeHTML(sg.text)}</span>`;
      }
      if (li < lines.length - 1) html += '\n';
      at += l.length + 1;
    });
    mirror.innerHTML = html;
    ta.style.caretColor = inkColor(textEdit.typing) === '#ffffff' ? '#fff' : 'var(--accent)';
    updateTextBar();
  }
  function commitText() {
    if (!textEdit) return;
    const E = textEdit;
    const { item, isNew, before, ta, restoreView } = E;
    textEdit = null;
    ta.remove(); E.mirror.remove(); E.bar.remove();
    document.removeEventListener('selectionchange', updateTextBar);
    window.scrollTo(0, 0);
    if (restoreView) state.view = restoreView;
    // trailing spaces and blank lines go
    const text = ta.value.replace(/\s+$/, '');
    const runs = toRuns(E.colors.slice(0, text.length), E.flags.slice(0, text.length));
    const plain = runs.length === 1 && !runs[0][2];
    const after = { T: text, c: runs.length ? runs[0][1] : item.c, cs: runs.length && !plain ? runs : undefined, w: item.w };
    if (isNew) {
      if (text) {
        Object.assign(item, after);
        if (!item.cs) delete item.cs;
        state.strokes.push(item);
        pushAction({ type: 'add', stroke: item });
      }
    } else if (!text) {
      Object.assign(item, before);
      const index = state.strokes.indexOf(item);
      if (index >= 0) {
        state.strokes.splice(index, 1);
        pushAction({ type: 'multi-del', items: [{ stroke: item, index }] });
      }
    } else if (JSON.stringify(after) !== JSON.stringify(before)) {
      Object.assign(item, after);
      pushAction({ type: 'edit', changes: [{ stroke: item, before, after }] });
    } else Object.assign(item, before);
    if (restoreView) renderAll();
    else {
      // only the text box's area changed (before and after the edit)
      const area = inkArea(before ? [{ ...item, ...before }] : []);
      if (item.T) inkArea([item], area);
      if (isFinite(area.minX)) renderInkRegion(area);
    }
    save();
  }
  // The mouse events a browser sends after a tap would take focus away from the new text box.
  inkCv.addEventListener('mousedown', (e) => { if (textEdit) e.preventDefault(); });
  // Touching anything else finishes the text (iOS doesn't always blur on taps).
  document.addEventListener('pointerdown', (e) => {
    if (!textEdit || e.target === textEdit.ta || textEdit.bar.contains(e.target)) return;
    const onBoard = e.target === inkCv;
    commitText();
    if (onBoard) e.stopPropagation(); // this touch only closes the text box
  }, true);

  // ---------- Laser pointer ----------
  // A glowing red trail in screen space that fades out; never saved.
  const laserTrails = [];
  let laserActive = null;
  let laserRaf = 0;
  function laserStart(e) {
    laserActive = { id: e.pointerId, pts: [{ x: e.clientX, y: e.clientY, t: performance.now() }], end: 0 };
    laserTrails.push(laserActive);
    kickLaser();
  }
  function laserMove(e) {
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    const now = performance.now();
    for (const ev of (events.length ? events : [e])) laserActive.pts.push({ x: ev.clientX, y: ev.clientY, t: now });
    kickLaser();
  }
  function laserEnd() {
    if (!laserActive) return;
    laserActive.end = performance.now();
    laserActive = null;
    kickLaser();
  }
  function kickLaser() { if (!laserRaf) laserRaf = requestAnimationFrame(drawLaser); }
  const LASER_KEEP = 2500, LASER_AFTER = 400, LASER_FADE = 700;
  function drawLaser() {
    laserRaf = 0;
    const ctx = lctx, now = performance.now();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, laserCv.width, laserCv.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const fade = (x) => x <= 0 ? 1 : Math.max(0, 1 - x / LASER_FADE);
    for (let k = laserTrails.length - 1; k >= 0; k--) {
      const tr = laserTrails[k];
      const endA = tr.end ? fade(now - tr.end - LASER_AFTER) : 1;
      // drop points that have fully faded
      while (tr.pts.length > 1 && fade(now - tr.pts[0].t - LASER_KEEP) === 0) tr.pts.shift();
      if (endA === 0) { laserTrails.splice(k, 1); continue; }
      const pts = tr.pts;
      for (const [lw, alpha, rgb] of [[12, 0.2, '255,59,48'], [5, 1, '255,40,30'], [1.6, 0.9, '255,225,220']]) {
        ctx.lineWidth = lw;
        for (let i = 1; i < pts.length; i++) {
          const a = Math.min(endA, fade(now - pts[i].t - LASER_KEEP)) * alpha;
          if (a <= 0) continue;
          ctx.strokeStyle = `rgba(${rgb},${a})`;
          ctx.beginPath(); ctx.moveTo(pts[i - 1].x, pts[i - 1].y); ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
        }
      }
      const head = pts[pts.length - 1];
      ctx.fillStyle = `rgba(255,59,48,${endA * 0.35})`;
      ctx.beginPath(); ctx.arc(head.x, head.y, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(255,220,215,${endA})`;
      ctx.beginPath(); ctx.arc(head.x, head.y, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    if (laserTrails.length) kickLaser();
  }

  function pinchStart() {
    const pts = [...pointers.values()].slice(0, 2);
    const cx = (pts[0].x + pts[1].x) / 2, cy = (pts[0].y + pts[1].y) / 2;
    const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
    pinch = { cx, cy, d, view: { ...state.view }, t: performance.now(), moved: 0, ids: [...pointers.keys()].slice(0, 2) };
  }
  function pinchMove() {
    const a = pointers.get(pinch.ids[0]), b = pointers.get(pinch.ids[1]);
    if (!a || !b) return;
    const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
    const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
    const v0 = pinch.view;
    let s = clamp(v0.s * d / pinch.d, 0.2, 8);
    // keep world point under initial centroid under current centroid
    const wx = (pinch.cx - v0.x) / v0.s, wy = (pinch.cy - v0.y) / v0.s;
    state.view = { s, x: cx - wx * s, y: cy - wy * s };
    pinch.moved = Math.max(pinch.moved, Math.hypot(cx - pinch.cx, cy - pinch.cy), Math.abs(d - pinch.d));
    scheduleViewRender();
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function singlePanStart(p) { panMouse = { x: p.x, y: p.y, view: { ...state.view } }; }
  function singlePanMove(p) {
    state.view = { ...panMouse.view, x: panMouse.view.x + (p.x - panMouse.x), y: panMouse.view.y + (p.y - panMouse.y) };
    scheduleViewRender();
  }

  // Touch and hold a photo to adjust or delete it.
  let longPress = null;
  function photoAt(sx, sy) {
    const w = toWorld(sx, sy);
    for (let i = state.images.length - 1; i >= 0; i--) {
      const im = state.images[i];
      if (w.x >= im.x && w.x <= im.x + im.w && w.y >= im.y && w.y <= im.y + im.h && photoCache.has(im.id)) return im;
    }
    return null;
  }
  function startLongPress(e) {
    cancelLongPress();
    const image = photoAt(e.clientX, e.clientY);
    if (!image) return;
    longPress = {
      pointerId: e.pointerId, x: e.clientX, y: e.clientY,
      timer: setTimeout(() => {
        longPress = null;
        // drop the dot/pan that the press started, then edit the photo
        if (drawing) endStroke(true);
        panMouse = null;
        pointers.clear();
        editPhoto(image);
      }, 550),
    };
  }
  function cancelLongPress() {
    if (longPress) { clearTimeout(longPress.timer); longPress = null; }
  }

  // If a finger-up was ever lost (it can happen on iOS), that finger would stay
  // "down" forever and every new touch would pinch-zoom instead of draw. A
  // primary pointer means nothing else of its kind is on the screen, so forget
  // anything left over.
  function dropStalePointers(e) {
    if (!e.isPrimary) return;
    const stale = [...pointers.entries()].filter(([id, p]) => id !== e.pointerId && p.type === e.pointerType).map(([id]) => id);
    if (!stale.length) return;
    const gone = new Set(stale);
    if (drawing && gone.has(drawPointerId)) endStroke(false);
    if (laserActive && gone.has(laserActive.id)) laserEnd();
    if (lassoPath && gone.has(lassoPath.id)) lassoCancel();
    if (pinch && pinch.ids.some(id => gone.has(id))) pinch = null;
    if (textTap && gone.has(textTap.id)) textTap = null;
    if (longPress && gone.has(longPress.pointerId)) cancelLongPress();
    for (const id of stale) pointers.delete(id);
    panMouse = null;
    tapCandidate = null;
  }

  inkCv.addEventListener('pointerdown', (e) => {
    if (!boardReady) return; // still reading the board
    closePopover();
    dropStalePointers(e);
    try { inkCv.setPointerCapture(e.pointerId); } catch (err) { /* not capturable */ }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });

    const touches = [...pointers.values()].filter(p => p.type === 'touch').length;

    if (e.pointerType === 'touch' && touches >= 2) {
      cancelLongPress();
      if (laserActive && pointers.get(laserActive.id)?.type === 'touch') laserEnd();
      if (lassoPath && pointers.get(lassoPath.id)?.type === 'touch') lassoCancel();
      textTap = null;
      // second finger: switch from drawing to pinch if the stroke just started
      if (drawing && pointers.get(drawPointerId)?.type === 'touch') {
        const young = performance.now() - drawStartTime < 300 || current.p.length < 16;
        if (young) endStroke(true);
        else return; // treat as palm, keep drawing
      }
      panMouse = null;
      if (touches === 2) {
        pinchStart();
        tapCandidate = { t: performance.now(), n: 2 };
      } else if (tapCandidate) tapCandidate.n = touches;
      return;
    }

    if (drawing || laserActive || lassoPath) return; // already drawing with another pointer

    if (isText()) {
      // tap: new text box (or edit the one tapped); drag: move the board
      textTap = { id: e.pointerId, x: e.clientX, y: e.clientY };
      singlePanStart({ x: e.clientX, y: e.clientY });
      return;
    }
    if (isLasso()) {
      if (canDrawWith(e)) lassoStart(e); else singlePanStart({ x: e.clientX, y: e.clientY });
      return;
    }
    if (isLaser()) {
      if (canDrawWith(e)) laserStart(e); else singlePanStart({ x: e.clientX, y: e.clientY });
      return;
    }
    startLongPress(e);
    if (canDrawWith(e)) {
      startStroke(e);
    } else {
      singlePanStart({ x: e.clientX, y: e.clientY });
    }
  });

  inkCv.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);
    if (p) { p.x = e.clientX; p.y = e.clientY; }
    if (longPress && longPress.pointerId === e.pointerId && Math.hypot(e.clientX - longPress.x, e.clientY - longPress.y) > 8) cancelLongPress();
    if (drawing && e.pointerId === drawPointerId) { extendStroke(e); return; }
    if (laserActive && e.pointerId === laserActive.id) { laserMove(e); return; }
    if (lassoPath && e.pointerId === lassoPath.id) { lassoMove(e); return; }
    if (textTap && e.pointerId === textTap.id && Math.hypot(e.clientX - textTap.x, e.clientY - textTap.y) > 8) textTap = null;
    if (pinch && pinch.ids.includes(e.pointerId)) { pinchMove(); return; }
    if (panMouse && p) singlePanMove(p);
  });

  function pointerEnd(e) {
    if (longPress && longPress.pointerId === e.pointerId) cancelLongPress();
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (drawing && e.pointerId === drawPointerId) {
      endStroke(e.type === 'pointercancel' && current && current.p.length < 4);
    }
    if (laserActive && e.pointerId === laserActive.id) laserEnd();
    if (lassoPath && e.pointerId === lassoPath.id) { if (e.type === 'pointerup') lassoFinish(); else lassoCancel(); }
    if (textTap && e.pointerId === textTap.id) {
      const tap = textTap; textTap = null;
      if (e.type === 'pointerup') { panMouse = null; openTextEditor(textAt(tap.x, tap.y), tap.x, tap.y); }
    }
    if (pinch && pinch.ids.includes(e.pointerId)) {
      const quick = performance.now() - pinch.t < 260 && pinch.moved < 12;
      if (quick && tapCandidate && state.settings.twoFingerUndo) {
        if (tapCandidate.n >= 3) { redo(); toastShort(t('redo')); }
        else { undo(); toastShort(t('undo')); }
        tapCandidate = null;
      }
      pinch = null;
      save();
      if (pointers.size >= 2) { pinchStart(); }
    }
    if (pointers.size === 0) {
      tapCandidate = null;
      if (panMouse) { panMouse = null; save(); }
    }
  }
  inkCv.addEventListener('pointerup', pointerEnd);
  inkCv.addEventListener('pointercancel', pointerEnd);
  inkCv.addEventListener('lostpointercapture', pointerEnd);
  // No browser long-press menus (they also swallow the next tap), except on the
  // save-as-photo preview, where touch-and-hold is how the image gets saved.
  document.addEventListener('contextmenu', (e) => { if (!e.target.closest('.photo-sheet')) e.preventDefault(); });

  // Wheel: pan, ctrl/⌘ + wheel (or trackpad pinch) zooms
  inkCv.addEventListener('wheel', (e) => {
    e.preventDefault();
    const v = state.view;
    if (e.ctrlKey || e.metaKey) {
      const s = clamp(v.s * Math.exp(-e.deltaY * 0.01), 0.2, 8);
      const wx = (e.clientX - v.x) / v.s, wy = (e.clientY - v.y) / v.s;
      state.view = { s, x: e.clientX - wx * s, y: e.clientY - wy * s };
    } else {
      state.view = { ...v, x: v.x - e.deltaX, y: v.y - e.deltaY };
    }
    scheduleViewRender(); save();
  }, { passive: false });

  // iOS Safari ignores user-scalable=no; stop double-tap zoom on the tray and popovers
  // while still letting the second tap act as a normal tap.
  let lastTouchEnd = 0;
  for (const el of [document.getElementById('tray'), popover]) {
    el.addEventListener('touchend', (e) => {
      const now = e.timeStamp;
      if (now - lastTouchEnd < 350 && e.changedTouches.length === 1) {
        const target = e.target.closest('button, label, input');
        e.preventDefault();
        if (target) target.click();
      }
      lastTouchEnd = now;
    }, { passive: false });
  }
  document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });

  // Block Safari page gestures
  for (const t of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(t, (e) => e.preventDefault());
  document.addEventListener('touchmove', (e) => { if (e.target === inkCv) e.preventDefault(); }, { passive: false });

  // Keyboard
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
    if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); exportImage(); return; }
    if (mod && e.key === '0') { e.preventDefault(); resetView(); return; }
    if (mod) return;
    if (e.key === ' ') { spaceDown = true; inkCv.style.cursor = 'grab'; }
    if (e.key >= '1' && e.key <= String(PEN_COUNT)) selectTool(+e.key - 1);
    if (e.key.toLowerCase() === 'p') togglePenOnly();
    if (e.key.toLowerCase() === 'e') selectTool(ERASER);
    if (e.key.toLowerCase() === 'l') selectTool(LASER);
    if (e.key.toLowerCase() === 'm') selectTool(HL);
    if (e.key.toLowerCase() === 's') selectTool(LASSO);
    if (e.key.toLowerCase() === 't') selectTool(TEXT);
    if (e.key.toLowerCase() === 'h') setTrayHidden(!document.body.classList.contains('tray-hidden'));
    if (e.key === '[') setWidth(curWidth() / 1.25);
    if (e.key === ']') setWidth(curWidth() * 1.25);
    if (e.key === 'Escape') { closePopover(); closePhotoSheet(); if (placing) endPlacing(false); }
    if (e.key === 'Enter' && placing) endPlacing(true);
  });
  window.addEventListener('keyup', (e) => { if (e.key === ' ') { spaceDown = false; inkCv.style.cursor = ''; } });

  // ---------- View ----------
  function resetView() {
    state.view = { x: 0, y: 0, s: 1 };
    renderAll(); save();
  }
  function updateZoomBadge() {
    const v = state.view;
    // only when zoomed: panning alone at 100% doesn't show it
    const off = Math.round(v.s * 100) !== 100;
    zoomBadge.hidden = !off;
    if (off) zoomBadge.textContent = Math.round(v.s * 100) + '% · ' + t('tapReset');
  }
  zoomBadge.addEventListener('click', resetView);

  // ---------- Tray UI ----------
  function markerSVG(color, active) {
    const body = color;
    const dark = shade(color, -0.35);
    const light = luminance(color) > 0.85;
    const outline = light ? 'stroke="#c7c7cc" stroke-width="1"' : '';
    // nib only shows on active marker (cap removed)
    return `<svg viewBox="0 0 34 92" aria-hidden="true">
      ${active ? `<path d="M13 22 L14.5 8 Q17 3 19.5 8 L21 22 Z" fill="${dark}" ${outline}/>
      <path d="M9 34 L11 22 H23 L25 34 Z" fill="${shade(color, -0.15)}" ${outline}/>`
      : `<rect x="8" y="14" width="18" height="10" rx="3" fill="${shade(color, 0.08)}" ${outline}/>
      <path d="M6 34 Q6 24 10 22 H24 Q28 24 28 34 Z" fill="${shade(color, 0.08)}" ${outline}/>`}
      <rect x="4" y="32" width="26" height="70" rx="6" fill="${body}" ${outline}/>
      <rect x="4" y="44" width="26" height="5" fill="${light ? '#e5e5ea' : shade(color, 0.25)}" opacity=".9"/>
    </svg>`;
  }
  function eraserSVG(active) {
    return `<svg viewBox="0 0 34 92" aria-hidden="true">
      <rect x="2" y="22" width="30" height="80" rx="6" fill="#8e8e93"/>
      <rect x="2" y="22" width="30" height="12" rx="6" fill="#aeaeb2"/>
      <rect x="2" y="28" width="30" height="6" fill="#aeaeb2"/>
      ${active ? '<rect x="7" y="46" width="20" height="3" rx="1.5" fill="#d1d1d6"/>' : ''}
    </svg>`;
  }

  function laserSVG(active) {
    return `<svg viewBox="0 0 34 92" aria-hidden="true">
      ${active ? '<circle cx="17" cy="9" r="7" fill="#ff3b30" opacity=".28"/><circle cx="17" cy="9" r="3" fill="#ff3b30"/>' : ''}
      <path d="M11 30 L13 20 H21 L23 30 Z" fill="#48484a"/>
      <rect x="15" y="17" width="4" height="4" rx="1" fill="#ff3b30"/>
      <rect x="6" y="28" width="22" height="74" rx="7" fill="#2c2c2e"/>
      <rect x="13" y="44" width="8" height="12" rx="3" fill="#ff3b30"/>
      <rect x="6" y="64" width="22" height="3" fill="#48484a"/>
    </svg>`;
  }

  function highlighterSVG(color, active) {
    const dark = shade(color, -0.25);
    return `<svg viewBox="0 0 34 92" aria-hidden="true">
      ${active ? `<path d="M11 34 L11 18 L23 10 L23 34 Z" fill="${dark}"/>`
      : `<rect x="7" y="16" width="20" height="18" rx="3" fill="${color}"/>`}
      <rect x="3" y="30" width="28" height="72" rx="5" fill="${color}"/>
      <rect x="3" y="30" width="28" height="9" rx="4" fill="${dark}" opacity=".55"/>
      <rect x="3" y="58" width="28" height="4" fill="#fff" opacity=".45"/>
    </svg>`;
  }
  function lassoSVG(active) {
    return `<svg viewBox="0 0 34 92" aria-hidden="true">
      ${active ? '<ellipse cx="17" cy="12" rx="13" ry="8" fill="rgba(37,99,235,.12)" stroke="#2563eb" stroke-width="1.8" stroke-dasharray="3.5 3"/>' : ''}
      <rect x="4" y="26" width="26" height="76" rx="7" fill="#5856d6"/>
      <ellipse cx="17" cy="45" rx="8" ry="6" fill="none" stroke="#fff" stroke-width="1.8" stroke-dasharray="3 2.4"/>
      <path d="M13 50 q-2 5 2 8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`;
  }
  function textSVG(active, color) {
    return `<svg viewBox="0 0 34 92" aria-hidden="true">
      ${active ? `<rect x="15.5" y="4" width="3" height="18" rx="1.5" fill="${color}"/>` : ''}
      <rect x="4" y="26" width="26" height="76" rx="7" fill="#3a3a3c"/>
      <path d="M10 38 H24 M17 38 V55" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
      <rect x="9" y="62" width="16" height="3.5" rx="1.75" fill="${color}"/>
    </svg>`;
  }

  function renderTray() {
    markersEl.innerHTML = '';
    for (const id of state.toolbar.tools) {
      if (!isShown(id)) continue;
      const i = toolIndex(id);
      const active = state.tool === i;
      const b = document.createElement('button');
      b.className = 'marker' + (id === 'laser' ? ' laser' : '') + (active ? ' active' : '');
      b.dataset.tool = i;
      b.setAttribute('aria-pressed', active);
      if (id === 'hl') {
        b.setAttribute('aria-label', t('highlighter'));
        b.title = t('highlighter');
        b.innerHTML = highlighterSVG(state.hlColor, active);
        attachMarkerHandlers(b, HL);
      } else if (id === 'text') {
        b.setAttribute('aria-label', t('text'));
        b.title = t('text');
        b.innerHTML = textSVG(active, inkColor(state.textColor));
        attachMarkerHandlers(b, TEXT);
      } else if (id === 'lasso') {
        b.setAttribute('aria-label', t('lasso'));
        b.title = t('lasso');
        b.innerHTML = lassoSVG(active);
        b.addEventListener('click', () => { if (!isLasso()) selectTool(LASSO); else closePopover(); });
      } else if (id === 'eraser') {
        b.setAttribute('aria-label', t('eraser'));
        b.innerHTML = eraserSVG(active);
        b.addEventListener('click', () => {
          if (!isEraser()) { selectTool(ERASER); return; }
          if (popover.dataset.kind === 'eraser') closePopover(); else openEraserPanel();
        });
      } else if (id === 'laser') {
        b.setAttribute('aria-label', t('laser'));
        b.title = t('laser');
        b.innerHTML = laserSVG(active);
        b.addEventListener('click', () => { if (!isLaser()) selectTool(LASER); else closePopover(); });
      } else {
        b.setAttribute('aria-label', t('pen') + ' ' + (i + 1));
        b.innerHTML = markerSVG(inkColor(state.markers[i]), active);
        attachMarkerHandlers(b, i);
      }
      markersEl.appendChild(b);
    }
    // buttons on the right, in the chosen order; ⋯ always last
    const actions = $('#tray .actions');
    for (const id of state.toolbar.buttons) {
      const el = $('#btn-' + id);
      el.hidden = !isShown(id);
      actions.appendChild(el);
    }
    actions.appendChild($('#btn-more'));
    inkCv.style.cursor = isLaser() || isLasso() ? 'default' : isText() ? 'text' : '';
    renderSizes();
    fitTray();
    renderPenOnly();
  }

  // Squeeze the toolbar a little at a time when everything doesn't fit.
  function fitTray() {
    const tray = $('#tray');
    tray.classList.remove('fit1', 'fit2', 'fit3');
    for (const level of ['fit1', 'fit2', 'fit3']) {
      const actions = tray.querySelector('.actions');
      const btns = [...actions.children].filter(b => !b.hidden);
      const cs = getComputedStyle(tray), as = getComputedStyle(actions);
      const need = markersEl.scrollWidth + btns.reduce((a, b) => a + b.offsetWidth, 0) + parseFloat(as.paddingLeft) + parseFloat(cs.columnGap || 0);
      const avail = tray.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (need <= avail) return;
      tray.classList.add(level);
    }
  }

  function renderPenOnly() {
    const btn = $('#btn-penonly');
    const on = !!state.settings.penOnly;
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-pressed', on);
  }
  function togglePenOnly() {
    state.settings.penOnly = !state.settings.penOnly;
    renderPenOnly(); save();
    toast(t(state.settings.penOnly ? 'penOnlyOn' : 'penOnlyOff'), null, null, 1800);
  }

  function attachMarkerHandlers(b, i) {
    let lpTimer = 0, longPressed = false;
    b.addEventListener('pointerdown', () => {
      longPressed = false;
      lpTimer = setTimeout(() => { longPressed = true; selectTool(i, true); openColorPicker(i); }, 450);
    });
    const cancel = () => clearTimeout(lpTimer);
    b.addEventListener('pointerup', cancel);
    b.addEventListener('pointerleave', cancel);
    b.addEventListener('pointercancel', cancel);
    b.addEventListener('click', () => {
      if (longPressed) return;
      if (state.tool === i) {
        if (popover.dataset.kind === 'color' && +popover.dataset.marker === i) closePopover();
        else openColorPicker(i);
      } else selectTool(i);
    });
  }

  function selectTool(i, keepPopover) {
    commitText();
    if (placing && placing.sel) endPlacing(true);
    state.tool = i;
    sizePreview.hidden = true;
    if (!keepPopover) closePopover();
    renderTray();
    save();
  }

  // ---------- Size slider (inside the pen / eraser panel) ----------
  // A wedge-shaped track (thin on the left, thick on the right); the thumb takes
  // the current ink color and grows with the size. Log scale for a natural feel.
  const SLIDER_PAD = 12;
  const sizePreview = document.createElement('div');
  sizePreview.className = 'size-preview';
  sizePreview.hidden = true;
  sizePreview.innerHTML = '<span></span>';
  document.body.appendChild(sizePreview);

  const sizeRange = () => isEraser() ? ERASER_RANGE : isHL() ? HL_RANGE : isText() ? TEXT_RANGE : PEN_RANGE;
  const widthToT = (w) => { const [a, b] = sizeRange(); return clamp(Math.log(w / a) / Math.log(b / a), 0, 1); };
  const tToWidth = (t) => { const [a, b] = sizeRange(); return a * Math.pow(b / a, t); };
  const sizeSliderHTML = () => `<div class="pop-size"><div class="size-slider" role="slider" tabindex="0" aria-label="${t('penSizes')}">
      <div class="sz-wedge"></div><div class="sz-fill"><div class="sz-wedge"></div></div><span class="sz-thumb"></span></div></div>`;
  const currentSlider = () => popover.querySelector('.size-slider');

  function renderSizes() {
    const el = currentSlider();
    if (!el) return;
    const color = isEraser() ? '#8e8e93' : inkColor(curColor());
    const t = widthToT(curWidth());
    const trackW = Math.max(0, el.clientWidth - SLIDER_PAD * 2);
    el.querySelector('.sz-fill .sz-wedge').style.width = trackW + 'px';
    el.querySelector('.sz-fill .sz-wedge').style.background = color;
    el.querySelector('.sz-fill').style.width = (trackW * t) + 'px';
    const thumb = el.querySelector('.sz-thumb');
    const d = 12 + 14 * t;
    thumb.style.width = thumb.style.height = d + 'px';
    thumb.style.left = (SLIDER_PAD + trackW * t) + 'px';
    thumb.style.background = color;
    el.setAttribute('aria-valuemin', sizeRange()[0]);
    el.setAttribute('aria-valuemax', sizeRange()[1]);
    el.setAttribute('aria-valuenow', Math.round(curWidth() * 10) / 10);
  }
  function setWidth(w) {
    const [a, b] = sizeRange();
    state[widthKey()] = Math.round(clamp(w, a, b) * 10) / 10;
    renderSizes(); save();
  }

  // floating bubble above the panel showing the real on-screen width
  function showSizePreview(el) {
    const er = isEraser();
    const d = clamp(curWidth() * state.view.s, 2, 160);
    const dot = sizePreview.firstChild;
    dot.style.width = dot.style.height = d + 'px';
    dot.style.opacity = isHL() ? HL_ALPHA + 0.2 : 1;
    dot.textContent = isText() ? 'Aa' : '';
    dot.className = isText() ? 'size-text' : '';
    if (isText()) { dot.style.fontSize = d + 'px'; dot.style.width = dot.style.height = 'auto'; dot.style.color = inkColor(curColor()); }
    dot.style.background = er || isText() ? 'transparent' : inkColor(curColor());
    dot.style.border = er ? '2px dashed #8e8e93' : '';
    sizePreview.style.background = boardDef().bg;
    const thumb = el.querySelector('.sz-thumb').getBoundingClientRect();
    const box = Math.max(d + 24, 56);
    sizePreview.style.width = sizePreview.style.height = box + 'px';
    sizePreview.style.left = clamp(thumb.left + thumb.width / 2 - box / 2, 8, W - box - 8) + 'px';
    sizePreview.style.bottom = (H - popover.getBoundingClientRect().top + 10) + 'px';
    sizePreview.hidden = false;
  }
  let szHideTimer = 0;
  function bindSizeSlider() {
    const el = currentSlider();
    if (!el) return;
    let dragId = null;
    const fromPointer = (e) => {
      const r = el.getBoundingClientRect();
      const trackW = Math.max(1, r.width - SLIDER_PAD * 2);
      setWidth(tToWidth(clamp((e.clientX - r.left - SLIDER_PAD) / trackW, 0, 1)));
      showSizePreview(el);
    };
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      clearTimeout(szHideTimer);
      el.setPointerCapture(e.pointerId);
      dragId = e.pointerId;
      fromPointer(e);
    });
    el.addEventListener('pointermove', (e) => { if (dragId === e.pointerId) fromPointer(e); });
    const end = (e) => {
      if (dragId !== e.pointerId) return;
      dragId = null;
      szHideTimer = setTimeout(() => { sizePreview.hidden = true; }, 450);
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); setWidth(curWidth() * 1.15); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); setWidth(curWidth() / 1.15); }
    });
    renderSizes();
  }

  function openEraserPanel() {
    openPopover('eraser', `<div class="pop-title">${t('eraser')}</div>` + sizeSliderHTML(), trayItem(ERASER), { cls: 'eraser-pop' });
    bindSizeSlider();
  }

  // ---------- Popovers ----------
  let backdrop = null;
  const safeTopProbe = document.createElement('div');
  safeTopProbe.style.cssText = 'position:fixed;top:0;left:0;width:0;visibility:hidden;pointer-events:none;height:env(safe-area-inset-top, 0px)';
  document.body.appendChild(safeTopProbe);
  function openPopover(kind, html, anchorEl, opts = {}) {
    popover.innerHTML = html;
    popover.dataset.kind = kind;
    popover.hidden = false;
    popover.className = 'popover' + (opts.cls ? ' ' + opts.cls : '');
    // position
    popover.style.left = popover.style.right = popover.style.top = popover.style.bottom = popover.style.maxHeight = '';
    const trayH = document.getElementById('tray').getBoundingClientRect().height;
    popover.style.bottom = (trayH + 8) + 'px';
    // Fit between the toolbar and the top of what is really visible. On iPhone
    // the CSS viewport can be taller than the screen (status bar), so measure.
    const vp = window.visualViewport;
    const visibleH = Math.min(window.innerHeight, vp ? vp.height : window.innerHeight, document.documentElement.clientHeight || Infinity);
    const safeTop = safeTopProbe.offsetHeight;
    popover.style.maxHeight = Math.max(160, visibleH - trayH - 8 - safeTop - 16) + 'px';
    popover.scrollTop = 0;
    const pw = popover.offsetWidth;
    const r = anchorEl.getBoundingClientRect();
    let left = r.left + r.width / 2 - pw / 2;
    left = clamp(left, 8, window.innerWidth - pw - 8);
    popover.style.left = left + 'px';
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'backdrop';
      backdrop.addEventListener('pointerdown', (e) => { e.preventDefault(); closePopover(); });
      document.body.appendChild(backdrop);
    }
    // leave the tray uncovered so its buttons can toggle popovers directly
    backdrop.style.bottom = trayH + 'px';
  }
  // While typing in a popover, keep it in the part of the screen the on-screen
  // keyboard leaves visible (iOS doesn't shrink the page for the keyboard).
  const vv = window.visualViewport;
  function placeAboveKeyboard() {
    if (popover.hidden || !popover.classList.contains('typing')) return;
    const top = (vv ? vv.offsetTop : 0) + 12;
    const visibleH = vv ? vv.height : window.innerHeight;
    popover.style.bottom = 'auto';
    popover.style.top = top + 'px';
    popover.style.maxHeight = Math.max(120, visibleH - 24) + 'px';
  }
  if (vv) { vv.addEventListener('resize', placeAboveKeyboard); vv.addEventListener('scroll', placeAboveKeyboard); }

  function closePopover() {
    popover.hidden = true;
    popover.innerHTML = '';
    delete popover.dataset.kind;
    delete popover.dataset.marker;
    if (backdrop) { backdrop.remove(); backdrop = null; }
  }

  const trayItem = (i) => markersEl.querySelector(`[data-tool="${i}"]`) || markersEl;
  function openColorPicker(i) {
    const palette = i === HL ? HL_PALETTE : PALETTE;
    const cur = toolColor(i).toLowerCase();
    const inPalette = palette.includes(cur);
    let html = i === HL || i === TEXT ? `<div class="pop-title">${t(i === HL ? 'highlighter' : 'text')}</div>` : '';
    html += '<div class="swatches">';
    for (const c of palette) {
      html += `<button class="swatch${c === cur ? ' selected' : ''}" style="background:${c}" data-c="${c}" aria-label="${c}"></button>`;
    }
    html += `<label class="swatch custom${inPalette ? '' : ' selected'}" title="${t('customColor')}" aria-label="${t('customColor')}"><input type="color" value="${cur.length === 7 ? cur : '#000000'}"></label>`;
    html += '</div>';
    html += sizeSliderHTML();
    const anchor = trayItem(i);
    openPopover('color', html, anchor);
    popover.dataset.marker = i;
    bindSizeSlider();
    // picking a color keeps the panel open so the size can be adjusted right after
    const pick = (c) => {
      setToolColor(i, c);
      renderTray(); save();
      popover.querySelectorAll('.swatch').forEach(s => s.classList.toggle('selected', s.dataset.c === c || (s.classList.contains('custom') && !palette.includes(c))));
      renderSizes();
    };
    popover.querySelectorAll('.swatch[data-c]').forEach(s => s.addEventListener('click', () => pick(s.dataset.c)));
    const input = popover.querySelector('input[type=color]');
    input.addEventListener('input', () => pick(input.value));
    input.addEventListener('change', () => pick(input.value));
  }

  function paperThumb(paperId, board) {
    const c = document.createElement('canvas');
    const sf = 2;
    c.width = 84 * sf; c.height = 64 * sf;
    drawPaper(c.getContext('2d'), 84, 64, { x: 4, y: 4, s: 0.5 }, paperId, board, sf);
    return c;
  }

  function openPaperPicker() {
    const board = boardDef();
    let html = `<div class="pop-title">${t('paper')}</div><div class="papers">`;
    for (const p of PAPERS) html += `<button class="paper-opt${p.id === state.paper ? ' selected' : ''}" data-p="${p.id}"><span class="thumb"></span>${t(p.name)}</button>`;
    html += `</div><div class="pop-title">${t('boardColor')}</div><div class="boards">`;
    for (const b of BOARDS) html += `<button class="swatch board-opt${b.id === state[boardKey()] ? ' selected' : ''}" style="background:${b.bg}" data-b="${b.id}" aria-label="${t(b.name)}" title="${t(b.name)}"></button>`;
    html += '</div>';
    html = `<button class="pop-back" data-back>‹ ${t('settings')}</button>` + html;
    const scroll = popover.dataset.kind === 'paper' ? popover.scrollTop : 0;
    openPopover('paper', html, $('#btn-more'));
    popover.style.left = ''; popover.style.right = '8px';
    popover.scrollTop = scroll;
    popover.querySelector('[data-back]').addEventListener('click', openSettings);
    popover.querySelectorAll('.paper-opt').forEach(btn => {
      btn.querySelector('.thumb').replaceWith(paperThumb(btn.dataset.p, board));
      btn.addEventListener('click', () => { state.paper = btn.dataset.p; renderAll(); save(); openPaperPicker(); });
    });
    popover.querySelectorAll('[data-b]').forEach(btn => btn.addEventListener('click', () => {
      setBoard(btn.dataset.b); openPaperPicker();
    }));
  }

  function setBoard(id) {
    state[boardKey()] = id;
    applyTheme();
    renderTray(); renderAll(); save();
  }
  function applyTheme() {
    const b = boardDef();
    document.body.classList.toggle('dark', b.dark);
    document.body.classList.toggle('theme-dark', isDarkMode());
    document.documentElement.style.colorScheme = isDarkMode() ? 'dark' : 'light';
    document.body.style.background = b.bg;
    document.querySelector('meta[name=theme-color]').setAttribute('content', b.bg);
  }

  const ICONS = {
    share: '<svg viewBox="0 0 24 24"><path d="M12 3v12M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg>',
    image: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="M4 18l5-5 3 3 3-3 5 5"/></svg>',
    undo: '<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/></svg>',
    redo: '<svg viewBox="0 0 24 24"><path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 000 12h3"/></svg>',
    fit: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    save: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    open: '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>',
    gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>',
    help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-1 .6-1.5 1.2-1.5 2.5M12 17h.01"/></svg>',
    boards: '<svg viewBox="0 0 24 24"><rect x="6.5" y="3" width="14" height="14" rx="2"/><path d="M3.5 7v11.5a2 2 0 0 0 2 2H17"/></svg>',
    pencil: '<svg viewBox="0 0 24 24"><path d="M15.5 4.5l4 4L9 19l-5 1 1-5z"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>',
    laser: '<svg viewBox="0 0 24 24"><path d="M4 20l9-9"/><circle cx="16" cy="8" r="2.2"/><path d="M16 2.5v1.6M21.5 8h-1.6M19.9 4.1l-1.1 1.1M19.9 11.9l-1.1-1.1"/></svg>',
    hand: '<svg viewBox="0 0 24 24"><path d="M18 11V6a2 2 0 0 0-4 0v5"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-6-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>',
    hide: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 15.5h18M9 10l3 3 3-3"/></svg>',
    install: '<svg viewBox="0 0 24 24"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M12 7v7M9 11l3 3 3-3"/></svg>',
  };

  let deferredInstall = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; });

  function openMenu() {
    const item = (id, icon, label, sub, disabled) =>
      `<button class="menu-item" data-act="${id}"${disabled ? ' disabled' : ''}>${ICONS[icon]}<span>${label}${sub ? `<small>${sub}</small>` : ''}</span></button>`;
    const html = `${item('boards', 'boards', t('myBoards'), escapeHTML((currentBoardMeta() || {}).name || ''))}
      ${item('hidetray', 'hide', t('hideTray'))}
      ${!isShown('photo') ? item('photo', 'image', t('insertPhoto')) : ''}
      ${!isShown('penonly') ? item('penonly', 'hand', t('penOnly'), t(state.settings.penOnly ? 'on' : 'off')) : ''}
      ${!isShown('clear') ? item('clear', 'trash', t('clearBoard')) : ''}
      <hr>
      ${item('share', 'share', t('shareBoard'))}
      ${item('export', 'image', t('exportImage'), 'PNG')}
      <hr>
      ${item('undo', 'undo', t('undo'), null, !undoStack.length)}
      ${item('redo', 'redo', t('redo'), null, !redoStack.length)}
      ${item('fit', 'fit', t('showAll'), null, !state.strokes.length && !state.images.length)}
      <hr>
      ${item('savefile', 'save', t('saveFile'), '.whiteboard.json')}
      ${item('openfile', 'open', t('openFile'))}
      <hr>
      ${item('settings', 'gear', t('settings'))}
      ${item('help', 'help', t('help'))}
      ${deferredInstall ? item('install', 'install', t('install')) : ''}
      <div class="menu-foot">WhiteBoard v${VERSION}</div>`;
    openPopover('menu', html, $('#btn-more'), { cls: 'menu' });
    popover.style.left = ''; popover.style.right = '8px';
    popover.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => menuAction(b.dataset.act)));
  }

  function menuAction(act) {
    switch (act) {
      case 'boards': openBoards(); break;
      case 'hidetray': closePopover(); setTrayHidden(true); break;
      case 'photo': closePopover(); pickPhoto(); break;
      case 'penonly': togglePenOnly(); openMenu(); break;
      case 'clear': closePopover(); clearBoard(); break;
      case 'share': closePopover(); shareBoard(); break;
      case 'export': closePopover(); exportImage(); break;
      case 'undo': undo(); openMenu(); break;
      case 'redo': redo(); openMenu(); break;
      case 'fit': closePopover(); fitContent(); break;
      case 'savefile': closePopover(); saveFile(); break;
      case 'openfile': closePopover(); openFile(); break;
      case 'settings': openSettings(); break;
      case 'help': openHelp(); break;
      case 'install': closePopover(); deferredInstall.prompt(); deferredInstall.userChoice.finally(() => { deferredInstall = null; }); break;
    }
  }

  function openSettings() {
    const row = (key, label, sub) => `<label class="toggle-row"><span>${label}<small>${sub}</small></span>
      <span class="switch"><input type="checkbox" data-k="${key}" ${state.settings[key] ? 'checked' : ''}><span></span></span></label>`;
    const paperName = t((PAPERS.find(p => p.id === state.paper) || PAPERS[0]).name);
    const html = `<div class="menu-head">${t('settings')}</div>
      <button class="nav-row" data-nav="paper"><span>${t('paperBoard')}</span>
        <span class="nav-value">${paperName}<i class="dot" style="background:${boardDef().bg}"></i>›</span></button>
      <button class="nav-row" data-nav="toolbar"><span>${t('toolbarEdit')}<small>${t('toolbarEditSub')}</small></span><span class="nav-value">›</span></button>
      ${row('penOnly', t('penOnly'), t('penOnlySub'))}
      ${row('pressure', t('pressure'), t('pressureSub'))}
      ${row('twoFingerUndo', t('twoFingerUndo'), t('twoFingerUndoSub'))}
      ${row('shapeSnap', t('shapeSnap'), t('shapeSnapSub'))}
      <div class="toggle-row"><span>${t('appearance')}</span><span class="seg">${['light', 'dark', 'system'].map(m => `<button data-appearance="${m}" class="${m === state.settings.appearance ? 'on' : ''}">${t('a_' + m)}</button>`).join('')}</span></div>
      <div class="toggle-row"><span>${t('language')}</span><span class="seg">${LANGS.map(l => `<button data-lang="${l.id}" class="${l.id === lang ? 'on' : ''}">${l.label}</button>`).join('')}</span></div>
      <div class="menu-foot">WhiteBoard v${VERSION}</div>`;
    openPopover('settings', html, $('#btn-more'), { cls: 'menu' });
    popover.style.left = ''; popover.style.right = '8px';
    popover.querySelectorAll('input[data-k]').forEach(inp => inp.addEventListener('change', () => {
      state.settings[inp.dataset.k] = inp.checked; renderPenOnly(); save();
    }));
    popover.querySelector('[data-nav="paper"]').addEventListener('click', openPaperPicker);
    popover.querySelector('[data-nav="toolbar"]').addEventListener('click', () => openToolbarEditor());
    popover.querySelectorAll('[data-appearance]').forEach(b => b.addEventListener('click', () => {
      setAppearance(b.dataset.appearance);
      openSettings();
    }));
    popover.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
      setLang(b.dataset.lang);
      openSettings();
    }));
  }

  // ---------- Toolbar editor (Settings → Toolbar) ----------
  const toolLabel = (id) => id === 'eraser' ? t('eraser') : id === 'laser' ? t('laser') : id === 'hl' ? t('highlighter') : id === 'lasso' ? t('lasso') : id === 'text' ? t('text') : isPenId(id) ? t('pen') + ' ' + (+id.slice(1) + 1)
    : t({ penonly: 'penOnly', photo: 'insertPhoto', save: 'savePhoto', clear: 'clearBoard' }[id]);
  function toolIcon(id) {
    if (id === 'eraser') return eraserSVG(false);
    if (id === 'laser') return laserSVG(false);
    if (id === 'hl') return highlighterSVG(state.hlColor, false);
    if (id === 'lasso') return lassoSVG(false);
    if (id === 'text') return textSVG(false, inkColor(state.textColor));
    if (isPenId(id)) return markerSVG(inkColor(state.markers[+id.slice(1)]), false);
    return $('#btn-' + id).innerHTML;
  }
  function openToolbarEditor() {
    const tb = state.toolbar;
    const pensOn = ['p0', 'p1', 'p2'].filter(isShown).length;
    const rows = (list, group) => list.map((id, i) => {
      const locked = isPenId(id) && isShown(id) && pensOn === 1; // keep one pen
      return `<div class="tb-row${isShown(id) ? '' : ' off'}" data-id="${id}" data-group="${group}">
        <span class="tb-icon ${group === 'tools' ? 'tool' : 'btn'}">${toolIcon(id)}</span>
        <span class="tb-name">${toolLabel(id)}</span>
        <button class="mini-btn" data-move="-1" ${i === 0 ? 'disabled' : ''} aria-label="${t('moveUp')}" title="${t('moveUp')}"><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg></button>
        <button class="mini-btn" data-move="1" ${i === list.length - 1 ? 'disabled' : ''} aria-label="${t('moveDown')}" title="${t('moveDown')}"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
        <label class="switch"><input type="checkbox" ${isShown(id) ? 'checked' : ''} ${locked ? 'disabled' : ''} aria-label="${toolLabel(id)}"><span></span></label>
      </div>`;
    }).join('');
    const html = `<button class="pop-back" data-back>‹ ${t('settings')}</button>
      <div class="pop-title">${t('drawTools')}</div>${rows(tb.tools, 'tools')}
      <div class="pop-title">${t('trayButtons')}</div>${rows(tb.buttons, 'buttons')}
      <p class="tb-note">${t('moreAlways')}</p>
      <button class="pill tb-reset" data-reset>${t('resetToolbar')}</button>`;
    const scroll = popover.dataset.kind === 'toolbar' ? popover.scrollTop : 0;
    openPopover('toolbar', html, $('#btn-more'), { cls: 'menu toolbar-pop' });
    popover.style.left = ''; popover.style.right = '8px';
    popover.scrollTop = scroll;
    popover.querySelector('[data-back]').addEventListener('click', openSettings);
    popover.querySelector('[data-reset]').addEventListener('click', () => { state.toolbar = defaultToolbar(); applyToolbar(); });
    popover.querySelectorAll('.tb-row').forEach(row => {
      const id = row.dataset.id, list = tb[row.dataset.group];
      row.querySelectorAll('[data-move]').forEach(btn => btn.addEventListener('click', () => {
        const i = list.indexOf(id), j = i + +btn.dataset.move;
        if (j < 0 || j >= list.length) return;
        [list[i], list[j]] = [list[j], list[i]];
        applyToolbar();
      }));
      row.querySelector('input').addEventListener('change', (e) => {
        const off = tb.off.filter(x => x !== id);
        if (!e.target.checked) off.push(id);
        tb.off = off;
        applyToolbar();
      });
    });
  }
  function applyToolbar() {
    state.toolbar = cleanToolbar(state.toolbar);
    // the selected tool was turned off: pick the first one still shown
    if (!isShown(toolId(state.tool))) state.tool = toolIndex(state.toolbar.tools.find(isShown));
    renderTray(); save();
    openToolbarEditor();
  }

  function setAppearance(mode) {
    state.settings.appearance = mode;
    applyTheme(); renderTray(); renderAll(); save();
  }
  if (systemDark) {
    const onSystemChange = () => { if (state.settings.appearance === 'system') { applyTheme(); renderTray(); renderAll(); } };
    if (systemDark.addEventListener) systemDark.addEventListener('change', onSystemChange);
    else if (systemDark.addListener) systemDark.addListener(onSystemChange);
  }

  function setLang(id) {
    if (!I18N[id]) return;
    lang = id;
    state.lang = id;
    applyLanguage();
    renderTray(); updateZoomBadge(); save();
  }
  function applyLanguage() {
    document.documentElement.lang = lang;
    $('#tray').setAttribute('aria-label', t('tools'));
    for (const [id, key] of [['#btn-penonly', 'penOnly'], ['#btn-photo', 'insertPhoto'], ['#btn-save', 'savePhoto'], ['#btn-clear', 'clearBoard'], ['#btn-more', 'more']]) {
      $(id).setAttribute('aria-label', t(key));
      $(id).title = t(key);
    }
  }

  function openHelp() {
    const html = `<div class="help">
      <h3>${t('help')}</h3>
      ${t('helpBody')}
    </div>`;
    openPopover('help', html, $('#btn-more'), { cls: 'menu' });
    popover.style.left = ''; popover.style.right = '8px';
  }

  $('#btn-penonly').addEventListener('click', () => { closePopover(); togglePenOnly(); });
  $('#btn-photo').addEventListener('click', () => { closePopover(); pickPhoto(); });
  $('#btn-save').addEventListener('click', () => { closePopover(); exportImage(); });
  $('#btn-clear').addEventListener('click', () => { closePopover(); clearBoard(); });
  $('#btn-more').addEventListener('click', () => ['menu', 'settings', 'help', 'paper', 'boards', 'toolbar'].includes(popover.dataset.kind) ? closePopover() : openMenu());

  // ---------- Export ----------
  function contentBounds() {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const st of state.strokes) {
      if (st.e) continue;
      const b = itemBounds(st), pad = st.T != null ? 4 : st.w / 2;
      minX = Math.min(minX, b.minX - pad); minY = Math.min(minY, b.minY - pad);
      maxX = Math.max(maxX, b.maxX + pad); maxY = Math.max(maxY, b.maxY + pad);
    }
    for (const im of state.images) {
      minX = Math.min(minX, im.x); minY = Math.min(minY, im.y);
      maxX = Math.max(maxX, im.x + im.w); maxY = Math.max(maxY, im.y + im.h);
    }
    return isFinite(minX) ? { minX, minY, maxX, maxY } : null;
  }

  function fitContent() {
    const b = contentBounds();
    if (!b) return;
    const trayH = document.getElementById('tray').getBoundingClientRect().height;
    const aw = W - 48, ah = H - trayH - 48;
    const s = clamp(Math.min(aw / (b.maxX - b.minX), ah / (b.maxY - b.minY)), 0.2, 4);
    state.view = { s, x: 24 + (aw - (b.maxX - b.minX) * s) / 2 - b.minX * s, y: 24 + (ah - (b.maxY - b.minY) * s) / 2 - b.minY * s };
    renderAll(); save();
  }

  function renderImage() {
    // export what is visible on screen, at device resolution
    const sf = Math.max(2, dpr);
    const c = document.createElement('canvas');
    c.width = Math.round(W * sf); c.height = Math.round(H * sf);
    const ctx = c.getContext('2d');
    drawPaper(ctx, W, H, state.view, state.paper, boardDef(), sf);
    drawPhotos(ctx, state.view, state.images, sf);
    const ink = document.createElement('canvas');
    ink.width = c.width; ink.height = c.height;
    renderInk(ink.getContext('2d'), state.view, state.strokes, sf);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(ink, 0, 0);
    return new Promise(res => c.toBlob(res, 'image/png'));
  }

  function fileStamp() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
  }

  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  async function exportImage() {
    const blob = await renderImage();
    const name = `whiteboard-${fileStamp()}.png`;
    // iOS web apps can't write to Photos directly, and downloading opens a
    // separate preview page. Show the picture in place instead: touch and
    // hold it to save it to Photos.
    if (isIOS) { openPhotoSheet(blob, name); return; }
    download(blob, name);
    toast(t('exported'));
  }

  function openPhotoSheet(blob, name) {
    closePhotoSheet();
    const sheet = document.createElement('div');
    sheet.className = 'photo-sheet';
    sheet.id = 'photo-sheet';
    sheet.innerHTML = `<div class="photo-card">
        <img alt="${t('savePhoto')}">
        <p class="photo-hint">${t('photoHint')}</p>
        <div class="photo-actions">
          <button class="pill" data-act="share">${t('shareDots')}</button>
          <button class="pill primary" data-act="done">${t('done')}</button>
        </div>
      </div>`;
    const reader = new FileReader();
    reader.onload = () => { sheet.querySelector('img').src = reader.result; };
    reader.readAsDataURL(blob);
    sheet.addEventListener('click', (e) => { if (e.target === sheet) closePhotoSheet(); });
    sheet.querySelector('[data-act="done"]').addEventListener('click', closePhotoSheet);
    sheet.querySelector('[data-act="share"]').addEventListener('click', async () => {
      const file = new File([blob], name, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file] }); }
        catch (e) { if (e.name !== 'AbortError') toast(t('shareFailed')); }
      } else download(blob, name);
    });
    document.body.appendChild(sheet);
  }
  function closePhotoSheet() {
    const el = document.getElementById('photo-sheet');
    if (el) el.remove();
  }

  async function shareBoard() {
    const blob = await renderImage();
    const file = new File([blob], `whiteboard-${fileStamp()}.png`, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'WhiteBoard' }); }
      catch (e) { if (e.name !== 'AbortError') toast(t('shareFailed')); }
    } else {
      download(blob, file.name);
      toast(t('shareFallback'));
    }
  }

  const blobToDataURL = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
  async function saveFile() {
    const images = [];
    for (const im of state.images) {
      const blob = await idb.get(im.id).catch(() => null);
      if (blob) images.push({ x: im.x, y: im.y, w: im.w, h: im.h, data: await blobToDataURL(blob) });
    }
    const data = { app: 'whiteboard', version: 1, board: state.board, darkBoard: state.darkBoard, paper: state.paper, strokes: state.strokes, images };
    download(new Blob([JSON.stringify(data)], { type: 'application/json' }), `whiteboard-${fileStamp()}.whiteboard.json`);
  }
  function openFile() {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = '.json,application/json';
    inp.addEventListener('change', async () => {
      const f = inp.files[0]; if (!f) return;
      try {
        const d = JSON.parse(await f.text());
        if (d.app !== 'whiteboard' || !Array.isArray(d.strokes)) throw new Error('bad file');
        const images = [];
        for (const im of Array.isArray(d.images) ? d.images : []) {
          if (!im || typeof im.data !== 'string' || !im.data.startsWith('data:image/')) continue;
          const blob = await (await fetch(im.data)).blob();
          const id = newImageId();
          await idb.put(id, blob);
          loadPhoto(id, blob);
          images.push({ id, x: +im.x || 0, y: +im.y || 0, w: +im.w || 100, h: +im.h || 100 });
        }
        pushAction({ type: 'clear', strokes: state.strokes, images: state.images });
        state.strokes = d.strokes.filter(s => s && Array.isArray(s.p));
        state.images = images;
        if (BOARDS.some(b => b.id === d.board)) state.board = d.board;
        if (BOARDS.some(b => b.id === d.darkBoard)) state.darkBoard = d.darkBoard;
        if (PAPERS.some(p => p.id === d.paper)) state.paper = d.paper;
        applyTheme(); renderTray(); fitContent(); renderAll(); save();
        toast(t('opened'), t('undo'), undo);
      } catch (e) { toast(t('badFile')); }
    });
    inp.click();
  }

  // ---------- Photos ----------
  // Tiny IndexedDB key/value store for photo blobs (too big for localStorage).
  // iOS can leave indexedDB.open hanging (first open after launch, or while an older
  // copy of the app still holds the database) and closes connections in the
  // background, so every step has a time limit and a broken connection is reopened.
  let dbPromise = null;
  const withTimeout = (p, ms) => new Promise((res, rej) => {
    const t = setTimeout(() => rej(new Error('timeout')), ms);
    p.then(v => { clearTimeout(t); res(v); }, e => { clearTimeout(t); rej(e); });
  });
  function openDBOnce() {
    return new Promise((res, rej) => {
      let r;
      try { r = indexedDB.open('whiteboard', 2); } catch (e) { rej(e); return; }
      r.onupgradeneeded = () => {
        for (const name of ['images', 'boards']) if (!r.result.objectStoreNames.contains(name)) r.result.createObjectStore(name);
      };
      r.onsuccess = () => {
        const db = r.result;
        const forget = () => { if (dbPromise && dbPromise.db === db) dbPromise = null; };
        db.onversionchange = () => { db.close(); forget(); };
        db.onclose = forget;
        res(db);
      };
      r.onerror = () => rej(r.error);
      r.onblocked = () => { /* an older copy still has it open: wait (bounded by the timeout) */ };
      // Safari sometimes doesn't answer until IndexedDB is poked again
      if (indexedDB.databases) {
        let n = 0;
        const poke = setInterval(() => {
          if (r.readyState === 'done' || ++n > 30) { clearInterval(poke); return; }
          indexedDB.databases().catch(() => {});
        }, 100);
      }
    });
  }
  function openDB() {
    if (!dbPromise) {
      const p = withTimeout(openDBOnce(), 3000).catch(() => withTimeout(openDBOnce(), 3000));
      p.then(db => { if (dbPromise === p) p.db = db; }, () => { if (dbPromise === p) dbPromise = null; });
      dbPromise = p;
    }
    return dbPromise;
  }
  function kvStore(name) {
    const once = (mode, fn) => openDB().then(db => new Promise((res, rej) => {
      let tx, req;
      try { tx = db.transaction(name, mode); req = fn(tx.objectStore(name)); } catch (e) {
        if (dbPromise && dbPromise.db === db) dbPromise = null; // connection was closed: reopen
        rej(e); return;
      }
      tx.oncomplete = () => res(req && req.result);
      tx.onerror = tx.onabort = () => rej(tx.error);
    }));
    const run = (mode, fn) => withTimeout(once(mode, fn), 4000)
      .catch(() => withTimeout(once(mode, fn), 4000));
    return {
      put: (k, v) => run('readwrite', st => st.put(v, k)),
      get: (k) => run('readonly', st => st.get(k)),
      del: (k) => run('readwrite', st => st.delete(k)),
      keys: () => run('readonly', st => st.getAllKeys()),
    };
  }
  const idb = kvStore('images');

  const photoCache = new Map(); // id -> HTMLImageElement (once loaded)
  const newImageId = () => 'img-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);

  function loadPhoto(id, blob) {
    return new Promise((res) => {
      const img = new Image();
      img.onload = () => { photoCache.set(id, img); res(img); };
      img.onerror = () => res(null);
      img.src = URL.createObjectURL(blob);
    });
  }

  function drawPhotos(ctx, view, images, sf) {
    if (!images.length) return;
    ctx.save();
    ctx.setTransform(sf * view.s, 0, 0, sf * view.s, sf * view.x, sf * view.y);
    ctx.imageSmoothingQuality = 'high';
    for (const im of images) {
      if (placing && placing.image === im) continue; // shown in the edit layer instead
      const img = photoCache.get(im.id);
      if (img) ctx.drawImage(img, im.x, im.y, im.w, im.h);
    }
    ctx.restore();
  }

  async function restorePhotos() {
    const ids = new Set(state.images.map(im => im.id));
    await Promise.all([...ids].map(async (id) => {
      const blob = await idb.get(id).catch(() => null);
      if (blob) await loadPhoto(id, blob);
    }));
    renderAll();
  }
  // Forget stored photos no board uses any more (undo history doesn't survive a reload).
  async function gcPhotos() {
    if (boardUnreadable) return;
    const used = new Set();
    try {
      for (const b of state.boards) {
        const imgs = b.id === state.current ? state.images : (((await readBoardData(b.id)) || {}).images || []);
        for (const im of imgs) used.add(im.id);
      }
      for (const k of await idb.keys()) if (!used.has(k)) idb.del(k).catch(() => {});
    } catch (e) { /* a board couldn't be read: keep every photo */ }
  }

  function pickPhoto() {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.style.cssText = 'position:fixed;left:-9999px;opacity:0';
    document.body.appendChild(inp); // a detached input can be dropped by iOS before it reports the photo
    inp.addEventListener('change', () => { if (inp.files[0]) importPhoto(inp.files[0]); inp.remove(); });
    inp.click();
  }

  // Scale big camera photos down so they stay light on storage.
  async function shrinkPhoto(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const MAX = 2048;
      const k = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      const keepAlpha = /png|gif|webp/.test(file.type);
      const blob = await new Promise(res => c.toBlob(res, keepAlpha ? 'image/png' : 'image/jpeg', 0.88));
      return { blob, w, h };
    } finally { URL.revokeObjectURL(url); }
  }

  async function importPhoto(file) {
    let shrunk;
    try { shrunk = await shrinkPhoto(file); } catch (e) { toast(t('photoFailed')); return; }
    if (!shrunk.blob) { toast(t('photoFailed')); return; }
    const id = newImageId();
    const img = await loadPhoto(id, shrunk.blob);
    if (!img) { toast(t('photoFailed')); return; }
    // show it straight away; storing it happens alongside
    startPlacing(id, img, shrunk.w / shrunk.h);
    idb.put(id, shrunk.blob).catch(() => toast(t('photoNotSaved')));
  }

  // --- placing: move / resize the new photo before it is fixed on the board ---
  let placing = null;
  function startPlacing(id, img, aspect, image) {
    let box;
    if (image) {
      const v = state.view;
      box = { x: image.x * v.s + v.x, y: image.y * v.s + v.y, w: image.w * v.s, h: image.h * v.s };
    } else {
      const trayH = document.getElementById('tray').getBoundingClientRect().height;
      const areaW = W - 48, areaH = H - trayH - 140;
      const w = Math.min(areaW, areaH * aspect) * 0.85;
      const h = w / aspect;
      box = { x: (W - w) / 2, y: 70 + (areaH - h) / 2, w, h };
    }

    const layer = document.createElement('div');
    layer.className = 'place-layer';
    layer.innerHTML = `<div class="place-hint">${t('placeHint')}</div>
      <div class="place-box"><span class="place-handle" aria-hidden="true"></span></div>
      <div class="place-bar">
        <label class="place-opt" hidden><span>${t('inkFollows')}</span>
          <span class="switch"><input type="checkbox" data-k="inkFollows"><span></span></span></label>
        <div class="place-btns">
          ${image ? `<button class="pill danger" data-act="delete">${t('deletePhoto')}</button>` : ''}
          <button class="pill" data-act="cancel">${t('cancel')}</button>
          <button class="pill primary" data-act="done">${t('done')}</button>
        </div>
      </div>`;
    const boxEl = layer.querySelector('.place-box');
    boxEl.prepend(img.cloneNode());
    const inkCanvas = document.createElement('canvas');
    inkCanvas.className = 'place-ink';
    boxEl.insertBefore(inkCanvas, boxEl.querySelector('.place-handle'));
    document.body.appendChild(layer);
    // ink drawn on this photo can travel with it
    const attached = image ? inkOnPhoto(image) : new Set();
    placing = { id, aspect, box, layer, boxEl, image, inkCanvas, attached, inkOn: attached.size > 0 && state.settings.inkFollowsPhoto, pointers: new Map(), gesture: null };
    if (attached.size) {
      const opt = layer.querySelector('.place-opt');
      const inp = opt.querySelector('input');
      opt.hidden = false;
      inp.checked = placing.inkOn;
      inp.addEventListener('change', () => {
        placing.inkOn = inp.checked;
        state.settings.inkFollowsPhoto = inp.checked;
        save();
        layoutPlaceBox(); renderAll();
      });
    }
    layoutPlaceBox();
    if (image) {
      renderAll(); // hide the original while it is being edited
    }

    // Act on finger-up as well as click: after a drag some browsers drop the next click.
    const onTap = (sel, fn) => {
      const btn = layer.querySelector(sel);
      if (!btn) return;
      btn.addEventListener('click', fn);
      btn.addEventListener('pointerup', (e) => {
        if (e.pointerType === 'mouse') return;
        swallowNextClick(); // the layer goes away, so the follow-up click would hit the tray
        fn();
      });
    };
    onTap('[data-act="cancel"]', () => endPlacing(false));
    onTap('[data-act="done"]', () => endPlacing(true));
    onTap('[data-act="delete"]', deletePlacingPhoto);
    layer.addEventListener('pointerdown', placeDown);
    layer.addEventListener('pointermove', placeMove);
    layer.addEventListener('pointerup', placeUp);
    layer.addEventListener('pointercancel', placeUp);
  }
  function layoutPlaceBox() {
    const { box, boxEl } = placing;
    boxEl.style.transform = `translate(${box.x}px, ${box.y}px)`;
    boxEl.style.width = box.w + 'px';
    boxEl.style.height = box.h + 'px';
    drawPlaceInk();
  }
  // Strokes that lie (almost) entirely on the photo belong to it.
  function inkOnPhoto(im) {
    const set = new Set();
    for (const st of state.strokes) {
      const n = st.p.length / 2;
      let inside = 0;
      const pad = st.w / 2 + 2;
      for (let i = 0; i < st.p.length; i += 2) {
        const x = st.p[i], y = st.p[i + 1];
        if (x >= im.x - pad && x <= im.x + im.w + pad && y >= im.y - pad && y <= im.y + im.h + pad) inside++;
      }
      if (n && inside / n >= 0.9) set.add(st);
    }
    return set;
  }
  // Preview the attached ink inside the box while moving / resizing.
  function drawPlaceInk() {
    const P = placing;
    const cv = P.inkCanvas;
    const o = P.image || P.origin;
    if (!o || !P.inkOn || !P.attached.size) { cv.hidden = true; return; }
    cv.hidden = false;
    cv.width = Math.max(1, Math.round(P.box.w * dpr));
    cv.height = Math.max(1, Math.round(P.box.h * dpr));
    const ctx = cv.getContext('2d');
    const k = P.box.w / o.w; // screen px per board unit
    ctx.setTransform(dpr * k, 0, 0, dpr * k, -o.x * k * dpr, -o.y * k * dpr);
    for (const st of state.strokes) if (P.attached.has(st)) drawStroke(ctx, st);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }
  function placeGestureStart() {
    const P = placing;
    const pts = [...P.pointers.values()];
    const b = { ...P.box };
    if (pts.length >= 2) {
      const [a, c] = pts;
      P.gesture = { kind: 'pinch', b, cx: (a.x + c.x) / 2, cy: (a.y + c.y) / 2, d: Math.hypot(a.x - c.x, a.y - c.y) || 1 };
    } else if (pts.length === 1) {
      P.gesture = { kind: pts[0].handle ? 'resize' : 'drag', b, sx: pts[0].x, sy: pts[0].y };
    } else P.gesture = null;
  }
  function placeDown(e) {
    if (e.target.closest('.place-bar')) return;
    // a selection ends when you touch outside it
    if (placing.sel && !e.target.closest('.place-box') && !placing.pointers.size) { e.preventDefault(); endPlacing(true); return; }
    e.preventDefault();
    placing.layer.setPointerCapture(e.pointerId);
    placing.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, handle: !!e.target.closest('.place-handle') });
    placeGestureStart();
  }
  function placeMove(e) {
    const P = placing;
    if (!P || !P.pointers.has(e.pointerId)) return;
    const pt = P.pointers.get(e.pointerId);
    pt.x = e.clientX; pt.y = e.clientY;
    const g = P.gesture; if (!g) return;
    const minW = 40;
    if (g.kind === 'drag') {
      P.box.x = g.b.x + (pt.x - g.sx);
      P.box.y = g.b.y + (pt.y - g.sy);
    } else if (g.kind === 'resize') {
      // keep the top-left corner fixed and the aspect ratio
      const w = Math.max(minW, Math.max(pt.x - g.b.x, (pt.y - g.b.y) * P.aspect));
      P.box.w = w; P.box.h = w / P.aspect;
    } else if (g.kind === 'pinch') {
      const [a, c] = [...P.pointers.values()];
      const cx = (a.x + c.x) / 2, cy = (a.y + c.y) / 2;
      const k = Math.max(minW / g.b.w, (Math.hypot(a.x - c.x, a.y - c.y) || 1) / g.d);
      P.box.w = g.b.w * k; P.box.h = g.b.h * k;
      P.box.x = cx - (g.cx - g.b.x) * k;
      P.box.y = cy - (g.cy - g.b.y) * k;
    }
    layoutPlaceBox();
  }
  function placeUp(e) {
    if (!placing || !placing.pointers.has(e.pointerId)) return;
    placing.pointers.delete(e.pointerId);
    placeGestureStart();
  }
  function endPlacing(keep) {
    const P = placing;
    if (!P) return;
    placing = null;
    P.layer.remove();
    const v = state.view;
    if (P.sel) {
      // moved / resized selection: transform its ink
      const o = P.origin;
      const nx = (P.box.x - v.x) / v.s, ny = (P.box.y - v.y) / v.s, f = (P.box.w / v.s) / o.w;
      if (keep && (Math.abs(nx - o.x) > 0.05 || Math.abs(ny - o.y) > 0.05 || Math.abs(f - 1) > 0.001)) {
        const changes = [];
        for (const st of P.attached) {
          const p = st.p.map((val, i) => i % 2 === 0 ? r1(nx + (val - o.x) * f) : r1(ny + (val - o.y) * f));
          const ch = { stroke: st, before: { p: st.p, w: st.w }, after: { p, w: r1(st.w * f) } };
          Object.assign(st, ch.after);
          changes.push(ch);
        }
        pushAction({ type: 'edit', changes });
        save();
      }
      renderAll();
      return;
    }
    const rect = { x: r1((P.box.x - v.x) / v.s), y: r1((P.box.y - v.y) / v.s), w: r1(P.box.w / v.s), h: r1(P.box.h / v.s) };
    if (P.image) {
      // editing a placed photo: Cancel leaves it as it was
      if (keep) {
        const before = { x: P.image.x, y: P.image.y, w: P.image.w, h: P.image.h };
        if (before.x !== rect.x || before.y !== rect.y || before.w !== rect.w || before.h !== rect.h) {
          const f = rect.w / before.w;
          const strokes = [];
          if (P.inkOn) {
            for (const st of P.attached) {
              const p = st.p.map((v, i) => i % 2 === 0 ? r1(rect.x + (v - before.x) * f) : r1(rect.y + (v - before.y) * f));
              const moved = { stroke: st, before: { p: st.p, w: st.w }, after: { p, w: r1(st.w * f) } };
              Object.assign(st, moved.after);
              strokes.push(moved);
            }
          }
          Object.assign(P.image, rect);
          pushAction({ type: 'image-edit', image: P.image, before, after: rect, strokes });
          save();
        }
      }
      renderAll();
      return;
    }
    if (!keep) { photoCache.delete(P.id); idb.del(P.id).catch(() => {}); return; }
    const image = { id: P.id, ...rect };
    state.images.push(image);
    pushAction({ type: 'image', image });
    renderAll(); save();
  }
  function swallowNextClick() {
    const until = performance.now() + 600;
    const stop = (e) => {
      document.removeEventListener('click', stop, true);
      if (performance.now() < until) { e.stopPropagation(); e.preventDefault(); }
    };
    document.addEventListener('click', stop, true);
    setTimeout(() => document.removeEventListener('click', stop, true), 650);
  }
  function editPhoto(image) {
    const img = photoCache.get(image.id);
    if (!img || placing) return;
    closePopover();
    startPlacing(image.id, img, image.w / image.h, image);
  }
  function deletePlacingPhoto() {
    const P = placing;
    if (!P || !P.image) return;
    placing = null;
    P.layer.remove();
    const index = state.images.indexOf(P.image);
    if (index >= 0) state.images.splice(index, 1);
    const strokes = [];
    if (P.inkOn) {
      state.strokes.forEach((st, i) => { if (P.attached.has(st)) strokes.push({ stroke: st, index: i }); });
      state.strokes = state.strokes.filter(st => !P.attached.has(st));
    }
    const action = { type: 'image-del', image: P.image, index, strokes };
    pushAction(action);
    renderAll(); save();
    toast(t('photoDeleted'), t('undo'), () => { if (undoStack[undoStack.length - 1] === action) undo(); });
  }

  // ---------- Presenting: hide the toolbar ----------
  const showTrayBtn = document.createElement('button');
  showTrayBtn.id = 'btn-showtray';
  showTrayBtn.className = 'show-tray';
  showTrayBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>';
  showTrayBtn.addEventListener('click', () => setTrayHidden(false));
  document.body.appendChild(showTrayBtn);
  function setTrayHidden(hidden) {
    closePopover();
    document.body.classList.toggle('tray-hidden', hidden);
    showTrayBtn.setAttribute('aria-label', t('showTray'));
    showTrayBtn.title = t('showTray');
  }

  // ---------- Board list ----------
  // Small picture of the current board for the list.
  function makeThumb() {
    // a small copy of what is on screen: no need to redraw the whole board
    const TW = 120, TH = 90, sf = 2;
    const c = document.createElement('canvas');
    c.width = TW * sf; c.height = TH * sf;
    const ctx = c.getContext('2d');
    // crop the screen to the thumbnail's shape, around the middle
    let sw = paperCv.width, sh = sw * TH / TW;
    if (sh > paperCv.height) { sh = paperCv.height; sw = sh * TW / TH; }
    const sx = (paperCv.width - sw) / 2, sy = Math.max(0, (paperCv.height - sh) / 2 - paperCv.height * 0.08);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(paperCv, sx, sy, sw, sh, 0, 0, c.width, c.height);
    ctx.drawImage(inkCv, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.7);
  }
  function storeThumb() {
    try { localStorage.setItem(thumbKey(state.current), makeThumb()); } catch (e) { /* thumbnails are optional */ }
  }

  function switchBoard(id) {
    if (id === state.current || !state.boards.some(b => b.id === id)) return;
    commitText();
    if (placing) endPlacing(placing.sel);
    saveNow(); storeThumb();
    return switchTo(id);
  }
  function createBoard() {
    saveNow(); storeThumb();
    const used = new Set(state.boards.map(b => b.name));
    let n = state.boards.length + 1;
    while (used.has(t('boardWord') + ' ' + n)) n++;
    const id = newBoardId();
    // a new board starts with the same paper and colors as the current one
    const data = { strokes: [], images: [], view: { x: 0, y: 0, s: 1 }, paper: state.paper, board: state.board, darkBoard: state.darkBoard };
    state.boards.push({ id, name: t('boardWord') + ' ' + n, updated: Date.now() });
    // show the empty board straight away; it is written on the next save
    state.current = id;
    applyBoardData(data);
    boardReady = true;
    boardUnreadable = false;
    undoStack = []; redoStack = [];
    restorePhotos();
    applyTheme(); renderTray(); renderAll(); saveNow();
  }
  // switch without saving the board we are leaving (used after it was saved or deleted)
  async function switchTo(id) {
    state.current = id;
    undoStack = []; redoStack = [];
    if (!(await loadBoard(id))) return;
    restorePhotos();
    applyTheme(); renderTray(); renderAll(); saveNow();
  }
  function deleteBoard(id) {
    if (state.boards.length < 2) return;
    const i = state.boards.findIndex(b => b.id === id);
    if (i < 0) return;
    const wasCurrent = id === state.current;
    if (!wasCurrent) { saveNow(); storeThumb(); }
    state.boards.splice(i, 1);
    boardDB.del(id).catch(() => {});
    localStorage.removeItem(boardKey_(id));
    localStorage.removeItem(thumbKey(id));
    if (wasCurrent) switchTo(state.boards[Math.min(i, state.boards.length - 1)].id);
    else saveNow();
    toast(t('boardDeleted'));
  }
  function renameBoard(id, name) {
    const b = state.boards.find(x => x.id === id);
    name = (name || '').trim().slice(0, 40);
    if (b && name) { b.name = name; saveNow(); }
  }

  const escapeHTML = (str) => String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function formatTime(ms) {
    try { return new Date(ms).toLocaleString(lang, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return ''; }
  }

  function openBoards() {
    storeThumb();
    const rows = state.boards.map(b => {
      const thumb = localStorage.getItem(thumbKey(b.id));
      return `<div class="board-row${b.id === state.current ? ' current' : ''}" data-id="${b.id}">
        <button class="board-open" data-open>
          ${thumb ? `<img class="board-thumb" src="${thumb}" alt="">` : '<span class="board-thumb"></span>'}
          <span class="board-info"><span class="board-name">${escapeHTML(b.name)}</span><small>${formatTime(b.updated)}</small></span>
        </button>
        <button class="mini-btn" data-rename aria-label="${t('rename')}" title="${t('rename')}">${ICONS.pencil}</button>
        ${state.boards.length > 1 ? `<button class="mini-btn danger" data-del aria-label="${t('deletePhoto')}" title="${t('deletePhoto')}">${ICONS.trash}</button>` : ''}
      </div>`;
    }).join('');
    const html = `<div class="boards-head"><span>${t('myBoards')}</span>
        <button class="pill primary small" data-new>＋ ${t('newBoard')}</button></div>
      <div class="board-list">${rows}</div>`;
    openPopover('boards', html, $('#btn-more'), { cls: 'menu boards-pop' });
    popover.style.left = ''; popover.style.right = '8px';
    popover.querySelector('[data-new]').addEventListener('click', () => { createBoard(); openBoards(); });
    popover.querySelectorAll('.board-row').forEach(row => {
      const id = row.dataset.id;
      row.querySelector('[data-open]').addEventListener('click', () => { switchBoard(id); closePopover(); });
      row.querySelector('[data-rename]').addEventListener('click', () => {
        const nameEl = row.querySelector('.board-name');
        const input = document.createElement('input');
        input.className = 'board-name-input';
        input.value = state.boards.find(b => b.id === id).name;
        input.maxLength = 40;
        input.enterKeyHint = 'done';
        input.autocomplete = 'off';
        nameEl.replaceWith(input);
        popover.classList.add('typing');
        placeAboveKeyboard();
        input.focus({ preventScroll: true }); input.select();
        row.scrollIntoView({ block: 'nearest' });
        let done = false;
        // iOS may scroll the page to show the field; put it back afterwards
        const settle = () => { window.scrollTo(0, 0); openBoards(); };
        const commit = () => { if (done) return; done = true; renameBoard(id, input.value); settle(); };
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); input.blur(); } if (e.key === 'Escape') { done = true; settle(); } });
        input.addEventListener('blur', commit);
        input.addEventListener('click', (e) => e.stopPropagation());
      });
      const del = row.querySelector('[data-del]');
      if (del) del.addEventListener('click', () => {
        // first tap asks, second tap deletes
        if (!del.classList.contains('confirm')) {
          del.classList.add('confirm');
          del.textContent = t('deleteConfirm');
          setTimeout(() => { if (del.isConnected) { del.classList.remove('confirm'); del.innerHTML = ICONS.trash; } }, 3000);
          return;
        }
        deleteBoard(id);
        openBoards();
      });
    });
  }

  // ---------- Toast ----------
  let toastTimer = 0;
  function toast(msg, actionLabel, action, ms = 4000) {
    clearTimeout(toastTimer);
    $('#toast-msg').textContent = msg;
    const btn = $('#toast-action');
    btn.textContent = actionLabel || '';
    btn.onclick = action ? () => { action(); hideToast(); } : null;
    toastEl.hidden = false;
    toastTimer = setTimeout(hideToast, ms);
  }
  function toastShort(msg) { toast(msg, null, null, 900); }
  function hideToast() { toastEl.hidden = true; }

  // ---------- Init ----------
  load();
  applyLanguage();
  applyTheme();
  renderTray();
  resize();
  (boardReady ? Promise.resolve(true) : loadBoard(state.current)).then(() => {
    applyTheme(); renderTray(); renderAll();
    if (!boardReady) { boardReady = true; } // nothing stored yet: start empty
    return restorePhotos();
  }).then(gcPhotos);
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  window.addEventListener('resize', () => fitTray());
  window.addEventListener('resize', resize);

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    // when a new version takes over, reload once so page and scripts match
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      saveNow();
      location.reload();
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
        // check for a new version whenever the app comes back to the foreground
        document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
      }).catch(err => console.warn('SW registration failed', err));
    });
  }

  // expose for debugging/tests
  window.__wb = { placingInfo: () => placing ? placing.attached.size : 0, state, undo, redo, renderAll, importPhoto, endPlacing: (k) => endPlacing(k), switchBoard, createBoard, deleteBoard, saveNow, makeThumb, contentBounds, _lasso: (pts) => { lassoPath = { id: -1, pts }; lassoFinish(); } };
})();
