/* ==========================================
   EATHER OS - BETA ANIMATION
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    const panel = document.querySelector(".login-card");

    if (!panel) return;

    panel.style.opacity = "0";
    panel.style.transform = "translateY(30px)";

    requestAnimationFrame(() => {

        panel.style.transition =
            "opacity 0.6s ease, transform 0.6s ease";

        panel.style.opacity = "1";
        panel.style.transform = "translateY(0)";

    });

});
/* ==========================================
   EATHER OS - BETA ANIMATION
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    const panel = document.querySelector(".login-card");

    if (!panel) return;

    panel.style.opacity = "0";
    panel.style.transform = "translateY(30px)";

    requestAnimationFrame(() => {

        panel.style.transition =
            "opacity 0.6s ease, transform 0.6s ease";

        panel.style.opacity = "1";
        panel.style.transform = "translateY(0)";

    });

});
