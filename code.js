const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

function getId(text){
    return document.getElementById(text);
}


/* ---------- Tabs ---------- */
const pages = ["home", "about", "projects", "skills", "experience", "contact", "blogs"];
const tabButtons = document.querySelectorAll("#topSectionButtons button");
const FADE_MS = 500;
let currentPage = null;

function gotoPresentation(){
    getId("presentation").scrollIntoView({ behavior: "smooth", block: "center" });
}

function goTo(name){
    // The hash drives the page, so refresh and the back button keep working
    if (location.hash === "#" + name) {
        showPage(name);
    } else {
        location.hash = name;
    }
}

function showPage(name){
    if (!pages.includes(name)) name = "home";
    if (name === currentPage) return;

    const leaving = currentPage;
    currentPage = name;

    if (leaving) {
        const old = getId("page-" + leaving);
        old.classList.remove("fade-in");
        setTimeout(() => {
            if (currentPage !== leaving) old.classList.remove("active");
        }, FADE_MS);
    }

    const next = getId("page-" + name);
    next.classList.add("active");
    // two frames so the opacity transition starts from 0
    requestAnimationFrame(() => requestAnimationFrame(() => {
        if (currentPage === name) next.classList.add("fade-in");
    }));

    tabButtons.forEach(b => b.classList.toggle("active", b.dataset.page === name));
    moveDots();
    setTimeout(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, 50);
}

window.addEventListener("hashchange", () => {
    showPage(location.hash.slice(1));
});


/* ---------- Video popup ---------- */
const videoModal = getId("videoModal");
const videoFrame = getId("videoFrame");
let videoOpener = null;

function openVideo(id, opener){
    videoOpener = opener || null;
    videoFrame.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
    videoModal.hidden = false;
    videoModal.querySelector(".video_close").focus();
}

function closeVideo(){
    if (videoModal.hidden) return;
    videoModal.hidden = true;
    videoFrame.src = "";   // stops playback
    if (videoOpener) videoOpener.focus();
}

document.addEventListener("click", (event) => {
    const thumb = event.target.closest("[data-video]");
    if (thumb) {
        openVideo(thumb.dataset.video, thumb);
        return;
    }
    // click on the dark backdrop or the close button
    if (event.target === videoModal || event.target.closest(".video_close")) {
        closeVideo();
    }
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeVideo();
});


/* ---------- Background ---------- */
const no_dots = 40;
const dots = [];
const mouse = {
    x:0,
    y:0
};

function moveDots(){
    for(let i = 0; i < dots.length; i++){
        dots[i].moveVelo = 20;
    }
}

function resizeWindow(){
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

class Dot{
    constructor(x,y,angle){
        this.x = x;
        this.y = y;
        this.angle = angle;
        this.veloX = 0.5;
        this.veloY = 0.5;
        this.moveVelo = 1;
    }
    init(){
       dots.push(this);
    }
    update(){
        this.moveVelo -= (Math.abs(this.moveVelo) - 1)*0.1;

        this.x += (this.moveVelo*this.veloX)*Math.cos(this.angle);
        this.y += (this.moveVelo*this.veloY)*Math.sin(this.angle);

        if (this.x < 0 || this.x > canvas.width) {
            this.veloX *= -1;
            if (this.x < 0){
                this.x = 0;
            }
            else {
                this.x = canvas.width;
            }
        }
        else if(this.y < 0 || this.y > canvas.height){
            this.veloY *= -1;
            if (this.y < 0){
                this.y = 0;
            }
            else {
                this.y = canvas.height;
            }
        }
    }
    draw(){
        ctx.beginPath()
        ctx.fillStyle = '#858585ff';
        ctx.arc(this.x,this.y,5,0,2*Math.PI);
        ctx.shadowColor = "#ffffffff";
        ctx.shadowBlur = 30;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        ctx.fill();
        ctx.closePath()
        ctx.shadowBlur = 0;
    }
}

function initProgram(){
    for(let i = 0; i < no_dots; i++){
        const dot = new Dot(Math.random()*canvas.width,Math.random()*canvas.height,2*(Math.random()-0.5)*Math.PI);
        dot.init();
        dot.draw();
    }
}

function min_max(x,min,max){
    if (x < min){
        return min;
    }
    else if (x > max){
        return max;
    }
    return x;
}

function drawLine(dot1,dot2){
    const distance = Math.sqrt(Math.pow(dot1.x-dot2.x,2)+Math.pow(dot1.y-dot2.y,2));
    if(distance > 300){
      return;
    }
    ctx.strokeStyle = `rgba(150, 150, 150, ${min_max((300 - distance) / 300, 0, 1)})`;
    ctx.beginPath();
    ctx.moveTo(dot1.x,dot1.y);
    ctx.lineTo(dot2.x,dot2.y);
    ctx.stroke();
    ctx.closePath();
}

function drawLineMouse(dot,mouse){
    const distance = Math.sqrt(Math.pow(dot.x-mouse.x,2)+Math.pow(dot.y-mouse.y,2));
    if(distance > 300){
      return;
    }
    ctx.strokeStyle = `rgba(150, 150, 150, ${min_max((300 - distance) / 300, 0, 1)})`;
    ctx.beginPath();
    ctx.moveTo(dot.x,dot.y);
    ctx.lineTo(mouse.x,mouse.y);
    ctx.stroke();
    ctx.closePath();
}

// Registered once (the old version re-registered the mouse listener every frame)
window.addEventListener('resize', resizeWindow);
window.addEventListener('mousemove',(event)=>{
    mouse.x = event.clientX;
    mouse.y = event.clientY;
});

function Loop(){
    ctx.fillStyle = '#121212ff';
    ctx.fillRect(0,0,canvas.width,canvas.height);

    for(let i = 0; i < dots.length; i++){
        dots[i].update();
        drawLineMouse(dots[i],mouse);
        for(let j = i+1; j < dots.length; j++){
              drawLine(dots[i],dots[j]);
        }
        dots[i].draw();
    }
    requestAnimationFrame(Loop);
}

initProgram();
Loop();

// Open the page named in the URL, or Home
showPage(location.hash.slice(1) || "home");