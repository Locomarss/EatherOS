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
    try {
      const profile = JSON.parse(sessionStorage.getItem("eather.signed-in-profile") || "null");
      if (profile && (profile.name || profile.email)) {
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
      }
    } catch {
      // An unreadable browser profile keeps the sign-in link visible.
    }
  }
})();

