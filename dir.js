/* Global Visa provider directory (release 278): the screens used by directory.html (travellers and providers)
   and by Studio (the owner reviews applications). Talks only to the visa-dir Worker. No passport data is involved.
   Contact details are shown only for listings the owner approved by hand. */
(function(){
var URLD="https://visa-dir.goldengatesbuea.workers.dev",KEY="vg-dirk";
var CATS=[["visa","Visa and travel agents","Agents visa et voyages"],["transl","Translators","Traducteurs"],["drive","Drivers and transport","Chauffeurs et transport"],["stay","Guesthouses and hotels","Maisons d’hôtes et hôtels"],["guide","Guides and tours","Guides et visites"],["photo","Photographers","Photographes"]];
var WHY=[["scam","Looks like a scam","Ressemble à une arnaque"],["wrong","Wrong or false details","Informations fausses"],["closed","No longer working","N’exerce plus"],["abuse","Offensive or abusive","Offensant ou abusif"]];
function E(t,x,c){var n=document.createElement(t);if(x!=null)n.textContent=x;if(c)n.className=c;return n}
var N=0;
function lab(box,txt,ctl){var l=E("label",txt);l.style.display="block";l.style.marginTop="8px";ctl.id=ctl.id||("dir"+(++N));l.htmlFor=ctl.id;box.appendChild(l);box.appendChild(ctl);return ctl}
function inp(box,txt,max,type){var i=document.createElement("input");i.type=type||"text";i.maxLength=max||80;i.autocomplete="off";return lab(box,txt,i)}
function sel(box,txt,opts,fr,all){var s=document.createElement("select");if(all){var o0=E("option",all);o0.value="";s.appendChild(o0)}opts.forEach(function(o){var p=E("option",fr?o[2]:o[1]);p.value=o[0];s.appendChild(p)});return lab(box,txt,s)}
function btn(box,txt,fn,cls){var b=E("button",txt,cls||"act");b.type="button";b.style.marginTop="10px";b.addEventListener("click",fn);box.appendChild(b);return b}
function card(box){var d=E("div",null,"dcard");d.style.marginTop="12px";box.appendChild(d);return d}
function cname(c,fr){for(var i=0;i<CATS.length;i++)if(CATS[i][0]===c)return fr?CATS[i][2]:CATS[i][1];return c}
function api(path,body,key){var h={"content-type":"text/plain"};if(key)h["x-key"]=key;return fetch((DIR.url||URLD)+path,{method:"POST",headers:h,body:JSON.stringify(body||{}),credentials:"omit",referrerPolicy:"no-referrer"}).then(function(r){return r.json().catch(function(){return {ok:false}}).then(function(j){j.status=r.status;return j})}).catch(function(){return {ok:false,e:"net"}})}
function why(j,fr){var M={net:["No connection to the server. Try again later.","Pas de connexion au serveur. Réessayez plus tard."],wait:["Too many tries. Wait a little.","Trop d’essais. Patientez un peu."],data:["Please fill in the required fields: category, name, town, a description of at least 20 letters and one way to contact you.","Remplissez les champs obligatoires : catégorie, nom, ville, une description d’au moins 20 lettres et un moyen de vous contacter."],consent:["Please tick the box to agree.","Cochez la case pour accepter."],auth:["Wrong key.","Clé incorrecte."],until:["Choose a date until which the listing is paid.","Choisissez la date jusqu’à laquelle l’annonce est payée."],gone:["This listing no longer exists.","Cette annonce n’existe plus."],server:["The server had a problem. Try again later.","Le serveur a eu un problème. Réessayez plus tard."]};var m=M[j.e]||M.server;return fr?m[1]:m[0]}
function dig(s){return String(s||"").replace(/\D/g,"")}
window.DIR=DIR={url:null};
var DIR;

/* ---------- travellers: browse the directory ---------- */
DIR.browse=function(box,fr){
  box.appendChild(E("p",fr?"Agents visa, traducteurs, chauffeurs, maisons d’hôtes, guides et photographes. Chaque annonce a été relue à la main avant d’apparaître, mais cela ne garantit ni la qualité ni l’autorisation d’exercer. Vérifiez toujours qui vous payez : ne payez jamais d’avance à quelqu’un que vous ne pouvez pas vérifier. Global Visa ne reçoit aucun paiement et n’est pas partie à votre accord.":"Visa agents, translators, drivers, guesthouses, guides and photographers. Each listing was read by hand before it appeared, but that does not guarantee quality or a licence to practise. Always check who you are paying: never pay in advance to someone you cannot verify. Global Visa takes no payment and is not part of your agreement.","m"));
  var fc=sel(box,fr?"Catégorie":"Category",CATS,fr,fr?"Toutes":"All"),fk=sel(box,fr?"Pays":"Country",[],fr,fr?"Tous les pays":"All countries"),fq=inp(box,fr?"Chercher (nom, ville, pays, langue)":"Search (name, town, country, language)",60,"search");
  var res=E("div");res.setAttribute("role","status");res.setAttribute("aria-live","polite");res.style.marginTop="10px";box.appendChild(res);
  var all=null;
  function show(){res.textContent="";
    if(all===null){res.appendChild(E("p",fr?"Chargement…":"Loading…","m"));return}
    var q=fq.value.trim().toLowerCase(),c=fc.value,k=fk.value;
    var l=all.filter(function(x){return (!c||x.cat===c)&&(!k||String(x.country||"").trim().toLowerCase()===k)&&(!q||(x.name+" "+x.city+" "+x.country+" "+x.langs).toLowerCase().indexOf(q)>=0)});
    if(!l.length){res.appendChild(E("p",all.length?(fr?"Aucun résultat pour cette recherche.":"No match for this search."):(fr?"Aucun prestataire pour le moment.":"No providers listed yet."),"m"));return}
    l.forEach(function(x){res.appendChild(item(x))})}
  function item(x){var d=card(res);
    d.appendChild(E("h4",x.name));d.appendChild(E("p",cname(x.cat,fr)+" · "+x.city+(x.country?", "+x.country:"")+(x.langs?" · "+x.langs:""),"m"));d.appendChild(E("p",x.ds));
    var row=E("div",null,"row");d.appendChild(row);
    function link(t,h){var a=E("a",t,"act");a.href=h;a.rel="noopener noreferrer";a.target="_blank";a.style.cssText="display:inline-block;text-decoration:none;text-align:center;margin:8px 8px 0 0";row.appendChild(a)}
    if(x.wa)link("WhatsApp","https://wa.me/"+dig(x.wa));
    if(x.tel)link(fr?"Appeler":"Call","tel:+"+dig(x.tel));
    if(x.em)link("Email","mailto:"+x.em);
    var rb=btn(d,fr?"Signaler cette annonce":"Report this listing",function(){rb.style.display="none";var f=E("div");d.appendChild(f);
      var w=sel(f,fr?"Motif":"Reason",WHY,fr),nt=inp(f,fr?"Précision (facultatif)":"Details (optional)",200),o=E("p",null,"m");
      btn(f,fr?"Envoyer le signalement":"Send the report",function(){o.textContent="…";api("/d/report",{id:x.id,why:w.value,note:nt.value}).then(function(j){o.textContent=j.ok?(fr?"Merci. Le propriétaire va vérifier.":"Thank you. The owner will look at it."):why(j,fr)})});f.appendChild(o)},"act");
    rb.style.marginTop="8px";return d}
  function countries(){var seen={},keep=fk.value;while(fk.options.length>1)fk.remove(1);
    all.forEach(function(x){var n=String(x.country||"").trim(),key=n.toLowerCase();if(n&&!seen[key])seen[key]=n});
    Object.keys(seen).sort().forEach(function(key){var o=E("option",seen[key]);o.value=key;fk.appendChild(o)});fk.value=seen[keep]!==undefined||keep===""?keep:""}
  fc.addEventListener("change",show);fk.addEventListener("change",show);fq.addEventListener("input",show);show();
  api("/d/list",{}).then(function(j){if(!j.ok){res.textContent="";res.appendChild(E("p",why(j,fr),"m late"));return}all=Array.isArray(j.list)?j.list.slice(0,400):[];countries();show()})};

/* ---------- providers: apply, see the status, remove ---------- */
function myKey(){try{return JSON.parse(localStorage.getItem(KEY)||"null")}catch(e){return null}}
DIR.apply=function(box,fr){
  var mine=E("div");box.appendChild(mine);
  function status(){mine.textContent="";var m=myKey();if(!m||!m.k)return;
    var c=card(mine);c.appendChild(E("h4",fr?"Mon annonce":"My listing"));var o=E("p","…","m");c.appendChild(o);
    api("/d/mine",{k:m.k}).then(function(j){
      if(!j.ok){o.textContent=j.e==="auth"?(fr?"Cette annonce n’existe plus. Vous pouvez en déposer une nouvelle.":"This listing no longer exists. You can apply again."):why(j,fr);if(j.e==="auth"){try{localStorage.removeItem(KEY)}catch(e){}}return}
      var it=j.item,s={new:fr?"en attente de vérification":"waiting for review",ok:j.live?(fr?"en ligne jusqu’au "+it.until:"live until "+it.until):(fr?"approuvée mais la date de paiement est dépassée ("+it.until+")":"approved but the paid-until date has passed ("+it.until+")"),hold:fr?"suspendue pour vérification après des signalements":"on hold after reports",off:fr?"masquée":"hidden"};
      o.textContent=it.name+" : "+s[it.st];
      btn(c,fr?"Retirer mon annonce":"Remove my listing",function(){api("/d/remove",{k:m.k}).then(function(r){if(r.ok){try{localStorage.removeItem(KEY)}catch(e){}status()}else o.textContent=why(r,fr)})})})}
  status();
  var f=card(box);f.appendChild(E("h4",fr?"Faire figurer mon activité":"List my service"));
  f.appendChild(E("p",fr?"Réservé aux prestataires de services de voyage. Vos coordonnées seront visibles par tous si l’annonce est approuvée. N’écrivez aucun numéro de passeport ni information sur un client. L’annonce est relue à la main ; la durée en ligne dépend du paiement annuel convenu avec le propriétaire.":"For travel service providers. Your contact details will be visible to everyone if the listing is approved. Never write a passport number or any client information. The listing is read by hand; how long it stays online depends on the yearly fee agreed with the owner.","m"));
  var c=sel(f,fr?"Catégorie":"Category",CATS,fr),n=inp(f,fr?"Nom de l’activité":"Business name",80),ci=inp(f,fr?"Ville":"Town",60),co=inp(f,fr?"Pays":"Country",60),lg=inp(f,fr?"Langues parlées":"Languages spoken",60);
  var ds=document.createElement("textarea");ds.rows=4;ds.maxLength=400;lab(f,fr?"Description (20 lettres au moins, 400 au plus)":"Description (at least 20 letters, 400 at most)",ds);
  var wa=inp(f,fr?"WhatsApp (avec l’indicatif du pays)":"WhatsApp (with country code)",20,"tel"),tl=inp(f,fr?"Téléphone (avec l’indicatif du pays)":"Phone (with country code)",20,"tel"),em=inp(f,"Email",80,"email");
  var l=E("label");l.style.cssText="display:flex;gap:8px;align-items:flex-start;margin:10px 0";var ck=document.createElement("input");ck.type="checkbox";l.appendChild(ck);l.appendChild(document.createTextNode(fr?"J’accepte que ces informations soient affichées publiquement dans l’annuaire et je confirme que je les fournis moi-même.":"I agree that these details are shown publicly in the directory and I confirm I am giving them myself."));f.appendChild(l);
  var o=E("p",null,"m");o.setAttribute("role","status");
  btn(f,fr?"Envoyer pour vérification":"Send for review",function(){o.className="m";o.textContent="…";
    api("/d/apply",{cat:c.value,name:n.value,city:ci.value,country:co.value,langs:lg.value,ds:ds.value,wa:wa.value,tel:tl.value,em:em.value,consent:ck.checked}).then(function(j){
      if(!j.ok){o.className="m late";o.textContent=why(j,fr);return}
      try{localStorage.setItem(KEY,JSON.stringify({k:j.k,id:j.id}))}catch(e){}
      o.textContent=fr?"Envoyé. L’annonce est en attente de vérification. La clé de suivi est gardée sur ce téléphone ; ne la partagez jamais.":"Sent. The listing is waiting for review. The tracking key is kept on this phone; never share it.";status()})});
  f.appendChild(o)};

/* ---------- owner: review applications (Studio) ---------- */
DIR.admin=function(box,fr){
  box.appendChild(E("p",fr?"Examinez les annonces avant qu’elles ne soient visibles. Saisissez la clé propriétaire (ADMIN_KEY de ce Worker) ; elle n’est jamais enregistrée et reste en mémoire jusqu’à la fermeture de la page. Ne la collez jamais dans un chat.":"Review listings before they become visible. Type the owner key (ADMIN_KEY of this Worker); it is never saved and stays in memory until the page closes. Never paste it into a chat.","m"));
  var u=inp(box,fr?"Adresse du serveur":"Server address",200);u.value=URLD;
  var k=inp(box,fr?"Clé propriétaire":"Owner key",80,"password");k.autocomplete="off";
  var st=sel(box,fr?"Afficher":"Show",[["new","Waiting for review","À vérifier"],["ok","Approved","Approuvées"],["hold","On hold (reported)","Suspendues (signalées)"],["off","Hidden","Masquées"]],fr);
  var out=E("div");out.setAttribute("role","status");
  function A(path,b){DIR.url=u.value.trim().replace(/\/+$/,"")||URLD;return api(path,b,k.value)}
  function load(){out.textContent="…";A("/d/a/list",{st:st.value}).then(function(j){out.textContent="";
    if(!j.ok){out.appendChild(E("p",why(j,fr),"m late"));return}
    if(!j.list.length)out.appendChild(E("p",fr?"Rien dans cette liste.":"Nothing in this list.","m"));
    j.list.forEach(function(x){var c=card(out);c.appendChild(E("h4",x.name));
      c.appendChild(E("p",cname(x.cat,fr)+" · "+x.city+(x.country?", "+x.country:"")+(x.langs?" · "+x.langs:""),"m"));c.appendChild(E("p",x.ds));
      c.appendChild(E("p",[x.wa?"WhatsApp +"+x.wa:"",x.tel?(fr?"Tél +":"Phone +")+x.tel:"",x.em||""].filter(Boolean).join(" · "),"m"));
      if(x.until)c.appendChild(E("p",(fr?"En ligne jusqu’au ":"Listed until ")+x.until,"m"));
      if(x.nrep){c.appendChild(E("p",(fr?"Signalements : ":"Reports: ")+x.nrep,"m late"));btn(c,fr?"Voir les signalements":"See the reports",function(){A("/d/a/reports",{id:x.id}).then(function(r){if(!r.ok)return;r.reports.forEach(function(q){c.appendChild(E("p","• "+q.why+(q.note?" : "+q.note:""),"m"))})})})}
      var d=document.createElement("input");d.type="date";var t=new Date();t.setFullYear(t.getFullYear()+1);d.value=t.toISOString().slice(0,10);lab(c,fr?"En ligne jusqu’au (date de fin du paiement annuel)":"Listed until (end of the paid year)",d);
      var row=E("div",null,"row");c.appendChild(row);var m=E("p",null,"m");
      function set(s){return function(){A("/d/a/set",{id:x.id,st:s,until:d.value}).then(function(r){if(r.ok)load();else m.textContent=why(r,fr)})}}
      btn(row,fr?"Approuver":"Approve",set("ok"));btn(row,fr?"Suspendre":"Hold",set("hold"));btn(row,fr?"Masquer":"Hide",set("off"));
      btn(row,fr?"Supprimer":"Delete",function(){if(confirm(fr?"Supprimer cette annonce définitivement ?":"Delete this listing for good?"))A("/d/a/del",{id:x.id}).then(function(r){if(r.ok)load();else m.textContent=why(r,fr)})});c.appendChild(m)})})}
  btn(box,fr?"Charger la liste":"Load the list",load);box.appendChild(out)};
})();
