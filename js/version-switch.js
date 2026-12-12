/*
 * 버전 전환 버튼 (v2 → v1)
 * 지금 보고 있는 페이지와 같은 이름의 v1 페이지로 이동한다.
 * v1에 없는 페이지면 v1 메인으로 이동한다.
 */
(function () {
    var V1_PAGES = [
        'index.html', 'about.html', 'info.html', 'directions.html',
        'park_guide.html', 'event_guide.html', 'board.html', 'qna.html',
        'ask.html', 'leaflet.html', 'park_terrace.html'
    ];

    var file = location.pathname.split('/').pop() || 'index.html';
    var target = 'v1/' + (V1_PAGES.indexOf(file) > -1 ? file : 'index.html');

    var link = document.createElement('a');
    link.href = target;
    link.className = 'version_switch';
    link.textContent = 'v1 보기';
    link.setAttribute('aria-label', '이전 버전(v1)의 같은 페이지 보기');

    var style = document.createElement('style');
    style.textContent =
        'a.version_switch{position:fixed;left:24px;bottom:24px;z-index:998;' +
        'padding:10px 18px;border-radius:999px;background:#333;color:#fff;' +
        'font-size:14px;font-weight:700;text-decoration:none;' +
        'box-shadow:0 4px 12px rgba(0,0,0,.2);transition:background .2s;}' +
        'a.version_switch:hover,a.version_switch:focus-visible{background:#AC0B3D;}' +
        'a.version_switch:focus-visible{outline:2px solid #fff;outline-offset:2px;}';

    document.head.appendChild(style);
    document.body.appendChild(link);
})();
