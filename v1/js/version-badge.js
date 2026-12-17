/*
 * v1 동결 버전 표시 (v1 → 최신 버전)
 * 이 폴더(v1/)는 2021년 버전을 그대로 보존한 것이다. 이 파일 외에는 수정하지 않는다.
 */
(function () {
    var file = location.pathname.split('/').pop() || 'index.html';

    var link = document.createElement('a');
    link.href = '../' + file;
    link.className = 'version_badge';
    link.innerHTML = '<span>v1 (2021) 보는 중</span><strong>최신 버전 보기 →</strong>';
    link.setAttribute('aria-label', '이전 버전(v1)을 보는 중입니다. 최신 버전의 같은 페이지로 이동');

    var style = document.createElement('style');
    style.textContent =
        'a.version_badge{position:fixed;left:24px;bottom:24px;z-index:998;' +
        'display:flex;gap:10px;align-items:center;padding:10px 18px;border-radius:999px;' +
        'background:#AC0B3D;color:#fff;font-size:14px;text-decoration:none;' +
        'box-shadow:0 4px 12px rgba(0,0,0,.2);transition:background .2s;}' +
        'a.version_badge span{opacity:.8;}' +
        'a.version_badge:hover,a.version_badge:focus-visible{background:#333;}' +
        'a.version_badge:focus-visible{outline:2px solid #fff;outline-offset:2px;}';

    document.head.appendChild(style);
    document.body.appendChild(link);
})();
