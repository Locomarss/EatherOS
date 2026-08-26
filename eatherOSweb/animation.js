const pill=document.querySelector(".pill");

let position=0;

setInterval(()=>{

    position = position===0 ? -8 : 0;

    pill.style.transform=`translateY(${position}px)`;

},1800);

