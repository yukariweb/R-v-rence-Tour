'use strict';

// custom.js - MAP UI add-on (keep exported files untouched)
(function () {
  var data = window.APP_DATA;
  if (!data || !data.scenes) {
    console.warn('[custom-map] APP_DATA not found');
    return;
  }

  var MAPS_DIR = 'maps'; // maps/<sceneId>.png

  // ----------------------------
  // 1) MAP UI をDOMに追加
  //    (index.jsを触らないためHTMLに直書きしない)
  // ----------------------------
  function ensureMapUI() {
    if (document.getElementById('mapBtn')) return;

    var btn = document.createElement('button');
    btn.id = 'mapBtn';
    btn.type = 'button';
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-controls', 'mapModal');
    btn.setAttribute('aria-label', 'フロアマップを開く');
    btn.textContent = 'MAP';

    var modal = document.createElement('div');
    modal.id = 'mapModal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'フロアマップ');
    modal.style.display = 'none';
    modal.style.display = 'none'; // 初期は閉じ

    var card = document.createElement('div');
    card.id = 'mapCard';

    var close = document.createElement('button');
    close.id = 'mapCloseBtn';
    close.type = 'button';
    close.setAttribute('aria-label', '閉じる');
    close.textContent = '×';

    var img = document.createElement('img');
    img.id = 'floorMapImg';
    img.alt = 'フロアマップ';

    card.appendChild(close);
    card.appendChild(img);
    modal.appendChild(card);

    document.body.appendChild(btn);
    document.body.appendChild(modal);
  }

  ensureMapUI();

  var mapBtn = document.getElementById('mapBtn');
  var mapModal = document.getElementById('mapModal');
  var mapCard = document.getElementById('mapCard');
  var mapCloseBtn = document.getElementById('mapCloseBtn');

  // ----------------------------
  // 2) モーダル開閉
  // ----------------------------
  function openMap() {
    mapModal.style.display = 'flex';
    mapCloseBtn && mapCloseBtn.focus({ preventScroll: true });
  }

  function closeMap() {
    mapModal.style.display = 'none';
    mapBtn && mapBtn.focus({ preventScroll: true });
  }

  mapBtn.addEventListener('click', openMap);
  mapCloseBtn.addEventListener('click', closeMap);

  // 背景クリックで閉じる（カード内クリックは無視）
  mapModal.addEventListener('click', closeMap);
  mapCard.addEventListener('click', function (e) { e.stopPropagation(); });

  // Escで閉じる
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mapModal.style.display === 'flex') {
      closeMap();
    }
  });

  // ----------------------------
  // 3) シーン連動でPNG切替（index.jsを触らない）
  //    現在シーンは #sceneList .scene.current で判断
  // ----------------------------
  function getCurrentSceneId() {
    var cur = document.querySelector('#sceneList .scene.current');
    return cur ? cur.getAttribute('data-id') : null;
  }

  function setFloorMap(sceneId) {
    var img = document.getElementById('floorMapImg');
    if (!img || !sceneId) return;
    img.src = MAPS_DIR + '/' + sceneId + '.png';
  }

  function syncToCurrent() {
    var id = getCurrentSceneId() || (data.scenes[0] && data.scenes[0].id);
    if (!id) return;
    setFloorMap(id);
  }

  // sceneListの class 変化を監視して追従
  var sceneList = document.getElementById('sceneList');
  if (sceneList && window.MutationObserver) {
    var obs = new MutationObserver(function () {
      syncToCurrent();
    });
    obs.observe(sceneList, { subtree: true, attributes: true, attributeFilter: ['class'] });
  }

  // 初期反映（index.jsが初期シーンを設定した後）
  setTimeout(syncToCurrent, 0);
})();

const openMap = () => {
  mapModal.style.display = "flex";
  document.body.style.overflow = "hidden";
  mapCloseBtn.focus({ preventScroll: true });
};

const closeMap = () => {
  mapModal.style.display = "none";
  document.body.style.overflow = "";
  mapBtn.focus({ preventScroll: true });
};
