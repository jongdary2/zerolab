/* ZeroLab 공통 헤더 메뉴 동작 (Stage 1, 2027-01-01)
   - html.nav-js 클래스를 붙여 "JS 켜짐" 상태에서만 햄버거·드롭다운 버튼을 보여 줍니다.
   - 모바일 드로어: aria-expanded/aria-label 갱신, ESC·바깥 클릭·링크 클릭 시 닫기.
   - 데스크톱 '무료 데이터' 드롭다운: 버튼 클릭 토글, 바깥 클릭·ESC 시 닫기. (hover/focus는 CSS 담당)
   - JS가 없으면 이 파일이 실행되지 않으므로 CSS 기본값(펼친 메뉴)이 그대로 유지됩니다. */
(function () {
  'use strict';

  document.documentElement.classList.add('nav-js');

  function init() {
    var header = document.querySelector('.site-header');
    if (!header) return;

    var toggle = header.querySelector('.nav-toggle');
    var menu = header.querySelector('.nav-menu');
    var dropItem = header.querySelector('.has-dropdown');
    var dropToggle = header.querySelector('.nav-drop-toggle');
    var mq = window.matchMedia ? window.matchMedia('(max-width: 960px)') : null;

    function isDrawerOpen() {
      return !!(toggle && toggle.getAttribute('aria-expanded') === 'true');
    }

    function setDrawer(open) {
      if (!toggle || !menu) return;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
      menu.classList.toggle('is-open', open);
    }

    function isDropdownOpen() {
      return !!(dropItem && dropItem.classList.contains('is-open'));
    }

    function setDropdown(open) {
      if (!dropItem || !dropToggle) return;
      dropItem.classList.toggle('is-open', open);
      dropToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      dropToggle.setAttribute('aria-label', open ? '무료 데이터 하위 메뉴 닫기' : '무료 데이터 하위 메뉴 열기');
      if (open) {
        dropItem.classList.remove('hover-off');
      } else if (dropItem.matches && dropItem.matches(':hover')) {
        /* 포인터가 버튼 위에 남아 있어도 ESC 직후에는 :hover 때문에 다시 열리지 않게 잠시 막습니다. */
        dropItem.classList.add('hover-off');
      }
    }

    if (dropItem) {
      dropItem.addEventListener('mouseleave', function () {
        dropItem.classList.remove('hover-off');
      });
    }

    if (toggle) {
      toggle.addEventListener('click', function () {
        setDrawer(!isDrawerOpen());
      });
    }

    if (dropToggle) {
      dropToggle.addEventListener('click', function (event) {
        event.stopPropagation();
        setDropdown(!isDropdownOpen());
      });
    }

    document.addEventListener('click', function (event) {
      var target = event.target;
      if (isDropdownOpen() && dropItem && !dropItem.contains(target)) setDropdown(false);
      if (isDrawerOpen() && menu && toggle && !menu.contains(target) && !toggle.contains(target)) setDrawer(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' && event.key !== 'Esc') return;
      if (isDropdownOpen()) {
        setDropdown(false);
        if (dropToggle) dropToggle.focus();
        return;
      }
      if (isDrawerOpen()) {
        setDrawer(false);
        if (toggle) toggle.focus();
      }
    });

    if (menu) {
      menu.addEventListener('click', function (event) {
        var link = event.target && event.target.closest ? event.target.closest('a') : null;
        if (link && mq && mq.matches) setDrawer(false);
      });
    }

    function onViewportChange() {
      if (!mq || mq.matches) return;
      setDrawer(false);
      setDropdown(false);
    }
    if (mq) {
      if (mq.addEventListener) mq.addEventListener('change', onViewportChange);
      else if (mq.addListener) mq.addListener(onViewportChange);
    }
  }

  if (document.querySelector('.site-header')) init();
  else document.addEventListener('DOMContentLoaded', init);
})();
