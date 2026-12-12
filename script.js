const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const particles = [];
let mode = 'libre';
let speed = 1;
let paused = false;
let mouse = {x:500,y:210,inside:false};
const colors = {libre:'#c4a4ff',atraer:'#55e6db',expandir:'#ff91b9'};
function createParticles(){
    for(let i=0;i<80;i++){
        particles.push({x:Math.random()*canvas.width,y:Math.random()*canvas.height,vx:Math.random()*2-1,vy:Math.random()*2-1,r:2+Math.random()*3});
    }
}
function move(p){
    let dx=mouse.x-p.x, dy=mouse.y-p.y;
    let distance=Math.sqrt(dx*dx+dy*dy);
    if(mouse.inside && distance>1 && mode==='atraer'){
        p.vx+=dx/distance*0.12; p.vy+=dy/distance*0.12;
    }else if(mouse.inside && distance>1 && distance<220 && mode==='expandir'){
        p.vx-=dx/distance*0.25; p.vy-=dy/distance*0.25;
    }
    if(p.vx>4)p.vx=4; if(p.vx< -4)p.vx=-4;
    if(p.vy>4)p.vy=4; if(p.vy< -4)p.vy=-4;
    p.x+=p.vx*speed; p.y+=p.vy*speed;
    if(p.x<p.r){p.x=p.r;p.vx=Math.abs(p.vx);}
    if(p.x>canvas.width-p.r){p.x=canvas.width-p.r;p.vx=-Math.abs(p.vx);}
    if(p.y<p.r){p.y=p.r;p.vy=Math.abs(p.vy);}
    if(p.y>canvas.height-p.r){p.y=canvas.height-p.r;p.vy=-Math.abs(p.vy);}
}
function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    for(let i=0;i<particles.length;i++){
        let p=particles[i];
        for(let j=i+1;j<particles.length;j++){
            let q=particles[j]; let d=Math.hypot(p.x-q.x,p.y-q.y);
            if(d<95){ctx.globalAlpha=(1-d/95)*0.35;ctx.strokeStyle=colors[mode];ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}
        }
        ctx.globalAlpha=0.9;ctx.fillStyle=colors[mode];ctx.shadowColor=colors[mode];ctx.shadowBlur=10;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
    }
    ctx.globalAlpha=1;
}
function animate(){
    if(!paused){for(let i=0;i<particles.length;i++)move(particles[i]);draw();}
    requestAnimationFrame(animate);
}
canvas.addEventListener('pointermove',function(e){let rect=canvas.getBoundingClientRect();mouse.x=(e.clientX-rect.left)*canvas.width/rect.width;mouse.y=(e.clientY-rect.top)*canvas.height/rect.height;mouse.inside=true;});
canvas.addEventListener('pointerleave',function(){mouse.inside=false;});
const buttons=document.querySelectorAll('[data-mode]');
for(let i=0;i<buttons.length;i++){
    buttons[i].addEventListener('click',function(){
        mode=buttons[i].dataset.mode;document.body.classList.remove('atraer','expandir');if(mode!=='libre')document.body.classList.add(mode);
        for(let j=0;j<buttons.length;j++)buttons[j].classList.remove('active');buttons[i].classList.add('active');
        if(mode==='libre')document.getElementById('description').textContent='Las partículas flotan libremente. Prueba los otros modos.';
        else if(mode==='atraer')document.getElementById('description').textContent='Acerca el cursor para concentrar la energía.';
        else document.getElementById('description').textContent='Mueve el cursor para dispersar la energía.';
        draw();
    });
}
document.getElementById('speed').addEventListener('input',function(){speed=Number(this.value);document.getElementById('value').textContent=speed.toFixed(1)+'×';});
document.getElementById('pause').addEventListener('click',function(){paused=!paused;document.body.classList.toggle('paused',paused);this.textContent=paused?'▶ Reanudar':'Ⅱ Pausar';this.setAttribute('aria-pressed',paused);document.getElementById('status').textContent=paused?'SISTEMA EN PAUSA':'SISTEMA ACTIVO';});
createParticles();draw();animate();
