(() => {
  const versionNode = document.querySelector("#release-version");
  const summaryNode = document.querySelector("#release-summary");
  const featuresNode = document.querySelector("#release-features");
  const statusNode = document.querySelector("#download-status");
  const releaseState = document.querySelector("#release-state");
  const button = document.querySelector("#download-button");
  button.addEventListener("click", event => {
    if (button.getAttribute("aria-disabled") === "true") event.preventDefault();
  });
  const isReleaseUrl = value => {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && ["github.com", "www.github.com"].includes(url.hostname) && url.pathname.includes("/releases/");
    } catch {
      return false;
    }
  };

  fetch("updates.json", { cache: "no-store", headers: { Accept: "application/json" } })
    .then(response => {
      if (!response.ok) throw new Error("No se pudo leer la información de versión");
      return response.json();
    })
    .then(release => {
      if (typeof release.version === "string") versionNode.textContent = release.version;
      if (typeof release.summary === "string" && release.summary.trim()) summaryNode.textContent = release.summary;
      if (Array.isArray(release.features)) {
        featuresNode.replaceChildren();
        release.features.slice(0, 5).forEach(feature => {
          if (!feature || typeof feature.title !== "string") return;
          const item = document.createElement("li");
          item.textContent = feature.description ? feature.title + " — " + feature.description : feature.title;
          featuresNode.append(item);
        });
      }
      if (isReleaseUrl(release.installer_url)) {
        button.href = release.installer_url;
        button.target = "_blank";
        button.rel = "noopener noreferrer";
        button.removeAttribute("aria-disabled");
        button.textContent = "Descargar para Windows ↗";
        releaseState.textContent = "Descarga disponible";
        statusNode.dataset.ready = "true";
        statusNode.textContent = "El instalador está publicado. Descárgalo desde la página oficial de versiones.";
      } else {
        releaseState.textContent = "Publicación pendiente";
        statusNode.dataset.ready = "false";
        statusNode.textContent = "La página y las notas de versión ya están listas. Falta publicar el instalador en una ubicación pública para habilitar la descarga.";
      }
    })
    .catch(() => {
      releaseState.textContent = "Estado no disponible";
      statusNode.dataset.ready = "false";
      statusNode.textContent = "No se pudo consultar la versión ahora. Vuelve a intentarlo en unos momentos.";
    });
})();
