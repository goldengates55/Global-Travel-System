/* Justified text only where a line is long enough; very short lines stay left-aligned so words are not stretched apart. */
(function(){
  var MIN=36,timer=0,busy=false;
  function run(){
    timer=0;busy=true;
    var els=document.querySelectorAll("p,li,dd"),i,e,had=[];
    for(i=0;i<els.length;i++)if(els[i].classList.contains("nj"))had.push(els[i]);
    for(i=0;i<had.length;i++)had[i].classList.remove("nj");
    var info=[];
    for(i=0;i<els.length;i++){
      e=els[i];if(!e.offsetParent)continue;
      var cs=getComputedStyle(e);if(cs.textAlign!=="justify")continue;
      var fs=parseFloat(cs.fontSize)||16,w=e.clientWidth-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0);
      info.push([e,w/(fs*0.5)<MIN]);
    }
    for(i=0;i<info.length;i++)if(info[i][1])info[i][0].classList.add("nj");
    busy=false;
  }
  function soon(){if(!timer)timer=setTimeout(run,250)}
  function start(){
    run();
    window.addEventListener("resize",soon);window.addEventListener("hashchange",soon);window.addEventListener("load",soon);
    try{new MutationObserver(function(){if(!busy)soon()}).observe(document.body,{childList:true,subtree:true})}catch(e){}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
