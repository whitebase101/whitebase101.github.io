document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Drawer Toggle
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const isExpanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      mobileMenuBtn.setAttribute('aria-expanded', String(!isExpanded));
      mobileDrawer.hidden = isExpanded;
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        mobileDrawer.hidden = true;
      });
    });
  }

  // 2. Preset Inquiry Type from CTA buttons
  const inqTypeSelect = document.getElementById('inqType');
  document.querySelectorAll('[data-preset-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.getAttribute('data-preset-type');
      if (inqTypeSelect && preset) {
        inqTypeSelect.value = preset;
      }
    });
  });

  // 3. FAQ Accordion
  const accordionTriggers = document.querySelectorAll('.accordion-trigger');
  accordionTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      const icon = trigger.querySelector('.acc-icon');

      trigger.setAttribute('aria-expanded', String(!expanded));
      if (panel) {
        panel.hidden = expanded;
      }
      if (icon) {
        icon.textContent = expanded ? '+' : '−';
      }
    });
  });

  // 4. Copy Official Email Button
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-copy') || 'admin@topusatour.com';
      try {
        await navigator.clipboard.writeText(email);
        const orig = copyEmailBtn.textContent;
        copyEmailBtn.textContent = '복사됨 ✓';
        setTimeout(() => {
          copyEmailBtn.textContent = orig;
        }, 2000);
      } catch (_err) {
        // Fallback selection
      }
    });
  }

  // 5. Inquiry Form Handling (Mailto + Clipboard Copy)
  const inquiryForm = document.getElementById('inquiryForm');
  const copyFormBtn = document.getElementById('copyFormBtn');
  const feedbackEl = document.getElementById('formFeedback');

  function showFeedback(message, type) {
    if (!feedbackEl) return;
    feedbackEl.textContent = message;
    feedbackEl.className = `form-feedback ${type}`;
    feedbackEl.hidden = false;
  }

  function buildInquiryPayload() {
    const type = document.getElementById('inqType')?.value.trim() || '';
    const name = document.getElementById('inqName')?.value.trim() || '';
    const phone = document.getElementById('inqPhone')?.value.trim() || '';
    const schedule = document.getElementById('inqSchedule')?.value.trim() || '미정 / 협의 희망';
    const pax = document.getElementById('inqPax')?.value.trim() || '미정 / 협의 희망';
    const detail = document.getElementById('inqDetail')?.value.trim() || '';

    if (!name || !phone || !detail) {
      showFeedback('성함(기업명), 연락처, 상세 요청사항을 입력해 주세요.', 'error');
      return null;
    }

    const subject = `[(주)탑항공 홈페이지 문의] ${type} - ${name}`;
    const bodyLines = [
      '안녕하세요, (주)탑항공 홈페이지를 통해 견적·상담 문의드립니다.',
      '',
      `■ 문의 유형: ${type}`,
      `■ 성함 / 기업명: ${name}`,
      `■ 연락처: ${phone}`,
      `■ 출발 ~ 귀국 예정일: ${schedule}`,
      `■ 예상 인원 / 좌석등급: ${pax}`,
      '',
      '■ 상세 요청사항:',
      detail,
      '',
      '감사합니다.'
    ];

    return {
      subject,
      body: bodyLines.join('\n')
    };
  }

  if (inquiryForm) {
    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const payload = buildInquiryPayload();
      if (!payload) return;

      const mailtoUrl = `mailto:admin@topusatour.com?subject=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(payload.body)}`;
      showFeedback('기본 이메일 작성 창을 열었습니다. 이메일 앱이 열리지 않는 경우 우측 [문의 내용 텍스트 복사하기] 후 admin@topusatour.com 으로 보내주세요.', 'success');
      window.location.href = mailtoUrl;
    });
  }

  if (copyFormBtn) {
    copyFormBtn.addEventListener('click', async () => {
      const payload = buildInquiryPayload();
      if (!payload) return;

      const fullText = `받는사람: admin@topusatour.com\n제목: ${payload.subject}\n\n${payload.body}`;
      try {
        await navigator.clipboard.writeText(fullText);
        showFeedback('문의 내용이 클립보드에 복사되었습니다. 사용하시는 메일(네이버·지메일 등)이나 메신저에 붙여넣어 발송해 주세요.', 'success');
      } catch (_err) {
        showFeedback('브라우저 권한으로 자동 복사가 제한되었습니다. 대표전화 1599-0122 또는 admin@topusatour.com 으로 연락 부탁드립니다.', 'error');
      }
    });
  }
});
