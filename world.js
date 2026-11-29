const time=document.querySelector('#time');
function theme(night){document.body.classList.toggle('night',night);time.querySelector('span').textContent=night?'Night':'Day';time.querySelector('img').src=night?'moon.png':'sun.png';time.title='Switch to '+(night?'day':'night');time.setAttribute('aria-label',(night?'Night':'Day')+' mode. '+time.title)}
try{if(time)theme(localStorage.getItem('overworld-night')==='1')}catch{}
if(time)time.onclick=()=>{const night=!document.body.classList.contains('night');theme(night);try{localStorage.setItem('overworld-night',night?'1':'0')}catch{}};
const motion=document.querySelector('#motion');if(motion)motion.onclick=()=>{const paused=document.body.classList.toggle('paused');motion.setAttribute('aria-pressed',paused);motion.lastElementChild.textContent=paused?'Resume motion':'Pause motion'};
if(motion && matchMedia('(prefers-reduced-motion: reduce)').matches)motion.hidden=true;
