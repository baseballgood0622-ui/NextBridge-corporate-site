/**
 * ==========================================================================
 * NextBridge コーポレートサイト メインスクリプト (main.js)
 * 【機能一覧】
 * 1. スクロール連動ヘッダー（縮小・背景ブラー）
 * 2. モバイルハンバーガーメニューの開閉制御（アクセシビリティ対応）
 * 3. Intersection Observer によるスクロールフェードインアニメーション
 * 4. 実績・数値セクションの滑らかなカウントアップ演出
 * 5. FAQアコーディオンの開閉制御
 * 6. 資料ダウンロードシミュレーション
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. スクロール連動ヘッダーの制御
  initHeaderScroll();

  // 2. モバイルナビゲーション（ハンバーガーメニュー）
  initMobileMenu();

  // 3. スクロール連動のフェードインアニメーション
  initScrollAnimations();

  // 4. 実績数値のカウントアップ演出
  initNumberCountUp();

  // 5. FAQアコーディオン
  initFaqAccordion();

  // 6. 資料ダウンロードボタンの挙動制御
  initDownloadButtons();
});

/**
 * 1. ヘッダーのスクロール検知処理
 * ページを少しスクロールしたらヘッダーの高さを縮め、影を濃くします
 */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // 初期表示時にも判定
}

/**
 * 2. モバイルメニューの開閉制御
 * スマートフォン・タブレット閲覧時のハンバーガーメニュー開閉、背景暗幕、
 * キーボード操作（Escapeキー）、リサイズ時の自動リセットを制御します
 */
function initMobileMenu() {
  const menuBtn = document.querySelector('.mobile-menu-btn');
  const siteNav = document.querySelector('.site-nav');
  if (!menuBtn || !siteNav) return;

  // 背景暗幕（メニュー外タップで閉じる用）を動的に生成
  const overlay = document.createElement('div');
  overlay.className = 'mobile-nav-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  document.body.appendChild(overlay);

  // メニューの開閉状態を一元管理するヘルパー関数
  const setMenuOpen = (isOpen) => {
    siteNav.classList.toggle('is-open', isOpen);
    menuBtn.classList.toggle('is-active', isOpen);
    overlay.classList.toggle('is-visible', isOpen);
    menuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', isOpen ? 'メニューを閉じる' : 'メニューを開閉する');
    // 背景のスクロールを固定して誤操作を防ぐ
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  menuBtn.addEventListener('click', () => {
    const isCurrentlyOpen = siteNav.classList.contains('is-open');
    setMenuOpen(!isCurrentlyOpen);
  });

  // 背景暗幕をタップしたらメニューを閉じる
  overlay.addEventListener('click', () => {
    setMenuOpen(false);
  });

  // Escapeキーでメニューを閉じる（キーボード操作のアクセシビリティ配慮）
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && siteNav.classList.contains('is-open')) {
      setMenuOpen(false);
      menuBtn.focus();
    }
  });

  // 画面幅がPCサイズ（1025px以上）に広がったら開いていたメニューを自動リセット
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024 && siteNav.classList.contains('is-open')) {
      setMenuOpen(false);
    }
  });

  // メニュー内のリンクやボタンをクリックしたときにメニューを閉じる
  const navLinks = siteNav.querySelectorAll('.nav-link, .btn');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (siteNav.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });
  });
}

/**
 * 3. スクロール連動フェードイン（Intersection Observer）
 * 画面内に要素が入ってきたタイミングで .is-visible クラスを付与し、ふわりと表示させます
 */
function initScrollAnimations() {
  const animatedElements = document.querySelectorAll('.fade-up');
  if (!animatedElements.length) return;

  // 動きを減らす設定（prefers-reduced-motion）の場合は即時表示
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    animatedElements.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target); // 一度表示したら監視を解除して軽量化
      }
    });
  }, {
    root: null,
    rootMargin: '0px 0px -60px 0px', // 画面下部から60px手前で発火
    threshold: 0.1
  });

  animatedElements.forEach(el => observer.observe(el));
}

/**
 * 4. 実績数値のカウントアップ演出
 * 数値が画面内に入った時に、0から目標の数値までなめらかに増加させます
 */
function initNumberCountUp() {
  const statElements = document.querySelectorAll('.stat-count');
  if (!statElements.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const countUp = (element) => {
    const target = parseFloat(element.getAttribute('data-target'));
    const isDecimal = target % 1 !== 0;
    const duration = 1600; // アニメーション時間（ミリ秒）
    const frameRate = 1000 / 60;
    const totalFrames = Math.round(duration / frameRate);
    let frame = 0;

    if (prefersReducedMotion) {
      element.textContent = isDecimal ? target.toFixed(1) : target;
      return;
    }

    const counter = setInterval(() => {
      frame++;
      // イージング関数（終わりに近づくほど減速するease-out）
      const progress = frame / totalFrames;
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = target * easeOut;

      element.textContent = isDecimal ? current.toFixed(1) : Math.round(current);

      if (frame === totalFrames) {
        clearInterval(counter);
        element.textContent = isDecimal ? target.toFixed(1) : target;
      }
    }, frameRate);
  };

  const statObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        countUp(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  statElements.forEach(el => statObserver.observe(el));
}

/**
 * 5. FAQアコーディオン開閉
 */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');
  if (!faqItems.length) return;

  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    if (!questionBtn) return;

    questionBtn.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // 他の項目を閉じる場合は以下を有効化（今回は複数同時展開も可能な親切仕様）
      // faqItems.forEach(other => other !== item && other.classList.remove('active'));

      item.classList.toggle('active');
      questionBtn.setAttribute('aria-expanded', !isActive ? 'true' : 'false');
    });
  });
}

/**
 * 6. 資料ダウンロードボタンの挙動制御
 * デモ用PDF資料のダウンロード、または即座に案内モーダルを表示する安全設計
 */
function initDownloadButtons() {
  const downloadBtns = document.querySelectorAll('.btn-download-doc');
  downloadBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      // 現在のページが既にcontact.htmlの場合はフォームへのスクロール等に委ねる
      if (window.location.pathname.endsWith('contact.html')) {
        return;
      }
      e.preventDefault();
      const choice = confirm("NextBridge サービス概要資料（デモ用PDF）を今すぐ開きますか？\n\n【OK】: デモ用PDFを直接表示\n【キャンセル】: お問い合わせ・資料請求フォームへ移動");
      if (choice) {
        window.open('assets/docs/NextBridge_Service_Overview_Demo.pdf', '_blank');
      } else {
        window.location.href = 'contact.html?type=doc';
      }
    });
  });
}
