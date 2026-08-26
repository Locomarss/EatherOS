<<<<<<< HEAD

/* =========================================================
   EATHER OS — INFO PAGE
   info.js
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       ELEMENTOS
    ====================================================== */

    const header = document.getElementById("siteHeader");
    const mobileMenuButton = document.getElementById("mobileMenuButton");
    const mobileMenu = document.getElementById("mobileMenu");

    const revealElements = document.querySelectorAll(".reveal");
    const faqItems = document.querySelectorAll(".faq-item");

    const navLinks = document.querySelectorAll(
        'a[href^="#"]:not([href="#"])'
    );


    /* =====================================================
       REVEAL — ANIMACIONES AL HACER SCROLL
    ====================================================== */

    if ("IntersectionObserver" in window) {

        const revealObserver = new IntersectionObserver(
            (entries, observer) => {

                entries.forEach((entry) => {

                    if (!entry.isIntersecting) {
                        return;
                    }

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);

                });

            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -50px 0px"
            }
        );


        revealElements.forEach((element) => {
            revealObserver.observe(element);
        });

    } else {

        revealElements.forEach((element) => {
            element.classList.add("visible");
        });

    }


    /* =====================================================
       HEADER — SCROLL
    ====================================================== */

    let lastScrollY = window.scrollY;
    let ticking = false;


    const updateHeader = () => {

        const currentScrollY = window.scrollY;

        if (!header) {
            return;
        }


        /* Header compacto */

        if (currentScrollY > 30) {

            header.classList.add("scrolled");

        } else {

            header.classList.remove("scrolled");

        }


        /* Ocultar header al bajar */

        if (
            currentScrollY > lastScrollY &&
            currentScrollY > 180 &&
            !mobileMenu?.classList.contains("active")
        ) {

            header.style.transform = "translateY(-120%)";

        } else {

            header.style.transform = "translateY(0)";

        }


        lastScrollY = currentScrollY;

        ticking = false;

    };


    window.addEventListener(
        "scroll",
        () => {

            if (!ticking) {

                window.requestAnimationFrame(updateHeader);

                ticking = true;

            }

        },
        {
            passive: true
        }
    );


    /* =====================================================
       MENÚ MÓVIL
    ====================================================== */

    const closeMobileMenu = () => {

        if (!mobileMenuButton || !mobileMenu) {
            return;
        }

        mobileMenuButton.classList.remove("active");

        mobileMenu.classList.remove("active");

        mobileMenuButton.setAttribute(
            "aria-expanded",
            "false"
        );

        document.body.classList.remove("menu-open");

    };


    const openMobileMenu = () => {

        if (!mobileMenuButton || !mobileMenu) {
            return;
        }

        mobileMenuButton.classList.add("active");

        mobileMenu.classList.add("active");

        mobileMenuButton.setAttribute(
            "aria-expanded",
            "true"
        );

        document.body.classList.add("menu-open");

    };


    if (mobileMenuButton) {

        mobileMenuButton.addEventListener(
            "click",
            () => {

                const isOpen =
                    mobileMenuButton.classList.contains("active");


                if (isOpen) {

                    closeMobileMenu();

                } else {

                    openMobileMenu();

                }

            }
        );

    }


    /* Cerrar menú al pulsar un enlace */

    if (mobileMenu) {

        mobileMenu
            .querySelectorAll("a")
            .forEach((link) => {

                link.addEventListener(
                    "click",
                    () => {

                        closeMobileMenu();

                    }
                );

            });

    }


    /* Cerrar menú al pulsar ESC */

    document.addEventListener(
        "keydown",
        (event) => {

            if (event.key === "Escape") {

                closeMobileMenu();

            }

        }
    );


    /* =====================================================
       NAVEGACIÓN SUAVE
    ====================================================== */

    navLinks.forEach((link) => {

        link.addEventListener(
            "click",
            (event) => {

                const targetId =
                    link.getAttribute("href");


                if (!targetId || targetId === "#") {
                    return;
                }


                const target =
                    document.querySelector(targetId);


                if (!target) {
                    return;
                }


                event.preventDefault();


                const headerHeight =
                    header?.offsetHeight || 0;


                const targetPosition =
                    target.getBoundingClientRect().top +
                    window.scrollY -
                    headerHeight -
                    15;


                window.scrollTo({
                    top: targetPosition,
                    behavior: "smooth"
                });


                closeMobileMenu();

            }
        );

    });


    /* =====================================================
       FAQ
    ====================================================== */

    faqItems.forEach((item) => {

        const question =
            item.querySelector(".faq-question");


        if (!question) {
            return;
        }


        question.addEventListener(
            "click",
            () => {

                const isActive =
                    item.classList.contains("active");


                /* Cerrar las demás */

                faqItems.forEach((otherItem) => {

                    if (otherItem !== item) {

                        otherItem.classList.remove("active");

                    }

                });


                /* Alternar actual */

                if (isActive) {

                    item.classList.remove("active");

                } else {

                    item.classList.add("active");

                }

            }
        );

    });


    /* =====================================================
       CONFIRMACIÓN — DEMOSTRACIÓN VISUAL
    ====================================================== */

    const cancelButton =
        document.querySelector(".cancel-action");

    const confirmButton =
        document.querySelector(".confirm-action");

    const confirmationCard =
        document.querySelector(".confirmation-card");


    if (cancelButton && confirmationCard) {

        cancelButton.addEventListener(
            "click",
            () => {

                const title =
                    confirmationCard.querySelector(
                        ".confirmation-title"
                    );

                const description =
                    confirmationCard.querySelector(
                        ".confirmation-description"
                    );

                if (title) {
                    title.textContent = "Acción cancelada";
                }

                if (description) {
                    description.textContent =
                        "La operación no se ha ejecutado.";
                }

                cancelButton.textContent = "Cancelado";

                cancelButton.disabled = true;

                if (confirmButton) {
                    confirmButton.disabled = true;
                    confirmButton.style.opacity = "0.35";
                }

            }
        );

    }


    if (confirmButton && confirmationCard) {

        confirmButton.addEventListener(
            "click",
            () => {

                const title =
                    confirmationCard.querySelector(
                        ".confirmation-title"
                    );

                const description =
                    confirmationCard.querySelector(
                        ".confirmation-description"
                    );


                if (title) {
                    title.textContent = "Acción confirmada";
                }

                if (description) {
                    description.textContent =
                        "La operación ha sido aprobada por el usuario.";
                }

                confirmButton.textContent = "Confirmado";

                confirmButton.disabled = true;

                if (cancelButton) {
                    cancelButton.disabled = true;
                    cancelButton.style.opacity = "0.35";
                }

            }
        );

    }


    /* =====================================================
       PARALLAX SUAVE DEL HERO
    ====================================================== */

    const heroVisual =
        document.querySelector(".hero-visual");

    const orbitalSystem =
        document.querySelector(".orbital-system");


    if (
        heroVisual &&
        orbitalSystem &&
        window.matchMedia("(prefers-reduced-motion: no-preference)").matches
    ) {

        let heroTicking = false;


        const updateHeroParallax = () => {

            const scrollY = window.scrollY;

            const heroHeight =
                document.querySelector(".info-hero")?.offsetHeight || 1;


            if (scrollY <= heroHeight) {

                const progress =
                    Math.min(scrollY / heroHeight, 1);


                orbitalSystem.style.transform =
                    `translateY(${progress * 45}px) scale(${1 - progress * 0.08})`;

                heroVisual.style.opacity =
                    `${1 - progress * 0.65}`;

            }


            heroTicking = false;

        };


        window.addEventListener(
            "scroll",
            () => {

                if (!heroTicking) {

                    window.requestAnimationFrame(
                        updateHeroParallax
                    );

                    heroTicking = true;

                }

            },
            {
                passive: true
            }
        );

    }


    /* =====================================================
       HOVER MAGNÉTICO PARA BOTONES
    ====================================================== */

    const magneticButtons =
        document.querySelectorAll(
            ".primary-button, .secondary-button, .nav-beta"
        );


    magneticButtons.forEach((button) => {

        button.addEventListener(
            "mousemove",
            (event) => {

                if (
                    window.matchMedia(
                        "(prefers-reduced-motion: reduce)"
                    ).matches
                ) {
                    return;
                }


                const rect =
                    button.getBoundingClientRect();


                const x =
                    event.clientX -
                    rect.left -
                    rect.width / 2;


                const y =
                    event.clientY -
                    rect.top -
                    rect.height / 2;


                button.style.transform =
                    `translate(${x * 0.08}px, ${y * 0.08}px)`;

            }
        );


        button.addEventListener(
            "mouseleave",
            () => {

                button.style.transform = "";

            }
        );

    });


    /* =====================================================
       DETECTAR SECCIÓN ACTIVA
    ====================================================== */

    const sections =
        document.querySelectorAll(
            "main section[id]"
        );


    const internalLinks =
        document.querySelectorAll(
            '.nav-links a[href^="#"]'
        );


    if (
        sections.length &&
        internalLinks.length &&
        "IntersectionObserver" in window
    ) {

        const sectionObserver =
            new IntersectionObserver(
                (entries) => {

                    entries.forEach((entry) => {

                        if (!entry.isIntersecting) {
                            return;
                        }


                        const id =
                            entry.target.getAttribute("id");


                        internalLinks.forEach((link) => {

                            link.classList.remove("active");

                        });


                        const activeLink =
                            document.querySelector(
                                `.nav-links a[href="#${id}"]`
                            );


                        if (activeLink) {

                            activeLink.classList.add("active");

                        }

                    });

                },
                {
                    threshold: 0.35
                }
            );


        sections.forEach((section) => {

            sectionObserver.observe(section);

        });

    }


    /* =====================================================
       FADE-IN INICIAL
    ====================================================== */

    window.requestAnimationFrame(() => {

        document.body.classList.add("page-loaded");

    });


    /* =====================================================
       PREVENIR TRANSFORM EN BOTONES AL HACER TAB
    ====================================================== */

    document.addEventListener(
        "keydown",
        (event) => {

            if (event.key !== "Tab") {
                return;
            }

            document.body.classList.add("keyboard-navigation");

        }
    );


    /* =====================================================
       LOG
    ====================================================== */

    console.log(
        "%cEATHER OS",
        "font-size: 20px; font-weight: 700;"
    );

    console.log(
        "%cInformation page initialized.",
        "font-size: 12px;"
    );

});

