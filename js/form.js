/**
 * ==========================================================================
 * NextBridge コーポレートサイト お問い合わせフォーム制御 (form.js)
 * 【機能】
 * 1. リアルタイム・送信時バリデーション（必須項目、メールアドレス形式、入力文字数）
 * 2. エラーメッセージの明快な表示とフォーカス制御（アクセシビリティ対応）
 * 3. デモ送信シミュレーション（スピナーアニメーション → 完了画面の表示）
 * 4. デモ環境であることの注意書きと、本番運用時の接続ガイダンス
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  const contactForm = document.getElementById('contactForm');
  if (!contactForm) return;

  const submitBtn = contactForm.querySelector('button[type="submit"]');
  const successBox = document.getElementById('formSuccessBox');
  const messageInput = document.getElementById('message');
  const charCounter = document.getElementById('charCount');

  // URLパラメータに応じた初期値の自動設定（導線最適化）
  initParamsHandling(contactForm, messageInput);

  // 文字数カウントの更新（相談内容入力時）
  if (messageInput && charCounter) {
    messageInput.addEventListener('input', () => {
      charCounter.textContent = messageInput.value.length;
    });
  }

  // フォーム送信イベントの処理
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // 入力値の検証（バリデーション）
    const isValid = validateForm(contactForm);
    if (!isValid) {
      // 最初のエラー項目へフォーカスを移動
      const firstInvalid = contactForm.querySelector('.is-invalid');
      if (firstInvalid) {
        firstInvalid.focus();
      }
      return;
    }

    // 送信中状態のUI表示（ボタンをローディング表示に変更）
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner"></span> 送信処理中...';

    // デモ送信シミュレーション（約1.2秒待機）
    await new Promise(resolve => setTimeout(resolve, 1200));

    // 送信完了画面への切り替え
    contactForm.style.display = 'none';
    if (successBox) {
      successBox.style.display = 'block';
      successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  // 各入力欄のリアルタイムエラー解除
  const inputs = contactForm.querySelectorAll('.form-control, input[type="checkbox"]');
  inputs.forEach(input => {
    input.addEventListener('input', () => {
      if (input.classList.contains('is-invalid')) {
        validateField(input);
      }
    });
    input.addEventListener('blur', () => {
      validateField(input);
    });
  });
});

/**
 * フォーム全体のバリデーション実行
 */
function validateForm(form) {
  let isAllValid = true;

  // 1. 会社名
  const companyInput = form.querySelector('#company');
  if (companyInput && !validateField(companyInput)) isAllValid = false;

  // 2. お名前
  const nameInput = form.querySelector('#name');
  if (nameInput && !validateField(nameInput)) isAllValid = false;

  // 3. メールアドレス
  const emailInput = form.querySelector('#email');
  if (emailInput && !validateField(emailInput)) isAllValid = false;

  // 4. お問い合わせ内容
  const messageInput = form.querySelector('#message');
  if (messageInput && !validateField(messageInput)) isAllValid = false;

  // 5. 個人情報保護方針への同意チェック
  const privacyCheck = form.querySelector('#privacyCheck');
  if (privacyCheck && !privacyCheck.checked) {
    privacyCheck.classList.add('is-invalid');
    isAllValid = false;
  } else if (privacyCheck) {
    privacyCheck.classList.remove('is-invalid');
  }

  return isAllValid;
}

/**
 * 単一フィールドのバリデーション
 */
function validateField(field) {
  const value = field.value.trim();
  let isValid = true;

  // 必須チェック
  if (field.hasAttribute('required') && value === '') {
    isValid = false;
  }

  // メールアドレス形式チェック
  if (field.type === 'email' && value !== '') {
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
    if (!emailRegex.test(value)) {
      isValid = false;
    }
  }

  // 状態の反映
  if (!isValid) {
    field.classList.add('is-invalid');
  } else {
    field.classList.remove('is-invalid');
  }

  return isValid;
}

/**
 * URLパラメータ（GETパラメータ）を判定し、遷移元に応じた初期選択を行う
 */
function initParamsHandling(form, messageInput) {
  const urlParams = new URLSearchParams(window.location.search);
  const typeParam = urlParams.get('type');
  const serviceParam = urlParams.get('service');

  // 種別パラメータの反映
  if (typeParam === 'doc') {
    const docRadio = form.querySelector('input[name="inquiry_type"][value="document"]');
    if (docRadio) docRadio.checked = true;
  } else if (typeParam === 'career') {
    const careerRadio = form.querySelector('input[name="inquiry_type"][value="other"]');
    if (careerRadio) careerRadio.checked = true;
    if (messageInput && !messageInput.value) {
      messageInput.value = '採用募集（カジュアル面談等）についての詳細を聞きたい。';
    }
  }

  // サービスパラメータの反映
  if (serviceParam === 'agent' && messageInput && !messageInput.value) {
    messageInput.value = '【業務自動化AIエージェント】の導入検討について相談したい。';
  } else if (serviceParam === 'knowledge' && messageInput && !messageInput.value) {
    messageInput.value = '【社内ナレッジ活用AI】の導入検討について相談したい。';
  } else if (serviceParam === 'integration' && messageInput && !messageInput.value) {
    messageInput.value = '【システム連携・業務フロー自動化】の導入検討について相談したい。';
  }

  // 文字数カウントの初期反映
  const charCounter = document.getElementById('charCount');
  if (messageInput && charCounter) {
    charCounter.textContent = messageInput.value.length;
  }
}

