(function(){
// 1б. Видео: превью, по нажатию - плеер YouTube на месте превью (без JS ссылка ведёт на YouTube)
document.querySelectorAll(".video[data-yt]").forEach(function(v){v.addEventListener("click",function(e){
  e.preventDefault();var f=document.createElement("iframe");
  f.src="https://www.youtube-nocookie.com/embed/"+v.getAttribute("data-yt")+"?start=2&autoplay=1";
  f.title=v.getAttribute("aria-label");f.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
  f.setAttribute("allowfullscreen","");v.innerHTML="";v.appendChild(f);v.removeAttribute("href");},{once:true});});

"use strict";
// 1. Прошедшие даты прячем (сегодняшняя остаётся)
var d=new Date(),s=d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);
document.querySelectorAll("[data-do]").forEach(function(e){if(e.getAttribute("data-do")<s)e.setAttribute("data-proshlo","");});
document.querySelectorAll("[data-proshlo]").forEach(function(e){e.hidden=true;});

// 2. Вкладки месяцев и фильтр программ (главная)
var vkl=[].slice.call(document.querySelectorAll(".vkladka")),pan=[].slice.call(document.querySelectorAll(".panel")),filtr="";
function zhivye(p){return [].slice.call(p.querySelectorAll(".den:not([data-proshlo])"));}
pan.forEach(function(p){if(!zhivye(p).length){var b=document.querySelector('[data-tab="'+p.getAttribute("data-panel")+'"]');if(b)b.hidden=true;}});
function pokazat(id){
  vkl.forEach(function(b){b.setAttribute("aria-selected",b.getAttribute("data-tab")===id?"true":"false");});
  pan.forEach(function(p){p.hidden=p.getAttribute("data-panel")!==id;});
  primenit();
}
function primenit(){
  pan.forEach(function(p){
    var n=0;
    zhivye(p).forEach(function(den){
      var ok=!filtr||(" "+den.getAttribute("data-k")+" ").indexOf(" "+filtr+" ")>=0;
      den.hidden=!ok;if(ok)n++;
      den.querySelectorAll(".p").forEach(function(li){li.classList.toggle("svet",!!filtr&&li.classList.contains("p--"+filtr));});
    });
    var pu=p.querySelector(".pusto");if(pu)pu.hidden=n>0;
  });
}
vkl.forEach(function(b){b.addEventListener("click",function(){pokazat(b.getAttribute("data-tab"));});});
document.querySelectorAll(".mes-perekl").forEach(function(b){var id=b.getAttribute("data-k"),t=document.querySelector('.vkladka[data-tab="'+id+'"]');
  if(!t||t.hidden){b.parentNode.hidden=true;return;}
  b.addEventListener("click",function(){pokazat(id);var pu=document.querySelector(".pult");if(pu)pu.scrollIntoView({behavior:"smooth",block:"start"});});});
var pervaya=vkl.filter(function(b){return !b.hidden;})[0];if(pervaya)pokazat(pervaya.getAttribute("data-tab"));
document.querySelectorAll(".chip").forEach(function(c){c.addEventListener("click",function(){
  filtr=c.getAttribute("data-f");
  document.querySelectorAll(".chip").forEach(function(x){x.setAttribute("aria-pressed",x===c?"true":"false");});
  // в выбранном месяце нет такой программы - переключаем на месяц, где она есть
  var tek=pan.filter(function(p){return !p.hidden;})[0];
  if(filtr&&tek&&!zhivye(tek).some(function(den){return (" "+den.getAttribute("data-k")+" ").indexOf(" "+filtr+" ")>=0;})){
    var est=pan.filter(function(p){return zhivye(p).some(function(den){return (" "+den.getAttribute("data-k")+" ").indexOf(" "+filtr+" ")>=0;});})[0];
    if(est){pokazat(est.getAttribute("data-panel"));return;}
  }
  primenit();
});});

// 3. Страница программы: все даты прошли - показать записку
var spisok=document.querySelector(".daty");
if(spisok&&!spisok.querySelector(".data:not([data-proshlo])")){var z=document.querySelector(".daty__pusto");if(z)z.hidden=false;}

// 4. Лайтбокс: группа по data-gal, стрелки, свайп, Esc, клик мимо
var lb=document.querySelector(".lb");if(!lb)return;
var img=lb.querySelector(".lb__img"),pod=lb.querySelector(".lb__podpis"),sch=lb.querySelector(".lb__schet"),
    l=lb.querySelector(".lb__str--l"),r=lb.querySelector(".lb__str--p"),x=lb.querySelector(".lb__x");
var gr=[],i=0,otkuda=null;
function narisovat(){
  var a=gr[i];img.style.opacity=0;
  img.onload=function(){img.style.opacity=1;};
  img.src=a.getAttribute("href");
  var im=a.querySelector("img");img.alt=im?im.alt:"";
  var t=a.getAttribute("data-podpis")||"",u=a.getAttribute("data-ssylka");
  pod.textContent=t;
  if(u){var s2=document.createElement("a");s2.href=u;s2.textContent="Даты и запись →";pod.appendChild(s2);}
  pod.hidden=!t&&!u;
  sch.textContent=gr.length>1?(i+1)+" / "+gr.length:"";
  l.hidden=r.hidden=gr.length<2;
  if(gr.length>1){new Image().src=gr[(i+1)%gr.length].getAttribute("href");}
}
function otkryt(a){
  gr=[].slice.call(document.querySelectorAll('a[data-gal="'+a.getAttribute("data-gal")+'"]'));
  i=Math.max(0,gr.indexOf(a));otkuda=a;
  lb.hidden=false;document.body.classList.add("lb-otkryt");
  narisovat();requestAnimationFrame(function(){lb.classList.add("vidno");});x.focus({preventScroll:true});
}
function zakryt(){
  lb.classList.remove("vidno");document.body.classList.remove("lb-otkryt");
  setTimeout(function(){lb.hidden=true;img.removeAttribute("src");},180);
  if(otkuda)otkuda.focus({preventScroll:true});
}
function shag(n){if(gr.length<2)return;i=(i+n+gr.length)%gr.length;narisovat();}
document.addEventListener("click",function(e){
  var a=e.target.closest&&e.target.closest("a[data-gal]");
  if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();otkryt(a);}
});
x.addEventListener("click",zakryt);
l.addEventListener("click",function(e){e.stopPropagation();shag(-1);});
r.addEventListener("click",function(e){e.stopPropagation();shag(1);});
lb.addEventListener("click",function(e){if(e.target===lb||e.target.classList.contains("lb__kadr"))zakryt();});
document.addEventListener("keydown",function(e){
  if(lb.hidden)return;
  if(e.key==="Escape")zakryt();else if(e.key==="ArrowLeft")shag(-1);else if(e.key==="ArrowRight")shag(1);
  else if(e.key==="Tab"){var f=[x,l,r].filter(function(b){return !b.hidden;}),k=f.indexOf(document.activeElement);
    e.preventDefault();f[(k+(e.shiftKey?-1:1)+f.length)%f.length].focus();}
});
var x0=null,y0=null;
lb.addEventListener("touchstart",function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY;},{passive:true});
lb.addEventListener("touchend",function(e){
  if(x0===null)return;var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))shag(dx<0?1:-1);else if(dy>90&&Math.abs(dy)>Math.abs(dx))zakryt();
});
})();
