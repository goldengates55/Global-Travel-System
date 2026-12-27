/* Global Visa: corporate travel for travel management companies (releases 273 to 276).
   A company is an ordinary client record with an extra field "co" (travellers, travel policy, trip requests).
   Because it is part of the client record, it travels through the existing encrypted Team sync and the backups,
   and nothing new is sent anywhere. Roles (owner, manager, agent, viewer) are chosen on each phone and hide or lock
   screens in the app. They are NOT enforced by a server in this mode: anyone holding the team key can read the data. */
(function(){
var CAB=["eco","prem","biz","any"],ST=["new","ok","no"],VS=["","no","need","app","ok"];
function str(v,n){return typeof v==="string"?v.slice(0,n):""}
function dt(v){return typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(Date.parse(v+"T00:00:00"))?v:""}
function nm(v){v=+v;return isFinite(v)&&v>=0&&v<1e12?Math.round(v*100)/100:0}
function cur3(v,d){return str(v,3).toUpperCase().replace(/[^A-Z]/g,"")||d}
function ccode(v){return str(v,30).toUpperCase().replace(/[^A-Z0-9 _-]/g,"").trim()}
function cleanBk(b,u){if(!b||typeof b!=="object"||!isFinite(+b.k)||+b.k<0)return null;return {sp:str(b.sp,60).trim(),rf:str(b.rf,40).trim(),k:nm(b.k),u:cur3(b.u,u),fe:nm(b.fe),at:+b.at||0}}
function cleanCx(x,u){if(!x||typeof x!=="object")return null;return {at:+x.at||0,f:nm(x.f),u:cur3(x.u,u),wy:str(x.wy,100)}}
function rid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
/* the cleaner used by crmClean, so a record from another phone can never carry odd data */
window.TMC={clean:function(o){
  if(!o||typeof o!=="object"||!o.on)return undefined;
  var r={on:1,t:[],p:{m:0,u:"XAF",a:0,c:"any",bm:0,cb:[],vl:21,ao:0,bd:0,a2:0,gr:[],ps:[]},q:[],ci:[]};
  (Array.isArray(o.t)?o.t:[]).slice(0,120).forEach(function(x){if(x&&typeof x==="object"&&str(x.n,60).trim())r.t.push({i:str(x.i,20)||rid(),n:str(x.n,60).trim(),x:dt(x.x),g:str(x.g,20).trim()})});
  if(o.p&&typeof o.p==="object"){r.p.m=nm(o.p.m);r.p.u=str(o.p.u,3).toUpperCase().replace(/[^A-Z]/g,"")||"XAF";r.p.a=Math.min(365,Math.max(0,Math.round(+o.p.a||0)));r.p.c=CAB.indexOf(o.p.c)>=0?o.p.c:"any";r.p.bm=nm(o.p.bm);r.p.ao=nm(o.p.ao);r.p.a2=nm(o.p.a2);(Array.isArray(o.p.gr)?o.p.gr:[]).slice(0,10).forEach(function(x){if(x&&typeof x==="object"&&str(x.g,20).trim())r.p.gr.push({g:str(x.g,20).trim(),c:CAB.indexOf(x.c)>=0?x.c:"any",m:nm(x.m)})});(Array.isArray(o.p.ps)?o.p.ps:[]).slice(0,20).forEach(function(x){if(str(x,40).trim())r.p.ps.push(str(x,40).trim())});r.p.bd=Math.min(60,Math.max(0,Math.round(+o.p.bd||0)));r.p.vl=o.p.vl==null?21:Math.min(120,Math.max(0,Math.round(+o.p.vl||0)));(Array.isArray(o.p.cb)?o.p.cb:[]).slice(0,20).forEach(function(x){if(x&&typeof x==="object"&&ccode(x.c)&&nm(x.m)>0)r.p.cb.push({c:ccode(x.c),m:nm(x.m)})})}
  (Array.isArray(o.q)?o.q:[]).slice(0,150).forEach(function(x){if(!x||typeof x!=="object"||!str(x.w,60).trim())return;
    r.q.push({i:str(x.i,20)||rid(),w:str(x.w,60).trim(),d:str(x.d,60),a:dt(x.a),b:dt(x.b),k:nm(x.k),u:str(x.u,3).toUpperCase().replace(/[^A-Z]/g,"")||r.p.u,c:CAB.indexOf(x.c)>=0&&x.c!=="any"?x.c:"eco",s:ST.indexOf(x.s)>=0?x.s:"new",by:str(x.by,30),at:+x.at||0,nt:str(x.nt,120),ts:+x.ts||0,cc:ccode(x.cc),vs:VS.indexOf(x.vs)>=0?x.vs:"",vd:dt(x.vd),vx:dt(x.vx),bk:cleanBk(x.bk,str(x.u,3).toUpperCase().replace(/[^A-Z]/g,"")||r.p.u),cx:cleanCx(x.cx,str(x.u,3).toUpperCase().replace(/[^A-Z]/g,"")||r.p.u),ch:Math.min(99,Math.max(0,Math.round(+x.ch||0))),gp:str(x.gp,40).trim(),f1:x.f1&&typeof x.f1==="object"?{n:str(x.f1.n,40),at:+x.f1.at||0}:null})});
  (Array.isArray(o.ci)?o.ci:[]).slice(0,5).forEach(function(x){if(!x||typeof x!=="object")return;var it={i:str(x.i,20)||rid(),at:+x.at||0,dst:str(x.dst,60),msg:str(x.msg,140),r:[]};(Array.isArray(x.r)?x.r:[]).slice(0,120).forEach(function(y){if(y&&typeof y==="object"&&str(y.n,60).trim())it.r.push({n:str(y.n,60).trim(),s:y.s==="ok"||y.s==="help"?y.s:"",at:+y.at||0})});r.ci.push(it)});
  return r}};
var TM=window.TMC;
/* roles */
var ROLES=["owner","manager","agent","viewer"];
TM.role=function(){var r="owner";try{r=localStorage.getItem("vg-trole")||"owner"}catch(e){}return ROLES.indexOf(r)>=0?r:"owner"};
TM.can=function(what,role){role=role||TM.role();
  if(what==="decide"||what==="policy"||what==="delete")return role==="owner"||role==="manager";
  if(what==="edit")return role!=="viewer";return true};
/* policy check for one request */
var CR={eco:1,prem:2,biz:3};
/* release 287: a grade can raise the highest cabin and the limit for one traveller; at the two-step amount a manager only gives a first approval */
TM.eff=function(co,q){var p=co.p||{},g="";(co.t||[]).forEach(function(x){if(x.n===q.w)g=x.g||""});var e=(p.gr||[]).filter(function(x){return g&&x.g.toLowerCase()===g.toLowerCase()})[0];if(!e)return p;var o={};Object.keys(p).forEach(function(k){o[k]=p[k]});o.c=e.c;if(e.m>0)o.m=e.m;return o};
TM.step=function(co,q){var p=co.p||{};if(!(p.a2>0))return false;var c=TM.cost(q);return c.u===p.u&&c.k>=p.a2};
TM.check=function(co,q,today){var I=[],p=TM.eff(co,q),tr=null;
  if(p.m&&q.k>p.m&&(!q.u||q.u===p.u))I.push("cost");
  if(p.c&&p.c!=="any"&&(CR[q.c]||1)>(CR[p.c]||9))I.push("cabin");
  var d=Date.parse((q.a||"")+"T00:00:00"),t=Date.parse((today||"")+"T00:00:00");
  if(p.a&&!isNaN(d)&&!isNaN(t)&&Math.round((d-t)/864e5)<p.a)I.push("notice");
  (co.t||[]).forEach(function(x){if(x.n===q.w)tr=x});
  if(tr&&tr.x&&q.b){var lim=new Date(q.b+"T00:00:00");lim.setMonth(lim.getMonth()+6);if(Date.parse(tr.x+"T00:00:00")<lim.getTime())I.push("passport")}
  if(q.a&&q.b&&q.b<q.a)I.push("dates");
  if(q.a&&q.u===p.u){var mo=q.a.slice(0,7),qc=ccode(q.cc);
    if((p.bm>0&&TM.used(co,mo,q.i,"")+q.k>p.bm)||(qc&&(p.cb||[]).some(function(x){return x.c===qc&&TM.used(co,mo,q.i,qc)+q.k>x.m})))I.push("budget")}
  return I};
/* release 281: the cost that counts is the booked price when one was recorded, else the estimate */
/* approval level, same rule as the server: "" manager may approve, "owner" only the owner, "backup" owner level but waited long enough for a manager */
TM.level=function(co,q,now){var p=co.p||{};if(!(p.ao>0))return "";var c=TM.cost(q);if(c.u!==p.u||c.k<p.ao)return "";if(p.bd>0&&q.ts&&now-q.ts>=p.bd*86400000)return "backup";return "owner"};
TM.forget=function(co,n){var low=String(n).toLowerCase(),t0=co.t.length,q0=co.q.length;co.t=co.t.filter(function(y){return String(y.n).toLowerCase()!==low});co.q=co.q.filter(function(y){return String(y.w).toLowerCase()!==low});return {t:t0-co.t.length,q:q0-co.q.length}};
TM.cost=function(q){if(q.cx)return {k:q.cx.f,u:q.cx.u};return q.bk?{k:q.bk.k,u:q.bk.u}:{k:q.k,u:q.u}};
TM.used=function(co,month,skip,code){var p=co.p||{},t=0;(co.q||[]).forEach(function(y){var c=TM.cost(y);if(y.s==="ok"&&y.i!==skip&&(y.a||"").slice(0,7)===month&&c.u===p.u&&(!code||ccode(y.cc)===code))t+=c.k});return Math.round(t*100)/100};
/* warnings that do not block an approval: visa not ready in time, visa ends before the trip does */
TM.soft=function(co,q,today){var W=[],p=co.p||{},lead=p.vl==null?21:p.vl;if(q.s==="no"||q.cx)return W;
  var d=Date.parse((q.a||"")+"T00:00:00"),t=Date.parse((today||"")+"T00:00:00");
  if((q.vs==="need"||q.vs==="app")&&!isNaN(d)&&!isNaN(t)&&Math.round((d-t)/864e5)<lead)W.push("visa");
  if(q.vs==="ok"&&q.vx&&((q.b&&q.vx<q.b)||(q.a&&q.vx<q.a)))W.push("visaexp");
  if(q.bk&&q.bk.sp&&(p.ps||[]).length&&!p.ps.some(function(x){return x.toLowerCase()===q.bk.sp.toLowerCase()}))W.push("supplier");return W};
TM.setVisa=function(r,x){r.vs=VS.indexOf(x.vs)>=0?x.vs:"";r.vd=dt(x.vd);r.vx=dt(x.vx)};
/* release 283: change the dates of, cancel, or restore an approved trip; a cancelled trip counts only its cancellation fee */
TM.chg=function(r,x){if(r.s!=="ok")return false;if(x.mode==="restore"){if(!r.cx)return false;r.cx=null;return true}if(r.cx)return false;
  if(x.mode==="cancel"){r.cx={at:Date.now(),f:nm(x.f),u:cur3(x.u,r.u),wy:str(x.wy,100)};return true}
  if(x.mode==="date"){var a=dt(x.a),b=dt(x.b);if(!a||(b&&b<a))return false;r.a=a;r.b=b;r.ch=Math.min(99,(r.ch||0)+1);return true}return false};
TM.fees=function(co){var m={};(co.q||[]).forEach(function(q){if(q.s==="ok"&&!q.cx&&q.bk&&q.bk.fe>0)m[q.bk.u]=Math.round(((m[q.bk.u]||0)+q.bk.fe)*100)/100});return m};
TM.setBook=function(r,x){if(r.cx)return false;if(x.clear){r.bk=null;return true}var b=cleanBk({sp:x.sp,rf:x.rf,k:x.k,u:x.u,fe:x.fe,at:Date.now()},r.u);if(!b)return false;r.bk=b;return true};
/* booked price against the estimate, per currency, for the trips that have a booking in the same currency */
TM.variance=function(co){var m={},nb=0,na=0;(co.q||[]).forEach(function(q){if(q.s!=="ok"||q.cx)return;na++;if(!q.bk)return;nb++;if(q.bk.u!==q.u)return;var v=m[q.u]=m[q.u]||{u:q.u,est:0,act:0,n:0};v.est+=q.k;v.act+=q.bk.k;v.n++});
  return {rows:Object.keys(m).sort().map(function(u){var v=m[u];return {u:u,est:Math.round(v.est*100)/100,act:Math.round(v.act*100)/100,n:v.n}}),booked:nb,approved:na}};
/* budget lines for one month: the company budget and each cost-centre budget */
TM.budget=function(co,month){var p=co.p||{},L=[];
  if(p.bm>0)L.push({c:"",lim:p.bm,use:TM.used(co,month,null,"")});
  (p.cb||[]).forEach(function(x){L.push({c:x.c,lim:x.m,use:TM.used(co,month,null,x.c)})});return L};
TM.report=function(c,today,fr){var co=c.co,L=[],sp={},n={new:0,ok:0,no:0};
  (co.q||[]).forEach(function(q){n[q.s]++;if(q.s==="ok"){var c=TM.cost(q);sp[c.u]=(sp[c.u]||0)+c.k}});
  var f=function(e,r){return fr?r:e};
  L.push(c.name+" - "+f("travel report","rapport de voyages")+" "+today);
  L.push(f("Travellers: ","Voyageurs : ")+co.t.length);
  L.push(f("Requests: ","Demandes : ")+co.q.length+" ("+f("waiting ","en attente ")+n.new+", "+f("approved ","approuvées ")+n.ok+", "+f("declined ","refusées ")+n.no+")");
  var ks=Object.keys(sp);L.push(f("Approved spend: ","Dépenses approuvées : ")+(ks.length?ks.map(function(k){return Math.round(sp[k]*100)/100+" "+k}).join(", "):"0"));
  var lim=new Date(today+"T00:00:00");lim.setMonth(lim.getMonth()+6);var lt=lim.getTime(),al=[];
  co.t.forEach(function(x){if(x.x&&Date.parse(x.x+"T00:00:00")<lt)al.push(x.n+" ("+x.x+")")});
  L.push(f("Passports expiring within 6 months: ","Passeports expirant sous 6 mois : ")+(al.length?al.join(", "):f("none","aucun")));
  var up=co.q.filter(function(q){return q.s==="ok"&&!q.cx&&q.a>=today}).sort(function(a,b){return a.a<b.a?-1:1}).slice(0,10);
  if(up.length){L.push(f("Coming trips:","Voyages à venir :"));up.forEach(function(q){L.push("- "+q.a+" "+q.w+" > "+q.d)})}
  return L.join("\n")};
TM.csv=function(c){function e(v){v=String(v==null?"":v);if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}
  var rows=[["company","traveller","destination","depart","return","cost","currency","cabin","status","decided by","cost centre","visa","visa expiry","booked cost","booked currency","supplier","booking reference","cancelled","cancellation fee","agency fee","date changes"]];
  (c.co.q||[]).forEach(function(q){var b=q.bk||{};rows.push([c.name,q.w,q.d,q.a,q.b,q.k,q.u,q.c,q.s,q.by,q.cc||"",q.vs||"",q.vx||"",q.bk?b.k:"",q.bk?b.u:"",b.sp||"",b.rf||"",q.cx?"yes":"",q.cx?q.cx.f:"",b.fe||"",q.ch||0])});
  return rows.map(function(r){return r.map(e).join(",")}).join("\r\n")};
/* ---------- screens ---------- */
function today(){return dkey(new Date())}
function corps(){return CL.filter(function(c){return c.co&&c.co.on&&!isMerged(c)})}
function save(c){c.updated=Date.now();csave()}
function logit(c,t){try{alog("corp",c.id,t)}catch(e){}}
function field(box,label,type,val,w){var l=mk("label","",label);l.style.display="block";l.style.marginTop="8px";var i=document.createElement("input");i.type=type;if(val!=null)i.value=val;if(w)i.maxLength=w;i.id="tmc"+Math.random().toString(36).slice(2,7);l.htmlFor=i.id;box.appendChild(l);box.appendChild(i);return i}
function pick(box,label,opts,val){var l=mk("label","",label);l.style.display="block";l.style.marginTop="8px";var s=document.createElement("select");opts.forEach(function(o){var p=mk("option","",o[1]);p.value=o[0];s.appendChild(p)});s.value=val;s.id="tmc"+Math.random().toString(36).slice(2,7);l.htmlFor=s.id;box.appendChild(l);box.appendChild(s);return s}
function card(box,title){var d=mk("div","dcard");d.appendChild(mk("h4","",title));box.appendChild(d);return d}
TM.ui=function(box){
  var role=TM.role();
  box.appendChild(cbtn("← "+T("Studio","Studio"),function(){CV.mode="studio";CV.tmc=null;crmRender()}));
  box.appendChild(mk("h3","",T("Corporate travel","Voyages d’affaires")));
  var c=CV.tmc?CL.filter(function(x){return x.id===CV.tmc})[0]:null;
  if(c&&c.co&&c.co.on)return detail(box,c,role);
  CV.tmc=null;
  box.appendChild(mk("p","m",T("Companies you arrange travel for: their travellers, travel policy, trip requests and approvals. Everything shares through your team like any client.","Les entreprises dont vous organisez les voyages : voyageurs, politique de voyage, demandes et approbations. Tout se partage dans votre équipe comme un client.")));
  var rc=card(box,T("Your role on this phone","Votre rôle sur ce téléphone"));
  var rs=pick(rc,T("Role","Rôle"),[["owner",T("Owner","Propriétaire")],["manager",T("Manager","Responsable")],["agent",T("Agent","Agent")],["viewer",T("Viewer (read only)","Lecteur (lecture seule)")]],role);
  rs.addEventListener("change",function(){try{localStorage.setItem("vg-trole",rs.value)}catch(e){}crmRender()});
  rc.appendChild(mk("p","m",T("Roles lock buttons in this app. They are not a server lock: use the server mode for real access control.","Les rôles verrouillent des boutons dans cette application. Ce n’est pas un verrou serveur : utilisez le mode serveur pour un vrai contrôle d’accès.")));
  var list=corps();
  pendingAll(box);
  passWatch(box);
  if(!list.length)box.appendChild(mk("p","m",T("No company yet.","Aucune entreprise pour le moment.")));
  list.forEach(function(x){var w=x.co.q.filter(function(q){return q.s==="new"}).length;
    var b=cbtn(x.name+" · "+x.co.t.length+" "+T("travellers","voyageurs")+(w?" · "+w+" "+T("to decide","à décider"):""),function(){CV.tmc=x.id;crmRender();window.scrollTo(0,0)});b.style.display="block";b.style.margin="6px 0";box.appendChild(b)});
  if(TM.can("edit",role)){var a=card(box,T("Add a company","Ajouter une entreprise"));
    var nmI=field(a,T("Company name","Nom de l’entreprise"),"text","",80);
    var ex=pick(a,T("Or turn an existing client into a company","Ou transformer un client existant en entreprise"),[["",T("(none)","(aucun)")]].concat(CL.filter(function(x){return !isMerged(x)&&!(x.co&&x.co.on)}).slice(0,200).map(function(x){return [x.id,x.name]})),"");
    a.appendChild(cbtn(T("Add","Ajouter"),function(){var co=TM.clean({on:1});
      if(ex.value){var e=CL.filter(function(x){return x.id===ex.value})[0];if(e){e.co=co;save(e);logit(e,"company on");CV.tmc=e.id}}
      else if(nmI.value.trim()){var n=crmClean({name:nmI.value.trim(),type:"business"});if(!n)return;n.co=co;CL.push(n);save(n);logit(n,"company new");CV.tmc=n.id}
      else return;crmRender()}))}
};
function detail(box,c,role){var co=c.co,ed=TM.can("edit",role),dec=TM.can("decide",role),td=today();
  box.appendChild(cbtn("← "+T("Companies","Entreprises"),function(){CV.tmc=null;crmRender()}));
  box.appendChild(mk("h4","",c.name));
  if(!ed)box.appendChild(mk("p","m late",T("Read only: your role is Viewer.","Lecture seule : votre rôle est Lecteur.")));
  /* travellers */
  var a=card(box,T("Travellers","Voyageurs")+" ("+co.t.length+")");
  var lim=new Date(td+"T00:00:00");lim.setMonth(lim.getMonth()+6);
  co.t.forEach(function(x){var w=x.x&&Date.parse(x.x+"T00:00:00")<lim.getTime(),r=mk("p","m"+(w?" late":""),x.n+(x.x?" · "+T("passport to ","passeport jusqu’au ")+x.x:"")+(w?" ⚠":""));
    if(ed)r.appendChild(cbtn(T("Remove","Retirer"),function(){if(!confirm(T("Remove this traveller?","Retirer ce voyageur ?")))return;co.t=co.t.filter(function(y){return y.i!==x.i});save(c);logit(c,"traveller removed");crmRender()},"act sec"));a.appendChild(r)});
  if(ed){var tn=field(a,T("Name","Nom"),"text","",60),tx=field(a,T("Passport expiry date (never the number)","Date d’expiration du passeport (jamais le numéro)"),"date","");
    a.appendChild(cbtn(T("Add traveller","Ajouter le voyageur"),function(){if(!tn.value.trim()||co.t.length>=60)return;co.t.push({i:rid(),n:tn.value.trim().slice(0,60),x:dt(tx.value)});save(c);logit(c,"traveller added");crmRender()}))}
  if(ed)bulkCard(box,co,function(l){l.forEach(function(x){co.t.push({i:rid(),n:x.n,x:x.x})});save(c);logit(c,"travellers added "+l.length);crmRender()});
  if(dec)forgetCard(box,co,c.name,function(n){TM.forget(co,n);save(c);logit(c,"traveller erased");crmRender()},false);
  if(ed)gradeCard(box,co,function(n,g){co.t.forEach(function(x){if(x.n===n)x.g=g});save(c);logit(c,"grade set");crmRender()});
  if(ed)groupCard(box,co,dec,function(l){if(co.q.length+l.length>150){alert(T("A company can have 150 requests at most.","Une entreprise peut avoir 150 demandes au maximum."));return}l.forEach(function(x){var q=TMC.clean({on:1,q:[Object.assign({s:"new",ts:Date.now()},x)],p:co.p}).q[0];if(q)co.q.push(q)});save(c);logit(c,"group requests "+l.length);crmRender()},function(gp,st){var ok=0,skip=0,td0=today();co.q.forEach(function(r){if(r.gp!==gp||r.s!=="new")return;if(st==="ok"&&TM.check(co,r,td0).length){skip++;return}r.s=st;r.by=role;r.at=Date.now();ok++});save(c);logit(c,"group "+st+" "+gp);alert(ok+" "+T("decided","décidées")+(skip?", "+skip+" "+T("break the policy: decide them one by one","enfreignent la politique : décidez-les une par une"):""));crmRender()});
  if(dec)backupCard(box,c.name,co,TM.can("policy"),function(d){c.co=TMC.clean(Object.assign({on:1},d));save(c);logit(c,"restored from a file");crmRender()});
  /* policy */
  var p=card(box,T("Travel policy","Politique de voyage"));
  var cn={eco:T("Economy","Économique"),prem:T("Premium economy","Premium économique"),biz:T("Business","Affaires"),any:T("Any","Toutes")};
  p.appendChild(mk("p","m",T("Spending limit per trip: ","Plafond par voyage : ")+(co.p.m?co.p.m+" "+co.p.u:T("none","aucun"))+" · "+T("Highest cabin: ","Classe maximale : ")+cn[co.p.c]+" · "+T("Notice: ","Préavis : ")+co.p.a+" "+T("days","jours")));
  if(TM.can("policy",role)){var pf=policyForm(p,co);p.appendChild(cbtn(T("Save policy","Enregistrer la politique"),function(){co.p=TM.clean({on:1,p:pf.read()}).p;save(c);logit(c,"policy changed");crmRender()}))}
  budgetCard(box,co);
  /* requests */
  var q=card(box,T("Trip requests","Demandes de voyage")+" ("+co.q.length+")");
  var T2={cost:T("above the spending limit","au-dessus du plafond"),cabin:T("cabin above the policy","classe au-dessus de la politique"),notice:T("booked too late for the notice rule","réservé trop tard pour le préavis"),passport:T("passport too short for the return date","passeport trop court pour la date de retour"),dates:T("return before departure","retour avant le départ")};
  var SN={new:T("Waiting","En attente"),ok:T("Approved","Approuvée"),no:T("Declined","Refusée")};
  co.q.slice().sort(function(x,y){return (y.ts||0)-(x.ts||0)}).forEach(function(r){var iss=TM.check(co,r,td),d=mk("div");d.style.cssText="border-top:1px solid #8884;padding:8px 0";
    d.appendChild(mk("p","m",SN[r.s]+" · "+r.w+" → "+r.d+" · "+(r.a||"?")+" / "+(r.b||"?")+" · "+r.k+" "+r.u+" · "+cn[r.c]+(r.by?" · "+r.by:"")));
    if(r.nt)d.appendChild(mk("p","m",r.nt));
    reqExtra(d,r,co,ed,function(x){TM.setVisa(r,x);save(c);logit(c,"visa updated "+r.w);crmRender()},function(x){if(!TM.setBook(r,x))return;save(c);logit(c,"booking recorded "+r.w);crmRender()},function(x){if(!TM.chg(r,x))return;save(c);logit(c,"trip "+x.mode+" "+r.w);crmRender()},function(){savePg(c,r)});
    if(iss.length&&r.s==="new")d.appendChild(mk("p","m late","⚠ "+iss.map(function(k){return issText(k)}).join("; ")));
    if(r.s==="new"&&dec){var by=(function(){try{return staffOn()?String(staffGet().n).slice(0,30):role}catch(e){return role}})();
      d.appendChild(cbtn(T("Approve","Approuver"),function(){if(iss.length&&!confirm(T("This request breaks the policy. Approve anyway?","Cette demande enfreint la politique. Approuver quand même ?")))return;r.s="ok";r.by=by;r.at=Date.now();save(c);logit(c,"approved "+r.w);crmRender()}));
      d.appendChild(cbtn(T("Decline","Refuser"),function(){r.s="no";r.by=by;r.at=Date.now();save(c);logit(c,"declined "+r.w);crmRender()},"act sec"))}
    if(dec)d.appendChild(cbtn(T("Delete","Supprimer"),function(){if(!confirm(T("Delete this request?","Supprimer cette demande ?")))return;co.q=co.q.filter(function(y){return y.i!==r.i});save(c);logit(c,"request deleted");crmRender()},"act sec"));
    q.appendChild(d)});
  if(ed&&co.q.length<150){q.appendChild(mk("h4","",T("New request","Nouvelle demande")));
    var w=pick(q,T("Traveller","Voyageur"),co.t.map(function(x){return [x.n,x.n]}).concat(co.t.length?[]:[["",T("(add a traveller first)","(ajoutez d’abord un voyageur)")]]),co.t.length?co.t[0].n:""),
      ds=field(q,T("Destination","Destination"),"text","",60),da=field(q,T("Departure","Départ"),"date",""),db=field(q,T("Return","Retour"),"date",""),ck=field(q,T("Estimated cost","Coût estimé"),"number",""),cu=field(q,T("Currency","Devise"),"text",co.p.u,3),cc=pick(q,T("Cabin","Classe"),["eco","prem","biz"].map(function(k){return [k,cn[k]]}),"eco"),nt=field(q,T("Note (no passport numbers)","Note (pas de numéro de passeport)"),"text","",120),cx=field(q,T("Cost centre or project (optional)","Centre de coût ou projet (facultatif)"),"text","",30);
    q.appendChild(cbtn(T("Add request","Ajouter la demande"),function(){if(!w.value||!ds.value.trim())return;co.q.push({cc:ccode(cx.value),vs:"",vd:"",vx:"",bk:null,i:rid(),w:w.value,d:ds.value.trim().slice(0,60),a:dt(da.value),b:dt(db.value),k:nm(ck.value),u:cu.value.toUpperCase().replace(/[^A-Z]/g,"")||co.p.u,c:cc.value,s:"new",by:"",at:0,nt:nt.value.trim().slice(0,120),ts:Date.now()});save(c);logit(c,"request added");crmRender()}))}
  dutyCard(box,co);
  repCard(box,c);stmCard(box,c);packCard(box,c);
  /* report */
  var rp=card(box,T("Report","Rapport")),txt=TM.report(c,td,L==="fr");
  var pre=mk("p","m",txt);pre.style.whiteSpace="pre-wrap";rp.appendChild(pre);
  rp.appendChild(cbtn(T("Copy","Copier"),function(){try{navigator.clipboard.writeText(txt)}catch(e){}}));
  rp.appendChild(cbtn(T("Save requests as CSV","Enregistrer les demandes en CSV"),function(){saveFile("trips-"+c.name.replace(/[^\w-]+/g,"_").slice(0,30)+".csv",new Blob([TM.csv(c)],{type:"text/csv"}))},"act sec"));
  if(dec)box.appendChild(cbtn(T("Stop treating this client as a company","Ne plus traiter ce client comme une entreprise"),function(){if(!confirm(T("This removes the travellers, policy and requests. Continue?","Cela supprime les voyageurs, la politique et les demandes. Continuer ?")))return;delete c.co;save(c);logit(c,"company off");CV.tmc=null;crmRender()},"act sec"));
}
/* ---------- server mode (release 274): real roles enforced by the TMC Worker ---------- */
var DEF="https://visa-tmc.goldengatesbuea.workers.dev";
function sget(){try{var m=JSON.parse(localStorage.getItem("vg-tms")||"null");if(m&&typeof m==="object"&&/^[A-Za-z0-9_-]{40,64}$/.test(m.k||"")&&/^https:\/\//.test(m.u||""))return m}catch(e){}return null}
function sset(m){try{if(m)localStorage.setItem("vg-tms",JSON.stringify(m));else localStorage.removeItem("vg-tms")}catch(e){}}
TM.api=function(path,body,u){return fetch((u||(sget()||{}).u||DEF)+path,{method:"POST",headers:{"content-type":"text/plain"},body:JSON.stringify(body),credentials:"omit",referrerPolicy:"no-referrer"}).then(function(r){return r.json().catch(function(){return {ok:false}}).then(function(j){j.status=r.status;return j})}).catch(function(){return {ok:false,e:"net"}})};
function call(path,body){var m=sget();if(!m)return Promise.resolve({ok:false,e:"auth"});body=body||{};body.k=m.k;return TM.api(path,body,m.u)}
function why(j){var E={net:T("No connection to the server.","Pas de connexion au serveur."),auth:T("This phone is no longer a member. Join again with a new invite code.","Ce téléphone n’est plus membre. Rejoignez avec un nouveau code d’invitation."),role:T("Your role does not allow this.","Votre rôle ne le permet pas."),wait:T("Too many tries. Wait a little.","Trop d’essais. Patientez un peu."),code:T("Invite code not valid, used or expired.","Code d’invitation invalide, utilisé ou expiré."),full:T("Limit reached.","Limite atteinte."),gone:T("Not found any more.","Introuvable."),level:T("This trip is above the approval level. Only the owner can approve it, unless it has waited long enough for a backup.","Ce voyage dépasse le niveau d’approbation. Seul le propriétaire peut l’approuver, sauf s’il attend depuis assez longtemps pour un remplaçant."),cxd:T("This trip is cancelled. Undo the cancellation first.","Ce voyage est annulé. Annulez d’abord l’annulation."),notok:T("Only approved trips can be booked.","Seuls les voyages approuvés peuvent être réservés."),trv:T("Choose a traveller listed in the company.","Choisissez un voyageur de la liste de l’entreprise."),busy:T("Someone else changed this. Try again.","Quelqu’un d’autre l’a modifié. Réessayez."),done:T("Already decided.","Déjà décidé."),data:T("Check the fields.","Vérifiez les champs."),lastowner:T("There must be one owner left.","Il doit rester un propriétaire."),nodb:T("The server has no database yet. See the setup steps.","Le serveur n’a pas encore de base de données. Voir les étapes d’installation."),confirm:T("The name does not match.","Le nom ne correspond pas.")};return E[j&&j.e]||T("Something went wrong.","Un problème est survenu.")}
function S(){CV.ts=CV.ts||{v:"home"};return CV.ts}
function msg(box,t,bad){var p=mk("p","m"+(bad?" late":""),t);box.appendChild(p);return p}
function go2(fn){return function(){fn();}}
TM.srvUi=function(box){
  var s=S(),m=sget();
  box.appendChild(cbtn("← "+T("Studio","Studio"),function(){CV.mode="studio";CV.ts=null;crmRender()}));
  box.appendChild(mk("h3","",T("Corporate travel, server mode","Voyages d’affaires, mode serveur")));
  if(!m)return connect(box);
  if(m.r==="traveller")return trvHome(box,m);
  if(m.r==="client")return cliHome(box,m);
  if(s.v==="co"&&s.id)return srvCo(box,m);
  if(s.v==="mem")return srvMem(box,m);
  if(s.v==="log")return srvLog(box,m);
  return srvHome(box,m)};
function connect(box){
  box.appendChild(mk("p","m",T("For TMCs that need real access control. Roles are enforced by the server. Unlike the encrypted team mode, this server can read the data it holds: company names, traveller names, passport expiry dates (never numbers), requests, staff names and an activity log. It is kept until the owner ends the organisation. See the privacy page.","Pour les agences qui ont besoin d’un vrai contrôle d’accès. Les rôles sont appliqués par le serveur. Contrairement au mode équipe chiffré, ce serveur peut lire les données qu’il garde : noms des entreprises et des voyageurs, dates d’expiration des passeports (jamais les numéros), demandes, noms du personnel et journal d’activité. Elles sont gardées jusqu’à ce que le propriétaire mette fin à l’organisation. Voir la page de confidentialité.")));
  var a=card(box,T("Create an organisation (you become the owner)","Créer une organisation (vous en devenez propriétaire)"));
  var u1=field(a,T("Server address","Adresse du serveur"),"text",DEF,200),on=field(a,T("Organisation name","Nom de l’organisation"),"text","",80),nn=field(a,T("Your name","Votre nom"),"text","",40),o1=mk("p","m");
  a.appendChild(cbtn(T("Create","Créer"),function(){o1.textContent="…";TM.api("/t/org/new",{org:on.value,name:nn.value},u1.value.trim()).then(function(j){if(!j.ok){o1.textContent=why(j);return}sset({u:u1.value.trim(),k:j.k,o:j.org,n:nn.value.trim().slice(0,40),r:j.role});S().v="home";crmRender()})}));a.appendChild(o1);
  var b=card(box,T("Join with an invite code","Rejoindre avec un code d’invitation"));
  var u2=field(b,T("Server address","Adresse du serveur"),"text",DEF,200),cd=field(b,T("Invite code (10 letters and numbers)","Code d’invitation (10 lettres et chiffres)"),"text","",10),jn=field(b,T("Your name","Votre nom"),"text","",40),o2=mk("p","m");
  b.appendChild(cbtn(T("Join","Rejoindre"),function(){o2.textContent="…";TM.api("/t/join",{code:cd.value,name:jn.value},u2.value.trim()).then(function(j){if(!j.ok){o2.textContent=why(j);return}sset({u:u2.value.trim(),k:j.k,o:j.org,n:jn.value.trim().slice(0,40),r:j.role});S().v="home";crmRender()})}));b.appendChild(o2);
  checkCard(box,u1);
  box.appendChild(mk("p","m",T("Never paste an invite code or the server address into a chat or a screenshot. The owner sends invite codes privately.","Ne collez jamais un code d’invitation ni l’adresse du serveur dans un chat ou une capture d’écran. Le propriétaire envoie les codes en privé.")))}
function srvHome(box,m){var s=S();
  box.appendChild(mk("p","m",m.o+" · "+m.n+" · "+T("role: ","rôle : ")+m.r));
  var info=mk("p","m","…");box.appendChild(info);
  call("/t/list").then(function(j){
    if(!j.ok){info.textContent=why(j);info.className="m late";if(j.e==="auth"){box.appendChild(cbtn(T("Disconnect this phone","Déconnecter ce téléphone"),function(){sset(null);crmRender()}))}return}
    m.r=j.role;sset(m);info.remove();notesCard(box);
    if(!j.co.length)msg(box,T("No company yet.","Aucune entreprise pour le moment."));
    j.co.forEach(function(x){var b=cbtn(x.name+" · "+x.nt+" "+T("travellers","voyageurs")+(x.np?" · "+x.np+" "+T("to decide","à décider"):""),function(){s.v="co";s.id=x.id;crmRender();window.scrollTo(0,0)});b.style.display="block";b.style.margin="6px 0";box.appendChild(b)});
    if(TM.can("edit",j.role)){var a=card(box,T("Add a company","Ajouter une entreprise")),n=field(a,T("Company name","Nom de l’entreprise"),"text","",80),o=mk("p","m");a.appendChild(cbtn(T("Add","Ajouter"),function(){call("/t/co/new",{name:n.value}).then(function(r){if(!r.ok){o.textContent=why(r);return}s.v="co";s.id=r.id;crmRender()})}));a.appendChild(o)}
    var t=card(box,T("Organisation","Organisation"));
    if(TM.can("decide",j.role)){t.appendChild(cbtn(T("Members","Membres"),function(){s.v="mem";crmRender()}));t.appendChild(cbtn(T("Activity log","Journal d’activité"),function(){s.v="log";crmRender()},"act sec"))}
    t.appendChild(cbtn(T("Leave this organisation","Quitter cette organisation"),function(){if(!confirm(T("Leave? This phone loses access.","Quitter ? Ce téléphone perd l’accès.")))return;call("/t/leave").then(function(r){if(!r.ok){alert(why(r));return}sset(null);S().v="home";crmRender()})},"act sec"));
    t.appendChild(cbtn(T("Disconnect this phone only","Déconnecter ce téléphone seulement"),function(){sset(null);crmRender()},"act sec"))})}
function back(box,t){box.appendChild(cbtn("← "+t,function(){var s=S();s.v="home";s.id=null;crmRender()}))}
function srvMem(box,m){back(box,T("Organisation","Organisation"));box.appendChild(mk("h4","",T("Members","Membres")));var s=S(),o=mk("p","m","…");box.appendChild(o);
  call("/t/mem").then(function(j){if(!j.ok){o.textContent=why(j);return}o.remove();var own=m.r==="owner";
    j.mem.forEach(function(x){var r=mk("p","m",x.name+" · "+x.role+(x.tn?" ("+x.tn+")":"")+(x.uid===j.you?" ("+T("you","vous")+")":"")+" · "+T("last seen ","vu ")+new Date(x.seen).toISOString().slice(0,10));
      if(own&&x.uid!==j.you){var sl=document.createElement("select");(x.role==="traveller"||x.role==="client"?[x.role]:["owner","manager","agent","viewer"]).forEach(function(k){var p=mk("option","",k);p.value=k;sl.appendChild(p)});sl.value=x.role;sl.addEventListener("change",function(){call("/t/mem/role",{u:x.uid,role:sl.value}).then(function(q){if(!q.ok)alert(why(q));crmRender()})});r.appendChild(sl);r.appendChild(cbtn(T("Remove","Retirer"),function(){if(!confirm(T("Remove this member?","Retirer ce membre ?")))return;call("/t/mem/remove",{u:x.uid}).then(function(q){if(!q.ok)alert(why(q));crmRender()})},"act sec"))}
      box.appendChild(r)});
    if(own){var a=card(box,T("Invite someone","Inviter quelqu’un")),rl=pick(a,T("Role","Rôle"),[["agent",T("Agent","Agent")],["manager",T("Manager","Responsable")],["viewer",T("Viewer","Lecteur")],["traveller",T("Traveller (own requests only)","Voyageur (ses demandes seulement)")],["client",T("Client contact (read only, one company)","Contact client (lecture seule, une entreprise)")]],"agent"),ix={},cw=mk("div"),oo=mk("p","m");a.appendChild(cw);rl.addEventListener("change",function(){inviteExtra(cw,rl.value,ix)});a.appendChild(cbtn(T("Create invite code","Créer un code d’invitation"),function(){call("/t/mem/invite",inviteBody(rl.value,ix)).then(function(q){oo.textContent=q.ok?T("Code: ","Code : ")+q.code+T(" (valid 7 days, one use). Send it privately.",", valable 7 jours, une seule utilisation. Envoyez-le en privé."):why(q)})}));a.appendChild(oo);
      var d=card(box,T("Your data","Vos données"));d.appendChild(cbtn(T("Export everything (file)","Tout exporter (fichier)"),function(){call("/t/export").then(function(q){if(!q.ok){alert(why(q));return}saveFile("tmc-export.json",new Blob([JSON.stringify(q,null,1)],{type:"application/json"}))})}));
      d.appendChild(cbtn(T("End the organisation and delete all its data","Mettre fin à l’organisation et supprimer toutes ses données"),function(){var n=prompt(T("Type the organisation name to confirm: ","Saisissez le nom de l’organisation pour confirmer : ")+m.o);if(n==null)return;call("/t/org/end",{confirm:n}).then(function(q){if(!q.ok){alert(why(q));return}sset(null);S().v="home";crmRender()})},"act sec"))}})}
function srvLog(box,m){back(box,T("Organisation","Organisation"));box.appendChild(mk("h4","",T("Activity log","Journal d’activité")));var o=mk("p","m","…");box.appendChild(o);
  call("/t/audit").then(function(j){if(!j.ok){o.textContent=why(j);return}o.remove();if(!j.log.length)msg(box,T("Nothing yet.","Rien pour le moment."));j.log.forEach(function(x){box.appendChild(mk("p","m",new Date(x.ts).toISOString().slice(0,16).replace("T"," ")+" · "+x.who+" · "+x.act+(x.ref?" · "+x.ref:"")))});msg(box,T("Kept 400 days.","Gardé 400 jours."))})}
function srvCo(box,m){var s=S();back(box,T("Companies","Entreprises"));var o=mk("p","m","…");box.appendChild(o);
  call("/t/get",{id:s.id}).then(function(j){if(!j.ok){o.textContent=why(j);return}o.remove();var co=j.co,c={id:s.id,name:j.name,co:co},role=m.r,ed=TM.can("edit",role),dec=TM.can("decide",role),td=today();
    function after(r){if(!r.ok&&r.e!=="policy"){alert(why(r))}crmRender()}
    box.appendChild(mk("h4","",j.name));if(!ed)msg(box,T("Read only: your role is Viewer.","Lecture seule : votre rôle est Lecteur."),1);
    var a=card(box,T("Travellers","Voyageurs")+" ("+co.t.length+")"),lim=new Date(td+"T00:00:00");lim.setMonth(lim.getMonth()+6);
    co.t.forEach(function(x){var w=x.x&&Date.parse(x.x+"T00:00:00")<lim.getTime(),r=mk("p","m"+(w?" late":""),x.n+(x.x?" · "+T("passport to ","passeport jusqu’au ")+x.x:"")+(w?" ⚠":""));if(ed)r.appendChild(cbtn(T("Remove","Retirer"),function(){call("/t/co/trv",{id:s.id,t:co.t.filter(function(y){return y.i!==x.i})}).then(after)},"act sec"));a.appendChild(r)});
    if(ed){var tn=field(a,T("Name","Nom"),"text","",60),tx=field(a,T("Passport expiry date (never the number)","Date d’expiration du passeport (jamais le numéro)"),"date","");a.appendChild(cbtn(T("Add traveller","Ajouter le voyageur"),function(){if(!tn.value.trim())return;call("/t/co/trv",{id:s.id,t:co.t.concat([{n:tn.value,x:tx.value}])}).then(after)}))}
    if(ed)bulkCard(box,co,function(l){call("/t/co/trv",{id:s.id,t:co.t.concat(l)}).then(after)});
    if(dec)forgetCard(box,co,j.name,function(n){call("/t/co/forget",{id:s.id,n:n}).then(after)},true);
    if(ed)gradeCard(box,co,function(n,g){call("/t/co/trv",{id:s.id,t:co.t.map(function(x){return x.n===n?Object.assign({},x,{g:g}):x})}).then(after)});
    if(ed)groupCard(box,co,dec,function(l){var chain=Promise.resolve(),bad=0;l.forEach(function(x){chain=chain.then(function(){return call("/t/co/req",{id:s.id,q:x}).then(function(r){if(!r.ok)bad++})})});chain.then(function(){if(bad)alert(bad+" "+T("requests could not be added (limit reached or data missing).","demandes n’ont pas pu être ajoutées (limite atteinte ou données manquantes)."));after({ok:true})})},function(gp,st){var chain=Promise.resolve(),ok=0,skip=0;co.q.forEach(function(r){if(r.gp!==gp||r.s!=="new")return;chain=chain.then(function(){return call("/t/co/dec",{id:s.id,r:r.i,s:st}).then(function(x){if(x.ok)ok++;else skip++})})});chain.then(function(){alert(ok+" "+T("decided","décidées")+(skip?", "+skip+" "+T("need a decision one by one (policy, level or first approval)","demandent une décision une par une (politique, niveau ou première approbation)"):""));after({ok:true})})});
    if(dec)checkinCard(box,co,s,after);
    if(dec)backupCard(box,j.name,co,role==="owner",function(d){call("/t/co/restore",{id:s.id,data:d}).then(after)});
    var p=card(box,T("Travel policy","Politique de voyage")),cn={eco:T("Economy","Économique"),prem:T("Premium economy","Premium économique"),biz:T("Business","Affaires"),any:T("Any","Toutes")};
    p.appendChild(mk("p","m",T("Spending limit per trip: ","Plafond par voyage : ")+(co.p.m?co.p.m+" "+co.p.u:T("none","aucun"))+" · "+T("Highest cabin: ","Classe maximale : ")+cn[co.p.c]+" · "+T("Notice: ","Préavis : ")+co.p.a+" "+T("days","jours")));
    if(dec){var pf=policyForm(p,co,true);p.appendChild(cbtn(T("Save policy","Enregistrer la politique"),function(){call("/t/co/pol",{id:s.id,p:pf.read()}).then(after)}))}
    budgetCard(box,co);
    var q=card(box,T("Trip requests","Demandes de voyage")+" ("+co.q.length+")"),T2={cost:T("above the spending limit","au-dessus du plafond"),cabin:T("cabin above the policy","classe au-dessus de la politique"),notice:T("booked too late for the notice rule","réservé trop tard pour le préavis"),passport:T("passport too short for the return date","passeport trop court pour la date de retour"),dates:T("return before departure","retour avant le départ")},SN={new:T("Waiting","En attente"),ok:T("Approved","Approuvée"),no:T("Declined","Refusée")};
    co.q.slice().sort(function(x,y){return (y.ts||0)-(x.ts||0)}).forEach(function(r){var iss=TM.check(co,r,td),d=mk("div");d.style.cssText="border-top:1px solid #8884;padding:8px 0";
      d.appendChild(mk("p","m",SN[r.s]+" · "+r.w+" → "+r.d+" · "+(r.a||"?")+" / "+(r.b||"?")+" · "+r.k+" "+r.u+" · "+cn[r.c]+(r.by?" · "+r.by:"")));if(r.nt)d.appendChild(mk("p","m",r.nt));
      reqExtra(d,r,co,ed,function(x){call("/t/co/visa",{id:s.id,r:r.i,vs:x.vs,vd:x.vd,vx:x.vx}).then(after)},function(x){call("/t/co/book",{id:s.id,r:r.i,sp:x.sp,rf:x.rf,pr:x.k,u:x.u,fe:x.fe,clear:x.clear}).then(after)},function(x){call("/t/co/chg",{id:s.id,r:r.i,mode:x.mode,a:x.a,b:x.b,f:x.f,u:x.u,wy:x.wy}).then(after)},function(){savePg({name:j.name,co:co},r)});
      if(iss.length&&r.s==="new")d.appendChild(mk("p","m late","⚠ "+iss.map(function(k){return issText(k)}).join("; ")));
      var lv=r.s==="new"?TM.level(co,r,Date.now()):"",blocked=lv==="owner"&&role!=="owner";
      var st2=r.s==="new"&&role!=="owner"&&lv!=="backup"&&TM.step(co,r);
      if(r.f1&&r.s==="new")d.appendChild(mk("p","m",T("First approval by ","Première approbation par ")+r.f1.n+T(": waiting for the owner."," : en attente du propriétaire.")));
      if(r.gp)d.appendChild(mk("p","m",T("Group: ","Groupe : ")+r.gp));
      if(lv==="owner")d.appendChild(mk("p","m late",blocked?T("Above the approval level: only the owner can approve this trip.","Au-dessus du niveau d’approbation : seul le propriétaire peut approuver ce voyage."):T("Above the approval level: owner decision.","Au-dessus du niveau d’approbation : décision du propriétaire.")));
      if(lv==="backup")d.appendChild(mk("p","m",T("Above the approval level but waiting for ","Au-dessus du niveau d’approbation mais en attente depuis ")+Math.floor((Date.now()-r.ts)/86400000)+T(" days: a manager may approve as backup."," jours : un responsable peut approuver en remplacement.")));
      if(r.s==="new"&&dec){function decide(st){var f=false;if(st==="ok"&&iss.length){if(!confirm(T("This request breaks the policy. Approve anyway?","Cette demande enfreint la politique. Approuver quand même ?")))return;f=true}call("/t/co/dec",{id:s.id,r:r.i,s:st,force:f}).then(after)}
        if(!blocked&&!(st2&&r.f1))d.appendChild(cbtn(st2?T("Give the first approval","Donner la première approbation"):T("Approve","Approuver"),function(){decide("ok")}));d.appendChild(cbtn(T("Decline","Refuser"),function(){decide("no")},"act sec"))}
      if(dec)d.appendChild(cbtn(T("Delete","Supprimer"),function(){if(!confirm(T("Delete this request?","Supprimer cette demande ?")))return;call("/t/co/delreq",{id:s.id,r:r.i}).then(after)},"act sec"));q.appendChild(d)});
    if(ed){q.appendChild(mk("h4","",T("New request","Nouvelle demande")));var w=pick(q,T("Traveller","Voyageur"),co.t.map(function(x){return [x.n,x.n]}).concat(co.t.length?[]:[["",T("(add a traveller first)","(ajoutez d’abord un voyageur)")]]),co.t.length?co.t[0].n:""),ds=field(q,T("Destination","Destination"),"text","",60),da=field(q,T("Departure","Départ"),"date",""),db=field(q,T("Return","Retour"),"date",""),ck=field(q,T("Estimated cost","Coût estimé"),"number",""),cu=field(q,T("Currency","Devise"),"text",co.p.u,3),cc=pick(q,T("Cabin","Classe"),["eco","prem","biz"].map(function(k){return [k,cn[k]]}),"eco"),nt=field(q,T("Note (no passport numbers)","Note (pas de numéro de passeport)"),"text","",120),cx=field(q,T("Cost centre or project (optional)","Centre de coût ou projet (facultatif)"),"text","",30);
      q.appendChild(cbtn(T("Add request","Ajouter la demande"),function(){if(!w.value||!ds.value.trim())return;call("/t/co/req",{id:s.id,q:{cc:cx.value,w:w.value,d:ds.value,a:da.value,b:db.value,k:ck.value,u:cu.value,c:cc.value,nt:nt.value}}).then(after)}))}
    dutyCard(box,co);
    repCard(box,c);stmCard(box,c);packCard(box,c);
    var rp=card(box,T("Report","Rapport")),txt=TM.report(c,td,L==="fr"),pre=mk("p","m",txt);pre.style.whiteSpace="pre-wrap";rp.appendChild(pre);
    rp.appendChild(cbtn(T("Copy","Copier"),function(){try{navigator.clipboard.writeText(txt)}catch(e){}}));
    rp.appendChild(cbtn(T("Save requests as CSV","Enregistrer les demandes en CSV"),function(){saveFile("trips-"+j.name.replace(/[^\w-]+/g,"_").slice(0,30)+".csv",new Blob([TM.csv(c)],{type:"text/csv"}))},"act sec"));
    if(dec)box.appendChild(cbtn(T("Delete this company","Supprimer cette entreprise"),function(){if(!confirm(T("Delete the company with its travellers and requests?","Supprimer l’entreprise avec ses voyageurs et ses demandes ?")))return;call("/t/co/del",{id:s.id}).then(function(r){if(!r.ok)alert(why(r));s.v="home";s.id=null;crmRender()})},"act sec"))})}
/* ---------- release 275: duty of care list, bulk traveller import, server check, passport watch ---------- */
TM.away=function(co,today,days){var e=new Date(today+"T00:00:00");e.setDate(e.getDate()+(days||30));var ed=e.getFullYear()+"-"+("0"+(e.getMonth()+1)).slice(-2)+"-"+("0"+e.getDate()).slice(-2),now=[],soon=[];
  (co.q||[]).forEach(function(q){if(q.s!=="ok"||q.cx||!q.a)return;var b=q.b||q.a;if(q.a<=today&&b>=today)now.push(q);else if(q.a>today&&q.a<=ed)soon.push(q)});
  var by=function(x,y){return x.a<y.a?-1:x.a>y.a?1:0};return {now:now.sort(by),soon:soon.sort(by)}};
TM.parseList=function(text,max){var out=[],seen={};String(text||"").split(/\n/).slice(0,200).forEach(function(l){l=l.trim();if(!l)return;
  var m=l.match(/^(.*?)[,;\t ]+(\d{4}-\d{2}-\d{2})\s*$/),n=(m?m[1]:l).replace(/[,;\t ]+$/,"").trim().slice(0,60),x=m?dt(m[2]):"";
  if(!n||seen[n.toLowerCase()]||out.length>=(max||60))return;seen[n.toLowerCase()]=1;out.push({n:n,x:x})});return out};
function dutyCard(box,co){var td=today(),a=TM.away(co,td,30),c=card(box,T("Duty of care: who is travelling","Devoir de vigilance : qui voyage"));
  c.appendChild(mk("p","m",T("From approved trips only. It is not live tracking.","À partir des voyages approuvés seulement. Ce n’est pas un suivi en direct.")));
  function row(q){return q.w+" → "+q.d+" · "+q.a+(q.b?" / "+q.b:"")}
  c.appendChild(mk("p","m",T("Away now: ","En voyage maintenant : ")+(a.now.length?"":T("nobody","personne"))));a.now.forEach(function(q){c.appendChild(mk("p","m","• "+row(q)))});
  c.appendChild(mk("p","m",T("Leaving in the next 30 days: ","Départs dans les 30 prochains jours : ")+(a.soon.length?"":T("nobody","personne"))));a.soon.forEach(function(q){c.appendChild(mk("p","m","• "+row(q)))})}
function bulkCard(box,co,onAdd){var c=card(box,T("Add several travellers","Ajouter plusieurs voyageurs"));
  c.appendChild(mk("p","m",T("One per line: name, then the passport expiry date (YYYY-MM-DD) if you have it. Never a passport number. Names already in the list are skipped.","Un par ligne : nom, puis la date d’expiration du passeport (AAAA-MM-JJ) si vous l’avez. Jamais de numéro de passeport. Les noms déjà dans la liste sont ignorés.")));
  var ta=document.createElement("textarea");ta.rows=5;ta.style.width="100%";ta.placeholder="Amina Bello, 2027-03-14\nPaul Mbarga";c.appendChild(ta);var o=mk("p","m");
  c.appendChild(cbtn(T("Add them","Les ajouter"),function(){var have={};co.t.forEach(function(x){have[x.n.toLowerCase()]=1});var l=TM.parseList(ta.value,60).filter(function(x){return !have[x.n.toLowerCase()]});
    if(!l.length){o.textContent=T("Nothing new to add.","Rien de nouveau à ajouter.");return}if(co.t.length+l.length>120){o.textContent=T("A company can have 120 travellers at most.","Une entreprise peut avoir 120 voyageurs au maximum.");return}onAdd(l)}));c.appendChild(o)}
function passWatch(box){var td=today(),lim=new Date(td+"T00:00:00");lim.setMonth(lim.getMonth()+6);var lt=lim.getTime(),rows=[];
  corps().forEach(function(c){c.co.t.forEach(function(x){if(x.x&&Date.parse(x.x+"T00:00:00")<lt)rows.push([x.x,x.n,c.name])})});if(!rows.length)return;
  rows.sort(function(a,b){return a[0]<b[0]?-1:1});var c=card(box,T("Passports expiring within 6 months","Passeports expirant sous 6 mois")+" ("+rows.length+")");
  rows.slice(0,40).forEach(function(r){c.appendChild(mk("p","m late",r[1]+" · "+r[2]+" · "+r[0]+(r[0]<td?" ("+T("expired","expiré")+")":"")))})}
function checkCard(box,urlI){var c=card(box,T("Check the server","Vérifier le serveur")),o=mk("p","m");
  c.appendChild(mk("p","m",T("Use this after the Worker is set up. It sends nothing about your data.","À utiliser une fois le Worker installé. Aucune donnée n’est envoyée.")));
  c.appendChild(cbtn(T("Check now","Vérifier maintenant"),function(){o.className="m";o.textContent="…";var u=(urlI&&urlI.value||DEF).trim().replace(/\/+$/,"");
    if(!/^https:\/\/[^\s\/]+$/.test(u)){o.className="m late";o.textContent=T("The address must start with https:// and have no path.","L’adresse doit commencer par https:// et n’avoir aucun chemin.");return}
    fetch(u+"/health",{credentials:"omit",referrerPolicy:"no-referrer"}).then(function(r){return r.json()}).then(function(j){
      if(j&&j.tmc===1&&j.db){o.textContent=T("Working: the server answers and its database is connected.","Ça marche : le serveur répond et sa base de données est connectée.")}
      else if(j&&j.tmc===1){o.className="m late";o.textContent=T("The Worker answers but has no database. Add the D1 binding named DB.","Le Worker répond mais n’a pas de base de données. Ajoutez la liaison D1 nommée DB.")}
      else{o.className="m late";o.textContent=T("This address answers, but it is not the TMC Worker.","Cette adresse répond, mais ce n’est pas le Worker TMC.")}
    }).catch(function(){o.className="m late";o.textContent=T("No answer. Check the address and that the Worker is deployed.","Pas de réponse. Vérifiez l’adresse et que le Worker est déployé.")})}));c.appendChild(o)}
/* ---------- release 276: spend by month, traveller history, pending approvals ---------- */
TM.monthly=function(co){var m={};(co.q||[]).forEach(function(q){if(q.s!=="ok")return;var c=TM.cost(q),k=(q.a||"").slice(0,7)||"----";m[k]=m[k]||{};m[k][c.u]=Math.round(((m[k][c.u]||0)+c.k)*100)/100});
  return Object.keys(m).sort().reverse().map(function(k){return {m:k,v:Object.keys(m[k]).sort().map(function(u){return {u:u,k:m[k][u]}})}})};
TM.history=function(co,name){var l=(co.q||[]).filter(function(q){return q.w===name}).sort(function(a,b){return (b.a||"")<(a.a||"")?-1:(b.a||"")>(a.a||"")?1:0}),n={new:0,ok:0,no:0},sp={};
  l.forEach(function(q){n[q.s]++;if(q.s==="ok"){var c=TM.cost(q);sp[c.u]=Math.round(((sp[c.u]||0)+c.k)*100)/100}});return {list:l,n:n,spend:sp}};
TM.monthCsv=function(c){function e(v){v=String(v==null?"":v);if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}
  var rows=[["company","month of departure","currency","approved spend"]];TM.monthly(c.co).forEach(function(x){x.v.forEach(function(y){rows.push([c.name,x.m,y.u,y.k])})});return rows.map(function(r){return r.map(e).join(",")}).join("\r\n")};
function repCard(box,c){var co=c.co,r=card(box,T("Spend and history","Dépenses et historique")),mo=TM.monthly(co);
  r.appendChild(mk("h4","",T("Approved spend by month of departure","Dépenses approuvées par mois de départ")));
  if(!mo.length)r.appendChild(mk("p","m",T("No approved trips yet.","Aucun voyage approuvé pour le moment.")));
  mo.slice(0,24).forEach(function(x){r.appendChild(mk("p","m",(x.m==="----"?T("No date","Sans date"):x.m)+" : "+x.v.map(function(y){return y.k+" "+y.u}).join(", ")))});
  varianceLines(r,co);
  if(mo.length)r.appendChild(cbtn(T("Save monthly spend as CSV","Enregistrer les dépenses par mois en CSV"),function(){saveFile("spend-"+c.name.replace(/[^\w-]+/g,"_").slice(0,30)+".csv",new Blob([TM.monthCsv(c)],{type:"text/csv"}))},"act sec"));
  r.appendChild(mk("h4","",T("Trip history of a traveller","Historique des voyages d’un voyageur")));
  if(!co.t.length){r.appendChild(mk("p","m",T("Add a traveller first.","Ajoutez d’abord un voyageur."))); return}
  var sl=pick(r,T("Traveller","Voyageur"),co.t.map(function(x){return [x.n,x.n]}),co.t[0].n),out=mk("div");
  function draw(){out.textContent="";var h=TM.history(co,sl.value),sp=Object.keys(h.spend).map(function(u){return h.spend[u]+" "+u}).join(", ");
    out.appendChild(mk("p","m",h.list.length+" "+T("requests","demandes")+" · "+h.n.ok+" "+T("approved","approuvées")+" · "+h.n.no+" "+T("declined","refusées")+" · "+h.n.new+" "+T("waiting","en attente")+" · "+T("approved spend: ","dépenses approuvées : ")+(sp||"0")));
    h.list.slice(0,30).forEach(function(q){out.appendChild(mk("p","m",{new:"…",ok:"✓",no:"✗"}[q.s]+" "+(q.a||"?")+" → "+q.d+" · "+q.k+" "+q.u))})}
  sl.addEventListener("change",draw);r.appendChild(out);draw()}
function pendingAll(box){var rows=[];corps().forEach(function(c){c.co.q.forEach(function(q){if(q.s==="new")rows.push([c,q])})});if(!rows.length)return;
  rows.sort(function(a,b){return (a[1].a||"9")<(b[1].a||"9")?-1:1});var k=card(box,T("Waiting for a decision","En attente de décision")+" ("+rows.length+")");
  rows.slice(0,30).forEach(function(x){var b=cbtn(x[0].name+" · "+x[1].w+" → "+x[1].d+" · "+(x[1].a||"?"),function(){CV.tmc=x[0].id;crmRender();window.scrollTo(0,0)},"act sec");b.style.display="block";b.style.margin="4px 0";k.appendChild(b)})}
/* ---------- release 280: traveller and client logins, notification inbox, cost statement ---------- */
function cabN(){return {eco:T("Economy","Économique"),prem:T("Premium economy","Premium économique"),biz:T("Business","Affaires")}}
function stN(){return {new:T("Waiting","En attente"),ok:T("Approved","Approuvée"),no:T("Declined","Refusée")}}
function issText(k){return {supplier:T("booked with a supplier that is not on the preferred list","réservé chez un fournisseur qui n’est pas sur la liste préférée"),cost:T("above the spending limit","au-dessus du plafond"),cabin:T("cabin above the policy","classe au-dessus de la politique"),notice:T("booked too late for the notice rule","réservé trop tard pour le préavis"),passport:T("passport too short for the return date","passeport trop court pour la date de retour"),dates:T("return before departure","retour avant le départ"),budget:T("over the monthly budget","au-dessus du budget mensuel"),visa:T("visa may not be ready in time","visa peut-être pas prêt à temps"),visaexp:T("visa ends before the trip does","le visa se termine avant la fin du voyage")}[k]||k}
function noteLine(x){var t={new:T("New trip request","Nouvelle demande de voyage"),ok:T("Approved","Approuvée"),no:T("Declined","Refusée"),cx:T("Trip cancelled","Voyage annulé"),ch:T("Trip dates changed","Dates du voyage modifiées"),wt:T("Request waiting for a decision","Demande en attente d’une décision"),go:T("Trip starts tomorrow","Le voyage commence demain"),ci:T("Safety check: please confirm you are safe","Contrôle de sécurité : merci de confirmer que vous allez bien"),hp:T("A traveller needs help","Un voyageur a besoin d’aide")}[x.kind]||x.kind;
  return new Date(x.ts).toISOString().slice(0,16).replace("T"," ")+" · "+t+" : "+String(x.ref||"").replace(" > "," → ")+(x.co?" · "+x.co:"")}
/* release 285: phone alerts. The phone registers its own push address with visa-push and gives the server only an opaque id; the alert text is generic. */
function alertRow(c){call("/t/me").then(function(m){if(!m.ok||!m.pa)return;
  var st=mk("p","m",""),paint=function(on){st.textContent=on?T("Phone alerts are on for this phone.","Les alertes sont activées pour ce téléphone."):T("Phone alerts are off.","Les alertes sont désactivées.")};
  if(typeof pushOK!=="function"||!pushOK()){st.textContent=T("This phone or browser cannot receive alerts from this page. On iPhone, add the app to the Home Screen first.","Ce téléphone ou ce navigateur ne peut pas recevoir d’alertes depuis cette page. Sur iPhone, ajoutez d’abord l’application à l’écran d’accueil.");c.appendChild(st);return}
  paint(!!m.ps);c.appendChild(st);
  c.appendChild(cbtn(T("Turn on phone alerts","Activer les alertes sur ce téléphone"),function(){st.textContent="…";
    Notification.requestPermission().then(function(p){if(p!=="granted")throw "denied";return navigator.serviceWorker.ready}).then(function(reg){return reg.pushManager.getSubscription().then(function(x){return x||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pushKey(PUSHKEY)})})}).then(function(sub){return pushPost("/tmn/reg",{ep:sub.endpoint})}).then(function(r){if(!r||!r.ok)throw "net";return call("/t/push",{sid:r.id})}).then(function(r){if(!r||!r.ok)throw "net";paint(true)}).catch(function(e){st.textContent=e==="denied"?T("Notifications are blocked for this app. Allow them in your phone or browser settings, then try again.","Les notifications sont bloquées pour cette application. Autorisez-les dans les réglages du téléphone ou du navigateur, puis réessayez."):T("Could not turn on phone alerts. Check your connection and try again.","Impossible d’activer les alertes. Vérifiez votre connexion et réessayez.")})},"act"));
  c.appendChild(cbtn(T("Turn off phone alerts","Désactiver les alertes"),function(){call("/t/push",{sid:""}).then(function(r){if(r&&r.ok)paint(false)})},"act sec"))})}
function notesCard(box){var c=card(box,T("Notifications","Notifications")),o=mk("p","m","…");c.appendChild(o);alertRow(c);
  call("/t/notes").then(function(j){if(!j.ok){o.textContent=why(j);return}
    o.textContent=j.notes.length?(j.unread?j.unread+" "+T("new","nouvelle(s)"):T("Nothing new.","Rien de nouveau.")):T("No notifications yet. They appear here when a request needs a decision or has been decided. Open this screen to see them, or turn on phone alerts below if your organisation offers them.","Pas encore de notification. Elles apparaissent ici quand une demande attend une décision ou a été décidée. Ouvrez cet écran pour les voir, ou activez les alertes sur téléphone ci-dessous si votre organisation les propose.");
    j.notes.slice(0,10).forEach(function(x){var p=mk("p","m"+(x.seen?"":" late"),(x.seen?"":"● ")+noteLine(x));c.appendChild(p)});
    if(j.unread)c.appendChild(cbtn(T("Mark all as read","Tout marquer comme lu"),function(){call("/t/notes/read").then(function(){crmRender()})},"act sec"))})}
function leaveCard(box){var t=card(box,T("This phone","Ce téléphone"));
  t.appendChild(cbtn(T("Leave this organisation","Quitter cette organisation"),function(){if(!confirm(T("Leave? This phone loses access.","Quitter ? Ce téléphone perd l’accès.")))return;call("/t/leave").then(function(r){if(!r.ok){alert(why(r));return}sset(null);S().v="home";crmRender()})},"act sec"));
  t.appendChild(cbtn(T("Disconnect this phone only","Déconnecter ce téléphone seulement"),function(){sset(null);crmRender()},"act sec"))}
function trvHome(box,m){var info=mk("p","m","…");box.appendChild(info);
  call("/t/my/list").then(function(j){
    if(!j.ok){info.textContent=why(j);info.className="m late";leaveCard(box);return}
    info.remove();box.appendChild(mk("p","m",m.o+" · "+m.n+" · "+T("traveller","voyageur")));box.appendChild(mk("h4","",j.company+" · "+j.traveller));
    var p=j.policy||{};box.appendChild(mk("p","m",T("Travel policy: ","Politique de voyage : ")+T("limit per trip ","plafond par voyage ")+(p.m?p.m+" "+p.u:T("none","aucun"))+" · "+T("highest cabin ","classe maximale ")+({eco:cabN().eco,prem:cabN().prem,biz:cabN().biz,any:T("any","toutes")}[p.c]||"")+" · "+T("notice ","préavis ")+(p.a||0)+" "+T("days","jours")));
    if((j.ci||[]).length){var k=card(box,T("Safety check","Contrôle de sécurité"));k.appendChild(mk("p","m late",j.ci[0].msg||T("Please confirm that you are safe.","Merci de confirmer que vous allez bien.")));k.appendChild(cbtn(T("I am safe","Je vais bien"),function(){call("/t/my/ci",{s:"ok"}).then(function(){crmRender()})}));k.appendChild(cbtn(T("I need help","J’ai besoin d’aide"),function(){call("/t/my/ci",{s:"help"}).then(function(){crmRender()})},"act sec"))}
    notesCard(box);
    var q=card(box,T("My trip requests","Mes demandes de voyage")+" ("+j.requests.length+")");
    if(!j.requests.length)q.appendChild(mk("p","m",T("No request yet.","Aucune demande pour le moment.")));
    j.requests.forEach(function(r){q.appendChild(mk("p","m",(r.cx?T("Cancelled","Annulée"):stN()[r.s])+" · "+r.d+" · "+(r.a||"?")+" / "+(r.b||"?")+" · "+r.k+" "+r.u+" · "+cabN()[r.c]));
      if(r.s==="ok"&&!r.cx)q.appendChild(cbtn(T("Save to my calendar (.ics)","Ajouter à mon calendrier (.ics)"),function(){saveIcs(Object.assign({w:j.traveller},r))},"act sec"));
      if(r.s==="ok"&&!r.cx)q.appendChild(cbtn(T("Save my trip summary (web page)","Enregistrer mon résumé de voyage (page web)"),function(){savePg({name:j.company,co:{t:[],q:[],p:{}}},Object.assign({w:j.traveller},r))},"act sec"));
      if((r.issues&&r.issues.length)||(r.soft&&r.soft.length))q.appendChild(mk("p","m late","⚠ "+(r.issues||[]).concat(r.soft||[]).map(issText).join("; ")))});
    var f=card(box,T("New trip request","Nouvelle demande de voyage")),ds=field(f,T("Destination","Destination"),"text","",60),da=field(f,T("Departure","Départ"),"date",""),db=field(f,T("Return","Retour"),"date",""),ck=field(f,T("Estimated cost","Coût estimé"),"number",""),cu=field(f,T("Currency (3 letters)","Devise (3 lettres)"),"text",p.u||"XAF",3),cc=pick(f,T("Cabin","Classe"),[["eco",cabN().eco],["prem",cabN().prem],["biz",cabN().biz]],"eco"),nt=field(f,T("Reason or note","Motif ou note"),"text","",200),cx=field(f,T("Cost centre or project (optional)","Centre de coût ou projet (facultatif)"),"text","",30),o=mk("p","m");
    f.appendChild(cbtn(T("Send the request","Envoyer la demande"),function(){if(!ds.value.trim()){o.textContent=T("Enter a destination.","Indiquez une destination.");return}o.textContent="…";
      call("/t/my/req",{q:{cc:cx.value,d:ds.value,a:da.value,b:db.value,k:ck.value,u:cu.value,c:cc.value,nt:nt.value}}).then(function(r){if(!r.ok){o.textContent=why(r);return}crmRender()})}));f.appendChild(o);
    box.appendChild(mk("p","m",T("Your manager decides. Never type a passport number: only the expiry date is kept, by your company.","Votre responsable décide. N’écrivez jamais de numéro de passeport : seule la date d’expiration est conservée, par votre entreprise.")));
    leaveCard(box)})}
function cliHome(box,m){var info=mk("p","m","…");box.appendChild(info);
  call("/t/client/get").then(function(j){
    if(!j.ok){info.textContent=why(j);info.className="m late";leaveCard(box);return}
    info.remove();box.appendChild(mk("p","m",m.o+" · "+m.n+" · "+T("client contact (read only)","contact client (lecture seule)")));box.appendChild(mk("h4","",j.company));
    var sp=Object.keys(j.spend).map(function(u){return j.spend[u]+" "+u}).join(", ");
    box.appendChild(mk("p","m",j.count.ok+" "+T("approved","approuvées")+" · "+j.count.no+" "+T("declined","refusées")+" · "+j.count.new+" "+T("waiting","en attente")+" · "+T("approved spend: ","dépenses approuvées : ")+(sp||"0")));
    notesCard(box);
    var q=card(box,T("Trip requests","Demandes de voyage")+" ("+j.requests.length+")");
    j.requests.slice().sort(function(x,y){return (y.a||"")<(x.a||"")?-1:1}).slice(0,80).forEach(function(r){q.appendChild(mk("p","m",(r.cx?T("Cancelled","Annulée")+(r.cx.f?" ("+T("fee ","frais ")+r.cx.f+" "+r.cx.u+")":""):stN()[r.s])+" · "+r.w+" → "+r.d+" · "+(r.a||"?")+" / "+(r.b||"?")+" · "+(r.bk?r.bk.k+" "+r.bk.u+" ("+T("booked","réservé")+")":r.k+" "+r.u)+" · "+cabN()[r.c]+(r.cc?" · "+r.cc:"")))});
    stmCard(box,{id:"cli",name:j.company,co:{q:j.requests,t:[],p:{},on:1}});
    box.appendChild(mk("p","m",T("Amounts are the estimated costs typed in the requests, for planning. They are not invoices.","Les montants sont les coûts estimés saisis dans les demandes, pour la planification. Ce ne sont pas des factures.")));
    leaveCard(box)})}
/* invite for the two restricted roles: needs the company, and for a traveller the listed name */
function inviteExtra(cw,role,ix){cw.textContent="";ix.co=null;ix.tn=null;if(role!=="traveller"&&role!=="client")return;
  var o=mk("p","m","…");cw.appendChild(o);
  call("/t/list").then(function(j){o.remove();if(!j.ok){cw.appendChild(mk("p","m late",why(j)));return}
    if(!j.co.length){cw.appendChild(mk("p","m late",T("Add a company first.","Ajoutez d’abord une entreprise.")));return}
    ix.co=pick(cw,T("Company","Entreprise"),j.co.map(function(x){return [x.id,x.name]}),j.co[0].id);
    if(role!=="traveller")return;var tw=mk("div");cw.appendChild(tw);
    function fill(){tw.textContent="";ix.tn=null;call("/t/get",{id:ix.co.value}).then(function(g){if(!g.ok)return;
      if(!g.co.t.length){tw.appendChild(mk("p","m late",T("This company has no traveller yet. Add the traveller to the company first.","Cette entreprise n’a pas encore de voyageur. Ajoutez d’abord le voyageur à l’entreprise.")));return}
      ix.tn=pick(tw,T("Which traveller is this person?","Quel voyageur est cette personne ?"),g.co.t.map(function(x){return [x.n,x.n]}),g.co.t[0].n)})}
    ix.co.addEventListener("change",fill);fill()})}
function inviteBody(role,ix){var b={role:role};if(role==="traveller"||role==="client"){b.co=ix.co?ix.co.value:"";if(role==="traveller")b.tn=ix.tn?ix.tn.value:""}return b}
/* cost statement of approved trips: a printable web page. It is a statement of estimated costs, not a tax invoice. */
TM.stmt=function(c,month,ag,fr){var TT=function(a,b){return fr?b:a};
  function e(v){return String(v==null?"":v).replace(/[&<>"']/g,function(ch){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]})}
  var rows=(c.co.q||[]).filter(function(q){return q.s==="ok"&&(!month||(q.a||"").slice(0,7)===month)}).sort(function(x,y){return (x.a||"")<(y.a||"")?-1:(x.a||"")>(y.a||"")?1:0}),tot={};
  rows.forEach(function(q){var v=TM.cost(q);tot[v.u]=Math.round(((tot[v.u]||0)+v.k)*100)/100});var hasCc=rows.some(function(q){return q.cc});
  var ini=String(c.name||"").split(/\s+/).map(function(w){return w.charAt(0)}).join("").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,4)||"CO";
  var ref="STM-"+(month?month.replace("-",""):"ALL")+"-"+ini,td=new Date().toISOString().slice(0,10),cn={eco:TT("Economy","Économique"),prem:TT("Premium economy","Premium économique"),biz:TT("Business","Affaires")};
  var h='<!doctype html><html lang="'+(fr?"fr":"en")+'"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(ref)+'</title><style>body{font:15px/1.5 system-ui,sans-serif;max-width:760px;margin:24px auto;padding:0 16px;color:#111}h1{font-size:1.4rem;margin:.2em 0}table{border-collapse:collapse;width:100%;margin:12px 0}th,td{border-bottom:1px solid #ccc;padding:6px 8px;text-align:left}td.n,th.n{text-align:right}.m{color:#555;font-size:.9rem}.hd{white-space:pre-wrap}@media print{body{margin:0}}</style></head><body>';
  if(ag&&ag.h)h+='<p class="hd">'+e(ag.h)+'</p>';
  h+='<h1>'+TT("Cost statement","Relevé de coûts")+'</h1><p class="m">'+TT("Reference","Référence")+': '+e(ref)+' · '+TT("Date","Date")+': '+e(td)+'</p><p><b>'+e(c.name)+'</b><br>'+(month?TT("Trips departing in ","Voyages au départ en ")+e(month):TT("All approved trips","Tous les voyages approuvés"))+'</p>';
  if(!rows.length)h+='<p>'+TT("No approved trips.","Aucun voyage approuvé.")+'</p>';
  else{h+='<table><tr><th>'+TT("Traveller","Voyageur")+'</th><th>'+TT("Destination","Destination")+'</th><th>'+TT("Dates","Dates")+'</th><th>'+TT("Cabin","Classe")+'</th>'+(hasCc?'<th>'+TT("Cost centre","Centre de coût")+'</th>':'')+'<th class="n">'+TT("Cost","Coût")+'</th></tr>';
    rows.forEach(function(q){h+='<tr><td>'+e(q.w)+'</td><td>'+e(q.d)+'</td><td>'+e(q.a||"?")+' / '+e(q.b||"?")+'</td><td>'+e(cn[q.c]||q.c)+'</td>'+(hasCc?'<td>'+e(q.cc||"")+'</td>':'')+'<td class="n">'+e(TM.cost(q).k)+' '+e(TM.cost(q).u)+' <span class="m">'+(q.cx?TT("cancelled, fee only","annulé, frais seulement"):q.bk?TT("booked","réservé"):TT("estimate","estimation"))+'</span></td></tr>'});
    h+='</table><p><b>'+TT("Total","Total")+':</b> '+Object.keys(tot).sort().map(function(u){return e(tot[u])+' '+e(u)}).join(' · ')+'</p>'}
  if(ag&&ag.n)h+='<p class="hd">'+e(ag.n)+'</p>';
  h+='<p class="m">'+TT("This is a statement of the costs of approved trips, for information. Prices marked booked were recorded by the agent; the others are estimates. It is not a tax invoice. Amounts in different currencies are never added together.","Ceci est un relevé des coûts des voyages approuvés, à titre d’information. Les prix marqués réservé ont été enregistrés par l’agent ; les autres sont des estimations. Ce n’est pas une facture fiscale. Les montants en devises différentes ne sont jamais additionnés.")+'</p></body></html>';
  return h};
function stmCard(box,c){var co=c.co,mo=TM.monthly(co);if(!mo.length&&!(co.q||[]).some(function(q){return q.s==="ok"}))return;
  var k=card(box,T("Cost statement","Relevé de coûts")),ag={h:"",n:""};try{var sv=JSON.parse(localStorage.getItem("vg-stm")||"null");if(sv&&typeof sv==="object"){ag.h=String(sv.h||"").slice(0,500);ag.n=String(sv.n||"").slice(0,300)}}catch(e){}
  k.appendChild(mk("p","m",T("A printable page of the approved trips for one month or all of them, with totals per currency. It is a statement of estimated costs, not a tax invoice: use your accounting software for legal invoices. Open the saved file and use Print to make a PDF.","Une page imprimable des voyages approuvés pour un mois ou pour tous, avec les totaux par devise. C’est un relevé de coûts estimés, pas une facture fiscale : utilisez votre logiciel de comptabilité pour les factures légales. Ouvrez le fichier enregistré et utilisez Imprimer pour faire un PDF.")));
  var ms=pick(k,T("Period","Période"),[["",T("All approved trips","Tous les voyages approuvés")]].concat(mo.filter(function(x){return x.m!=="----"}).slice(0,24).map(function(x){return [x.m,x.m]})),""),
    hd=document.createElement("textarea");hd.rows=3;hd.maxLength=500;hd.value=ag.h;hd.style.width="100%";var l1=mk("label","",T("Your details on top (name, address, tax number if you wish)","Vos coordonnées en haut (nom, adresse, numéro fiscal si vous le souhaitez)"));l1.style.display="block";l1.style.marginTop="8px";k.appendChild(l1);k.appendChild(hd);
  var nt=document.createElement("textarea");nt.rows=2;nt.maxLength=300;nt.value=ag.n;nt.style.width="100%";var l2=mk("label","",T("Note under the totals (optional)","Note sous les totaux (facultatif)"));l2.style.display="block";l2.style.marginTop="8px";k.appendChild(l2);k.appendChild(nt);
  k.appendChild(cbtn(T("Save the statement (web page)","Enregistrer le relevé (page web)"),function(){var a={h:hd.value.slice(0,500),n:nt.value.slice(0,300)};try{localStorage.setItem("vg-stm",JSON.stringify(a))}catch(e){}
    saveFile("statement-"+String(c.name).replace(/[^\w-]+/g,"_").slice(0,30)+(ms.value?"-"+ms.value:"")+".html",new Blob([TM.stmt(c,ms.value,a,L==="fr")],{type:"text/html"}))}));
  k.appendChild(mk("p","m",T("Your details are kept on this phone only.","Vos coordonnées restent seulement sur ce téléphone.")))}
/* ---------- release 281: visa tracker, booked cost, cost centres and budgets ---------- */
function visaN(){return {"":T("not checked","non vérifié"),no:T("not needed","non nécessaire"),need:T("needed, not applied yet","nécessaire, pas encore demandé"),app:T("applied","demandé"),ok:T("granted","accordé")}}
function waText(r){var o=r.w+", ";if(r.cx)return o+T("your trip to "+r.d+" is cancelled.","votre voyage à "+r.d+" est annulé.");
  return o+T("your trip to "+r.d+" ("+(r.a||"?")+" to "+(r.b||"?")+") is approved.","votre voyage à "+r.d+" ("+(r.a||"?")+" au "+(r.b||"?")+") est approuvé.")+(r.ch?T(" The dates were changed."," Les dates ont été modifiées."):"")+(r.bk&&(r.bk.sp||r.bk.rf)?T(" Booking: "," Réservation : ")+[r.bk.sp,r.bk.rf].filter(Boolean).join(", ")+".":"")}
function savePg(c,r){saveFile("trip-"+String(r.w).replace(/[^\w-]+/g,"_").slice(0,20)+"-"+String(r.d).replace(/[^\w-]+/g,"_").slice(0,20)+".html",new Blob([TM.trip(c,r,agGet(),L==="fr",today())],{type:"text/html"}))}
function chgBox(d,r,onChg,onPage){var det=document.createElement("details");det.appendChild(mk("summary","",T("Change, cancel or message","Modifier, annuler ou écrire")));
  if(!r.cx){var a=field(det,T("New departure","Nouveau départ"),"date",r.a||""),b=field(det,T("New return","Nouveau retour"),"date",r.b||"");
    det.appendChild(cbtn(T("Save the new dates","Enregistrer les nouvelles dates"),function(){if(!a.value)return;onChg({mode:"date",a:a.value,b:b.value})}));
    var f=field(det,T("Cancellation fee actually charged (0 if none)","Frais d’annulation réellement facturés (0 si aucun)"),"number",0),wy=field(det,T("Reason (optional, no passport numbers)","Motif (facultatif, pas de numéro de passeport)"),"text","",100);
    det.appendChild(cbtn(T("Cancel this trip","Annuler ce voyage"),function(){if(!confirm(T("Cancel this trip? Only the cancellation fee will count as spend.","Annuler ce voyage ? Seuls les frais d’annulation compteront comme dépense.")))return;onChg({mode:"cancel",f:f.value,u:r.bk?r.bk.u:r.u,wy:wy.value})},"act sec"))}
  else det.appendChild(cbtn(T("Undo the cancellation","Annuler l’annulation"),function(){onChg({mode:"restore"})},"act sec"));
  if(!r.cx&&onPage)det.appendChild(cbtn(T("Save the trip summary (web page)","Enregistrer le résumé du voyage (page web)"),onPage,"act sec"));
  if(!r.cx)det.appendChild(cbtn(T("Save a calendar file (.ics)","Enregistrer un fichier calendrier (.ics)"),function(){saveIcs(r)},"act sec"));
  det.appendChild(cbtn(T("Message the traveller on WhatsApp","Écrire au voyageur sur WhatsApp"),function(){window.open("https://wa.me/?text="+encodeURIComponent(waText(r)),"_blank","noopener")},"act sec"));d.appendChild(det)}
function reqExtra(d,r,co,ed,onVisa,onBook,onChg,onPage){var bits=[],VT=visaN();
  if(r.cx)bits.push(T("CANCELLED","ANNULÉ")+(r.cx.f?" · "+T("fee ","frais ")+r.cx.f+" "+r.cx.u:"")+(r.cx.wy?" · "+r.cx.wy:""));
  if(r.ch)bits.push(T("Dates changed ","Dates modifiées ")+r.ch+"×");
  if(r.cc)bits.push(T("Cost centre: ","Centre de coût : ")+r.cc);
  bits.push(T("Visa: ","Visa : ")+VT[r.vs||""]+(r.vs==="app"&&r.vd?" ("+r.vd+")":"")+(r.vs==="ok"&&r.vx?" "+T("until ","jusqu’au ")+r.vx:""));
  if(r.s==="ok"&&!r.cx)bits.push(r.bk?T("Booked: ","Réservé : ")+r.bk.k+" "+r.bk.u+(r.bk.sp?" · "+r.bk.sp:"")+(r.bk.rf?" · "+r.bk.rf:"")+" ("+T("estimate ","estimation ")+r.k+" "+r.u+")":T("Not booked yet","Pas encore réservé"));
  d.appendChild(mk("p","m",bits.join(" · ")));
  var sw=TM.soft(co,r,today());if(sw.length)d.appendChild(mk("p","m late","⚠ "+sw.map(issText).join("; ")));
  if(!ed||r.s==="no")return;
  if(r.s==="ok"&&onChg)chgBox(d,r,onChg,onPage);
  if(r.cx)return;
  var det=document.createElement("details");det.appendChild(mk("summary","",T("Visa and booking","Visa et réservation")));
  var vo=[["",VT[""]],["no",VT.no],["need",VT.need],["app",VT.app],["ok",VT.ok]];
  var vs=pick(det,T("Visa status","État du visa"),vo,r.vs||""),vd=field(det,T("Applied on","Demandé le"),"date",r.vd||""),vx=field(det,T("Visa valid until","Visa valable jusqu’au"),"date",r.vx||"");
  det.appendChild(cbtn(T("Save the visa status","Enregistrer l’état du visa"),function(){onVisa({vs:vs.value,vd:vd.value,vx:vx.value})}));
  if(r.s==="ok"){var sp=field(det,T("Supplier (airline, hotel, agency)","Fournisseur (compagnie, hôtel, agence)"),"text",r.bk?r.bk.sp:"",60),dl=(function(){var l=document.createElement("datalist");l.id="tmcps"+Math.random().toString(36).slice(2,7);((co.p||{}).ps||[]).forEach(function(v){var o=document.createElement("option");o.value=v;l.appendChild(o)});det.appendChild(l);sp.setAttribute("list",l.id);return l})(),rf=field(det,T("Booking reference","Référence de réservation"),"text",r.bk?r.bk.rf:"",40),kk=field(det,T("Booked price","Prix réservé"),"number",r.bk?r.bk.k:""),uu=field(det,T("Currency (3 letters)","Devise (3 lettres)"),"text",r.bk?r.bk.u:r.u,3),fe=field(det,T("Agency fee charged to the client (optional)","Frais d’agence facturés au client (facultatif)"),"number",r.bk&&r.bk.fe?r.bk.fe:"");
    det.appendChild(cbtn(T("Save the booking","Enregistrer la réservation"),function(){if(kk.value==="")return;onBook({sp:sp.value,rf:rf.value,k:kk.value,u:uu.value,fe:fe.value})}));
    if(r.bk)det.appendChild(cbtn(T("Clear the booking","Effacer la réservation"),function(){onBook({clear:true})},"act sec"))}
  d.appendChild(det)}
/* one set of policy fields for both modes; read() returns the policy ready to save */
function policyForm(p,co,srv){var cn={eco:T("Economy","Économique"),prem:T("Premium economy","Premium économique"),biz:T("Business","Affaires"),any:T("Any","Toutes")},P=co.p||{};
  var pm=field(p,T("Spending limit per trip (0 = none)","Plafond par voyage (0 = aucun)"),"number",P.m),pu=field(p,T("Currency (3 letters)","Devise (3 lettres)"),"text",P.u,3),pa=field(p,T("Minimum notice before departure (days)","Préavis minimum avant le départ (jours)"),"number",P.a),pc=pick(p,T("Highest cabin allowed","Classe maximale autorisée"),CAB.map(function(k){return [k,cn[k]]}),P.c),
    pb=field(p,T("Monthly budget for the company (0 = none, in the currency above)","Budget mensuel de l’entreprise (0 = aucun, dans la devise ci-dessus)"),"number",P.bm||0),
    pv=field(p,T("Warn if a visa is not ready this many days before departure","Avertir si un visa n’est pas prêt tant de jours avant le départ"),"number",P.vl==null?21:P.vl);
  var pao=null,pbd=null;
  if(srv){pao=field(p,T("Approval level: trips costing this much or more need the owner (0 = managers approve everything)","Niveau d’approbation : les voyages à ce montant ou plus demandent le propriétaire (0 = les responsables approuvent tout)"),"number",P.ao||0);
    pbd=field(p,T("Backup: after this many days waiting, managers may approve those too (0 = never)","Remplaçant : après ce nombre de jours d’attente, les responsables peuvent aussi les approuver (0 = jamais)"),"number",P.bd||0)}
  var pa2=null;if(srv)pa2=field(p,T("Two-step approval: from this amount a manager gives a first approval and the owner the last (0 = off)","Approbation en deux temps : à partir de ce montant un responsable donne une première approbation et le propriétaire la dernière (0 = désactivé)"),"number",P.a2||0);
  var gl=mk("label","",T("Grades: one per line, grade, highest cabin (eco, prem, biz, any), limit per trip (for example Manager, biz, 2000)","Grades : un par ligne, grade, classe maximale (eco, prem, biz, any), plafond par voyage (par exemple Responsable, biz, 2000)"));gl.style.display="block";gl.style.marginTop="8px";
  var gta=document.createElement("textarea");gta.rows=3;gta.style.width="100%";gta.value=gradeLines(P.gr);p.appendChild(gl);p.appendChild(gta);
  var sl=mk("label","",T("Preferred suppliers: one per line. A booking with another supplier shows a warning.","Fournisseurs préférés : un par ligne. Une réservation chez un autre fournisseur affiche un avertissement."));sl.style.display="block";sl.style.marginTop="8px";
  var sta=document.createElement("textarea");sta.rows=3;sta.style.width="100%";sta.value=(P.ps||[]).join("\n");p.appendChild(sl);p.appendChild(sta);
  var cl=mk("label","",T("Cost-centre budgets: one per line, code then monthly amount (for example SALES, 5000)","Budgets par centre de coût : un par ligne, code puis montant mensuel (par exemple VENTES, 5000)"));cl.style.display="block";cl.style.marginTop="8px";
  var ta=document.createElement("textarea");ta.rows=3;ta.style.width="100%";ta.value=(P.cb||[]).map(function(x){return x.c+", "+x.m}).join("\n");p.appendChild(cl);p.appendChild(ta);
  return {read:function(){var cb=[];String(ta.value||"").split(/\n/).slice(0,40).forEach(function(l){var m=l.trim().match(/^(.*?)[,;\t ]+(\d+(?:[.,]\d+)?)\s*$/);if(m&&ccode(m[1])&&cb.length<20)cb.push({c:ccode(m[1]),m:nm(String(m[2]).replace(",","."))})});
    return {m:pm.value,u:pu.value,a:pa.value,c:pc.value,bm:pb.value,vl:pv.value,cb:cb,ao:pao?pao.value:(P.ao||0),bd:pbd?pbd.value:(P.bd||0),a2:pa2?pa2.value:(P.a2||0),gr:parseGrades(gta.value),ps:parseLines(sta.value,20,40)}}}}
function forgetCard(box,co,cname,onErase,srv){
  var names={};co.t.forEach(function(x){names[x.n]=1});co.q.forEach(function(x){names[x.w]=1});var list=Object.keys(names);if(!list.length)return;
  var c=card(box,T("Forget a traveller","Oublier un voyageur"));
  c.appendChild(mk("p","m",T("Removes the traveller and all their trip requests from this company"+(srv?", their login, and the lines about them in the notifications and the activity log":"")+". Save their data first if they ask for a copy. This cannot be undone.","Supprime le voyageur et toutes ses demandes de voyage de cette entreprise"+(srv?", sa connexion, et les lignes le concernant dans les notifications et le journal d’activité":"")+". Enregistrez d’abord ses données s’il en demande une copie. Cette action est irréversible.")));
  var w=pick(c,T("Traveller","Voyageur"),list.map(function(n){return [n,n]}),list[0]);
  c.appendChild(cbtn(T("Save this traveller’s data (file)","Enregistrer les données de ce voyageur (fichier)"),function(){var n=w.value,o={exported:new Date().toISOString().slice(0,10),company:cname||"",traveller:co.t.filter(function(y){return y.n===n})[0]||null,requests:co.q.filter(function(y){return y.w===n})};saveFile("traveller-"+n.replace(/[^\w-]+/g,"_").slice(0,30)+".json",new Blob([JSON.stringify(o,null,1)],{type:"application/json"}))},"act sec"));
  var cf=field(c,T("Type the name to confirm","Saisissez le nom pour confirmer"),"text","",60);
  c.appendChild(cbtn(T("Erase this traveller","Effacer ce voyageur"),function(){if(cf.value.trim().toLowerCase()!==String(w.value).toLowerCase()){alert(T("The name does not match.","Le nom ne correspond pas."));return}onErase(w.value)},"act sec"))}
function budgetCard(box,co){var p=co.p||{};if(!(p.bm>0)&&!(p.cb||[]).length)return;
  var c=card(box,T("Budgets","Budgets")),d=new Date(),ms=[],i;for(i=0;i<3;i++){var x=new Date(d.getFullYear(),d.getMonth()+i,1);ms.push(x.getFullYear()+"-"+("0"+(x.getMonth()+1)).slice(-2))}
  c.appendChild(mk("p","m",T("Approved trips count at their booked price, or their estimate if not booked, in the policy currency ","Les voyages approuvés comptent à leur prix réservé, ou à leur estimation s’ils ne sont pas réservés, dans la devise de la politique ")+p.u+"."));
  ms.forEach(function(m){c.appendChild(mk("h4","",m));TM.budget(co,m).forEach(function(x){var pc=Math.round(x.use/x.lim*100);c.appendChild(mk("p","m"+(pc>=100?" late":""),(x.c||T("Company","Entreprise"))+" : "+x.use+" / "+x.lim+" "+p.u+" ("+pc+"%)"+(pc>=100?" ⚠ "+T("over budget","budget dépassé"):pc>=80?" ⚠ "+T("nearly used","presque utilisé"):"")))})})}
function varianceLines(r,co){var v=TM.variance(co);if(!v.approved)return;
  r.appendChild(mk("h4","",T("Booked price against estimate","Prix réservé et estimation")));
  r.appendChild(mk("p","m",v.booked+" / "+v.approved+" "+T("approved trips have a recorded booking.","voyages approuvés ont une réservation enregistrée.")));
  var fm=TM.fees(co),fk=Object.keys(fm);if(fk.length)r.appendChild(mk("p","m",T("Agency fees recorded: ","Frais d’agence enregistrés : ")+fk.map(function(u){return fm[u]+" "+u}).join(", ")));
  v.rows.forEach(function(x){var df=Math.round((x.act-x.est)*100)/100;r.appendChild(mk("p","m"+(df>0?" late":""),x.u+" : "+T("estimate ","estimation ")+x.est+" · "+T("booked ","réservé ")+x.act+" · "+(df>0?"+":"")+df+" ("+x.n+" "+T("trips","voyages")+")"))})}
/* ---------- release 284: report pack and trip summary pages ---------- */
function pgEsc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(ch){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]})}
var PG_CSS='body{font:15px/1.5 system-ui,sans-serif;max-width:760px;margin:24px auto;padding:0 16px;color:#111}h1{font-size:1.4rem;margin:.2em 0}h2{font-size:1.05rem;margin:1.2em 0 .3em}table{border-collapse:collapse;width:100%;margin:8px 0}th,td{border-bottom:1px solid #ccc;padding:6px 8px;text-align:left;vertical-align:top}th.n,td.n{text-align:right}.m{color:#555;font-size:.9rem}.hd{white-space:pre-wrap}.w{color:#a00}@media print{body{margin:0}}';
function pgHead(title,fr){return '<!doctype html><html lang="'+(fr?"fr":"en")+'"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+pgEsc(title)+'</title><style>'+PG_CSS+'</style></head><body>'}
function addTo(m,u,k){m[u]=Math.round(((m[u]||0)+k)*100)/100}
/* the numbers of the report pack for one month (departure month) or all trips; pure, so it can be tested */
TM.packData=function(co,month,today){
  var rows=(co.q||[]).filter(function(q){return !month||(q.a||"").slice(0,7)===month});
  var n={all:rows.length,ok:0,no:0,wait:0,cx:0},spend={},byCc={},byTr={},fees={},cxFees={},visa=[];
  rows.forEach(function(q){
    if(q.s==="ok"){if(q.cx){n.cx++;addTo(cxFees,q.cx.u,q.cx.f)}else n.ok++;var c=TM.cost(q);addTo(spend,c.u,c.k);var cc=q.cc||"-";(byCc[cc]=byCc[cc]||{})[c.u]=Math.round((((byCc[cc]||{})[c.u]||0)+c.k)*100)/100;(byTr[q.w]=byTr[q.w]||{})[c.u]=Math.round((((byTr[q.w]||{})[c.u]||0)+c.k)*100)/100;
      if(!q.cx&&(q.a||"")>=today&&q.vs!=="ok"&&q.vs!=="no")visa.push({w:q.w,d:q.d,a:q.a,vs:q.vs||""})}
    else if(q.s==="no")n.no++;else n.wait++});
  var sub={q:rows.filter(function(q){return q.s==="ok"&&!q.cx})},vr=TM.variance(sub);
  var f=TM.fees(sub);Object.keys(f).forEach(function(u){fees[u]=f[u]});
  var lim=new Date(today+"T00:00:00");lim.setMonth(lim.getMonth()+6);var pass=[];
  (co.t||[]).forEach(function(x){if(x.x&&Date.parse(x.x+"T00:00:00")<lim.getTime())pass.push({n:x.n,x:x.x})});
  return {n:n,spend:spend,byCc:byCc,byTr:byTr,fees:fees,cxFees:cxFees,visa:visa.sort(function(a,b){return a.a<b.a?-1:1}),variance:vr,pass:pass}};
function money(m){var k=Object.keys(m).sort();return k.length?k.map(function(u){return m[u]+" "+u}).join(" · "):"0"}
TM.pack=function(c,month,ag,fr,today){var TT=function(a,b){return fr?b:a},P=TM.packData(c.co,month,today),VT=visaN();
  var ini=String(c.name||"").split(/\s+/).map(function(w){return w.charAt(0)}).join("").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,4)||"CO";
  var h=pgHead("RPT-"+(month?month.replace("-",""):"ALL")+"-"+ini,fr);
  if(ag&&ag.h)h+='<p class="hd">'+pgEsc(ag.h)+'</p>';
  h+='<h1>'+TT("Travel report","Rapport de voyages")+'</h1><p class="m">'+pgEsc(c.name)+' · '+(month?TT("Trips departing in ","Voyages au départ en ")+pgEsc(month):TT("All trips","Tous les voyages"))+' · '+pgEsc(today)+'</p>';
  h+='<h2>'+TT("Requests","Demandes")+'</h2><p>'+P.n.all+' '+TT("requests","demandes")+': '+P.n.ok+' '+TT("approved","approuvées")+', '+P.n.no+' '+TT("declined","refusées")+', '+P.n.wait+' '+TT("waiting","en attente")+', '+P.n.cx+' '+TT("cancelled","annulées")+'.</p>';
  h+='<h2>'+TT("Spend","Dépenses")+'</h2><p><b>'+pgEsc(money(P.spend))+'</b> <span class="m">'+TT("booked price where recorded, else estimate; cancelled trips count their fee only","prix réservé s’il est saisi, sinon estimation ; les voyages annulés ne comptent que leurs frais")+'</span></p>';
  function tbl(title,m){var k=Object.keys(m).sort();if(!k.length)return "";var s='<h2>'+title+'</h2><table>';k.forEach(function(x){s+='<tr><td>'+pgEsc(x==="-"?TT("(no cost centre)","(sans centre de coût)"):x)+'</td><td class="n">'+pgEsc(money(m[x]))+'</td></tr>'});return s+'</table>'}
  h+=tbl(TT("By cost centre","Par centre de coût"),P.byCc)+tbl(TT("By traveller","Par voyageur"),P.byTr);
  if(Object.keys(P.cxFees).length)h+='<h2>'+TT("Cancellations","Annulations")+'</h2><p>'+P.n.cx+' '+TT("cancelled, fees ","annulés, frais ")+pgEsc(money(P.cxFees))+'</p>';
  if(P.variance.rows.length){h+='<h2>'+TT("Booked price against estimate","Prix réservé et estimation")+'</h2><table>';P.variance.rows.forEach(function(x){var df=Math.round((x.act-x.est)*100)/100;h+='<tr><td>'+pgEsc(x.u)+'</td><td class="n">'+TT("estimate ","estimation ")+x.est+'</td><td class="n">'+TT("booked ","réservé ")+x.act+'</td><td class="n'+(df>0?' w':'')+'">'+(df>0?"+":"")+df+'</td></tr>'});h+='</table>'}
  if(Object.keys(P.fees).length)h+='<p>'+TT("Agency fees recorded: ","Frais d’agence enregistrés : ")+pgEsc(money(P.fees))+'</p>';
  if(P.visa.length){h+='<h2>'+TT("Visa to follow up (coming trips)","Visas à suivre (voyages à venir)")+'</h2><table>';P.visa.forEach(function(x){h+='<tr><td>'+pgEsc(x.w)+' → '+pgEsc(x.d)+'</td><td>'+pgEsc(x.a)+'</td><td>'+pgEsc(VT[x.vs])+'</td></tr>'});h+='</table>'}
  if(P.pass.length)h+='<h2>'+TT("Passports expiring within 6 months","Passeports expirant sous 6 mois")+'</h2><p class="w">'+pgEsc(P.pass.map(function(x){return x.n+" ("+x.x+")"}).join(", "))+'</p>';
  if(ag&&ag.n)h+='<p class="hd">'+pgEsc(ag.n)+'</p>';
  return h+'<p class="m">'+TT("Prepared from the trip requests kept in this app. It is a management summary, not an accounting document.","Préparé à partir des demandes de voyage conservées dans cette application. C’est un résumé de gestion, pas un document comptable.")+'</p></body></html>'};
TM.packCsv=function(c,month,today){function e(v){v=String(v==null?"":v);if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}
  var P=TM.packData(c.co,month,today),rows=[["company","period","section","item","currency","amount","count"]],pe=month||"all";
  function add(sec,it,u,a,n){rows.push([c.name,pe,sec,it,u,a,n==null?"":n])}
  add("requests","all","","",P.n.all);add("requests","approved","","",P.n.ok);add("requests","declined","","",P.n.no);add("requests","waiting","","",P.n.wait);add("requests","cancelled","","",P.n.cx);
  Object.keys(P.spend).forEach(function(u){add("spend","total",u,P.spend[u])});
  Object.keys(P.byCc).forEach(function(k){Object.keys(P.byCc[k]).forEach(function(u){add("cost centre",k,u,P.byCc[k][u])})});
  Object.keys(P.byTr).forEach(function(k){Object.keys(P.byTr[k]).forEach(function(u){add("traveller",k,u,P.byTr[k][u])})});
  Object.keys(P.cxFees).forEach(function(u){add("cancellation fees","total",u,P.cxFees[u])});
  Object.keys(P.fees).forEach(function(u){add("agency fees","total",u,P.fees[u])});
  P.variance.rows.forEach(function(x){add("estimate",x.u,x.u,x.est,x.n);add("booked",x.u,x.u,x.act,x.n)});
  P.visa.forEach(function(x){add("visa to follow up",x.w+" > "+x.d+" ("+x.a+")","","",null)});
  P.pass.forEach(function(x){add("passport within 6 months",x.n,"","",null)});
  return rows.map(function(r){return r.map(e).join(",")}).join("\r\n")};
/* a one-trip summary for the traveller; not a ticket, not a visa, not a confirmation */
TM.trip=function(c,r,ag,fr,today){var TT=function(a,b){return fr?b:a},VT=visaN(),cn={eco:TT("Economy","Économique"),prem:TT("Premium economy","Premium économique"),biz:TT("Business","Affaires")};
  var h=pgHead(TT("Trip summary","Résumé de voyage")+" "+r.w,fr);if(ag&&ag.h)h+='<p class="hd">'+pgEsc(ag.h)+'</p>';
  h+='<h1>'+TT("Trip summary","Résumé de voyage")+'</h1><p class="m">'+pgEsc(c.name)+' · '+pgEsc(today)+'</p><table>';
  function row(a,b){if(b!=="")h+='<tr><th>'+a+'</th><td>'+pgEsc(b)+'</td></tr>'}
  row(TT("Traveller","Voyageur"),r.w);row(TT("Destination","Destination"),r.d);row(TT("Departure","Départ"),r.a||"");row(TT("Return","Retour"),r.b||"");row(TT("Cabin","Classe"),cn[r.c]||"");
  if(r.bk){row(TT("Supplier","Fournisseur"),r.bk.sp||"");row(TT("Booking reference","Référence de réservation"),r.bk.rf||"")}
  row(TT("Visa","Visa"),VT[r.vs||""]+(r.vs==="app"&&r.vd?" ("+r.vd+")":"")+(r.vs==="ok"&&r.vx?" "+TT("valid until ","valable jusqu’au ")+r.vx:""));
  if(r.nt)row(TT("Note","Note"),r.nt);h+='</table>';
  var tr=(c.co.t||[]).filter(function(x){return x.n===r.w})[0],warn="";
  if(tr&&tr.x){var lim=new Date((r.b||r.a||today)+"T00:00:00");lim.setMonth(lim.getMonth()+6);if(Date.parse(tr.x+"T00:00:00")<lim.getTime())warn=TT("Your passport on file ends on "+tr.x+", less than 6 months after this trip. Many countries refuse entry in that case: check before you travel.","Votre passeport enregistré expire le "+tr.x+", moins de 6 mois après ce voyage. Beaucoup de pays refusent l’entrée dans ce cas : vérifiez avant de partir.")}
  if(warn)h+='<p class="w">'+pgEsc(warn)+'</p>';
  h+='<h2>'+TT("Before you travel","Avant de partir")+'</h2><ul><li>'+TT("Check that your passport is valid for at least 6 months after your return.","Vérifiez que votre passeport est valable au moins 6 mois après votre retour.")+'</li><li>'+TT("Check the entry and visa rules for your nationality with the embassy or the official site of the destination.","Vérifiez les règles d’entrée et de visa pour votre nationalité auprès de l’ambassade ou du site officiel de la destination.")+'</li><li>'+TT("Keep your tickets, booking confirmations and insurance with you, on paper or on your phone.","Gardez avec vous vos billets, confirmations de réservation et assurance, sur papier ou sur téléphone.")+'</li></ul>';
  if(ag&&ag.n)h+='<p class="hd">'+pgEsc(ag.n)+'</p>';
  return h+'<p class="m">'+TT("This summary was prepared by your travel agency from its records. It is not a ticket, a visa or an official booking confirmation: the supplier’s own documents are the reference.","Ce résumé a été préparé par votre agence de voyages à partir de ses dossiers. Ce n’est ni un billet, ni un visa, ni une confirmation de réservation officielle : les documents du fournisseur font foi.")+'</p></body></html>'};
function agGet(){var ag={h:"",n:""};try{var sv=JSON.parse(localStorage.getItem("vg-stm")||"null");if(sv&&typeof sv==="object"){ag.h=String(sv.h||"").slice(0,500);ag.n=String(sv.n||"").slice(0,300)}}catch(e){}return ag}
function packCard(box,c){var co=c.co;if(!(co.q||[]).length)return;
  var k=card(box,T("Report pack","Rapport de voyages")),mo=TM.monthly(co);
  k.appendChild(mk("p","m",T("A printable management summary: requests, spend by cost centre and traveller, cancellations, booked price against estimate, agency fees, visas to follow up and passports ending soon. It uses the details you typed for the cost statement.","Un résumé de gestion imprimable : demandes, dépenses par centre de coût et par voyageur, annulations, prix réservé et estimation, frais d’agence, visas à suivre et passeports bientôt expirés. Il utilise les coordonnées saisies pour le relevé de coûts.")));
  var ms=pick(k,T("Period","Période"),[["",T("All trips","Tous les voyages")]].concat(mo.filter(function(x){return x.m!=="----"}).slice(0,24).map(function(x){return [x.m,x.m]})),""),nm=String(c.name).replace(/[^\w-]+/g,"_").slice(0,30);
  k.appendChild(cbtn(T("Save the report (web page)","Enregistrer le rapport (page web)"),function(){saveFile("report-"+nm+(ms.value?"-"+ms.value:"")+".html",new Blob([TM.pack(c,ms.value,agGet(),L==="fr",today())],{type:"text/html"}))}));
  k.appendChild(cbtn(T("Save the summary (CSV)","Enregistrer le résumé (CSV)"),function(){saveFile("report-"+nm+(ms.value?"-"+ms.value:"")+".csv",new Blob([TM.packCsv(c,ms.value,today())],{type:"text/csv"}))},"act sec"))}

/* ---------- release 287: grades, groups, check-ins, calendar file, backup ---------- */
var GRC={eco:"eco",economy:"eco","économique":"eco",economique:"eco",prem:"prem",premium:"prem",biz:"biz",business:"biz",affaires:"biz",any:"any",toutes:"any",all:"any"};
function gradeLines(gr){return (gr||[]).map(function(x){return x.g+", "+x.c+(x.m>0?", "+x.m:"")}).join("\n")}
function parseGrades(t){var o=[];String(t||"").split(/\n/).slice(0,20).forEach(function(l){var p=l.split(/[,;]/).map(function(x){return x.trim()});if(!p[0]||o.length>=10)return;var c=GRC[String(p[1]||"any").toLowerCase()]||"any";o.push({g:str(p[0],20),c:c,m:nm(String(p[2]||"0").replace(",","."))})});return o}
function parseLines(t,n,w){var o=[];String(t||"").split(/\n/).forEach(function(l){l=str(l.trim(),w);if(l&&o.length<n&&o.indexOf(l)<0)o.push(l)});return o}
TM.ics=function(r,fr){if(r.cx||!r.a)return "";var TT=function(a,b){return fr?b:a};
  function esc(v){return String(v==null?"":v).replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\r?\n/g,"\\n")}
  var b=r.b||r.a,en=new Date(b+"T00:00:00Z");en.setUTCDate(en.getUTCDate()+1);
  var desc=[r.bk&&r.bk.sp?TT("Supplier: ","Fournisseur : ")+r.bk.sp:"",r.bk&&r.bk.rf?TT("Booking reference: ","Référence de réservation : ")+r.bk.rf:"",r.nt||""].filter(Boolean).join("\n");
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Global Visa//Trip//EN","CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:"+(r.i||"t")+"-"+r.a.replace(/-/g,"")+"@global-visa","DTSTAMP:"+new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z","DTSTART;VALUE=DATE:"+r.a.replace(/-/g,""),"DTEND;VALUE=DATE:"+en.toISOString().slice(0,10).replace(/-/g,""),"SUMMARY:"+esc(TT("Trip: ","Voyage : ")+r.d),"DESCRIPTION:"+esc(desc),"END:VEVENT","END:VCALENDAR"].join("\r\n")+"\r\n"};
function saveIcs(r){var t=TM.ics(r,L==="fr");if(!t)return;saveFile("trip-"+String(r.d).replace(/[^\w-]+/g,"_").slice(0,20)+".ics",new Blob([t],{type:"text/calendar"}))}
function gradeCard(box,co,onSave){if(!co.t.length)return;var c=card(box,T("Traveller grades","Grades des voyageurs"));
  c.appendChild(mk("p","m",T("A grade is a word you choose, for example Manager. In the policy, a line per grade gives it its own highest cabin and spending limit. A traveller with no grade follows the main policy.","Un grade est un mot que vous choisissez, par exemple Responsable. Dans la politique, une ligne par grade lui donne sa propre classe maximale et son propre plafond. Un voyageur sans grade suit la politique générale.")));
  c.appendChild(mk("p","m",co.t.filter(function(x){return x.g}).map(function(x){return x.n+" : "+x.g}).join(" · ")||T("No grade set yet.","Aucun grade défini pour le moment.")));
  var w=pick(c,T("Traveller","Voyageur"),co.t.map(function(x){return [x.n,x.n]}),co.t[0].n),g=field(c,T("Grade (empty to remove)","Grade (vide pour retirer)"),"text",co.t[0].g||"",20);
  w.onchange=function(){var x=co.t.filter(function(y){return y.n===w.value})[0];g.value=x&&x.g||""};
  c.appendChild(cbtn(T("Save the grade","Enregistrer le grade"),function(){onSave(w.value,g.value.trim())}))}
function groupCard(box,co,dec,onMake,onDecide){if(!co.t.length)return;var c=card(box,T("Group trip","Voyage de groupe"));
  c.appendChild(mk("p","m",T("One request per traveller with the same trip and a group name, so you can approve them together. Each request is still checked against the policy on its own.","Une demande par voyageur avec le même voyage et un nom de groupe, pour les approuver ensemble. Chaque demande est quand même contrôlée seule selon la politique.")));
  var gp=field(c,T("Group name (for example Conference May)","Nom du groupe (par exemple Conférence mai)"),"text","",40),ds=field(c,T("Destination","Destination"),"text","",60),da=field(c,T("Departure","Départ"),"date",""),db=field(c,T("Return","Retour"),"date",""),ck=field(c,T("Estimated cost per traveller","Coût estimé par voyageur"),"number",""),cu=field(c,T("Currency (3 letters)","Devise (3 lettres)"),"text",(co.p||{}).u||"XAF",3),cn=cabN(),cc=pick(c,T("Cabin","Classe"),[["eco",cn.eco],["prem",cn.prem],["biz",cn.biz]],"eco"),cx=field(c,T("Cost centre (optional)","Centre de coût (facultatif)"),"text","",12);
  var ta=document.createElement("textarea");ta.rows=4;ta.style.width="100%";ta.placeholder=T("Traveller names, one per line, as in your list","Noms des voyageurs, un par ligne, comme dans votre liste");c.appendChild(ta);var o=mk("p","m");c.appendChild(o);
  c.appendChild(cbtn(T("Create the requests","Créer les demandes"),function(){var by={};co.t.forEach(function(x){by[x.n.toLowerCase()]=x.n});var names=[],miss=[];parseLines(ta.value,60,60).forEach(function(n){var h=by[n.toLowerCase()];if(h){if(names.indexOf(h)<0)names.push(h)}else miss.push(n)});
    if(!gp.value.trim()||!ds.value.trim()||!names.length){o.textContent=T("Enter a group name, a destination and at least one traveller from your list.","Indiquez un nom de groupe, une destination et au moins un voyageur de votre liste.");return}
    if(miss.length&&!confirm(T("Not in your list, skipped: ","Pas dans votre liste, ignorés : ")+miss.join(", ")+"\n"+T("Continue?","Continuer ?")))return;
    onMake(names.map(function(n){return {w:n,d:ds.value,a:da.value,b:db.value,k:ck.value,u:cu.value,c:cc.value,cc:cx.value,gp:gp.value.trim()}}))}));
  if(dec){var g={};co.q.forEach(function(r){if(r.gp&&r.s==="new")g[r.gp]=(g[r.gp]||0)+1});Object.keys(g).forEach(function(k){var d=mk("div");d.style.cssText="border-top:1px solid #8884;padding:8px 0";d.appendChild(mk("p","m",k+" · "+g[k]+" "+T("waiting","en attente")));
    d.appendChild(cbtn(T("Approve all waiting","Approuver toutes celles en attente"),function(){onDecide(k,"ok")}));d.appendChild(cbtn(T("Decline all waiting","Refuser toutes celles en attente"),function(){onDecide(k,"no")},"act sec"));c.appendChild(d)})}}
function checkinCard(box,co,s,after){var c=card(box,T("Safety check-in","Contrôle de sécurité"));
  c.appendChild(mk("p","m",T("Ask the travellers who are away now to confirm they are safe. They get a notification and answer with one tap. You see who answered and who needs help.","Demandez aux voyageurs actuellement en déplacement de confirmer qu’ils vont bien. Ils reçoivent une notification et répondent d’une touche. Vous voyez qui a répondu et qui a besoin d’aide.")));
  var ds=field(c,T("Only travellers whose destination contains (empty = all away now)","Seulement les voyageurs dont la destination contient (vide = tous ceux en déplacement)"),"text","",60),ms=field(c,T("Message to them (optional)","Message pour eux (facultatif)"),"text","",140),o=mk("p","m");c.appendChild(o);
  c.appendChild(cbtn(T("Start a check-in","Lancer un contrôle"),function(){o.textContent="…";call("/t/co/ci",{id:s.id,dst:ds.value,msg:ms.value}).then(function(r){if(r.ok){after(r);return}o.textContent=r.e==="none"?T("No approved trip is under way for that destination today.","Aucun voyage approuvé n’est en cours pour cette destination aujourd’hui."):why(r)})}));
  (co.ci||[]).forEach(function(ci){var d=mk("div");d.style.cssText="border-top:1px solid #8884;padding:8px 0";var h=T("Check-in","Contrôle")+" "+new Date(ci.at).toISOString().slice(0,16).replace("T"," ")+(ci.dst?" · "+ci.dst:"");d.appendChild(mk("h4","",h));if(ci.msg)d.appendChild(mk("p","m",ci.msg));
    ci.r.forEach(function(y){d.appendChild(mk("p","m"+(y.s==="help"?" late":""),y.n+" : "+(y.s==="ok"?T("safe","va bien"):y.s==="help"?"⚠ "+T("NEEDS HELP","A BESOIN D’AIDE"):T("no answer yet","pas encore de réponse"))))});
    d.appendChild(cbtn(T("Close this check-in","Clore ce contrôle"),function(){call("/t/co/cidel",{id:s.id,r:ci.i}).then(after)},"act sec"));c.appendChild(d)})}
function backupCard(box,cname,co,canRestore,onRestore){var c=card(box,T("Backup of this company","Sauvegarde de cette entreprise"));
  c.appendChild(mk("p","m",T("Save everything of this company (travellers, policy, requests) in one file, and put it back later. The file holds names and passport expiry dates, so keep it safe. Restoring replaces what is there now.","Enregistrez tout ce qui concerne cette entreprise (voyageurs, politique, demandes) dans un fichier, et remettez-le plus tard. Le fichier contient des noms et des dates d’expiration de passeport : gardez-le en lieu sûr. La restauration remplace ce qui existe maintenant.")));
  c.appendChild(cbtn(T("Save a backup (file)","Enregistrer une sauvegarde (fichier)"),function(){saveFile("backup-"+String(cname).replace(/[^\w-]+/g,"_").slice(0,30)+".json",new Blob([JSON.stringify({v:1,exported:today(),name:cname,co:co})],{type:"application/json"}))},"act sec"));
  if(canRestore){var f=document.createElement("input");f.type="file";f.accept=".json,application/json";f.style.display="block";f.style.marginTop="8px";c.appendChild(f);var o=mk("p","m");c.appendChild(o);
    f.onchange=function(){var fl=f.files&&f.files[0];if(!fl)return;if(fl.size>400000){o.textContent=T("This file is too big.","Ce fichier est trop gros.");return}var rd=new FileReader();rd.onload=function(){var j;try{j=JSON.parse(String(rd.result))}catch(e){o.textContent=T("This is not a backup file.","Ce n’est pas un fichier de sauvegarde.");return}
      var d=j&&typeof j==="object"?(j.co||j):null;if(!d||!Array.isArray(d.t)||!Array.isArray(d.q)){o.textContent=T("This is not a backup file.","Ce n’est pas un fichier de sauvegarde.");return}
      if(!confirm(T("Replace this company’s data with the file? This cannot be undone.","Remplacer les données de cette entreprise par le fichier ? Cette action est irréversible.")))return;onRestore(d)};rd.readAsText(fl)}}}

})();
