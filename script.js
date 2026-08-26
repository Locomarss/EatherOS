<<<<<<< HEAD
console.log("EATHER OS Loaded");


/* ========================================= */
/*        SCROLL SUAVE ENTRE SECCIONES        */
/* ========================================= */

document.querySelectorAll('a[href^="#"]').forEach(anchor => {

    anchor.addEventListener("click", function(e){

        const target = this.getAttribute("href");


        if(target === "#" || !target){
            return;
        }


        const section = document.querySelector(target);


        if(section){

            e.preventDefault();


            section.scrollIntoView({

                behavior:"smooth",

                block:"start"

            });

        }

    });

});



/* ========================================= */
/*        BOTONES BETA                       */
/* ========================================= */


const betaButtons = document.querySelectorAll(
    ".primary, .BotonBeta, header button"
);


betaButtons.forEach(button => {


    button.addEventListener("click",()=>{


        console.log("Usuario interesado en la Beta");


        // Aquí puedes conectar después
        // formulario, modal o página de registro


    });


});



/* ========================================= */
/*        DETECTAR CAMBIO DE TAMAÑO          */
/* ========================================= */


function checkMobile(){

    if(window.innerWidth <= 768){

        document.body.classList.add("mobile");

    }else{

        document.body.classList.remove("mobile");

    }

}


window.addEventListener(
    "resize",
    checkMobile
);


checkMobile();



/* ========================================= */
/*        PAUSAR SLIDER CUANDO NO SE VE      */
/* ========================================= */


const slider = document.querySelector(".slider-track");


if(slider){


    const observer = new IntersectionObserver((entries)=>{


        entries.forEach(entry=>{


            if(entry.isIntersecting){


                slider.style.animationPlayState="running";


            }else{


                slider.style.animationPlayState="paused";


            }


        });


    });


    observer.observe(slider);


}
=======
console.log("EATHER OS Loaded");


/* ========================================= */
/*        SCROLL SUAVE ENTRE SECCIONES        */
/* ========================================= */

document.querySelectorAll('a[href^="#"]').forEach(anchor => {

    anchor.addEventListener("click", function(e){

        const target = this.getAttribute("href");


        if(target === "#" || !target){
            return;
        }


        const section = document.querySelector(target);


        if(section){

            e.preventDefault();


            section.scrollIntoView({

                behavior:"smooth",

                block:"start"

            });

        }

    });

});



/* ========================================= */
/*        BOTONES BETA                       */
/* ========================================= */


const betaButtons = document.querySelectorAll(
    ".primary, .BotonBeta, header button"
);


betaButtons.forEach(button => {


    button.addEventListener("click",()=>{


        console.log("Usuario interesado en la Beta");


        // Aquí puedes conectar después
        // formulario, modal o página de registro


    });


});



/* ========================================= */
/*        DETECTAR CAMBIO DE TAMAÑO          */
/* ========================================= */


function checkMobile(){

    if(window.innerWidth <= 768){

        document.body.classList.add("mobile");

    }else{

        document.body.classList.remove("mobile");

    }

}


window.addEventListener(
    "resize",
    checkMobile
);


checkMobile();



/* ========================================= */
/*        PAUSAR SLIDER CUANDO NO SE VE      */
/* ========================================= */


const slider = document.querySelector(".slider-track");


if(slider){


    const observer = new IntersectionObserver((entries)=>{


        entries.forEach(entry=>{


            if(entry.isIntersecting){


                slider.style.animationPlayState="running";


            }else{


                slider.style.animationPlayState="paused";


            }


        });


    });


    observer.observe(slider);


}
>>>>>>> 828302a756b67d9a4c769523452d08a5f5a1246a
