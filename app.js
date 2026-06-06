(function () {
  "use strict";

  const THEME_KEY = "json-editor-theme";
  const LANG_KEY = "json-editor-lang";

  const themeToggle = document.getElementById("theme-toggle");
  const themeModeLabel = document.getElementById("theme-mode-label");
  const langToggle = document.getElementById("lang-toggle");
  const langModeLabel = document.getElementById("lang-mode-label");
  const langBadgeEs = document.getElementById("lang-badge-es");
  const langBadgeEn = document.getElementById("lang-badge-en");

  const inputEl = document.getElementById("json-input");
  const outputEl = document.getElementById("json-output");
  const statusEl = document.getElementById("input-status");
  const propsInputEl = document.getElementById("props-to-remove");

  let currentLang = "es";
  let currentThemeIsDark = false;

  const messages = {
    es: {
      pageTitle: "Editor JSON",
      eyebrow: "Herramientas JSON",
      title: "Editor JSON",
      subtitle:
        "Pega tu JSON, aplica operaciones y obtén el resultado formateado.",
      "lang.label": "Idioma",
      "lang.es": "Español",
      "lang.en": "English",
      "lang.ariaEn": "Cambiar a inglés",
      "lang.ariaEs": "Cambiar a español",
      "theme.label": "Tema",
      "theme.light": "Claro",
      "theme.dark": "Oscuro",
      "theme.ariaDark": "Activar modo oscuro",
      "theme.ariaLight": "Activar modo claro",
      "input.heading": "Entrada",
      "output.heading": "Resultado",
      "btn.clear": "Limpiar",
      "btn.copy": "Copiar",
      "btn.apply": "Aplicar",
      "input.placeholder":
        'Pega tu JSON aquí, por ejemplo:\n{ "a": 1, "b": { "a": 2, "c": 3 } }',
      "output.placeholder":
        "El resultado de las operaciones aparecerá aquí.",
      "tools.heading": "Operaciones",
      "tool.remove.label": "Quitar propiedades",
      "tool.remove.desc":
        "Nombres separados por comas. Se eliminan en todos los niveles del JSON.",
      "tool.remove.placeholder": "ej: id, _meta, password",
      "error.emptyJson": "El JSON de entrada está vacío.",
      "error.invalidJson": "JSON inválido.",
      "error.noProps": "Indica al menos una propiedad a eliminar.",
      "error.copyManual":
        "No se pudo copiar. El resultado está seleccionado; usa Ctrl+C.",
      "tool.validate.label": "Validar y dar formato",
      "tool.validate.desc":
        "Valida la sintaxis y aplica formato estructurado al objeto JSON.",
      "success.formatted": "JSON validado y formateado correctamente.",
      "success.removed":
        "Se eliminaron {count} propiedad(es): {names}.",
      "success.copied": "Resultado copiado al portapapeles.",
    },
    en: {
      pageTitle: "JSON Editor",
      eyebrow: "JSON Tools",
      title: "JSON Editor",
      subtitle:
        "Paste your JSON, run operations, and get formatted output.",
      "lang.label": "Language",
      "lang.es": "Español",
      "lang.en": "English",
      "lang.ariaEn": "Switch to English",
      "lang.ariaEs": "Switch to Spanish",
      "theme.label": "Theme",
      "theme.light": "Light",
      "theme.dark": "Dark",
      "theme.ariaDark": "Enable dark mode",
      "theme.ariaLight": "Enable light mode",
      "input.heading": "Input",
      "output.heading": "Output",
      "btn.clear": "Clear",
      "btn.copy": "Copy",
      "btn.apply": "Apply",
      "input.placeholder":
        'Paste your JSON here, for example:\n{ "a": 1, "b": { "a": 2, "c": 3 } }',
      "output.placeholder":
        "Operation results will appear here.",
      "tools.heading": "Operations",
      "tool.remove.label": "Remove properties",
      "tool.remove.desc":
        "Comma-separated names. Removed at every level of the JSON tree.",
      "tool.remove.placeholder": "e.g. id, _meta, password",
      "error.emptyJson": "Input JSON is empty.",
      "error.invalidJson": "Invalid JSON.",
      "error.noProps": "Enter at least one property to remove.",
      "error.copyManual":
        "Could not copy. Output is selected — press Ctrl+C.",
      "tool.validate.label": "Validate and format",
      "tool.validate.desc":
        "Validate syntax and apply structured formatting to the JSON object.",
      "success.formatted": "JSON validated and formatted successfully.",
      "success.removed": "Removed {count} properties: {names}.",
      "success.copied": "Result copied to clipboard.",
    },
  };

  function t(key, vars) {
    var str =
      (messages[currentLang] && messages[currentLang][key]) ||
      messages.es[key] ||
      key;
    if (vars) {
      Object.keys(vars).forEach(function (name) {
        str = str.replace(
          new RegExp("\\{" + name + "\\}", "g"),
          String(vars[name])
        );
      });
    }
    return str;
  }

  function applyTranslations() {
    document.title = t("pageTitle");
    document.documentElement.lang = currentLang;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      el.placeholder = t(el.getAttribute("data-i18n-placeholder"));
    });

    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      if (el === themeToggle) {
        return;
      }
      if (el === langToggle) {
        return;
      }
      el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
    });

    updateLangUI(currentLang);
    updateThemeUI(currentThemeIsDark ? "dark" : "light");
  }

  function getDefaultLang() {
    var nav = navigator.language || navigator.userLanguage || "es";
    return String(nav).toLowerCase().indexOf("en") === 0 ? "en" : "es";
  }

  function getStoredLang() {
    try {
      var stored = localStorage.getItem(LANG_KEY);
      return stored === "es" || stored === "en" ? stored : null;
    } catch (e) {
      return null;
    }
  }

  function updateLangUI(lang) {
    var isEn = lang === "en";
    langToggle.checked = isEn;
    langToggle.setAttribute("aria-checked", String(isEn));
    langToggle.setAttribute(
      "aria-label",
      isEn ? t("lang.ariaEs") : t("lang.ariaEn")
    );
    langModeLabel.textContent = isEn ? t("lang.en") : t("lang.es");
    langBadgeEs.classList.toggle("pref-card__badge--active", !isEn);
    langBadgeEn.classList.toggle("pref-card__badge--active", isEn);
  }

  function applyLanguage(lang, persist) {
    currentLang = lang;
    if (persist) {
      try {
        localStorage.setItem(LANG_KEY, lang);
      } catch (e) {}
      document.documentElement.setAttribute("lang", lang);
    }
    applyTranslations();
  }

  function initLanguage() {
    var stored = getStoredLang();
    var lang =
      stored ||
      document.documentElement.getAttribute("lang") ||
      getDefaultLang();
    if (lang !== "es" && lang !== "en") {
      lang = getDefaultLang();
    }
    currentLang = lang;
    if (stored) {
      document.documentElement.setAttribute("lang", lang);
    }
    applyTranslations();
    updateLangUI(lang);
  }

  function getSystemTheme() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function getStoredTheme() {
    try {
      var stored = localStorage.getItem(THEME_KEY);
      return stored === "light" || stored === "dark" ? stored : null;
    } catch (e) {
      return null;
    }
  }

  function updateThemeUI(theme) {
    var isDark = theme === "dark";
    currentThemeIsDark = isDark;
    themeToggle.checked = isDark;
    themeToggle.setAttribute("aria-checked", String(isDark));
    themeToggle.setAttribute(
      "aria-label",
      isDark ? t("theme.ariaLight") : t("theme.ariaDark")
    );
    themeModeLabel.textContent = isDark ? t("theme.dark") : t("theme.light");
  }

  function applyTheme(theme, persist) {
    if (persist) {
      document.documentElement.setAttribute("data-theme", theme);
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (e) {}
    }
    updateThemeUI(theme);
  }

  function initTheme() {
    var stored = getStoredTheme();
    if (stored) {
      document.documentElement.setAttribute("data-theme", stored);
      updateThemeUI(stored);
    } else {
      updateThemeUI(getSystemTheme());
    }
  }

  initTheme();
  initLanguage();

  langToggle.addEventListener("change", function () {
    applyLanguage(langToggle.checked ? "en" : "es", true);
  });

  themeToggle.addEventListener("change", function () {
    applyTheme(themeToggle.checked ? "dark" : "light", true);
  });

  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", function (event) {
      if (!getStoredTheme()) {
        document.documentElement.removeAttribute("data-theme");
        updateThemeUI(event.matches ? "dark" : "light");
      }
    });

  function parsePropertyNames(raw) {
    return raw
      .split(/[,;\n]+/)
      .map(function (name) {
        return name.trim();
      })
      .filter(Boolean);
  }

  function removePropertiesDeep(value, keysToRemove) {
    if (Array.isArray(value)) {
      return value.map(function (item) {
        return removePropertiesDeep(item, keysToRemove);
      });
    }

    if (value !== null && typeof value === "object") {
      var result = {};
      Object.keys(value).forEach(function (key) {
        if (keysToRemove.has(key)) {
          return;
        }
        result[key] = removePropertiesDeep(value[key], keysToRemove);
      });
      return result;
    }

    return value;
  }

  function parseJson(text) {
    var trimmed = text.trim();
    if (!trimmed) {
      return { ok: false, message: t("error.emptyJson") };
    }

    try {
      return { ok: true, data: JSON.parse(trimmed) };
    } catch (err) {
      var message =
        err instanceof Error ? err.message : t("error.invalidJson");
      return { ok: false, message: message };
    }
  }

  function setStatus(message, type) {
    statusEl.textContent = message;
    statusEl.className = "panel__hint";
    if (type === "ok") {
      statusEl.classList.add("panel__hint--ok");
    } else if (type === "error") {
      statusEl.classList.add("panel__hint--error");
    }
  }

  function showOutput(data) {
    outputEl.value = JSON.stringify(data, null, 2);
  }

  function showError(message) {
    setStatus(message, "error");
  }

  function withValidJson(callback) {
    var parsed = parseJson(inputEl.value);
    if (!parsed.ok) {
      showError(parsed.message);
      return;
    }
    callback(parsed.data);
  }

  document.getElementById("btn-remove-props").addEventListener("click", function () {
    withValidJson(function (data) {
      var names = parsePropertyNames(propsInputEl.value);
      if (names.length === 0) {
        showError(t("error.noProps"));
        return;
      }

      var keysToRemove = new Set(names);
      var result = removePropertiesDeep(data, keysToRemove);

      showOutput(result);
      setStatus(
        t("success.removed", { count: names.length, names: names.join(", ") }),
        "ok"
      );
    });
  });

  document.getElementById("btn-validate").addEventListener("click", function () {
    withValidJson(function (data) {
      showOutput(data);
      setStatus(t("success.formatted"), "ok");
    });
  });

  document.getElementById("btn-clear-input").addEventListener("click", function () {
    inputEl.value = "";
    outputEl.value = "";
    propsInputEl.value = "";
    setStatus("", "");
    inputEl.focus();
  });

  document.getElementById("btn-copy-output").addEventListener("click", function () {
    var text = outputEl.value;
    if (!text) {
      return;
    }

    navigator.clipboard.writeText(text).then(
      function () {
        setStatus(t("success.copied"), "ok");
      },
      function () {
        outputEl.select();
        setStatus(t("error.copyManual"), "warn");
      }
    );
  });
})();
