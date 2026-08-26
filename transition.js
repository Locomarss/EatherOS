<<<<<<< HEAD
/* ========================================= */
/*        EATHER OS PAGE TRANSITIONS          */
/* ========================================= */


document.addEventListener("DOMContentLoaded", () => {


    const links = document.querySelectorAll("a");


    links.forEach(link => {


        link.addEventListener("click", function(e){


            const href = this.getAttribute("href");


            // Ignorar enlaces vacíos
            if(!href){
                return;
            }


            // Ignorar anclas internas
            if(href.startsWith("#")){
                return;
            }


            // Ignorar enlaces externos
            if(
                href.startsWith("http") ||
                href.startsWith("mailto:") ||
                href.startsWith("tel:")
            ){
                return;
            }



            e.preventDefault();



            document.body.classList.add("fade-out");



            setTimeout(()=>{


                window.location.href = href;


            },350);



        });


    });


});





/* ========================================= */
/*        RESTAURAR ANIMACIÓN AL ENTRAR       */
/* ========================================= */


window.addEventListener("pageshow", ()=>{


    document.body.classList.remove("fade-out");


});





/* ========================================= */
/*        CONTROL DE TRANSICIÓN SUAVE         */
/* ========================================= */


window.addEventListener("load", ()=>{


    document.body.classList.add("page-loaded");


});
=======
/* ========================================= */
/*        EATHER OS PAGE TRANSITIONS          */
/* ========================================= */


document.addEventListener("DOMContentLoaded", () => {


    const links = document.querySelectorAll("a");


    links.forEach(link => {


        link.addEventListener("click", function(e){


            const href = this.getAttribute("href");


            // Ignorar enlaces vacíos
            if(!href){
                return;
            }


            // Ignorar anclas internas
            if(href.startsWith("#")){
                return;
            }


            // Ignorar enlaces externos
            if(
                href.startsWith("http") ||
                href.startsWith("mailto:") ||
                href.startsWith("tel:")
            ){
                return;
            }



            e.preventDefault();



            document.body.classList.add("fade-out");



            setTimeout(()=>{


                window.location.href = href;


            },350);



        });


    });


});





/* ========================================= */
/*        RESTAURAR ANIMACIÓN AL ENTRAR       */
/* ========================================= */


window.addEventListener("pageshow", ()=>{


    document.body.classList.remove("fade-out");


});





/* ========================================= */
/*        CONTROL DE TRANSICIÓN SUAVE         */
/* ========================================= */


window.addEventListener("load", ()=>{


    document.body.classList.add("page-loaded");


});
>>>>>>> 828302a756b67d9a4c769523452d08a5f5a1246a