=======

/* =========================================================
   EATHER OS — INFO PAGE
   info.js
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       ELEMENTOS
    ====================================================== */

    const header = document.getElementById("siteHeader");
    const mobileMenuButton = document.getElementById("mobileMenuButton");
    const mobileMenu = document.getElementById("mobileMenu");

    const revealElements = document.querySelectorAll(".reveal");
    const faqItems = document.querySelectorAll(".faq-item");

    const navLinks = document.querySelectorAll(
        'a[href^="#"]:not([href="#"])'
    );


    /* =====================================================
       REVEAL — ANIMACIONES AL HACER SCROLL
    ====================================================== */

    if ("IntersectionObserver" in window) {

        const revealObserver = new IntersectionObserver(
            (entries, observer) => {

                entries.forEach((entry) => {

                    if (!entry.isIntersecting) {
                        return;
                    }

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);

                });

            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -50px 0px"
            }
        );


        revealElements.forEach((element) => {
            revealObserver.observe(element);
        });

    } else {

        revealElements.forEach((element) => {
            element.classList.add("visible");
        });

    }


    /* =====================================================
       HEADER — SCROLL
    ====================================================== */

    let lastScrollY = window.scrollY;
    let ticking = false;


    const updateHeader = () => {

        const currentScrollY = window.scrollY;

        if (!header) {
            return;
        }


        /* Header compacto */

        if (currentScrollY > 30) {

            header.classList.add("scrolled");

        } else {

            header.classList.remove("scrolled");

        }


        /* Ocultar header al bajar */

        if (
            currentScrollY > lastScrollY &&
            currentScrollY > 180 &&
            !mobileMenu?.classList.contains("active")
        ) {

            header.style.transform = "translateY(-120%)";

        } else {

            header.style.transform = "translateY(0)";

        }


        lastScrollY = currentScrollY;

        ticking = false;

    };


    window.addEventListener(
        "scroll",
        () => {

            if (!ticking) {

                window.requestAnimationFrame(updateHeader);

                ticking = true;

            }

        },
        {
            passive: true
        }
    );


    /* =====================================================
       MENÚ MÓVIL
    ====================================================== */

    const closeMobileMenu = () => {

        if (!mobileMenuButton || !mobileMenu) {
            return;
        }

        mobileMenuButton.classList.remove("active");

        mobileMenu.classList.remove("active");

        mobileMenuButton.setAttribute(
            "aria-expanded",
            "false"
        );

        document.body.classList.remove("menu-open");

    };


    const openMobileMenu = () => {

        if (!mobileMenuButton || !mobileMenu) {
            return;
        }

        mobileMenuButton.classList.add("active");

        mobileMenu.classList.add("active");

        mobileMenuButton.setAttribute(
            "aria-expanded",
            "true"
        );

        document.body.classList.add("menu-open");

    };


    if (mobileMenuButton) {

        mobileMenuButton.addEventListener(
            "click",
            () => {

                const isOpen =
                    mobileMenuButton.classList.contains("active");


                if (isOpen) {

                    closeMobileMenu();

                } else {

                    openMobileMenu();

                }

            }
        );

    }


    /* Cerrar menú al pulsar un enlace */

    if (mobileMenu) {

        mobileMenu
            .querySelectorAll("a")
            .forEach((link) => {

                link.addEventListener(
                    "click",
                    () => {

                        closeMobileMenu();

                    }
                );

            });

    }


    /* Cerrar menú al pulsar ESC */

    document.addEventListener(
        "keydown",
        (event) => {

            if (event.key === "Escape") {

                closeMobileMenu();

            }

        }
    );


    /* =====================================================
       NAVEGACIÓN SUAVE
    ====================================================== */

    navLinks.forEach((link) => {

        link.addEventListener(
            "click",
            (event) => {

                const targetId =
                    link.getAttribute("href");


                if (!targetId || targetId === "#") {
                    return;
                }


                const target =
                    document.querySelector(targetId);


                if (!target) {
                    return;
                }


                event.preventDefault();


                const headerHeight =
                    header?.offsetHeight || 0;


                const targetPosition =
                    target.getBoundingClientRect().top +
                    window.scrollY -
                    headerHeight -
                    15;


                window.scrollTo({
                    top: targetPosition,
                    behavior: "smooth"
                });


                closeMobileMenu();

            }
        );

    });


    /* =====================================================
       FAQ
    ====================================================== */

    faqItems.forEach((item) => {

        const question =
            item.querySelector(".faq-question");


        if (!question) {
            return;
        }


        question.addEventListener(
            "click",
            () => {

                const isActive =
                    item.classList.contains("active");


                /* Cerrar las demás */

                faqItems.forEach((otherItem) => {

                    if (otherItem !== item) {

                        otherItem.classList.remove("active");

                    }

                });


                /* Alternar actual */

                if (isActive) {

                    item.classList.remove("active");

                } else {

                    item.classList.add("active");

                }

            }
        );

    });


    /* =====================================================
       CONFIRMACIÓN — DEMOSTRACIÓN VISUAL
    ====================================================== */

    const cancelButton =
        document.querySelector(".cancel-action");

    const confirmButton =
        document.querySelector(".confirm-action");

    const confirmationCard =
        document.querySelector(".confirmation-card");


    if (cancelButton && confirmationCard) {

        cancelButton.addEventListener(
            "click",
            () => {

                const title =
                    confirmationCard.querySelector(
                        ".confirmation-title"
                    );

                const description =
                    confirmationCard.querySelector(
                        ".confirmation-description"
                    );

                if (title) {
                    title.textContent = "Acción cancelada";
                }

                if (description) {
                    description.textContent =
                        "La operación no se ha ejecutado.";
                }

                cancelButton.textContent = "Cancelado";

                cancelButton.disabled = true;

                if (confirmButton) {
                    confirmButton.disabled = true;
                    confirmButton.style.opacity = "0.35";
                }

            }
        );

    }


    if (confirmButton && confirmationCard) {

        confirmButton.addEventListener(
            "click",
            () => {

                const title =
                    confirmationCard.querySelector(
                        ".confirmation-title"
                    );

                const description =
                    confirmationCard.querySelector(
                        ".confirmation-description"
                    );


                if (title) {
                    title.textContent = "Acción confirmada";
                }

                if (description) {
                    description.textContent =
                        "La operación ha sido aprobada por el usuario.";
                }

                confirmButton.textContent = "Confirmado";

                confirmButton.disabled = true;

                if (cancelButton) {
                    cancelButton.disabled = true;
                    cancelButton.style.opacity = "0.35";
                }

            }
        );

    }


    /* =====================================================
       PARALLAX SUAVE DEL HERO
    ====================================================== */

    const heroVisual =
        document.querySelector(".hero-visual");

    const orbitalSystem =
        document.querySelector(".orbital-system");


    if (
        heroVisual &&
        orbitalSystem &&
        window.matchMedia("(prefers-reduced-motion: no-preference)").matches
    ) {

        let heroTicking = false;


        const updateHeroParallax = () => {

            const scrollY = window.scrollY;

            const heroHeight =
                document.querySelector(".info-hero")?.offsetHeight || 1;


            if (scrollY <= heroHeight) {

                const progress =
                    Math.min(scrollY / heroHeight, 1);


                orbitalSystem.style.transform =
                    `translateY(${progress * 45}px) scale(${1 - progress * 0.08})`;

                heroVisual.style.opacity =
                    `${1 - progress * 0.65}`;

            }


            heroTicking = false;

        };


        window.addEventListener(
            "scroll",
            () => {

                if (!heroTicking) {

                    window.requestAnimationFrame(
                        updateHeroParallax
                    );

                    heroTicking = true;

                }

            },
            {
                passive: true
            }
        );

    }


    /* =====================================================
       HOVER MAGNÉTICO PARA BOTONES
    ====================================================== */

    const magneticButtons =
        document.querySelectorAll(
            ".primary-button, .secondary-button, .nav-beta"
        );


    magneticButtons.forEach((button) => {

        button.addEventListener(
            "mousemove",
            (event) => {

                if (
                    window.matchMedia(
                        "(prefers-reduced-motion: reduce)"
                    ).matches
                ) {
                    return;
                }


                const rect =
                    button.getBoundingClientRect();


                const x =
                    event.clientX -
                    rect.left -
                    rect.width / 2;


                const y =
                    event.clientY -
                    rect.top -
                    rect.height / 2;


                button.style.transform =
                    `translate(${x * 0.08}px, ${y * 0.08}px)`;

            }
        );


        button.addEventListener(
            "mouseleave",
            () => {

                button.style.transform = "";

            }
        );

    });


    /* =====================================================
       DETECTAR SECCIÓN ACTIVA
    ====================================================== */

    const sections =
        document.querySelectorAll(
            "main section[id]"
        );


    const internalLinks =
        document.querySelectorAll(
            '.nav-links a[href^="#"]'
        );


    if (
        sections.length &&
        internalLinks.length &&
        "IntersectionObserver" in window
    ) {

        const sectionObserver =
            new IntersectionObserver(
                (entries) => {

                    entries.forEach((entry) => {

                        if (!entry.isIntersecting) {
                            return;
                        }


                        const id =
                            entry.target.getAttribute("id");


                        internalLinks.forEach((link) => {

                            link.classList.remove("active");

                        });


                        const activeLink =
                            document.querySelector(
                                `.nav-links a[href="#${id}"]`
                            );


                        if (activeLink) {

                            activeLink.classList.add("active");

                        }

                    });

                },
                {
                    threshold: 0.35
                }
            );


        sections.forEach((section) => {

            sectionObserver.observe(section);

        });

    }


    /* =====================================================
       FADE-IN INICIAL
    ====================================================== */

    window.requestAnimationFrame(() => {

        document.body.classList.add("page-loaded");

    });


    /* =====================================================
       PREVENIR TRANSFORM EN BOTONES AL HACER TAB
    ====================================================== */

    document.addEventListener(
        "keydown",
        (event) => {

            if (event.key !== "Tab") {
                return;
            }

            document.body.classList.add("keyboard-navigation");

        }
    );


    /* =====================================================
       LOG
    ====================================================== */

    console.log(
        "%cEATHER OS",
        "font-size: 20px; font-weight: 700;"
    );

    console.log(
        "%cInformation page initialized.",
        "font-size: 12px;"
    );

});

>>>>>>> 828302a756b67d9a4c769523452d08a5f5a1246a
