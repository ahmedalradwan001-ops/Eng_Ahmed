(function () {
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const invertBottomBtn = document.getElementById("invertBottomBtn");
  const themeLabel = document.getElementById("themeLabel");
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  const printBtn = document.getElementById("printBtn");
  const copyLinkBtn = document.getElementById("copyLinkBtn");
  const copyLinkText = document.getElementById("copyLinkText");
  const toast = document.getElementById("toast");
  const yearEl = document.getElementById("year");

  const STORAGE_KEY = "ahmed-cv-theme";
  const FONT_SCALE_KEY = "ahmed-cv-font-scale";
  const MIN_PERCENT = 80;
  const MAX_PERCENT = 140;
  const STEP_PERCENT = 5;

  const fontWidget = document.getElementById("fontWidget");
  const fontWidgetToggle = document.getElementById("fontWidgetToggle");
  const fontPanel = document.getElementById("fontPanel");
  const fontCloseBtn = document.getElementById("fontCloseBtn");
  const fontSlider = document.getElementById("fontSlider");
  const fontValueBadge = document.getElementById("fontValueBadge");
  const fontDecreaseBtn = document.getElementById("fontDecrease");
  const fontResetBtn = document.getElementById("fontReset");
  const fontIncreaseBtn = document.getElementById("fontIncrease");
  const themeColorMeta = document.getElementById("themeColorMeta");
  let toastTimer;
  let currentPercent = 100;

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    root.setAttribute("data-theme", isDark ? "dark" : "light");

    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", isDark ? "#0b1120" : "#ffffff");
    }

    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute(
        "aria-label",
        isDark
          ? "التبديل إلى الخلفية البيضاء والكتابة السوداء"
          : "التبديل إلى الخلفية السوداء والكتابة البيضاء"
      );
    }

    if (themeLabel) {
      themeLabel.textContent = isDark ? "عكس الألوان (فاتح)" : "عكس الألوان (داكن)";
    }

    try {
      localStorage.setItem(STORAGE_KEY, isDark ? "dark" : "light");
    } catch (_) {
      // Ignore storage restrictions
    }
  }

  function toggleTheme() {
    const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
    applyTheme(current === "dark" ? "light" : "dark");
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2200);
  }

  // Always default to white background / black text unless user previously inverted it
  let savedTheme = "light";
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "dark" || stored === "light") {
      savedTheme = stored;
    }
  } catch (_) {
    savedTheme = "light";
  }
  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  if (invertBottomBtn) {
    invertBottomBtn.addEventListener("click", toggleTheme);
  }

  // Font size control button + slider popover
  function applyFontPercent(percent, notify) {
    const clamped = Math.max(MIN_PERCENT, Math.min(MAX_PERCENT, Math.round(percent / STEP_PERCENT) * STEP_PERCENT));
    currentPercent = clamped;
    const scale = clamped / 100;

    root.style.setProperty("--font-scale", String(scale));

    if (fontSlider) {
      fontSlider.value = String(clamped);
    }
    if (fontValueBadge) {
      fontValueBadge.textContent = clamped + "%";
    }
    if (fontDecreaseBtn) {
      fontDecreaseBtn.disabled = clamped <= MIN_PERCENT;
    }
    if (fontIncreaseBtn) {
      fontIncreaseBtn.disabled = clamped >= MAX_PERCENT;
    }

    try {
      localStorage.setItem(FONT_SCALE_KEY, String(clamped));
    } catch (_) {
      // Ignore storage restrictions
    }

    if (notify) {
      showToast("حجم الخط: " + clamped + "%");
    }
  }

  function setFontPanelOpen(isOpen) {
    if (!fontPanel || !fontWidgetToggle) return;
    fontPanel.hidden = !isOpen;
    fontWidgetToggle.setAttribute("aria-expanded", String(isOpen));
  }

  let savedPercent = 100;
  try {
    const raw = parseFloat(localStorage.getItem(FONT_SCALE_KEY) || "100");
    if (!Number.isNaN(raw)) {
      savedPercent = raw <= 3 ? Math.round(raw * 100) : Math.round(raw);
    }
  } catch (_) {
    savedPercent = 100;
  }
  applyFontPercent(savedPercent, false);

  if (fontWidgetToggle && fontPanel) {
    fontWidgetToggle.addEventListener("click", () => {
      setFontPanelOpen(fontPanel.hidden);
    });
  }

  if (fontCloseBtn) {
    fontCloseBtn.addEventListener("click", () => setFontPanelOpen(false));
  }

  if (fontSlider) {
    fontSlider.addEventListener("input", () => {
      applyFontPercent(Number(fontSlider.value), false);
    });
  }

  if (fontDecreaseBtn) {
    fontDecreaseBtn.addEventListener("click", () => applyFontPercent(currentPercent - STEP_PERCENT, true));
  }

  if (fontIncreaseBtn) {
    fontIncreaseBtn.addEventListener("click", () => applyFontPercent(currentPercent + STEP_PERCENT, true));
  }

  if (fontResetBtn) {
    fontResetBtn.addEventListener("click", () => applyFontPercent(100, true));
  }

  // Close font panel when clicking outside or pressing Escape
  document.addEventListener("click", (event) => {
    if (!fontPanel || fontPanel.hidden || !fontWidget) return;
    if (!fontWidget.contains(event.target)) {
      setFontPanelOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && fontPanel && !fontPanel.hidden) {
      setFontPanelOpen(false);
      if (fontWidgetToggle) fontWidgetToggle.focus();
    }
  });

  // Mobile navigation
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  // Print / Save as PDF
  if (printBtn) {
    printBtn.addEventListener("click", () => {
      setFontPanelOpen(false);
      window.print();
    });
  }

  // Copy phone numbers
  document.querySelectorAll(".copy-phone-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const phone = btn.getAttribute("data-phone") || "";
      if (!phone) return;
      const originalText = btn.textContent;
      try {
        await navigator.clipboard.writeText(phone);
        btn.textContent = "تم النسخ ✓";
        showToast("تم نسخ الرقم: " + phone);
        setTimeout(() => {
          btn.textContent = originalText;
        }, 2000);
      } catch (_) {
        showToast("الرقم: " + phone);
      }
    });
  });

  // Copy link
  if (copyLinkBtn) {
    copyLinkBtn.addEventListener("click", async () => {
      const url = window.location.href;
      try {
        await navigator.clipboard.writeText(url);
        if (copyLinkText) {
          copyLinkText.textContent = "تم نسخ الرابط ✓";
          setTimeout(() => {
            copyLinkText.textContent = "نسخ رابط الموقع";
          }, 2200);
        }
        showToast("تم نسخ رابط الموقع بنجاح");
      } catch (_) {
        showToast("تعذر النسخ التلقائي، يمكنك نسخ الرابط من شريط المتصفح");
      }
    });
  }
})();
