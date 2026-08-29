console.log("EATHER OS Loaded");

document.querySelectorAll('a[href^="#"]').forEach(anchor => {

    anchor.addEventListener("click", function(e){

        const target = this.getAttribute("href");

        if(target === "#") return;

        e.preventDefault();

        const section = document.querySelector(target);

        if(section){

            section.scrollIntoView({

                behavior:"smooth",

                block:"start"

            });

        }

    });

});
