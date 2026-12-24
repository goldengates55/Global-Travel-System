/* Global Visa: corporate travel for travel management companies (release 273).
   A company is an ordinary client record with an extra field "co" (travellers, travel policy, trip requests).
   Because it is part of the client record, it travels through the existing encrypted Team sync and the backups,
   and nothing new is sent anywhere. Roles (owner, manager, agent, viewer) are chosen on each phone and hide or lock
   screens in the app. They are NOT enforced by a server in this mode: anyone holding the team key can read the data. */
(function(){
var CAB=["eco","prem","biz","any"],ST=["new","ok","no"];
function str(v,n){return typeof v==="string"?v.slice(0,n):""}
function dt(v){return typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(Date.parse(v+"T00:00:00"))?v:""}
function nm(v){v=+v;return isFinite(v)&&v>=0&&v<1e12?Math.round(v*100)/100:0}
function rid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
/* the cleaner used by crmClean, so a record from another phone can never carry odd data */
window.TMC={clean:function(o){
  if(!o||typeof o!=="object"||!o.on)return undefined;
  var r={on:1,t:[],p:{m:0,u:"XAF",a:0,c:"any"},q:[]};
  (Array.isArray(o.t)?o.t:[]).slice(0,60).forEach(function(x){if(x&&typeof x==="object"&&str(x.n,60).trim())r.t.push({i:str(x.i,20)||rid(),n:str(x.n,60).trim(),x:dt(x.x)})});
  if(o.p&&typeof o.p==="object"){r.p.m=nm(o.p.m);r.p.u=str(o.p.u,3).toUpperCase().replace(/[^A-Z]/g,"")||"XAF";r.p.a=Math.min(365,Math.max(0,Math.round(+o.p.a||0)));r.p.c=CAB.indexOf(o.p.c)>=0?o.p.c:"any"}
  (Array.isArray(o.q)?o.q:[]).slice(0,80).forEach(function(x){if(!x||typeof x!=="object"||!str(x.w,60).trim())return;
    r.q.push({i:str(x.i,20)||rid(),w:str(x.w,60).trim(),d:str(x.d,60),a:dt(x.a),b:dt(x.b),k:nm(x.k),u:str(x.u,3).toUpperCase().replace(/[^A-Z]/g,"")||r.p.u,c:CAB.indexOf(x.c)>=0&&x.c!=="any"?x.c:"eco",s:ST.indexOf(x.s)>=0?x.s:"new",by:str(x.by,30),at:+x.at||0,nt:str(x.nt,120),ts:+x.ts||0})});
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
TM.check=function(co,q,today){var I=[],p=co.p||{},tr=null;
  if(p.m&&q.k>p.m&&(!q.u||q.u===p.u))I.push("cost");
  if(p.c&&p.c!=="any"&&(CR[q.c]||1)>(CR[p.c]||9))I.push("cabin");
  var d=Date.parse((q.a||"")+"T00:00:00"),t=Date.parse((today||"")+"T00:00:00");
  if(p.a&&!isNaN(d)&&!isNaN(t)&&Math.round((d-t)/864e5)<p.a)I.push("notice");
  (co.t||[]).forEach(function(x){if(x.n===q.w)tr=x});
  if(tr&&tr.x&&q.b){var lim=new Date(q.b+"T00:00:00");lim.setMonth(lim.getMonth()+6);if(Date.parse(tr.x+"T00:00:00")<lim.getTime())I.push("passport")}
  if(q.a&&q.b&&q.b<q.a)I.push("dates");
  return I};
TM.report=function(c,today,fr){var co=c.co,L=[],sp={},n={new:0,ok:0,no:0};
  (co.q||[]).forEach(function(q){n[q.s]++;if(q.s==="ok"){sp[q.u]=(sp[q.u]||0)+q.k}});
  var f=function(e,r){return fr?r:e};
  L.push(c.name+" - "+f("travel report","rapport de voyages")+" "+today);
  L.push(f("Travellers: ","Voyageurs : ")+co.t.length);
  L.push(f("Requests: ","Demandes : ")+co.q.length+" ("+f("waiting ","en attente ")+n.new+", "+f("approved ","approuvées ")+n.ok+", "+f("declined ","refusées ")+n.no+")");
  var ks=Object.keys(sp);L.push(f("Approved spend: ","Dépenses approuvées : ")+(ks.length?ks.map(function(k){return Math.round(sp[k]*100)/100+" "+k}).join(", "):"0"));
  var lim=new Date(today+"T00:00:00");lim.setMonth(lim.getMonth()+6);var lt=lim.getTime(),al=[];
  co.t.forEach(function(x){if(x.x&&Date.parse(x.x+"T00:00:00")<lt)al.push(x.n+" ("+x.x+")")});
  L.push(f("Passports expiring within 6 months: ","Passeports expirant sous 6 mois : ")+(al.length?al.join(", "):f("none","aucun")));
  var up=co.q.filter(function(q){return q.s==="ok"&&q.a>=today}).sort(function(a,b){return a.a<b.a?-1:1}).slice(0,10);
  if(up.length){L.push(f("Coming trips:","Voyages à venir :"));up.forEach(function(q){L.push("- "+q.a+" "+q.w+" > "+q.d)})}
  return L.join("\n")};
TM.csv=function(c){function e(v){v=String(v==null?"":v);if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}
  var rows=[["company","traveller","destination","depart","return","cost","currency","cabin","status","decided by"]];
  (c.co.q||[]).forEach(function(q){rows.push([c.name,q.w,q.d,q.a,q.b,q.k,q.u,q.c,q.s,q.by])});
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
  /* policy */
  var p=card(box,T("Travel policy","Politique de voyage"));
  var cn={eco:T("Economy","Économique"),prem:T("Premium economy","Premium économique"),biz:T("Business","Affaires"),any:T("Any","Toutes")};
  p.appendChild(mk("p","m",T("Spending limit per trip: ","Plafond par voyage : ")+(co.p.m?co.p.m+" "+co.p.u:T("none","aucun"))+" · "+T("Highest cabin: ","Classe maximale : ")+cn[co.p.c]+" · "+T("Notice: ","Préavis : ")+co.p.a+" "+T("days","jours")));
  if(TM.can("policy",role)){var pm=field(p,T("Spending limit per trip (0 = none)","Plafond par voyage (0 = aucun)"),"number",co.p.m),pu=field(p,T("Currency (3 letters)","Devise (3 lettres)"),"text",co.p.u,3),pa=field(p,T("Minimum notice before departure (days)","Préavis minimum avant le départ (jours)"),"number",co.p.a),pc=pick(p,T("Highest cabin allowed","Classe maximale autorisée"),CAB.map(function(k){return [k,cn[k]]}),co.p.c);
    p.appendChild(cbtn(T("Save policy","Enregistrer la politique"),function(){co.p={m:nm(pm.value),u:pu.value.toUpperCase().replace(/[^A-Z]/g,"")||"XAF",a:Math.min(365,Math.max(0,Math.round(+pa.value||0))),c:pc.value};save(c);logit(c,"policy changed");crmRender()}))}
  /* requests */
  var q=card(box,T("Trip requests","Demandes de voyage")+" ("+co.q.length+")");
  var T2={cost:T("above the spending limit","au-dessus du plafond"),cabin:T("cabin above the policy","classe au-dessus de la politique"),notice:T("booked too late for the notice rule","réservé trop tard pour le préavis"),passport:T("passport too short for the return date","passeport trop court pour la date de retour"),dates:T("return before departure","retour avant le départ")};
  var SN={new:T("Waiting","En attente"),ok:T("Approved","Approuvée"),no:T("Declined","Refusée")};
  co.q.slice().sort(function(x,y){return (y.ts||0)-(x.ts||0)}).forEach(function(r){var iss=TM.check(co,r,td),d=mk("div");d.style.cssText="border-top:1px solid #8884;padding:8px 0";
    d.appendChild(mk("p","m",SN[r.s]+" · "+r.w+" → "+r.d+" · "+(r.a||"?")+" / "+(r.b||"?")+" · "+r.k+" "+r.u+" · "+cn[r.c]+(r.by?" · "+r.by:"")));
    if(r.nt)d.appendChild(mk("p","m",r.nt));
    if(iss.length&&r.s==="new")d.appendChild(mk("p","m late","⚠ "+iss.map(function(k){return T2[k]}).join("; ")));
    if(r.s==="new"&&dec){var by=(function(){try{return staffOn()?String(staffGet().n).slice(0,30):role}catch(e){return role}})();
      d.appendChild(cbtn(T("Approve","Approuver"),function(){if(iss.length&&!confirm(T("This request breaks the policy. Approve anyway?","Cette demande enfreint la politique. Approuver quand même ?")))return;r.s="ok";r.by=by;r.at=Date.now();save(c);logit(c,"approved "+r.w);crmRender()}));
      d.appendChild(cbtn(T("Decline","Refuser"),function(){r.s="no";r.by=by;r.at=Date.now();save(c);logit(c,"declined "+r.w);crmRender()},"act sec"))}
    if(dec)d.appendChild(cbtn(T("Delete","Supprimer"),function(){if(!confirm(T("Delete this request?","Supprimer cette demande ?")))return;co.q=co.q.filter(function(y){return y.i!==r.i});save(c);logit(c,"request deleted");crmRender()},"act sec"));
    q.appendChild(d)});
  if(ed&&co.q.length<80){q.appendChild(mk("h4","",T("New request","Nouvelle demande")));
    var w=pick(q,T("Traveller","Voyageur"),co.t.map(function(x){return [x.n,x.n]}).concat(co.t.length?[]:[["",T("(add a traveller first)","(ajoutez d’abord un voyageur)")]]),co.t.length?co.t[0].n:""),
      ds=field(q,T("Destination","Destination"),"text","",60),da=field(q,T("Departure","Départ"),"date",""),db=field(q,T("Return","Retour"),"date",""),ck=field(q,T("Estimated cost","Coût estimé"),"number",""),cu=field(q,T("Currency","Devise"),"text",co.p.u,3),cc=pick(q,T("Cabin","Classe"),["eco","prem","biz"].map(function(k){return [k,cn[k]]}),"eco"),nt=field(q,T("Note (no passport numbers)","Note (pas de numéro de passeport)"),"text","",120);
    q.appendChild(cbtn(T("Add request","Ajouter la demande"),function(){if(!w.value||!ds.value.trim())return;co.q.push({i:rid(),w:w.value,d:ds.value.trim().slice(0,60),a:dt(da.value),b:dt(db.value),k:nm(ck.value),u:cu.value.toUpperCase().replace(/[^A-Z]/g,"")||co.p.u,c:cc.value,s:"new",by:"",at:0,nt:nt.value.trim().slice(0,120),ts:Date.now()});save(c);logit(c,"request added");crmRender()}))}
  /* report */
  var rp=card(box,T("Report","Rapport")),txt=TM.report(c,td,L==="fr");
  var pre=mk("p","m",txt);pre.style.whiteSpace="pre-wrap";rp.appendChild(pre);
  rp.appendChild(cbtn(T("Copy","Copier"),function(){try{navigator.clipboard.writeText(txt)}catch(e){}}));
  rp.appendChild(cbtn(T("Save requests as CSV","Enregistrer les demandes en CSV"),function(){saveFile("trips-"+c.name.replace(/[^\w-]+/g,"_").slice(0,30)+".csv",new Blob([TM.csv(c)],{type:"text/csv"}))},"act sec"));
  if(dec)box.appendChild(cbtn(T("Stop treating this client as a company","Ne plus traiter ce client comme une entreprise"),function(){if(!confirm(T("This removes the travellers, policy and requests. Continue?","Cela supprime les voyageurs, la politique et les demandes. Continuer ?")))return;delete c.co;save(c);logit(c,"company off");CV.tmc=null;crmRender()},"act sec"));
}
})();
