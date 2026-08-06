/* ================================================= */
/*              EATHER OS ANIMATIONS                 */
/* ================================================= */


document.addEventListener("DOMContentLoaded", () => {


    /*
        ELEMENTOS QUE APARECEN
        AL ENTRAR EN PANTALLA
    */

    const animatedElements = document.querySelectorAll(
        ".hero-left, .hero-right, .card, .product-preview, .apps-title, .BotonBeta"
    );


    const observer = new IntersectionObserver((entries)=>{


        entries.forEach(entry=>{


            if(entry.isIntersecting){


                entry.target.classList.add("show");


                observer.unobserve(entry.target);


            }


        });


    },{


        threshold:0.15


    });



    animatedElements.forEach(element=>{


        element.classList.add("hidden");


        observer.observe(element);


    });



});





/* ================================================= */
/*              SLIDER MOBILE TOUCH                  */
/* ================================================= */


document.addEventListener("DOMContentLoaded",()=>{


    const slider = document.querySelector(".apps-slider");

    const track = document.querySelector(".slider-track");



    if(!slider || !track) return;



    slider.addEventListener("touchstart",()=>{


        track.style.animationPlayState="paused";


    },{


        passive:true


    });



    slider.addEventListener("touchend",()=>{


        track.style.animationPlayState="running";


    },{


        passive:true


    });



});





/* ================================================= */
/*        PAUSAR ANIMACIONES FUERA DE PANTALLA        */
/* ================================================= */


document.addEventListener("DOMContentLoaded",()=>{


    const sliderTrack = document.querySelector(".slider-track");



    if(!sliderTrack) return;



    const sliderObserver = new IntersectionObserver((entries)=>{


        entries.forEach(entry=>{


            if(entry.isIntersecting){


                sliderTrack.style.animationPlayState="running";


            }else{


                sliderTrack.style.animationPlayState="paused";


            }



        });



    });



    sliderObserver.observe(sliderTrack);



});





/* ================================================= */
/*              REVELAR ELEMENTOS                    */
/* ================================================= */


const revealStyle = document.createElement("style");


revealStyle.innerHTML = `


.hidden{

    opacity:0;

    transform:translateY(35px);

    transition:
    opacity .7s ease,
    transform .7s ease;

}



.show{

    opacity:1;

    transform:translateY(0);

}



@media(max-width:768px){


.hidden{

    transform:translateY(25px);

}


}



`;



document.head.appendChild(revealStyle);
