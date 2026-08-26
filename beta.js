document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("betaForm");

    form.addEventListener("submit", function (e) {

        e.preventDefault();

        emailjs.sendForm(
            "TU_SERVICE_ID",
            "TU_TEMPLATE_ID",
            form
        ).then(() => {

            Swal.fire({
                icon: "success",
                title: "Formulario enviado",
                text: "Te has unido correctamente a la lista de espera de EATHER OS.",
                confirmButtonColor: "#302851"
            });

            form.reset();

        }).catch(() => {

            Swal.fire({
                icon: "error",
                title: "Error",
                text: "No se pudo enviar el formulario.",
                confirmButtonColor: "#302851"
            });

        });

    });

});