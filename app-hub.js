(()=>{'use strict';
const routes={Home:'./',Friends:'pages.html?view=friends',Play:'game.html',Rewards:'pages.html?view=missions',Profile:'pages.html?view=profile'};
document.querySelectorAll('.lk-mode,.lk-secondary-modes a,.lk-social-strip a,.lk-bottom-nav a').forEach(a=>{a.addEventListener('click',()=>{try{sessionStorage.setItem('lw_last_page',a.getAttribute('href')||'./')}catch(_){}})});
const online=document.querySelector('.lk-online');
if(online) online.addEventListener('click',e=>{e.preventDefault();location.href='pages.html?view=friends';});
})();