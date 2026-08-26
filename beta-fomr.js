<<<<<<< HEAD
/* ========================================= */
/*             EATHER OS BETA FORM           */
/* ========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("betaForm");

    if (!form) return;

    form.addEventListener("submit", function (e) {

        e.preventDefault();

        const submitButton = form.querySelector("button[type='submit']");

        submitButton.disabled = true;
        submitButton.textContent = "Enviando...";

        emailjs.sendForm(
            EMAILJS_CONFIG.serviceID,
            EMAILJS_CONFIG.templateID,
            form
        )

        .then(() => {

            alert("Formulario enviado");

            form.reset();

        })

        .catch((error) => {

            console.error(error);

            alert("Ocurrió un error al enviar el formulario.");

        })

        .finally(() => {

            submitButton.disabled = false;
            submitButton.textContent = "Unirme a la versión beta";

        });

    });

=======
/* ========================================= */
/*             EATHER OS BETA FORM           */
/* ========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("betaForm");

    if (!form) return;

    form.addEventListener("submit", function (e) {

        e.preventDefault();

        const submitButton = form.querySelector("button[type='submit']");

        submitButton.disabled = true;
        submitButton.textContent = "Enviando...";

        emailjs.sendForm(
            EMAILJS_CONFIG.serviceID,
            EMAILJS_CONFIG.templateID,
            form
        )

        .then(() => {

            alert("Formulario enviado");

            form.reset();

        })

        .catch((error) => {

            console.error(error);

            alert("Ocurrió un error al enviar el formulario.");

        })

        .finally(() => {

            submitButton.disabled = false;
            submitButton.textContent = "Unirme a la versión beta";

        });

    });

>>>>>>> 828302a756b67d9a4c769523452d08a5f5a1246a
});