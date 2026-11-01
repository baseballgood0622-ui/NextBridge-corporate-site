/**
 * NextBridge コーポレートサイト メインスクリプト
 * 
 * 主な機能:
 * 1. スクロールに応じた固定ヘッダーのスタイル切り替え
 * 2. モバイル用ハンバーガーメニューの開閉制御
 * 3. FAQ（よくある質問）のアコーディオン開閉
 * 4. お問い合わせフォームのバリデーション＆送信デモモーダル表示
 * 5. スムーズスクロール
 */

document.addEventListener('DOMContentLoaded', () => {
  // ----------------------------------------------------
  // 1. スクロール連動ヘッダー (一定量スクロールで影を追加)
  // ----------------------------------------------------
  const header = document.querySelector('.site-header');
  if (header) {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // 初期状態の判定
  }

  // ----------------------------------------------------
  // 2. モバイルハンバーガーメニュー開閉
  // ----------------------------------------------------
  const hamburgerBtn = document.querySelector('.hamburger-btn');
  const mobileNav = document.querySelector('.mobile-nav');

  if (hamburgerBtn && mobileNav) {
    const toggleMenu = () => {
      const isExpanded = hamburgerBtn.getAttribute('aria-expanded') === 'true';
      const newState = !isExpanded;
      hamburgerBtn.setAttribute('aria-expanded', newState);
      hamburgerBtn.classList.toggle('is-active', newState);
      hamburgerBtn.classList.toggle('active', newState);
      mobileNav.classList.toggle('is-open', newState);
      mobileNav.classList.toggle('active', newState);

      // メニューオープン時に背景のスクロールを固定
      if (newState) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    };

    const closeMenu = () => {
      hamburgerBtn.setAttribute('aria-expanded', 'false');
      hamburgerBtn.classList.remove('is-active', 'active');
      mobileNav.classList.remove('is-open', 'active');
      document.body.style.overflow = '';
    };

    hamburgerBtn.addEventListener('click', toggleMenu);

    // モバイルナビ内のリンククリック時にメニューを閉じる
    const mobileLinks = mobileNav.querySelectorAll('a');
    mobileLinks.forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    // Escapeキーでメニューを閉じる
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && hamburgerBtn.getAttribute('aria-expanded') === 'true') {
        closeMenu();
      }
    });

    // 画面サイズがPC幅にリサイズされたら閉じる
    window.addEventListener('resize', () => {
      if (window.innerWidth > 992 && hamburgerBtn.getAttribute('aria-expanded') === 'true') {
        closeMenu();
      }
    });
  }

  // ----------------------------------------------------
  // 3. FAQアコーディオン開閉制御
  // ----------------------------------------------------
  const accordionTriggers = document.querySelectorAll('.accordion-trigger');
  accordionTriggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      const content = trigger.nextElementSibling;

      // クリックされた項目の開閉を切り替え
      trigger.setAttribute('aria-expanded', !isExpanded);
      if (content) {
        if (!isExpanded) {
          content.style.maxHeight = content.scrollHeight + 'px';
        } else {
          content.style.maxHeight = '0px';
        }
      }
    });
  });

  // ----------------------------------------------------
  // 4. お問い合わせフォーム送信デモ処理 & バリデーション
  // ----------------------------------------------------
  const contactForm = document.getElementById('contactForm');
  const modal = document.getElementById('demoModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  if (contactForm && modal) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // 簡易バリデーション (ブラウザ標準 + 必須チェック)
      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      // 送信成功デモモーダルを表示
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    });

    // モーダルを閉じる
    const closeModal = () => {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      contactForm.reset(); // フォームをリセット
    };

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeModal);
    }

    // モーダルの背景クリックで閉じる
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal();
      }
    });
  }

  // ----------------------------------------------------
  // 5. ページ内リンクのスムーズスクロール
  // ----------------------------------------------------
  const anchorLinks = document.querySelectorAll('a[href^="#"]');
  anchorLinks.forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '') return;
      
      if (targetId === '#top') {
        e.preventDefault();
        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
        return;
      }

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        const headerOffset = 80; // 固定ヘッダーの高さ分オフセット
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
});
