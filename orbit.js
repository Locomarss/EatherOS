<<<<<<< HEAD
/* ==========================================
   EATHER OS - ORBIT
   Logo centrado en el borde derecho
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    const visualSection = document.querySelector(".visual-section");
    const orbitContainer = document.querySelector(".orbit-container");
    const centerLogo = document.querySelector(".center-logo");
    const orbit = document.querySelector(".orbit");

    if (
        !visualSection ||
        !orbitContainer ||
        !centerLogo ||
        !orbit
    ) {
        return;
    }


    /* ==========================================
       CONFIGURACIÓN
    ========================================== */

    const desktopQuery = window.matchMedia(
        "(min-width: 993px)"
    );

    const CONFIG = {

        /*
           Tamaño del logo de EATHER OS
        */

        logoSize: 430,

        /*
           Distancia de los logos
           respecto al centro
        */

        radius: 310,

        /*
           Tamaño de cada logo
           de aplicación
        */

        iconSize: 64,

        /*
           Tiempo de una vuelta completa
        */

        duration: 26000

    };


    /* ==========================================
       PREPARAR LOS ICONOS
    ========================================== */

    function prepareIcons() {

        const images = Array.from(
            orbit.querySelectorAll("img")
        );

        images.forEach((image) => {

            /*
               Si el logo todavía no tiene
               su contenedor .orbit-item,
               lo creamos automáticamente.
            */

            if (
                !image.parentElement.classList.contains(
                    "orbit-item"
                )
            ) {

                const item =
                    document.createElement("div");

                item.className = "orbit-item";

                image.parentNode.insertBefore(
                    item,
                    image
                );

                item.appendChild(image);

            }

        });

    }


    /* ==========================================
       MOSTRAR ANIMACIÓN
    ========================================== */

    function showOrbit() {

        visualSection.style.display = "block";

        /*
           La sección visual no debe afectar
           la posición del centro.
        */

        visualSection.style.position = "fixed";
        visualSection.style.top = "0";
        visualSection.style.right = "0";

        visualSection.style.width = "100vw";
        visualSection.style.height = "100vh";

        visualSection.style.pointerEvents = "none";
        visualSection.style.overflow = "visible";

        visualSection.style.zIndex = "1";


        /* ==========================================
           CENTRO EXACTAMENTE EN EL BORDE DERECHO

           right: 0
           top: 50%

           El punto central del sistema queda
           exactamente en el borde derecho.
        ========================================== */

        orbitContainer.style.position = "absolute";

        orbitContainer.style.top = "50%";
        orbitContainer.style.right = "0";

        orbitContainer.style.width = "0";
        orbitContainer.style.height = "0";

        orbitContainer.style.transform =
            "translateY(-50%)";

        orbitContainer.style.overflow = "visible";


        /* ==========================================
           LOGO CENTRAL
        ========================================== */

        centerLogo.style.position = "absolute";

        /*
           left: 0 significa que el centro
           de nuestro sistema está exactamente
           en el borde derecho.
        */

        centerLogo.style.left = "0";
        centerLogo.style.top = "0";

        centerLogo.style.width =
            `${CONFIG.logoSize}px`;

        centerLogo.style.height =
            `${CONFIG.logoSize}px`;

        /*
           El 50% del logo queda dentro
           y el otro 50% queda fuera.
        */

        centerLogo.style.transform =
            "translate(-50%, -50%)";

        centerLogo.style.display = "flex";

        centerLogo.style.alignItems = "center";
        centerLogo.style.justifyContent = "center";

        centerLogo.style.zIndex = "5";

        centerLogo.style.pointerEvents = "none";


        const mainLogo =
            centerLogo.querySelector("img");

        if (mainLogo) {

            mainLogo.style.width = "100%";
            mainLogo.style.height = "100%";

            mainLogo.style.objectFit = "contain";

            mainLogo.style.display = "block";

        }


        /* ==========================================
           ÓRBITA

           También tiene su centro exactamente
           en el borde derecho.
        ========================================== */

        orbit.style.position = "absolute";

        orbit.style.left = "0";
        orbit.style.top = "0";

        orbit.style.width = "0";
        orbit.style.height = "0";

        orbit.style.transformOrigin =
            "0 0";

        orbit.style.overflow = "visible";

        orbit.style.display = "block";

        orbit.style.zIndex = "10";

        orbit.style.animation =
            `eatherOrbitRotate ${CONFIG.duration}ms linear infinite`;


        /* ==========================================
           POSICIONAR ICONOS
        ========================================== */

        const icons = Array.from(
            orbit.querySelectorAll(".orbit-item")
        );

        const total = icons.length;


        icons.forEach((icon, index) => {

            /*
               Ángulo correspondiente
               para distribuirlos uniformemente.
            */

            const angle =
                (360 / total) * index;


            icon.style.position = "absolute";

            icon.style.left = "0";
            icon.style.top = "0";

            icon.style.width =
                `${CONFIG.iconSize}px`;

            icon.style.height =
                `${CONFIG.iconSize}px`;

            icon.style.margin = "0";

            icon.style.display = "flex";

            icon.style.alignItems = "center";
            icon.style.justifyContent = "center";

            /*
               Guardamos el ángulo para CSS.
            */

            icon.style.setProperty(
                "--orbit-angle",
                `${angle}deg`
            );

            icon.style.setProperty(
                "--orbit-radius",
                `${CONFIG.radius}px`
            );


            /*
               Posición alrededor
               del centro del borde derecho.
            */

            icon.style.transform =
                `
                rotate(var(--orbit-angle))
                translateY(calc(var(--orbit-radius) * -1))
                translate(-50%, -50%)
                `;


            const image =
                icon.querySelector("img");

            if (image) {

                image.style.width = "100%";
                image.style.height = "100%";

                image.style.objectFit = "contain";

                image.style.display = "block";

                /*
                   Contrarrestamos el giro
                   de la órbita.

                   Así el logo se mueve,
                   pero permanece derecho.
                */

                image.style.animation =
                    `eatherIconCounterRotate ${CONFIG.duration}ms linear infinite`;

            }

        });

    }


    /* ==========================================
       OCULTAR EN TABLETS Y TELÉFONOS
    ========================================== */

    function hideOrbit() {

        visualSection.style.display = "none";

    }


    /* ==========================================
       ACTUALIZAR
    ========================================== */

    function updateOrbit() {

        if (desktopQuery.matches) {

            showOrbit();

        } else {

            hideOrbit();

        }

    }


    /* ==========================================
       INICIAR
    ========================================== */

    prepareIcons();
    updateOrbit();


    /* ==========================================
       DETECTAR CAMBIO DE TAMAÑO
    ========================================== */

    desktopQuery.addEventListener(
        "change",
        updateOrbit
    );

