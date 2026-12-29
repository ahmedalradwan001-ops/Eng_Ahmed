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
  const FONT_STEPS = [0.85, 0.92, 1, 1.1, 1.2, 1.3];
  const fontDecreaseBtn = document.getElementById("fontDecrease");
  const fontResetBtn = document.getElementById("fontReset");
  const fontIncreaseBtn = document.getElementById("fontIncrease");
  const themeColorMeta = document.getElementById("themeColorMeta");
  let toastTimer;
  let currentFontIndex = 2; // 100% default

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
    }, 2400);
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

  function applyFontScale(index, notify) {
    const safeIndex = Math.max(0, Math.min(FONT_STEPS.length - 1, index));
    currentFontIndex = safeIndex;
    const scale = FONT_STEPS[safeIndex];
    const percent = Math.round(scale * 100) + "%";

    root.style.setProperty("--font-scale", String(scale));

    if (fontResetBtn) {
      fontResetBtn.textContent = percent;
      fontResetBtn.setAttribute("aria-label", "حجم الخط الحالي " + percent + " — اضغط لإعادة الوضع الطبيعي");
    }

    if (fontDecreaseBtn) {
      fontDecreaseBtn.disabled = safeIndex === 0;
    }

    if (fontIncreaseBtn) {
      fontIncreaseBtn.disabled = safeIndex === FONT_STEPS.length - 1;
    }

    try {
      localStorage.setItem(FONT_SCALE_KEY, String(scale));
    } catch (_) {
      // Ignore storage restrictions
    }

    if (notify) {
      showToast("حجم الخط: " + percent);
    }
  }

  let initialFontIndex = 2;
  try {
    const savedScale = parseFloat(localStorage.getItem(FONT_SCALE_KEY) || "1");
    const matchedIndex = FONT_STEPS.findIndex((step) => Math.abs(step - savedScale) < 0.01);
    if (matchedIndex !== -1) {
      initialFontIndex = matchedIndex;
    }
  } catch (_) {
    initialFontIndex = 2;
  }
  applyFontScale(initialFontIndex, false);

  if (fontDecreaseBtn) {
    fontDecreaseBtn.addEventListener("click", () => applyFontScale(currentFontIndex - 1, true));
  }

  if (fontIncreaseBtn) {
    fontIncreaseBtn.addEventListener("click", () => applyFontScale(currentFontIndex + 1, true));
  }

  if (fontResetBtn) {
    fontResetBtn.addEventListener("click", () => applyFontScale(2, true));
  }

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
