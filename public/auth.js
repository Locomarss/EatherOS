(() => {
  "use strict";

  const API_BASE = String(window.EATHER_AUTH_API_BASE || "https://api.eatheros.app").replace(/\/+$/, "");
  const AUTH_BASE = `${API_BASE}/v1/auth`;
  const DESKTOP_FLOW_KEY = "eather.desktop-sign-in";
  const SESSION_TOKEN_KEY = "eather.auth-session";
  const PROFILE_KEY = "eather.signed-in-profile";
  const page = document.body.dataset.authPage || "";
  const message = document.querySelector("#auth-message");

  function showMessage(text, kind = "info") {
    if (!message) return;
    message.textContent = text;
    message.dataset.kind = kind;
  }

  function safeDesktopCallback(value) {
    try {
      const callback = new URL(value);
      return callback.protocol === "http:" &&
        ["127.0.0.1", "localhost"].includes(callback.hostname) &&
        callback.pathname === "/complete" &&
        !callback.username && !callback.password &&
        Number(callback.port) > 0 && Number(callback.port) <= 65535;
    } catch {
      return false;
    }
  }

  function captureDesktopFlow() {
    const params = new URLSearchParams(window.location.search);
    const callback = params.get("desktop_callback");
    const state = params.get("desktop_state");
    const challenge = params.get("desktop_challenge");
    if (callback !== null || state !== null || challenge !== null) {
      if (callback && safeDesktopCallback(callback) && /^[A-Za-z0-9_-]{32,100}$/.test(state || "") && /^[A-Za-z0-9_-]{43}$/.test(challenge || "")) {
        sessionStorage.setItem(DESKTOP_FLOW_KEY, JSON.stringify({ callback, state, challenge }));
      } else {
        sessionStorage.removeItem(DESKTOP_FLOW_KEY);
        showMessage("No se pudo validar la conexión con la app. Abre de nuevo el inicio de sesión desde EATHER OS.", "error");
      }
      window.history.replaceState(null, "", window.location.pathname);
    }
  }

  function getDesktopFlow() {
    try {
      const flow = JSON.parse(sessionStorage.getItem(DESKTOP_FLOW_KEY) || "null");
      if (flow && safeDesktopCallback(flow.callback) && /^[A-Za-z0-9_-]{32,100}$/.test(flow.state || "") && /^[A-Za-z0-9_-]{43}$/.test(flow.challenge || "")) return flow;
    } catch { /* An incomplete browser session starts a fresh sign-in. */ }
    return null;
  }

  async function api(path, { method = "GET", body } = {}) {
    const token = sessionStorage.getItem(SESSION_TOKEN_KEY) || "";
    const headers = body ? { "Content-Type": "application/json" } : {};
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(`${AUTH_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      credentials: "same-origin",
    });
    let payload = {};
    try { payload = await response.json(); } catch { /* The message below covers invalid responses. */ }
    if (!response.ok) {
      const detail = typeof payload.detail === "string" ? payload.detail : "No se pudo completar el acceso. Inténtalo de nuevo.";
      throw new Error(detail);
    }
    return payload;
  }

  function showProfileOnSuccess(user) {
    if (!user) return;
    const account = document.querySelector("#success-account");
    if (account) {
      account.textContent = `${user.name || "Cuenta EATHER OS"} · ${user.email || ""}`;
      account.hidden = false;
    }
  }

  async function finishSignIn(user, accessToken) {
    if (!user || !user.email) throw new Error("No llegó el perfil de la cuenta.");
    if (accessToken) sessionStorage.setItem(SESSION_TOKEN_KEY, accessToken);
    sessionStorage.setItem(PROFILE_KEY, JSON.stringify(user));
    const flow = getDesktopFlow();
    if (flow) {
      const grant = await api("/desktop/authorize", {
        method: "POST",
        body: { code_challenge: flow.challenge },
      });
      const callback = new URL(flow.callback);
      callback.searchParams.set("code", grant.code);
      callback.searchParams.set("state", flow.state);
      sessionStorage.removeItem(DESKTOP_FLOW_KEY);
      window.location.assign(callback.toString());
      return;
    }
    window.location.assign("/sesion-correcta");
  }

  function setBusy(button, busy, busyText, idleText) {
    if (!button) return;
    button.disabled = busy;
    button.textContent = busy ? busyText : idleText;
  }

  async function mountGoogle() {
    const target = document.querySelector("#google-signin");
    if (!target) return;
    try {
      let clientId = String(window.EATHER_GOOGLE_CLIENT_ID || "").trim();
      if (!clientId) {
        const config = await api("/config");
        clientId = String(config.google_client_id || "").trim();
      }
      if (!clientId) {
        target.className = "auth-google-placeholder";
        target.textContent = "El acceso con Google estará disponible próximamente";
        return;
      }
      await new Promise((resolve, reject) => {
        if (window.google?.accounts?.id) return resolve();
        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        script.onload = resolve;
        script.onerror = () => reject(new Error("No se pudo cargar Google."));
        document.head.append(script);
      });
      target.className = "auth-google-host";
      target.replaceChildren();
      const buttonHost = document.createElement("div");
      buttonHost.id = "google-button-host";
      target.append(buttonHost);
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async ({ credential }) => {
          const googleButton = document.querySelector("#google-button-host");
          if (googleButton) googleButton.setAttribute("aria-busy", "true");
          try {
            const result = await api("/google", { method: "POST", body: { credential } });
            await finishSignIn(result.user, result.access_token);
          } catch (error) {
            showMessage(error.message || "No se pudo iniciar sesión con Google.", "error");
            if (googleButton) googleButton.removeAttribute("aria-busy");
          }
        },
        auto_select: false,
        cancel_on_tap_outside: true,
      });
      window.google.accounts.id.renderButton(buttonHost, {
        theme: "outline", size: "large", shape: "pill", text: "continue_with", width: Math.min(420, target.clientWidth || 420),
      });
    } catch (error) {
      target.className = "auth-google-placeholder";
      target.textContent = "No se pudo conectar con Google. Revisa tu conexión e inténtalo otra vez.";
      if (message) showMessage(error.message || "El servicio de acceso no está disponible.", "error");
    }
  }

  function initEntryPage() {
    const form = document.querySelector("#email-entry-form");
    const email = document.querySelector("#entry-email");
    form?.addEventListener("submit", event => {
      event.preventDefault();
      const value = String(email.value || "").trim();
      if (!value) return;
      sessionStorage.setItem("eather.pending-email", value);
      window.location.assign("/acceso-manual?modo=login");
    });
  }

  function initManualPage() {
    const form = document.querySelector("#manual-auth-form");
    const email = document.querySelector("#auth-email");
    const password = document.querySelector("#auth-password");
    const name = document.querySelector("#auth-name");
    const nameField = document.querySelector("#name-field");
    const submit = document.querySelector("#manual-submit");
    const modeToggle = document.querySelector("#mode-toggle");
    const passwordToggle = document.querySelector("#password-toggle");
    const params = new URLSearchParams(window.location.search);
    let mode = params.get("modo") === "registro" ? "register" : "login";
    email.value = sessionStorage.getItem("eather.pending-email") || "";
    sessionStorage.removeItem("eather.pending-email");

    const applyMode = () => {
      const registering = mode === "register";
      nameField.hidden = !registering;
      name.required = registering;
      password.autocomplete = registering ? "new-password" : "current-password";
      document.querySelector("#auth-title").textContent = registering ? "Crea tu cuenta" : "Bienvenido de vuelta";
      document.querySelector("#manual-kicker").textContent = registering ? "TU ESPACIO EN EATHER OS" : "ACCESO A TU CUENTA";
      document.querySelector("#manual-description").textContent = registering
        ? "Crea tu cuenta para usar EATHER OS en la web y en la app."
        : "Ingresa tu correo y contraseña para continuar en EATHER OS.";
      submit.textContent = registering ? "Crear cuenta" : "Iniciar sesión";
      document.querySelector("#switch-copy").textContent = registering ? "¿Ya tienes una cuenta?" : "¿Primera vez por aquí?";
      modeToggle.textContent = registering ? "Inicia sesión" : "Crear cuenta";
    };
    applyMode();
    modeToggle?.addEventListener("click", () => {
      mode = mode === "login" ? "register" : "login";
      applyMode();
      showMessage("");
    });
    passwordToggle?.addEventListener("click", () => {
      const visible = password.type === "text";
      password.type = visible ? "password" : "text";
      passwordToggle.textContent = visible ? "Mostrar" : "Ocultar";
      passwordToggle.setAttribute("aria-label", visible ? "Mostrar contraseña" : "Ocultar contraseña");
    });
    form?.addEventListener("submit", async event => {
      event.preventDefault();
      const registering = mode === "register";
      const endpoint = registering ? "/register" : "/login";
      const buttonText = registering ? "Crear cuenta" : "Iniciar sesión";
      setBusy(submit, true, registering ? "Creando cuenta…" : "Verificando…", buttonText);
      showMessage("");
      try {
        const body = { email: email.value.trim(), password: password.value };
        if (registering) body.name = name.value.trim();
        const result = await api(endpoint, { method: "POST", body });
        await finishSignIn(result.user, result.access_token);
      } catch (error) {
        showMessage(error.message || "No se pudo completar el acceso.", "error");
      } finally {
        setBusy(submit, false, "", buttonText);
      }
    });
  }

  async function initSuccessPage() {
    try {
      const cached = JSON.parse(sessionStorage.getItem(PROFILE_KEY) || "null");
      if (cached) {
        showProfileOnSuccess(cached);
      } else {
        const result = await api("/me");
        showProfileOnSuccess(result.user);
      }
    } catch { /* The success page remains useful if the browser session has expired. */ }
  }

  captureDesktopFlow();
  if (page === "entry") initEntryPage();
  if (page === "manual") initManualPage();
  if (page === "success") initSuccessPage();
  if (page === "entry" || page === "manual") {
    mountGoogle();
  }
})();
