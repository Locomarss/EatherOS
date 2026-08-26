<<<<<<< HEAD
window.addEventListener("scroll", () => {

    const header = document.querySelector("header");

    if (window.scrollY > 20) {

        header.style.background = "rgba(255,255,255,0.95)";
        header.style.backdropFilter = "blur(24px)";
        header.style.borderBottom = "1px solid rgba(0,0,0,0.08)";
        header.style.boxShadow = "0 6px 30px rgba(0,0,0,0.06)";

    } else {

        header.style.background = "rgba(255,255,255,0.82)";
        header.style.backdropFilter = "blur(20px)";
        header.style.borderBottom = "1px solid #ECECEC";
        header.style.boxShadow = "none";

    }

=======
window.addEventListener("scroll", () => {

    const header = document.querySelector("header");

    if (window.scrollY > 20) {

        header.style.background = "rgba(255,255,255,0.95)";
        header.style.backdropFilter = "blur(24px)";
        header.style.borderBottom = "1px solid rgba(0,0,0,0.08)";
        header.style.boxShadow = "0 6px 30px rgba(0,0,0,0.06)";

    } else {

        header.style.background = "rgba(255,255,255,0.82)";
        header.style.backdropFilter = "blur(20px)";
        header.style.borderBottom = "1px solid #ECECEC";
        header.style.boxShadow = "none";

    }

>>>>>>> 828302a756b67d9a4c769523452d08a5f5a1246a
});