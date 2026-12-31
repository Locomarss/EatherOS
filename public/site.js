(() => {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#site-nav");
  if (toggle && nav) {
    const closeMenu = () => {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menú");
      nav.classList.remove("is-open");
    };
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      nav.classList.toggle("is-open", open);
    });
    nav.addEventListener("click", event => {
      if (event.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMenu();
    });
  }
  document.querySelectorAll("[data-current-year]").forEach(node => {
    node.textContent = String(new Date().getFullYear());
  });

  const account = document.querySelector("#account-link");
  if (account) {
    const PROFILE_KEY = "eather.signed-in-profile";
    const TOKEN_KEY = "eather.auth-session";
    const resetAccount = () => {
      const label = account.querySelector(".account-label");
      const avatar = account.querySelector(".account-avatar");
      label.textContent = "Iniciar sesión";
      avatar.replaceChildren();
      avatar.innerHTML = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8" r="3.4"></circle><path d="M5.5 20c.7-3.3 3.1-5 6.5-5s5.8 1.7 6.5 5"></path></svg>';
      account.href = "/acceso";
      account.classList.remove("is-authenticated");
      account.setAttribute("aria-label", "Iniciar sesión");
    };
    const renderAccount = profile => {
      if (!profile || !(profile.name || profile.email)) return resetAccount();
      const label = account.querySelector(".account-label");
      const avatar = account.querySelector(".account-avatar");
      const name = String(profile.name || profile.email).trim();
      const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase();
      label.textContent = name;
      account.href = "/sesion-correcta";
      account.classList.add("is-authenticated");
      account.setAttribute("aria-label", `Cuenta de ${name}`);
      const avatarUrl = String(profile.avatar_url || "");
      if (/^https:\/\//i.test(avatarUrl)) {
        const image = document.createElement("img");
        image.src = avatarUrl;
        image.alt = "";
        avatar.replaceChildren(image);
      } else {
        avatar.textContent = initials || "E";
      }
    };
    try {
      renderAccount(JSON.parse(sessionStorage.getItem(PROFILE_KEY) || "null"));
    } catch {
      resetAccount();
    }
    const requestProfile = token => fetch(`${window.location.origin}/v1/auth/me`, {
      credentials: "same-origin",
      cache: "no-store",
      headers: token
        ? { Accept: "application/json", Authorization: `Bearer ${token}` }
        : { Accept: "application/json" },
    });
    requestProfile("").then(async firstResponse => {
      const oldToken = sessionStorage.getItem(TOKEN_KEY) || "";
      const response = firstResponse.status === 401 && oldToken
        ? await requestProfile(oldToken)
        : firstResponse;
      if (response.status === 401) {
        sessionStorage.removeItem(PROFILE_KEY);
        sessionStorage.removeItem(TOKEN_KEY);
        resetAccount();
        return;
      }
      if (!response.ok) return;
      const payload = await response.json();
      if (payload.user) {
        sessionStorage.setItem(PROFILE_KEY, JSON.stringify(payload.user));
        renderAccount(payload.user);
      }
    }).catch(() => {
      // Keep the cached name visible when the network is temporarily unavailable.
    });
  }
})();