=======
/* ==========================================
   EATHER OS - ORBIT
   Logo centrado en el borde derecho
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    const visualSection = document.querySelector(".visual-section");
    const orbitContainer = document.querySelector(".orbit-container");
    const centerLogo = document.querySelector(".center-logo");
    const orbit = document.querySelector(".orbit");

    if (
        !visualSection ||
        !orbitContainer ||
        !centerLogo ||
        !orbit
    ) {
        return;
    }


    /* ==========================================
       CONFIGURACIÓN
    ========================================== */

    const desktopQuery = window.matchMedia(
        "(min-width: 993px)"
    );

    const CONFIG = {

        /*
           Tamaño del logo de EATHER OS
        */

        logoSize: 430,

        /*
           Distancia de los logos
           respecto al centro
        */

        radius: 310,

        /*
           Tamaño de cada logo
           de aplicación
        */

        iconSize: 64,

        /*
           Tiempo de una vuelta completa
        */

        duration: 26000

    };


    /* ==========================================
       PREPARAR LOS ICONOS
    ========================================== */

    function prepareIcons() {

        const images = Array.from(
            orbit.querySelectorAll("img")
        );

        images.forEach((image) => {

            /*
               Si el logo todavía no tiene
               su contenedor .orbit-item,
               lo creamos automáticamente.
            */

            if (
                !image.parentElement.classList.contains(
                    "orbit-item"
                )
            ) {

                const item =
                    document.createElement("div");

                item.className = "orbit-item";

                image.parentNode.insertBefore(
                    item,
                    image
                );

                item.appendChild(image);

            }

        });

    }


    /* ==========================================
       MOSTRAR ANIMACIÓN
    ========================================== */

    function showOrbit() {

        visualSection.style.display = "block";

        /*
           La sección visual no debe afectar
           la posición del centro.
        */

        visualSection.style.position = "fixed";
        visualSection.style.top = "0";
        visualSection.style.right = "0";

        visualSection.style.width = "100vw";
        visualSection.style.height = "100vh";

        visualSection.style.pointerEvents = "none";
        visualSection.style.overflow = "visible";

        visualSection.style.zIndex = "1";


        /* ==========================================
           CENTRO EXACTAMENTE EN EL BORDE DERECHO

           right: 0
           top: 50%

           El punto central del sistema queda
           exactamente en el borde derecho.
        ========================================== */

        orbitContainer.style.position = "absolute";

        orbitContainer.style.top = "50%";
        orbitContainer.style.right = "0";

        orbitContainer.style.width = "0";
        orbitContainer.style.height = "0";

        orbitContainer.style.transform =
            "translateY(-50%)";

        orbitContainer.style.overflow = "visible";


        /* ==========================================
           LOGO CENTRAL
        ========================================== */

        centerLogo.style.position = "absolute";

        /*
           left: 0 significa que el centro
           de nuestro sistema está exactamente
           en el borde derecho.
        */

        centerLogo.style.left = "0";
        centerLogo.style.top = "0";

        centerLogo.style.width =
            `${CONFIG.logoSize}px`;

        centerLogo.style.height =
            `${CONFIG.logoSize}px`;

        /*
           El 50% del logo queda dentro
           y el otro 50% queda fuera.
        */

        centerLogo.style.transform =
            "translate(-50%, -50%)";

        centerLogo.style.display = "flex";

        centerLogo.style.alignItems = "center";
        centerLogo.style.justifyContent = "center";

        centerLogo.style.zIndex = "5";

        centerLogo.style.pointerEvents = "none";


        const mainLogo =
            centerLogo.querySelector("img");

        if (mainLogo) {

            mainLogo.style.width = "100%";
            mainLogo.style.height = "100%";

            mainLogo.style.objectFit = "contain";

            mainLogo.style.display = "block";

        }


        /* ==========================================
           ÓRBITA

           También tiene su centro exactamente
           en el borde derecho.
        ========================================== */

        orbit.style.position = "absolute";

        orbit.style.left = "0";
        orbit.style.top = "0";

        orbit.style.width = "0";
        orbit.style.height = "0";

        orbit.style.transformOrigin =
            "0 0";

        orbit.style.overflow = "visible";

        orbit.style.display = "block";

        orbit.style.zIndex = "10";

        orbit.style.animation =
            `eatherOrbitRotate ${CONFIG.duration}ms linear infinite`;


        /* ==========================================
           POSICIONAR ICONOS
        ========================================== */

        const icons = Array.from(
            orbit.querySelectorAll(".orbit-item")
        );

        const total = icons.length;


        icons.forEach((icon, index) => {

            /*
               Ángulo correspondiente
               para distribuirlos uniformemente.
            */

            const angle =
                (360 / total) * index;


            icon.style.position = "absolute";

            icon.style.left = "0";
            icon.style.top = "0";

            icon.style.width =
                `${CONFIG.iconSize}px`;

            icon.style.height =
                `${CONFIG.iconSize}px`;

            icon.style.margin = "0";

            icon.style.display = "flex";

            icon.style.alignItems = "center";
            icon.style.justifyContent = "center";

            /*
               Guardamos el ángulo para CSS.
            */

            icon.style.setProperty(
                "--orbit-angle",
                `${angle}deg`
            );

            icon.style.setProperty(
                "--orbit-radius",
                `${CONFIG.radius}px`
            );


            /*
               Posición alrededor
               del centro del borde derecho.
            */

            icon.style.transform =
                `
                rotate(var(--orbit-angle))
                translateY(calc(var(--orbit-radius) * -1))
                translate(-50%, -50%)
                `;


            const image =
                icon.querySelector("img");

            if (image) {

                image.style.width = "100%";
                image.style.height = "100%";

                image.style.objectFit = "contain";

                image.style.display = "block";

                /*
                   Contrarrestamos el giro
                   de la órbita.

                   Así el logo se mueve,
                   pero permanece derecho.
                */

                image.style.animation =
                    `eatherIconCounterRotate ${CONFIG.duration}ms linear infinite`;

            }

        });

    }


    /* ==========================================
       OCULTAR EN TABLETS Y TELÉFONOS
    ========================================== */

    function hideOrbit() {

        visualSection.style.display = "none";

    }


    /* ==========================================
       ACTUALIZAR
    ========================================== */

    function updateOrbit() {

        if (desktopQuery.matches) {

            showOrbit();

        } else {

            hideOrbit();

        }

    }


    /* ==========================================
       INICIAR
    ========================================== */

    prepareIcons();
    updateOrbit();


    /* ==========================================
       DETECTAR CAMBIO DE TAMAÑO
    ========================================== */

    desktopQuery.addEventListener(
        "change",
        updateOrbit
    );

>>>>>>> 828302a756b67d9a4c769523452d08a5f5a1246a
});