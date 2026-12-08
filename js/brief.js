(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var col={ok:'#4fd88f',two:'#6fb7d9',note:'#e6b24f',na:'#7d7b72'};
  function setup(box){
    var seg=JSON.parse(box.getAttribute('data-seg'));
    var cv=box.querySelector('canvas');
    var cx=cv.getContext('2d');
    var items=[],n,W=0,H=0,p=0,cols=0,r=0,prog=0,started=false;
    seg.forEach(function(s){for(var i=0;i<s[1];i++)items.push(s[0]);});
    n=items.length;
    function layout(){
      W=box.clientWidth;
      p=Math.max(3.4,Math.min(13,Math.sqrt(W*190/n)));
      cols=Math.max(1,Math.floor(W/p));
      H=Math.ceil(Math.ceil(n/cols)*p);
      var d=window.devicePixelRatio||1;
      cv.width=Math.round(W*d);cv.height=Math.round(H*d);
      cv.style.width=W+'px';cv.style.height=H+'px';
      cx.setTransform(d,0,0,d,0,0);
      r=p*.36;
    }
    function draw(){
      cx.clearRect(0,0,W,H);
      for(var i=0;i<n;i++){
        var a=prog>=1?1:Math.max(0,Math.min(1,(prog*1.2-i/n)*8));
        if(a<=0)continue;
        var x=(i%cols)*p+p/2,y=Math.floor(i/cols)*p+p/2;
        cx.globalAlpha=a;
        cx.fillStyle=col[items[i]];
        cx.beginPath();cx.arc(x,y,r*(.5+.5*a),0,6.2832);cx.fill();
      }
      cx.globalAlpha=1;
      if(prog>=1){
        for(var j=0;j<n;j++){
          if(items[j]==='note'){
            var x2=(j%cols)*p+p/2,y2=Math.floor(j/cols)*p+p/2;
            cx.strokeStyle=col.note;cx.lineWidth=1.3;
            cx.beginPath();cx.arc(x2,y2,Math.max(p*2.4,9),0,6.2832);cx.stroke();
          }
        }
      }
    }
    function run(){
      if(started)return;
      started=true;
      if(reduce){prog=1;draw();return;}
      var t0=performance.now(),d=2200;
      (function step(now){
        var t=Math.min(1,(now-t0)/d);
        prog=t>=1?1:1-Math.pow(1-t,2.2);
        draw();
        if(t<1)requestAnimationFrame(step);
      })(t0);
    }
    layout();
    if('IntersectionObserver' in window){
      var io=new IntersectionObserver(function(es){
        es.forEach(function(e){if(e.isIntersecting){run();io.disconnect();}});
      },{threshold:.35});
      io.observe(box);
    }else{prog=1;started=true;draw();}
    var rt;
    window.addEventListener('resize',function(){
      clearTimeout(rt);
      rt=setTimeout(function(){layout();if(started)draw();},120);
    });
    window.addEventListener('beforeprint',function(){prog=1;started=true;layout();draw();});
  }
  [].forEach.call(document.querySelectorAll('.br-dots'),setup);
  var cmp=document.querySelector('.br-cmp[data-tabs]');
  if(cmp){
    var chips=[].slice.call(cmp.querySelectorAll('.chip'));
    var panels=[].slice.call(cmp.querySelectorAll('.br-panel'));
    cmp.querySelector('.chips').hidden=false;
    var pick=function(i){
      panels.forEach(function(pn,j){pn.hidden=j!==i;});
      chips.forEach(function(c,j){c.setAttribute('aria-pressed',j===i?'true':'false');});
    };
    chips.forEach(function(c,i){c.addEventListener('click',function(){pick(i);});});
    pick(0);
  }
})();
