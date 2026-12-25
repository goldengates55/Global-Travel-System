/* Trip tools (releases 269 to 272): connection and layover planner, jet-lag plan, flight compensation check,
   late or lost bag steps, baggage weight tally, travel credit list, booking text reader.
   Everything runs on the phone. Nothing is sent anywhere. The figures are rules of thumb and the
   published passenger-rights rules; the airline's own rules and the official texts always win. */
(function(){
if(!window.TV)window.TV={};
function E(t,x,c){var n=document.createElement(t);if(x!=null)n.textContent=x;if(c)n.className=c;return n}
var N=0;
function lab(box,txt,ctl){var l=E("label",txt);l.style.display="block";l.style.marginTop="8px";ctl.id=ctl.id||("tvt"+(++N));l.htmlFor=ctl.id;box.appendChild(l);box.appendChild(ctl);return ctl}
function sel(box,fr,txt,opts,def){var s=document.createElement("select");opts.forEach(function(o){var p=E("option",fr?o[2]:o[1]);p.value=o[0];s.appendChild(p)});if(def!=null)s.value=def;return lab(box,txt,s)}
function num(box,txt,def,min,max,step){var i=document.createElement("input");i.type="number";i.inputMode="decimal";i.min=min;i.max=max;if(step)i.step=step;i.value=def;return lab(box,txt,i)}
function chk(box,txt,on){var l=E("label");l.style.cssText="display:flex;gap:8px;align-items:center;margin:8px 0";var c=document.createElement("input");c.type="checkbox";c.checked=!!on;l.appendChild(c);l.appendChild(document.createTextNode(txt));box.appendChild(l);return c}
function btn(box,txt,fn){var b=E("button",txt,"act");b.type="button";b.style.marginTop="10px";b.addEventListener("click",fn);box.appendChild(b);return b}
function out(box){var o=E("div");o.setAttribute("role","status");o.setAttribute("aria-live","polite");o.style.marginTop="10px";box.appendChild(o);return o}
function put(o,lines){o.textContent="";lines.forEach(function(l){if(typeof l==="string"){o.appendChild(E("p",l))}else{var p=E("p",l[1],l[0]==="m"?"m":"");if(l[0]==="b")p.style.fontWeight="700";o.appendChild(p)}})}
function hm(m){m=Math.max(0,Math.round(m));return Math.floor(m/60)+" h "+("0"+(m%60)).slice(-2)}
function hmf(m,fr){return hm(m).replace(" h ",fr?" h ":" h ")+(fr?" min":" min")}
function card(fr,en,frt,build){var d=E("details",null,"dcard"),s=E("summary",fr?frt:en);d.appendChild(s);var b=E("div");b.style.padding="0 16px 16px";d.appendChild(b);build(b);return d}
function copyBtn(box,fr,get){var b=btn(box,fr?"Copier":"Copy",function(){var t=get();if(!t)return;var done=function(){b.textContent=fr?"Copié":"Copied";setTimeout(function(){b.textContent=fr?"Copier":"Copy"},1500)};try{navigator.clipboard.writeText(t).then(done,function(){})}catch(e){}});return b}

/* 1. connection and layover */
TV.connCalc=function(o){
  var base={dd:60,ii:90,di:120}[o.type]||90,need=base,why=[];
  if(o.term){need+=30;why.push("t")}
  if(o.sep){need+=60;why.push("s")}else if(o.bags){need+=45;why.push("b")}
  if(o.imm){need+=60;why.push("i")}
  var gap=o.avail-need,rate=gap>=60?"ok":gap>=0?"tight":gap>=-30?"risk":"no";
  var city=o.avail-180-120;
  return {need:need,gap:gap,rate:rate,city:city>=60?city:0,why:why}};
TV.connDom=function(fr){
  return card(fr,"Connection and layover planner","Planificateur de correspondance et d’escale",function(b){
    b.appendChild(E("p",fr?"Vérifiez si le temps entre deux vols est suffisant et combien de temps il reste pour sortir de l’aéroport. Ce sont des repères généraux : le temps minimum de correspondance de la compagnie fait foi.":"Check whether the time between two flights is enough, and how much is left to leave the airport. These are rules of thumb: the airline’s own minimum connection time wins.","m"));
    var h=num(b,fr?"Heures d’escale":"Layover hours",2,0,48,1),m=sel(b,fr,fr?"Minutes":"Minutes",[["0","0","0"],["15","15","15"],["30","30","30"],["45","45","45"]],"0");
    var ty=sel(b,fr,fr?"Type de vols":"Type of flights",[["dd","Both flights inside one country","Deux vols dans le même pays"],["ii","Both flights international","Deux vols internationaux"],["di","One domestic and one international","Un vol intérieur et un international"]],"ii");
    var sp=chk(b,fr?"Deux billets séparés (pas de protection si vous ratez le second)":"Two separate tickets (no protection if you miss the second)",false);
    var bg=chk(b,fr?"Je dois récupérer mes bagages et les réenregistrer":"I must collect my bags and check them in again",false);
    var tm=chk(b,fr?"Changement de terminal":"Change of terminal",false);
    var im=chk(b,fr?"Je dois passer l’immigration (par exemple un visa de transit)":"I must pass immigration (for example a transit visa)",false);
    var o=out(b);
    btn(b,fr?"Calculer":"Calculate",function(){
      var av=Math.max(0,(+h.value||0)*60+(+m.value||0)),r=TV.connCalc({avail:av,type:ty.value,sep:sp.checked,bags:bg.checked,term:tm.checked,imm:im.checked});
      var msg={ok:fr?"Confortable":"Comfortable",tight:fr?"Juste, mais possible":"Tight but possible",risk:fr?"Risqué":"Risky",no:fr?"Très probablement raté":"Very likely to miss"}[r.rate];
      var L=[["b",msg],fr?"Temps d’escale : "+hmf(av,1)+". Temps conseillé : environ "+hmf(r.need,1)+".":"Layover: "+hmf(av,0)+". Suggested time needed: about "+hmf(r.need,0)+"."];
      if(sp.checked)L.push(fr?"Avec deux billets séparés, si le premier vol est en retard, la compagnie du second n’est pas obligée de vous reprendre. Gardez une marge ou prenez un billet unique.":"With two separate tickets, if the first flight is late the second airline does not have to take you. Keep extra time or book one ticket.");
      if(r.rate==="no"||r.rate==="risk")L.push(fr?"Demandez à la compagnie de vérifier la correspondance, ou choisissez un vol plus tardif.":"Ask the airline to check the connection, or choose a later flight.");
      L.push(r.city?(fr?"Pour sortir de l’aéroport : environ "+hmf(r.city,1)+" en ville après les trajets et les contrôles.":"To leave the airport: about "+hmf(r.city,0)+" in the city after travel and checks."):(fr?"Pas assez de temps pour sortir de l’aéroport sans risque. Il faut en général 6 heures ou plus.":"Not enough time to leave the airport safely. Plan on 6 hours or more."));
      L.push(["m",fr?"Repère général, pas une garantie. Les files d’immigration et de sécurité varient beaucoup.":"A general guide, not a guarantee. Immigration and security queues vary a lot."]);
      put(o,L)})})};

/* 2. jet-lag plan */
TV.jetPlan=function(dir,h){
  h=Math.max(1,Math.min(12,Math.round(h)));var east=dir==="east",rate=east?1:1.5,days=Math.ceil(h/rate),pre=Math.min(3,h);
  return {east:east,h:h,days:days,pre:pre}};
TV.jetDom=function(fr){
  return card(fr,"Jet-lag plan","Plan contre le décalage horaire",function(b){
    b.appendChild(E("p",fr?"Un plan simple : décalage de l’heure du coucher avant le départ, lumière du jour à l’arrivée. Ce n’est pas un avis médical.":"A simple plan: shift your bedtime before you go, and use daylight when you arrive. This is not medical advice.","m"));
    var d=sel(b,fr,fr?"Vous voyagez vers":"You are travelling",[["east","East (you lose hours)","L’est (vous perdez des heures)"],["west","West (you gain hours)","L’ouest (vous gagnez des heures)"]],"east");
    var h=num(b,fr?"Décalage en heures (1 à 12)":"Time difference in hours (1 to 12)",6,1,12,1);var o=out(b);
    btn(b,fr?"Créer le plan":"Make the plan",function(){var p=TV.jetPlan(d.value,+h.value||1),e=p.east,L=[];
      L.push(["b",(fr?"Récupération complète : environ ":"Full adjustment: about ")+p.days+(fr?" jour(s).":" day(s).")]);
      L.push((fr?"Avant le départ (":"Before you go (")+p.pre+(fr?" jour(s)) : ":" day(s)): ")+(e?(fr?"couchez-vous et levez-vous 1 heure plus tôt chaque jour.":"go to bed and get up 1 hour earlier each day."):(fr?"couchez-vous et levez-vous 1 heure plus tard chaque jour.":"go to bed and get up 1 hour later each day.")));
      L.push(fr?"Dans l’avion : réglez votre montre sur l’heure d’arrivée, buvez de l’eau, évitez l’excès d’alcool et de caféine, dormez si c’est la nuit à destination.":"On the plane: set your watch to the arrival time, drink water, go easy on alcohol and caffeine, and sleep if it is night where you land.");
      L.push(e?(fr?"À l’arrivée : cherchez la lumière du matin, évitez la forte lumière en fin de journée les premiers jours.":"On arrival: get morning daylight, and avoid bright light late in the day for the first days."):(fr?"À l’arrivée : cherchez la lumière de l’après-midi et de la soirée, évitez la lumière très tôt le matin les premiers jours.":"On arrival: get afternoon and evening daylight, and avoid bright light very early in the morning for the first days."));
      L.push(fr?"Si vous faites la sieste : moins de 30 minutes, avant 15 h (heure locale).":"If you nap: under 30 minutes, before 3 pm local time.");
      L.push(["m",fr?"Pour la mélatonine ou un médicament pour dormir, demandez à un médecin ou un pharmacien. Les repères d’adaptation (environ 1 h par jour vers l’est, 1,5 h vers l’ouest) sont moyens.":"For melatonin or sleep medicine, ask a doctor or pharmacist. The adjustment rates (about 1 hour a day eastward, 1.5 hours westward) are averages."]);
      put(o,L)})})};

/* 3. flight compensation */
TV.claimCalc=function(o){
  /* o: from (eu|uk|other), to (eu|uk|other), air (eu|uk|other), band (1|2|3|4), what (delay|cancel|denied), delay (<3|3-4|>4), notice (14|7|0), cause (airline|extra) */
  var reg=null;
  if(o.from==="eu"||(o.to==="eu"&&o.air==="eu"))reg="eu";
  else if(o.from==="uk"||(o.to==="uk"&&(o.air==="uk"||o.air==="eu")))reg="uk";
  if(!reg)return {reg:null};
  var amt={eu:[250,400,600],uk:[220,350,520]}[reg],idx=o.band==="1"?0:(o.band==="2"||o.band==="3")?1:2;
  var a=amt[idx],cur=reg==="eu"?"€":"£";
  if(o.cause==="extra")return {reg:reg,ok:false,why:"extra",cur:cur};
  if(o.what==="delay"){
    if(o.delay==="<3")return {reg:reg,ok:false,why:"short",cur:cur};
    if(o.delay==="3-4"&&idx===2)a=a/2;
    return {reg:reg,ok:true,amt:a,cur:cur}}
  if(o.what==="cancel"){
    if(o.notice==="14")return {reg:reg,ok:false,why:"notice",cur:cur};
    return {reg:reg,ok:true,amt:a,cur:cur,maybeReroute:o.notice==="7"?"7":"0"}}
  return {reg:reg,ok:true,amt:a,cur:cur}};
TV.claimDom=function(fr){
  return card(fr,"Flight delay or cancellation: am I owed money?","Vol retardé ou annulé : ai-je droit à une indemnité ?",function(b){
    b.appendChild(E("p",fr?"Vérification rapide selon les règles européennes (UE261) et britanniques (UK261). Elle indique si une indemnité est probable. Ce n’est pas un avis juridique.":"A quick check against the European (EU261) and British (UK261) passenger-rights rules. It shows whether a payment is likely. This is not legal advice.","m"));
    var O=[["eu","Inside the EU","Dans l’UE"],["uk","Inside the UK","Au Royaume-Uni"],["other","Somewhere else","Ailleurs"]];
    var f=sel(b,fr,fr?"Le vol est parti de":"The flight left from",O,"other"),t=sel(b,fr,fr?"Il a atterri":"It landed",O,"eu"),a=sel(b,fr,fr?"Compagnie aérienne basée":"Airline based",O,"eu");
    var bd=sel(b,fr,fr?"Distance du vol":"Flight distance",[["1","Up to 1,500 km","Jusqu’à 1 500 km"],["2","More than 1,500 km, inside the EU","Plus de 1 500 km, dans l’UE"],["3","1,500 to 3,500 km, not inside the EU","1 500 à 3 500 km, hors UE"],["4","More than 3,500 km, not inside the EU","Plus de 3 500 km, hors UE"]],"1");
    var w=sel(b,fr,fr?"Ce qui s’est passé":"What happened",[["delay","Late arrival","Arrivée en retard"],["cancel","Flight cancelled","Vol annulé"],["denied","Denied boarding (overbooked)","Embarquement refusé (surréservation)"]],"delay");
    var dl=sel(b,fr,fr?"Retard à l’arrivée":"Arrival delay",[["<3","Less than 3 hours","Moins de 3 heures"],["3-4","3 to 4 hours","3 à 4 heures"],[">4","More than 4 hours","Plus de 4 heures"]],">4");
    var nt=sel(b,fr,fr?"Annulation : prévenu combien de temps avant":"Cancelled: told how long before",[["14","14 days or more","14 jours ou plus"],["7","7 to 13 days","7 à 13 jours"],["0","Less than 7 days","Moins de 7 jours"]],"0");
    var cs=sel(b,fr,fr?"Cause annoncée":"Reason given",[["airline","Airline problem or not explained","Problème de la compagnie ou non expliqué"],["extra","Severe weather, air-traffic strike, security risk","Météo extrême, grève du contrôle aérien, risque de sécurité"]],"airline");
    function vis(){var show=function(x,on){var l=x.previousSibling;x.style.display=on?"":"none";if(l&&l.tagName==="LABEL")l.style.display=on?"block":"none"};show(dl,w.value==="delay");show(nt,w.value==="cancel")}
    w.addEventListener("change",vis);vis();
    var o=out(b);
    btn(b,fr?"Vérifier":"Check",function(){var r=TV.claimCalc({from:f.value,to:t.value,air:a.value,band:bd.value,what:w.value,delay:dl.value,notice:nt.value,cause:cs.value}),L=[];
      if(!r.reg){put(o,[["b",fr?"Ces règles ne s’appliquent probablement pas.":"These rules probably do not apply."],fr?"Elles couvrent les vols au départ de l’UE ou du Royaume-Uni, et les vols vers l’UE ou le Royaume-Uni sur une compagnie de cette zone. Voyez les règles du pays ou de la compagnie, et votre assurance voyage.":"They cover flights leaving the EU or the UK, and flights into the EU or the UK on an airline based there. Look at the country’s or airline’s own rules, and your travel insurance."]);return}
      var nm=r.reg==="eu"?"EU261":"UK261";
      if(!r.ok){L.push(["b",fr?"Pas d’indemnité probable.":"A payment is not likely."]);
        L.push(r.why==="extra"?(fr?"Les circonstances extraordinaires dispensent la compagnie, mais c’est à elle de le prouver. Vous gardez le droit aux repas, à l’hébergement si besoin, et au remboursement ou à un autre vol.":"Extraordinary circumstances release the airline, but it must prove them. You still have the right to meals, a hotel if needed, and a refund or another flight."):r.why==="short"?(fr?"L’indemnité commence à 3 heures de retard à l’arrivée. Vous avez quand même droit à l’assistance (repas, rafraîchissements) en cas de longue attente.":"Payment starts at 3 hours late on arrival. You still have the right to care (meals, refreshments) during a long wait."):(fr?"Prévenu au moins 14 jours avant : pas d’indemnité.":"Told at least 14 days before: no payment."))}
      else{L.push(["b",(fr?"Indemnité probable : ":"A payment is likely: ")+r.cur+r.amt+" ("+nm+(fr?", par passager).":", per passenger).")]);
        if(r.maybeReroute)L.push(fr?(r.maybeReroute==="7"?"Pas d’indemnité si la compagnie vous a proposé un vol partant au plus 2 heures plus tôt et arrivant moins de 4 heures plus tard.":"Pas d’indemnité si la compagnie vous a proposé un vol partant au plus 1 heure plus tôt et arrivant moins de 2 heures plus tard."):(r.maybeReroute==="7"?"No payment if the airline offered a flight leaving no more than 2 hours earlier and arriving less than 4 hours later.":"No payment if the airline offered a flight leaving no more than 1 hour earlier and arriving less than 2 hours later."));
        if(w.value==="cancel"&&r.maybeReroute!==undefined)L.push(fr?"Le montant peut être réduit de moitié si l’arrivée sur le vol de remplacement n’a que peu de retard.":"The amount can be cut by half if the replacement flight arrived only a little late.");
        L.push(fr?"Marche à suivre : 1) gardez la carte d’embarquement, la réservation et les preuves du retard ; 2) écrivez à la compagnie avec son formulaire de réclamation ; 3) sans réponse en 6 à 8 semaines, adressez-vous à l’organisme national de contrôle ou à un médiateur. Le délai pour réclamer va d’environ 2 à 6 ans selon le pays.":"What to do: 1) keep the boarding pass, booking and proof of the delay; 2) write to the airline using its claim form; 3) with no answer in 6 to 8 weeks, go to the national enforcement body or an ombudsman. The time limit to claim runs from about 2 to 6 years, depending on the country.")}
      L.push(["m",fr?"Les montants sont ceux publiés au moment de la rédaction. Vérifiez les textes officiels : ce n’est pas un avis juridique.":"Amounts are those published at the time of writing. Check the official texts: this is not legal advice."]);
      put(o,L)})})};

/* 4. late, damaged or lost bag */
TV.lugDom=function(fr){
  return card(fr,"A bag is late, damaged or lost","Un bagage est en retard, abîmé ou perdu",function(b){
    var K="vg-lug",st={};try{st=JSON.parse(localStorage.getItem(K)||"{}")||{}}catch(e){}
    var S=[["Before you leave the airport, tell the airline’s baggage desk and get a written report (a PIR) with a reference number.","Avant de quitter l’aéroport, signalez-le au comptoir bagages de la compagnie et obtenez un rapport écrit (PIR) avec un numéro de dossier."],
      ["Keep your boarding pass, baggage tag and the report. Take photos of any damage.","Gardez la carte d’embarquement, l’étiquette du bagage et le rapport. Photographiez les dégâts."],
      ["Give the address where the bag should be delivered, and a phone number that works.","Donnez l’adresse de livraison et un numéro de téléphone qui fonctionne."],
      ["If the bag is late, buy what you really need and keep every receipt. Ask the airline what it will pay.","Si le bagage est en retard, achetez l’essentiel et gardez chaque reçu. Demandez à la compagnie ce qu’elle remboursera."],
      ["Damaged bag: send a written complaint to the airline within 7 days of getting it.","Bagage abîmé : envoyez une réclamation écrite à la compagnie dans les 7 jours après l’avoir reçu."],
      ["Late bag: send a written claim within 21 days of the day the bag was handed to you.","Bagage en retard : envoyez une réclamation écrite dans les 21 jours après la remise du bagage."],
      ["Bag not found after 21 days: it is treated as lost. Send your claim in writing, with receipts and a list of what was inside.","Bagage introuvable après 21 jours : il est considéré comme perdu. Envoyez votre réclamation écrite, avec les reçus et la liste du contenu."],
      ["Check your travel insurance and any card benefits. Some pay for delays and lost items.","Vérifiez votre assurance voyage et les avantages de votre carte. Certaines couvrent les retards et les pertes."]];
    b.appendChild(E("p",fr?"Cochez chaque étape. Les délais viennent de la Convention de Montréal (vols internationaux) : vérifiez ceux de votre compagnie.":"Tick each step. The deadlines come from the Montreal Convention (international flights): check your airline’s own.","m"));
    S.forEach(function(s,i){var c=chk(b,fr?s[1]:s[0],!!st["s"+i]);c.addEventListener("change",function(){st["s"+i]=c.checked;try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}})});
    b.appendChild(E("p",fr?"La compagnie répond de la perte dans une limite d’environ 1 500 droits de tirage spéciaux (vérifiez le chiffre en vigueur).":"The airline’s liability for baggage is limited to about 1,500 special drawing rights (check the current figure).","m"))})};

/* 5. baggage weight tally */
TV.bagDom=function(fr){
  return card(fr,"Baggage weight tally","Pesée des bagages",function(b){
    b.appendChild(E("p",fr?"Notez la limite de poids de votre billet, puis ajoutez le poids de chaque article.":"Enter the weight limit on your ticket, then add the weight of each item.","m"));
    var lim=num(b,fr?"Limite du billet (kg)":"Ticket limit (kg)",23,1,100,0.5),rows=E("div");b.appendChild(rows);var o=out(b);
    function calc(){var t=0;[].slice.call(rows.querySelectorAll("input[data-w]")).forEach(function(i){t+=Math.max(0,+i.value||0)});var l=+lim.value||0,r=l-t;
      put(o,[["b",(fr?"Total : ":"Total: ")+(Math.round(t*10)/10)+" kg"],r>=0?(fr?"Il reste "+(Math.round(r*10)/10)+" kg.":(Math.round(r*10)/10)+" kg left."):(fr?"Trop lourd de "+(Math.round(-r*10)/10)+" kg : retirez des articles ou payez l’excédent.":"Over by "+(Math.round(-r*10)/10)+" kg: remove items or pay for the extra."),["m",fr?"Ajoutez le poids du bagage vide. Les compagnies pèsent à l’enregistrement.":"Include the weight of the empty bag. Airlines weigh at check-in."]])}
    function add(){var w=E("div");w.style.cssText="display:flex;gap:8px;margin-top:6px";var n=document.createElement("input");n.type="text";n.maxLength=30;n.placeholder=fr?"Article":"Item";n.setAttribute("aria-label",fr?"Article":"Item");var k=document.createElement("input");k.type="number";k.inputMode="decimal";k.min=0;k.step=0.1;k.placeholder="kg";k.setAttribute("data-w","1");k.setAttribute("aria-label","kg");k.style.maxWidth="110px";k.addEventListener("input",calc);w.appendChild(n);w.appendChild(k);rows.appendChild(w)}
    add();add();add();lim.addEventListener("input",calc);btn(b,fr?"Ajouter un article":"Add an item",add);calc()})};

/* 6. travel credit list */
TV.credDom=function(fr){
  return card(fr,"Travel credits and vouchers","Crédits et bons de voyage",function(b){
    var K="vg-tcw";function get(){try{var a=JSON.parse(localStorage.getItem(K)||"[]");return Array.isArray(a)?a:[]}catch(e){return []}}
    function save(a){try{localStorage.setItem(K,JSON.stringify(a.slice(0,40)))}catch(e){}}
    b.appendChild(E("p",fr?"Gardez la trace des avoirs et bons d’une compagnie ou d’un hôtel avant qu’ils n’expirent. La liste reste sur ce téléphone.":"Keep track of airline or hotel credits and vouchers before they expire. The list stays on this phone.","m"));
    var list=E("div");b.appendChild(list);
    var who=document.createElement("input");who.type="text";who.maxLength=40;lab(b,fr?"Compagnie ou hôtel":"Airline or hotel",who);
    var amt=document.createElement("input");amt.type="text";amt.maxLength=20;amt.placeholder="150 EUR";lab(b,fr?"Montant":"Amount",amt);
    var ex=document.createElement("input");ex.type="date";lab(b,fr?"Expire le":"Expires on",ex);
    var nt=document.createElement("input");nt.type="text";nt.maxLength=60;lab(b,fr?"Note (code, nom du passager)":"Note (code, passenger name)",nt);
    var ms=E("p",null,"m");ms.setAttribute("role","status");
    function draw(){list.textContent="";var a=get().sort(function(x,y){return String(x.e||"9").localeCompare(String(y.e||"9"))});if(!a.length)list.appendChild(E("p",fr?"Aucun crédit enregistré.":"No credits saved.","m"));
      var today=Date.now();a.forEach(function(c,i){var d=E("div",null,"card");d.style.margin="8px 0";var days=c.e?Math.ceil((Date.parse(c.e+"T23:59:59")-today)/864e5):null;
        var st=days==null?"":days<0?(fr?"Expiré":"Expired"):days<=30?(fr?"Expire dans "+days+" jour(s)":"Expires in "+days+" day(s)"):(fr?"Expire le ":"Expires ")+c.e;
        d.appendChild(E("b",c.w+(c.a?" · "+c.a:"")));if(st){var s=E("div",st);if(days!=null&&days<=30)s.style.fontWeight="700";d.appendChild(s)}if(c.n)d.appendChild(E("div",c.n,"m"));
        var rm=E("button",fr?"Supprimer":"Delete");rm.type="button";rm.style.marginTop="6px";rm.addEventListener("click",function(){var z=get(),k=z.findIndex(function(q){return q.t===c.t});if(k>=0){z.splice(k,1);save(z)}draw()});d.appendChild(rm);list.appendChild(d)})}
    btn(b,fr?"Ajouter":"Add",function(){if(!who.value.trim()){ms.textContent=fr?"Indiquez la compagnie ou l’hôtel.":"Enter the airline or hotel.";who.focus();return}
      var a=get();if(a.length>=40){ms.textContent=fr?"La liste est pleine (40).":"The list is full (40).";return}
      a.push({w:who.value.trim().slice(0,40),a:amt.value.trim().slice(0,20),e:/^\d{4}-\d{2}-\d{2}$/.test(ex.value)?ex.value:"",n:nt.value.trim().slice(0,60),t:Date.now()});save(a);who.value="";amt.value="";ex.value="";nt.value="";ms.textContent=fr?"Ajouté.":"Added.";draw()});
    b.appendChild(ms);draw()})};

/* 7. booking text reader */
var MON={jan:1,janv:1,feb:2,"fév":2,fev:2,"févr":2,mar:3,mars:3,apr:4,avr:4,may:5,mai:5,jun:6,juin:6,jul:7,juil:7,aug:8,"aoû":8,aou:8,sep:9,sept:9,oct:10,nov:11,dec:12,"déc":12};
function mnum(w){w=String(w).toLowerCase();return MON[w]||MON[w.slice(0,4)]||MON[w.slice(0,3)]||0}
TV.readBooking=function(txt){
  txt=String(txt||"").slice(0,8000);var r={ref:"",flights:[],airports:[],dates:[],times:[],amb:false};
  var m=/(?:booking|reservation|réservation|confirmation|record locator|PNR|reference|référence|dossier)[^A-Za-z0-9\n]{0,20}([A-Z0-9]{6})\b/.exec(txt);if(m&&/[A-Z]/.test(m[1]))r.ref=m[1];
  var seen={},re=/\b([A-Z]{2}|[A-Z]\d|\d[A-Z])\s?(\d{3,4})\b/g,f;while((f=re.exec(txt))){var k=f[1]+f[2];if(!seen[k]&&!/^(19|20)\d\d$/.test(f[2])){seen[k]=1;r.flights.push(f[1]+" "+f[2])}if(r.flights.length>=8)break}
  var sa={},rc=/\b([A-Z]{3})\b/g,c;while((c=rc.exec(txt))){var code=c[1];if(sa[code])continue;var hit=TV.find?TV.find(code,3).filter(function(a){return a[0]===code})[0]:null;if(hit){sa[code]=1;r.airports.push(code+" "+hit[2])}if(r.airports.length>=8)break}
  var sd={};function addD(y,mo,d,x){if(mo<1||mo>12||d<1||d>31)return;var s=y+"-"+("0"+mo).slice(-2)+"-"+("0"+d).slice(-2);if(!sd[s]){sd[s]=1;r.dates.push(s);if(x)r.amb=true}}
  var m1,r1=/\b(\d{4})-(\d{2})-(\d{2})\b/g;while((m1=r1.exec(txt)))addD(+m1[1],+m1[2],+m1[3]);
  var r2=/\b(\d{1,2})(?:st|nd|rd|th|er)?\s+([A-Za-zéûôî]{3,9})\.?,?\s+(\d{4})\b/g;while((m1=r2.exec(txt))){var mo=mnum(m1[2]);if(mo)addD(+m1[3],mo,+m1[1])}
  var r3=/\b([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})\b/g;while((m1=r3.exec(txt))){var mo3=mnum(m1[1]);if(mo3)addD(+m1[3],mo3,+m1[2])}
  var r4=/\b(\d{1,2})[\/.](\d{1,2})[\/.](\d{4})\b/g;while((m1=r4.exec(txt))){var a1=+m1[1],b1=+m1[2];if(a1>12)addD(+m1[3],b1,a1);else if(b1>12)addD(+m1[3],a1,b1);else addD(+m1[3],b1,a1,true)}
  var st={},rt=/\b([01]?\d|2[0-3]):([0-5]\d)(?:\s?(?:am|pm|AM|PM)\b)?/g,t;while((t=rt.exec(txt))){var s=t[0].replace(/\s+/g," ").trim();if(!st[s]){st[s]=1;r.times.push(s)}if(r.times.length>=12)break}
  r.dates.sort();return r};
TV.readDom=function(fr){
  return card(fr,"Read a booking confirmation","Lire une confirmation de réservation",function(b){
    b.appendChild(E("p",fr?"Collez le texte d’un e-mail de réservation. L’outil repère le code de réservation, les vols, les aéroports, les dates et les heures, pour les copier dans le dossier. Le texte ne quitte pas ce téléphone.":"Paste the text of a booking email. The tool picks out the booking reference, flights, airports, dates and times, so you can copy them into the file. The text never leaves this phone.","m"));
    var ta=document.createElement("textarea");ta.rows=6;ta.maxLength=8000;ta.setAttribute("autocomplete","off");lab(b,fr?"Texte de la confirmation":"Confirmation text",ta);
    var o=out(b),sum="";
    btn(b,fr?"Lire":"Read it",function(){var r=TV.readBooking(ta.value);
      if(!ta.value.trim()){put(o,[fr?"Collez d’abord le texte.":"Paste the text first."]);sum="";return}
      var L=[],lines=[];
      function item(t,v){if(v&&v.length){var s=(Array.isArray(v)?v.join(", "):v);L.push(["b",t]);L.push(s);lines.push(t+": "+s)}}
      item(fr?"Code de réservation":"Booking reference",r.ref);item(fr?"Vols":"Flights",r.flights);item(fr?"Aéroports":"Airports",r.airports);item(fr?"Dates (AAAA-MM-JJ)":"Dates (YYYY-MM-DD)",r.dates);item(fr?"Heures":"Times",r.times);
      if(!lines.length){put(o,[fr?"Rien de reconnu. Vérifiez que le texte contient les détails du vol.":"Nothing recognised. Check that the text holds the flight details."]);sum="";return}
      if(r.amb)L.push(["m",fr?"Certaines dates comme 03/04/2027 sont ambiguës : jour/mois ou mois/jour. Vérifiez.":"Some dates such as 03/04/2027 are ambiguous: day/month or month/day. Check them."]);
      L.push(["m",fr?"Lu par repérage de motifs, pas par la compagnie : vérifiez tout avec le billet.":"Read by pattern, not by the airline: check everything against the ticket."]);
      sum=lines.join("\n");put(o,L)});
    copyBtn(b,fr,function(){return sum})})};

/* 8. train delay compensation (EU rail passenger rights) */
TV.railCalc=function(o){
  var p=+o.price||0,d=+o.delay||0,pct=d>=120?50:d>=60?25:0,amt=Math.round(p*pct)/100;
  return {pct:pct,amt:amt,min:pct>0&&amt<4}};
TV.railDom=function(fr){
  return card(fr,"Train delay compensation (EU)","Indemnisation retard de train (UE)",function(b){
    b.appendChild(E("p",fr?"Pour un voyage en train dans l’UE. Le retard compte à l’arrivée à la destination finale du billet.":"For a train journey in the EU. The delay counts at the final destination on the ticket.","m"));
    var pr=num(b,fr?"Prix du billet payé":"Ticket price paid",50,0,100000,0.01),dl=num(b,fr?"Retard à l’arrivée (minutes)":"Delay on arrival (minutes)",90,0,1440,1),o=out(b);
    btn(b,fr?"Calculer":"Calculate",function(){var r=TV.railCalc({price:pr.value,delay:dl.value}),L=[];
      if(!r.pct)L.push(["b",fr?"Moins de 60 minutes : en général pas d’indemnité.":"Under 60 minutes: usually no compensation."]);
      else{L.push(["b",(fr?"Indemnité probable : ":"Likely compensation: ")+r.pct+"% = "+r.amt.toFixed(2)]);if(r.min)L.push(fr?"Les petits montants (moins de 4 EUR) ne sont en général pas payés.":"Small amounts (under 4 EUR) are usually not paid.")}
      L.push(fr?"Où réclamer : auprès de la compagnie ferroviaire, avec le billet et la preuve du retard, en général dans les 3 mois (le délai varie selon le pays).":"Where to claim: from the railway company, with the ticket and proof of the delay, usually within 3 months (the time limit varies by country).");
      L.push(["m",fr?"Règles du règlement européen sur les droits des voyageurs ferroviaires, rédigées de mémoire et non vérifiées. Les exceptions varient (par exemple retard connu avant l’achat, certains trains intérieurs, trains hors UE comme au Royaume-Uni). Vérifiez avec la compagnie.":"Based on the EU rail passenger-rights rules, written from memory and not checked against the text. Exceptions vary (for example a delay known before you bought, some domestic trains, non-EU trains such as in the UK). Check with the railway company."]);put(o,L)})})};

/* 9. trip expenses and petty cash */
TV.expDom=function(fr){
  return card(fr,"Trip expenses and cash advance","Dépenses de voyage et avance de caisse",function(b){
    var K="vg-tex";function get(){try{var a=JSON.parse(localStorage.getItem(K)||"[]");return Array.isArray(a)?a:[]}catch(e){return []}}
    function save(a){try{localStorage.setItem(K,JSON.stringify(a.slice(0,200)))}catch(e){}}
    b.appendChild(E("p",fr?"Notez chaque dépense dans sa monnaie, avec le taux que vous avez réellement eu. Marquez-la payée par vous ou par l’entreprise, et ajoutez un client ou une étiquette. La liste reste sur ce téléphone.":"Enter each expense in its own currency with the rate you really got. Mark it paid by you or by the company, and add a client or tag. The list stays on this phone.","m"));
    var base=document.createElement("input");base.type="text";base.maxLength=3;base.value="XAF";lab(b,fr?"Monnaie de référence (3 lettres)":"Base currency (3 letters)",base);
    var adv=num(b,fr?"Avance de caisse reçue (monnaie de référence)":"Cash advance received (base currency)",0,0,1e9,0.01);
    var allow=num(b,fr?"Indemnité journalière (par jour)":"Daily allowance (per day)",0,0,1e9,0.01),days=num(b,fr?"Nombre de jours":"Number of days",1,1,365,1);
    var out0=E("div");b.appendChild(out0);
    var ds=document.createElement("input");ds.type="text";ds.maxLength=40;lab(b,fr?"Dépense":"Expense",ds);
    var am=num(b,fr?"Montant":"Amount","",0,1e9,0.01),cu=document.createElement("input");cu.type="text";cu.maxLength=3;cu.value="EUR";lab(b,fr?"Monnaie":"Currency",cu);
    var rt=num(b,fr?"Taux vers la monnaie de référence (1 unité vaut)":"Rate to base currency (1 unit equals)",1,0,1e9,0.0001);
    var tg=document.createElement("input");tg.type="text";tg.maxLength=30;lab(b,fr?"Client ou étiquette":"Client or tag",tg);
    var pb=sel(b,fr,fr?"Payé par":"Paid by",[["me","Me","Moi"],["co","Company","Entreprise"]],"me"),bz=chk(b,fr?"Dépense professionnelle":"Business expense",true);
    var ms=E("p",null,"m");ms.setAttribute("role","status");
    function draw(){out0.textContent="";var a=get(),B=(base.value||"").toUpperCase().slice(0,3),t={all:0,me:0,co:0,biz:0,per:0},tags={},cur={};
      a.forEach(function(x){var v=(+x.a||0)*(+x.r||1);t.all+=v;t[x.p==="co"?"co":"me"]+=v;if(x.z)t.biz+=v;else t.per+=v;cur[x.c]=(cur[x.c]||0)+(+x.a||0);var g=x.g||(fr?"(sans étiquette)":"(no tag)");tags[g]=(tags[g]||0)+v});
      var f=function(n){return (Math.round(n*100)/100).toLocaleString(fr?"fr-FR":"en-GB",{minimumFractionDigits:2,maximumFractionDigits:2})};
      var L=[];if(!a.length)L.push(fr?"Aucune dépense enregistrée.":"No expenses saved.");
      else{L.push(["b",(fr?"Total : ":"Total: ")+f(t.all)+" "+B]);
        L.push((fr?"Payé par vous : ":"Paid by you: ")+f(t.me)+" · "+(fr?"par l’entreprise : ":"by the company: ")+f(t.co));
        L.push((fr?"Professionnel : ":"Business: ")+f(t.biz)+" · "+(fr?"personnel : ":"personal: ")+f(t.per));
        var adv0=+adv.value||0;if(adv0>0)L.push(fr?"Avance reçue "+f(adv0)+" : reste à rendre "+f(Math.max(0,adv0-t.me))+(t.me>adv0?"; l’entreprise vous doit "+f(t.me-adv0):""):"Advance received "+f(adv0)+": to return "+f(Math.max(0,adv0-t.me))+(t.me>adv0?"; the company owes you "+f(t.me-adv0):""));
        var al=(+allow.value||0)*(+days.value||0);if(al>0)L.push((fr?"Indemnité totale ":"Total allowance ")+f(al)+(fr?" : écart ":": difference ")+f(al-t.all));
        L.push(fr?"Par monnaie : "+Object.keys(cur).map(function(k){return f(cur[k])+" "+k}).join(", "):"By currency: "+Object.keys(cur).map(function(k){return f(cur[k])+" "+k}).join(", "));
        L.push((fr?"Par client : ":"By client: ")+Object.keys(tags).map(function(k){return k+" "+f(tags[k])}).join(", "))}
      put(out0,L);sum=L.map(function(l){return typeof l==="string"?l:l[1]}).join("\n");
      list.textContent="";a.slice().reverse().slice(0,30).forEach(function(x){var d=E("div",null,"card");d.style.margin="6px 0";d.appendChild(E("b",x.d+" · "+f(+x.a)+" "+x.c));d.appendChild(E("div",(x.g?x.g+" · ":"")+(x.p==="co"?(fr?"Entreprise":"Company"):(fr?"Moi":"Me"))+" · "+(x.z?(fr?"pro":"business"):(fr?"perso":"personal")),"m"));
        var rm=E("button",fr?"Supprimer":"Delete");rm.type="button";rm.addEventListener("click",function(){var z=get(),k=z.findIndex(function(q){return q.t===x.t});if(k>=0){z.splice(k,1);save(z)}draw()});d.appendChild(rm);list.appendChild(d)})}
    var sum="",list=E("div");
    btn(b,fr?"Ajouter la dépense":"Add expense",function(){var v=+am.value;if(!ds.value.trim()||!(v>0)){ms.textContent=fr?"Indiquez la dépense et un montant.":"Enter the expense and an amount.";return}
      var a=get();if(a.length>=200){ms.textContent=fr?"Liste pleine (200).":"List full (200).";return}
      var c=(cu.value||"").toUpperCase().slice(0,3)||"EUR",r=+rt.value>0?+rt.value:1;
      a.push({d:ds.value.trim().slice(0,40),a:v,c:c,r:r,g:tg.value.trim().slice(0,30),p:pb.value==="co"?"co":"me",z:bz.checked,t:Date.now()});save(a);ds.value="";am.value="";ms.textContent=fr?"Ajoutée.":"Added.";draw()});
    [base,adv,allow,days].forEach(function(i){i.addEventListener("input",draw)});
    b.appendChild(ms);copyBtn(b,fr,function(){return sum});b.appendChild(list);draw()})};

/* 10. group rooming list */
TV.roomDom=function(fr){
  return card(fr,"Group rooming list","Liste de chambres d’un groupe",function(b){
    var K="vg-room";function get(){try{var a=JSON.parse(localStorage.getItem(K)||"[]");return Array.isArray(a)?a:[]}catch(e){return []}}
    function save(a){try{localStorage.setItem(K,JSON.stringify(a.slice(0,150)))}catch(e){}}
    b.appendChild(E("p",fr?"Pour un groupe : donnez à chaque voyageur une chambre, avec un régime ou un besoin particulier. La liste se copie pour l’hôtel. Elle reste sur ce téléphone : n’y mettez pas de numéros de passeport.":"For a group: give each traveller a room, with a diet or special need. Copy the list for the hotel. It stays on this phone: do not put passport numbers in it.","m"));
    var nm=document.createElement("input");nm.type="text";nm.maxLength=40;lab(b,fr?"Nom du voyageur":"Traveller name",nm);
    var rm=document.createElement("input");rm.type="text";rm.maxLength=12;rm.placeholder="101";lab(b,fr?"Numéro ou nom de chambre":"Room number or name",rm);
    var ty=sel(b,fr,fr?"Type":"Type",[["sgl","Single","Simple"],["dbl","Double","Double"],["twn","Twin","Deux lits"],["tpl","Triple","Triple"],["fam","Family","Familiale"]],"dbl");
    var nt=document.createElement("input");nt.type="text";nt.maxLength=60;lab(b,fr?"Régime ou besoin (halal, fauteuil, étage bas…)":"Diet or need (halal, wheelchair, low floor…)",nt);
    var o=E("div"),ms=E("p",null,"m");ms.setAttribute("role","status");var txt="";
    function draw(){var a=get(),g={};a.forEach(function(x){(g[x.r]=g[x.r]||[]).push(x)});o.textContent="";var lines=[];
      Object.keys(g).sort(function(x,y){return x.localeCompare(y,undefined,{numeric:true})}).forEach(function(k){var d=E("div",null,"card");d.style.margin="6px 0";var first=g[k][0];d.appendChild(E("b",(fr?"Chambre ":"Room ")+k+" · "+(fr?first.yf:first.ye)+" · "+g[k].length+(fr?" pers.":" guest(s)")));lines.push((fr?"Chambre ":"Room ")+k+" ("+(fr?first.yf:first.ye)+")");
        g[k].forEach(function(x){var r=E("div",x.n+(x.k?" – "+x.k:""));d.appendChild(r);lines.push("  "+x.n+(x.k?" – "+x.k:""));var rb=E("button",fr?"Retirer":"Remove");rb.type="button";rb.style.margin="2px 0 6px";rb.addEventListener("click",function(){var z=get(),i=z.findIndex(function(q){return q.t===x.t});if(i>=0){z.splice(i,1);save(z)}draw()});d.appendChild(rb)});o.appendChild(d)});
      if(!a.length)o.appendChild(E("p",fr?"Aucun voyageur.":"No travellers yet.","m"));else o.insertBefore(E("p",a.length+(fr?" voyageur(s), ":" traveller(s), ")+Object.keys(g).length+(fr?" chambre(s)":" room(s)"),"m"),o.firstChild);
      txt=lines.join("\n")}
    btn(b,fr?"Ajouter":"Add",function(){if(!nm.value.trim()||!rm.value.trim()){ms.textContent=fr?"Indiquez le nom et la chambre.":"Enter the name and the room.";return}
      var a=get();if(a.length>=150){ms.textContent=fr?"Liste pleine (150).":"List full (150).";return}
      var T={sgl:["Single","Simple"],dbl:["Double","Double"],twn:["Twin","Deux lits"],tpl:["Triple","Triple"],fam:["Family","Familiale"]}[ty.value]||["Double","Double"];
      a.push({n:nm.value.trim().slice(0,40),r:rm.value.trim().slice(0,12),ye:T[0],yf:T[1],k:nt.value.trim().slice(0,60),t:Date.now()});save(a);nm.value="";nt.value="";ms.textContent=fr?"Ajouté.":"Added.";draw()});
    b.appendChild(ms);copyBtn(b,fr,function(){return txt});b.appendChild(o);draw()})};

/* 11. rental vehicle inspection */
TV.vehDom=function(fr){
  return card(fr,"Rental vehicle inspection","État des lieux d’un véhicule de location",function(b){
    var K="vg-vins",st={};try{st=JSON.parse(localStorage.getItem(K)||"{}")||{}}catch(e){}
    st.k=st.k||{};function save(){try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}}
    b.appendChild(E("p",fr?"Faites le tour du véhicule au retrait et au retour. Filmez ou photographiez avec le téléphone : la date et l’heure sont enregistrées dans le fichier. Cet outil garde seulement vos notes, sur ce téléphone.":"Walk around the vehicle at pickup and at return. Film or photograph with your phone: the date and time are saved in the file. This tool keeps only your notes, on this phone.","m"));
    var vn=document.createElement("input");vn.type="text";vn.maxLength=40;vn.value=st.v||"";vn.addEventListener("input",function(){st.v=vn.value.slice(0,40);save()});lab(b,fr?"Véhicule ou plaque":"Vehicle or plate",vn);
    var S=[["Front bumper and bonnet","Pare-chocs avant et capot"],["Rear bumper and boot","Pare-chocs arrière et coffre"],["Both sides and doors","Les deux côtés et les portes"],["Windscreen and windows (chips, cracks)","Pare-brise et vitres (impacts, fissures)"],["Wheels, tyres and spare wheel","Roues, pneus et roue de secours"],["Seats and inside (stains, tears)","Sièges et intérieur (taches, déchirures)"],["Lights, wipers and warning lights","Phares, essuie-glaces et voyants"],["Documents, jack and safety triangle","Papiers, cric et triangle"]];
    S.forEach(function(s,i){var c=chk(b,fr?s[1]:s[0],!!st.k["s"+i]);c.addEventListener("change",function(){st.k["s"+i]=c.checked;save()})});
    ["p","r"].forEach(function(w){var T=w==="p"?[fr?"Retrait":"Pickup"]:[fr?"Retour":"Return"];st[w]=st[w]||{};var d=E("div",null,"card");d.style.margin="10px 0";d.appendChild(E("b",T[0]));
      var km=num(d,fr?"Kilométrage":"Mileage",st[w].km!=null?st[w].km:"",0,9999999,1),fu=sel(d,fr,fr?"Carburant":"Fuel",[["","—","—"],["f","Full","Plein"],["3","3/4","3/4"],["h","Half","Moitié"],["q","1/4","1/4"],["e","Empty","Vide"]],st[w].f||"");
      var nt=document.createElement("input");nt.type="text";nt.maxLength=120;nt.value=st[w].n||"";lab(d,fr?"Dégâts constatés":"Damage noted",nt);var tm=E("p",st[w].t?(fr?"Enregistré le ":"Saved ")+st[w].t:"","m");
      btn(d,fr?"Enregistrer avec la date et l’heure":"Save with date and time",function(){var n=new Date(),p=function(x){return ("0"+x).slice(-2)};st[w]={km:km.value,f:fu.value,n:nt.value.slice(0,120),t:n.getFullYear()+"-"+p(n.getMonth()+1)+"-"+p(n.getDate())+" "+p(n.getHours())+":"+p(n.getMinutes())};save();tm.textContent=(fr?"Enregistré le ":"Saved ")+st[w].t;cmp()});d.appendChild(tm);b.appendChild(d)});
    var o=out(b);function cmp(){var p=st.p||{},r=st.r||{},L=[];if(p.t&&r.t){var k=(+r.km||0)-(+p.km||0);if(p.km!==""&&r.km!==""&&k>=0)L.push(["b",(fr?"Distance parcourue : ":"Distance driven: ")+k+" km"]);
      if(p.f&&r.f&&p.f!==r.f)L.push(fr?"Le niveau de carburant n’est pas le même qu’au retrait.":"The fuel level is not the same as at pickup.");
      if(r.n&&r.n!==p.n)L.push(fr?"Des dégâts au retour ne figurent pas au retrait : montrez vos photos du retrait.":"Damage at return is not in the pickup notes: show your pickup photos.")}put(o,L)}
    cmp();btn(b,fr?"Effacer cette fiche":"Clear this record",function(){st={k:{}};save();var d0=b.parentNode;if(d0&&d0.parentNode){var n=TV.vehDom(fr);n.open=true;d0.parentNode.replaceChild(n,d0)}});
    b.appendChild(E("p",fr?"Gardez aussi le contrat de location et le reçu de retour. Sans avoir tout noté au retrait, il est difficile de contester une réclamation.":"Keep the rental contract and the return receipt too. If damage was not noted at pickup, it is hard to dispute a claim later.","m"))})};

/* 12. exchange and card fee check */
TV.fxCalc=function(o){var m=+o.market,f=+o.offered;if(!(m>0)||!(f>0))return null;var pct=(m-f)/m*100;return {pct:Math.round(pct*100)/100,lost:Math.round((m-f)/m*(+o.amount||0)*100)/100}};
TV.dccCalc=function(o){var l=+o.local,r=+o.rate,d=+o.dcc;if(!(l>0)||!(r>0)||!(d>0))return null;var fair=l*r,x=d-fair;return {fair:Math.round(fair*100)/100,extra:Math.round(x*100)/100,pct:Math.round(x/fair*10000)/100}};
TV.fxDom=function(fr){
  return card(fr,"Exchange rate and card fee check","Contrôle du taux de change et des frais de carte",function(b){
    b.appendChild(E("p",fr?"Trouvez le coût caché d’un change ou d’un paiement par carte à l’étranger. Prenez le taux du jour dans l’outil Convertisseur ou chez votre banque.":"Find the hidden cost of an exchange or a card payment abroad. Take today’s rate from the Converter tool or your bank.","m"));
    b.appendChild(E("h4",fr?"Bureau de change ou distributeur":"Exchange desk or ATM"));
    var am=num(b,fr?"Somme que vous changez (monnaie de départ)":"Amount you change (your currency)",100,0,1e9,0.01),mk=num(b,fr?"Taux du marché (monnaie locale pour 1 de votre monnaie)":"Market rate (local currency per 1 of yours)",650,0,1e9,0.0001),of=num(b,fr?"Taux proposé":"Rate offered",600,0,1e9,0.0001),o1=out(b);
    btn(b,fr?"Calculer le coût":"Work out the cost",function(){var r=TV.fxCalc({market:mk.value,offered:of.value,amount:am.value});if(!r){put(o1,[fr?"Indiquez les deux taux.":"Enter both rates."]);return}
      put(o1,[["b",(r.pct>0?(fr?"Coût caché : ":"Hidden cost: "):(fr?"Meilleur que le marché de ":"Better than market by "))+Math.abs(r.pct)+"%"],r.pct>0?(fr?"Vous perdez environ "+r.lost+" (dans votre monnaie) sur cette somme.":"You lose about "+r.lost+" (in your currency) on this amount."):""].filter(Boolean))});
    b.appendChild(E("h4",fr?"Le terminal propose de payer dans votre monnaie":"The terminal offers to pay in your currency"));
    var lc=num(b,fr?"Prix en monnaie locale":"Price in local currency",100,0,1e9,0.01),rt=num(b,fr?"Taux du marché (votre monnaie pour 1 unité locale)":"Market rate (your currency per 1 local unit)",1.1,0,1e9,0.0001),dc=num(b,fr?"Total proposé dans votre monnaie":"Total offered in your currency",118,0,1e9,0.01),o2=out(b);
    btn(b,fr?"Comparer":"Compare",function(){var r=TV.dccCalc({local:lc.value,rate:rt.value,dcc:dc.value});if(!r){put(o2,[fr?"Remplissez les trois champs.":"Fill in all three fields."]);return}
      put(o2,[["b",r.extra>0?(fr?"Payer dans votre monnaie coûte "+r.extra+" de plus ("+r.pct+"%).":"Paying in your currency costs "+r.extra+" more ("+r.pct+"%)."):(fr?"Cette offre n’est pas plus chère que le taux du marché.":"This offer is not dearer than the market rate.")],fr?"En général, choisissez de payer en monnaie locale et laissez votre banque convertir. Comparez avec les frais de votre carte.":"Usually choose to pay in local currency and let your bank convert. Compare with your card’s own fees.",["m",fr?"Le taux du marché change : c’est un repère, pas un taux garanti.":"Market rates move: this is a guide, not a guaranteed rate."]])})})};

/* 13. trip savings plan */
TV.saveCalc=function(o){var g=+o.goal,s=+o.saved||0,t=Date.parse(o.date+"T00:00:00"),n=Date.parse(o.today+"T00:00:00");if(!(g>0)||isNaN(t)||isNaN(n))return null;
  var rem=Math.max(0,g-s),days=Math.ceil((t-n)/864e5);if(rem===0)return {done:true,rem:0};if(days<=0)return {late:true,rem:rem};
  var mo=Math.max(1,Math.round(days/30.44*10)/10),wk=Math.max(1,Math.ceil(days/7));return {rem:rem,days:days,month:Math.round(rem/Math.max(1,Math.round(days/30.44))*100)/100,week:Math.round(rem/wk*100)/100,wk:wk}};
TV.saveDom=function(fr){
  return card(fr,"Trip savings plan","Plan d’épargne voyage",function(b){
    var K="vg-tsv",st={};try{st=JSON.parse(localStorage.getItem(K)||"{}")||{}}catch(e){}
    function save(){try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}}
    b.appendChild(E("p",fr?"Combien mettre de côté chaque mois ou semaine pour payer le voyage à temps. Les chiffres restent sur ce téléphone.":"How much to set aside each month or week to pay for the trip in time. The figures stay on this phone.","m"));
    var gl=num(b,fr?"Coût total du voyage":"Total trip cost",st.g||"",0,1e12,0.01),sv=num(b,fr?"Déjà mis de côté":"Already saved",st.s||0,0,1e12,0.01),dt=document.createElement("input");dt.type="date";dt.value=st.d||"";lab(b,fr?"À payer avant le":"Needed by",dt);
    var o=out(b);
    function go(){st={g:gl.value,s:sv.value,d:dt.value};save();var n=new Date(),p=function(x){return ("0"+x).slice(-2)},today=n.getFullYear()+"-"+p(n.getMonth()+1)+"-"+p(n.getDate());
      var r=TV.saveCalc({goal:gl.value,saved:sv.value,date:dt.value,today:today});if(!r){put(o,[fr?"Indiquez le coût et la date.":"Enter the cost and the date."]);return}
      if(r.done)put(o,[["b",fr?"Le montant est déjà réuni.":"You already have the amount."]]);else if(r.late)put(o,[["b",fr?"La date est passée. Il manque "+r.rem+".":"The date has passed. "+r.rem+" is still missing."]]);
      else put(o,[["b",(fr?"Il manque ":"Still needed: ")+r.rem+(fr?" en "+r.days+" jours":" in "+r.days+" days")],(fr?"Par mois : ":"Per month: ")+r.month,(fr?"Par semaine : ":"Per week: ")+r.week+" ("+r.wk+(fr?" semaines)":" weeks)")])}
    btn(b,fr?"Calculer":"Work it out",go);if(st.g&&st.d)go()})};

/* 14. days in each country */
TV.dayCount=function(list,from,to){var f=Date.parse(from+"T00:00:00"),t=Date.parse(to+"T00:00:00"),res={};if(isNaN(f)||isNaN(t))return res;
  (list||[]).forEach(function(x){var a=Date.parse(x.a+"T00:00:00"),e=Date.parse(x.b+"T00:00:00");if(isNaN(a)||isNaN(e)||e<a)return;var s=Math.max(a,f),z=Math.min(e,t);if(z<s)return;res[x.c]=(res[x.c]||0)+Math.round((z-s)/864e5)+1});return res};
TV.dayDom=function(fr){
  return card(fr,"Days in each country","Jours passés dans chaque pays",function(b){
    var K="vg-dyc";function get(){try{var a=JSON.parse(localStorage.getItem(K)||"[]");return Array.isArray(a)?a:[]}catch(e){return []}}
    function save(a){try{localStorage.setItem(K,JSON.stringify(a.slice(0,120)))}catch(e){}}
    b.appendChild(E("p",fr?"Notez vos séjours (arrivée et départ inclus) pour compter les jours par pays : utile pour la limite de 183 jours dans l’année. La liste reste sur ce téléphone.":"Note your stays (arrival and departure days count) to see days per country: useful for the 183-day limit in a year. The list stays on this phone.","m"));
    var co=document.createElement("input");co.type="text";co.maxLength=30;lab(b,fr?"Pays":"Country",co);
    var a=document.createElement("input");a.type="date";lab(b,fr?"Arrivée":"Arrived",a);var z=document.createElement("input");z.type="date";lab(b,fr?"Départ (ou aujourd’hui)":"Left (or today)",z);
    var ms=E("p",null,"m");ms.setAttribute("role","status");var o=E("div"),list=E("div");
    function draw(){var L=get(),n=new Date(),p=function(x){return ("0"+x).slice(-2)},today=n.getFullYear()+"-"+p(n.getMonth()+1)+"-"+p(n.getDate()),y=n.getFullYear();
      var cy=TV.dayCount(L,y+"-01-01",y+"-12-31"),ago=new Date(n.getTime()-364*864e5),r12=TV.dayCount(L,ago.getFullYear()+"-"+p(ago.getMonth()+1)+"-"+p(ago.getDate()),today);
      o.textContent="";var ks=Object.keys(cy).concat(Object.keys(r12).filter(function(k){return !(k in cy)}));
      if(!ks.length)o.appendChild(E("p",fr?"Aucun séjour enregistré.":"No stays saved.","m"));
      ks.forEach(function(k){var d=E("div",null,"card");d.style.margin="6px 0";d.appendChild(E("b",k));var c1=cy[k]||0,c2=r12[k]||0;d.appendChild(E("div",(fr?"Année "+y+" : ":"Year "+y+": ")+c1+(fr?" jours · 12 derniers mois : ":" days · last 12 months: ")+c2));
        var m=Math.max(c1,c2);if(m>=183)d.appendChild(E("div",fr?"183 jours atteints : vérifiez les règles fiscales et de séjour de ce pays.":"183 days reached: check this country’s tax and stay rules.")).style.fontWeight="700";else if(m>=150)d.appendChild(E("div",fr?"Proche de 183 jours.":"Close to 183 days.")).style.fontWeight="700";o.appendChild(d)});
      list.textContent="";L.slice().reverse().slice(0,20).forEach(function(x){var d=E("div",null,"card");d.style.margin="4px 0";d.appendChild(E("div",x.c+" · "+x.a+" → "+x.b));var rm=E("button",fr?"Supprimer":"Delete");rm.type="button";rm.addEventListener("click",function(){var q=get(),i=q.findIndex(function(w){return w.t===x.t});if(i>=0){q.splice(i,1);save(q)}draw()});d.appendChild(rm);list.appendChild(d)})}
    btn(b,fr?"Ajouter le séjour":"Add stay",function(){if(!co.value.trim()||!a.value||!z.value||z.value<a.value){ms.textContent=fr?"Indiquez le pays et des dates valables.":"Enter the country and valid dates.";return}
      var L=get();if(L.length>=120){ms.textContent=fr?"Liste pleine (120).":"List full (120).";return}L.push({c:co.value.trim().slice(0,30),a:a.value,b:z.value,t:Date.now()});save(L);co.value="";a.value="";z.value="";ms.textContent=fr?"Ajouté.":"Added.";draw()});
    b.appendChild(ms);b.appendChild(o);b.appendChild(list);b.appendChild(E("p",fr?"Un jour passé dans deux pays compte dans les deux. Ce n’est pas un avis fiscal : les règles de résidence varient selon le pays.":"A day spent in two countries counts in both. This is not tax advice: residence rules differ by country.","m"));draw()})};

/* 15. travel authorisations list */
TV.authDom=function(fr){
  return card(fr,"Travel authorisations (ETA, ESTA, eVisa)","Autorisations de voyage (AVE, ESTA, e-visa)",function(b){
    var K="vg-auth";function get(){try{var a=JSON.parse(localStorage.getItem(K)||"[]");return Array.isArray(a)?a:[]}catch(e){return []}}
    function save(a){try{localStorage.setItem(K,JSON.stringify(a.slice(0,40)))}catch(e){}}
    b.appendChild(E("p",fr?"Gardez la liste des autorisations électroniques de chaque voyageur de la famille et leur date d’expiration. N’y mettez pas de numéro de passeport. La liste reste sur ce téléphone.":"Keep a list of each family member’s electronic travel authorisations and when they expire. Do not enter passport numbers. The list stays on this phone.","m"));
    var list=E("div");b.appendChild(list);
    var who=document.createElement("input");who.type="text";who.maxLength=40;lab(b,fr?"Voyageur":"Traveller",who);
    var ty=sel(b,fr,fr?"Type":"Type",[["ETA","UK ETA","AVE britannique"],["ESTA","US ESTA","ESTA américain"],["eTA","Canada eTA","AVE canadien"],["ETIAS","ETIAS","ETIAS"],["eVisa","eVisa","e-visa"],["other","Other","Autre"]],"ETA");
    var ex=document.createElement("input");ex.type="date";lab(b,fr?"Expire le":"Expires on",ex);var nt=document.createElement("input");nt.type="text";nt.maxLength=60;lab(b,fr?"Note (pays, référence de la demande)":"Note (country, application reference)",nt);
    var ms=E("p",null,"m");ms.setAttribute("role","status");
    function draw(){list.textContent="";var a=get().sort(function(x,y){return String(x.e||"9").localeCompare(String(y.e||"9"))});if(!a.length)list.appendChild(E("p",fr?"Aucune autorisation enregistrée.":"No authorisations saved.","m"));
      a.forEach(function(c){var d=E("div",null,"card");d.style.margin="8px 0";var days=c.e?Math.ceil((Date.parse(c.e+"T23:59:59")-Date.now())/864e5):null;
        var st=days==null?"":days<0?(fr?"Expirée":"Expired"):days<=60?(fr?"Expire dans "+days+" jour(s)":"Expires in "+days+" day(s)"):(fr?"Expire le ":"Expires ")+c.e;
        d.appendChild(E("b",c.w+" · "+c.k));if(st){var s=E("div",st);if(days!=null&&days<=60)s.style.fontWeight="700";d.appendChild(s)}if(c.n)d.appendChild(E("div",c.n,"m"));
        var rm=E("button",fr?"Supprimer":"Delete");rm.type="button";rm.style.marginTop="6px";rm.addEventListener("click",function(){var z=get(),i=z.findIndex(function(q){return q.t===c.t});if(i>=0){z.splice(i,1);save(z)}draw()});d.appendChild(rm);list.appendChild(d)})}
    btn(b,fr?"Ajouter":"Add",function(){if(!who.value.trim()){ms.textContent=fr?"Indiquez le voyageur.":"Enter the traveller.";who.focus();return}
      var a=get();if(a.length>=40){ms.textContent=fr?"Liste pleine (40).":"List full (40).";return}
      a.push({w:who.value.trim().slice(0,40),k:ty.value,e:/^\d{4}-\d{2}-\d{2}$/.test(ex.value)?ex.value:"",n:nt.value.trim().slice(0,60),t:Date.now()});save(a);who.value="";ex.value="";nt.value="";ms.textContent=fr?"Ajoutée.":"Added.";draw()});
    b.appendChild(ms);b.appendChild(E("p",fr?"Une autorisation peut être liée à un seul passeport : refaites-la si vous changez de passeport. Vérifiez les règles du pays de destination.":"An authorisation can be tied to one passport: apply again if you change passports. Check the destination country’s rules.","m"));draw()})};

/* 16. check-in readiness */
TV.readyCalc=function(o){var ex=Date.parse(o.exp+"T00:00:00"),rt=Date.parse(o.ret+"T00:00:00"),dp=Date.parse(o.dep+"T00:00:00");if(isNaN(ex)||isNaN(rt)||isNaN(dp))return null;
  var need=+o.months||6,lim=new Date(rt);lim.setMonth(lim.getMonth()+need);var res={issues:[]};
  if(ex<dp)res.issues.push("expired");else if(ex<lim.getTime())res.issues.push("short");
  if((+o.pages)<2)res.issues.push("pages");if(!o.ticket)res.issues.push("ticket");if(!o.visa)res.issues.push("visa");if(o.yf===false)res.issues.push("yf");
  res.limit=lim.getFullYear()+"-"+("0"+(lim.getMonth()+1)).slice(-2)+"-"+("0"+lim.getDate()).slice(-2);return res};
TV.readyDom=function(fr){
  return card(fr,"Check-in readiness (passport and papers)","Prêt pour l’enregistrement (passeport et papiers)",function(b){
    b.appendChild(E("p",fr?"Vérifiez les points que le personnel de la compagnie contrôle souvent, avant d’aller à l’aéroport. Les règles varient selon le pays de destination.":"Check what airline staff often look at, before you go to the airport. Rules vary by destination country.","m"));
    var ex=document.createElement("input");ex.type="date";lab(b,fr?"Le passeport expire le":"Passport expires on",ex);var dp=document.createElement("input");dp.type="date";lab(b,fr?"Date d’arrivée":"Arrival date",dp);var rt=document.createElement("input");rt.type="date";lab(b,fr?"Date de départ du pays":"Date you leave the country",rt);
    var mo=sel(b,fr,fr?"Validité demandée après le départ":"Validity asked for after you leave",[["6","6 months","6 mois"],["3","3 months","3 mois"],["0","None","Aucune"]],"6"),pg=num(b,fr?"Pages vierges dans le passeport":"Blank pages in the passport",4,0,100,1);
    var c1=chk(b,fr?"J’ai un billet retour ou de suite":"I have a return or onward ticket",true),c2=chk(b,fr?"J’ai le visa ou l’autorisation nécessaire":"I have the visa or authorisation needed",true),c3=chk(b,fr?"Le certificat de fièvre jaune ou de santé est prêt, si demandé":"The yellow fever or health certificate is ready, if asked",true);
    var o=out(b);btn(b,fr?"Vérifier":"Check",function(){var r=TV.readyCalc({exp:ex.value,dep:dp.value,ret:rt.value,months:mo.value,pages:pg.value,ticket:c1.checked,visa:c2.checked,yf:c3.checked});if(!r){put(o,[fr?"Indiquez les trois dates.":"Enter the three dates."]);return}
      var T={expired:[fr?"Le passeport expire avant votre arrivée.":"The passport expires before you arrive."],short:[fr?"Le passeport expire trop tôt : il devrait être valable jusqu’au "+r.limit+" au moins.":"The passport expires too soon: it should be valid until at least "+r.limit+"."],pages:[fr?"Il faut en général au moins 2 pages vierges.":"Most countries want at least 2 blank pages."],ticket:[fr?"Beaucoup de pays demandent un billet retour ou de suite.":"Many countries ask for a return or onward ticket."],visa:[fr?"Sans le visa ou l’autorisation, la compagnie peut refuser l’embarquement.":"Without the visa or authorisation the airline can refuse boarding."],yf:[fr?"Sans le certificat demandé, l’embarquement ou l’entrée peut être refusé.":"Without the certificate asked for, boarding or entry can be refused."]};
      var L=r.issues.length?[["b",fr?"À régler avant de partir :":"To fix before you go:"]].concat(r.issues.map(function(k){return "• "+T[k][0]})):[["b",fr?"Rien d’évident à signaler.":"Nothing obvious to flag."]];
      L.push(["m",fr?"Contrôle simple fondé sur des règles courantes : le pays de destination et la compagnie décident. Voir la page du pays.":"A simple check on common rules: the destination country and the airline decide. See the country page."]);put(o,L)})})};

/* 17. group passport check */
TV.grpCalc=function(o){var dp=Date.parse(o.dep+"T00:00:00"),rt=Date.parse(o.ret+"T00:00:00");if(isNaN(dp)||isNaN(rt))return null;
  var need=o.months==null?6:+o.months,lim=new Date(rt);lim.setMonth(lim.getMonth()+need);var ls=lim.getFullYear()+"-"+("0"+(lim.getMonth()+1)).slice(-2)+"-"+("0"+lim.getDate()).slice(-2);
  var res={limit:ls,rows:[],bad:0};
  String(o.text||"").split(/\n/).slice(0,150).forEach(function(l){l=l.trim();if(!l)return;var m=l.match(/^(.*?)[,;\t ]+(\d{4}-\d{2}-\d{2})\s*$/);
    if(!m){res.rows.push({n:l.slice(0,40),s:"fmt"});res.bad++;return}
    var ex=Date.parse(m[2]+"T00:00:00"),s="ok";if(isNaN(ex))s="fmt";else if(ex<dp)s="expired";else if(ex<lim.getTime())s="short";
    if(s!=="ok")res.bad++;res.rows.push({n:m[1].trim().slice(0,40),e:m[2],s:s})});
  return res};
TV.grpDom=function(fr){
  return card(fr,"Group passport check","Contrôle des passeports du groupe",function(b){
    b.appendChild(E("p",fr?"Une ligne par personne : prénom, puis la date d’expiration du passeport (AAAA-MM-JJ). N’écrivez jamais de numéro de passeport.":"One line per person: first name, then the passport expiry date (YYYY-MM-DD). Never type a passport number.","m"));
    var ta=document.createElement("textarea");ta.rows=6;ta.style.width="100%";ta.placeholder="Amina, 2027-03-14\nPaul, 2026-12-30";lab(b,fr?"Liste du groupe":"Group list",ta);
    var dp=document.createElement("input");dp.type="date";lab(b,fr?"Date d’arrivée":"Arrival date",dp);var rt=document.createElement("input");rt.type="date";lab(b,fr?"Date de départ du pays":"Date you leave the country",rt);
    var mo=sel(b,fr,fr?"Validité demandée après le départ":"Validity asked for after you leave",[["6","6 months","6 mois"],["3","3 months","3 mois"],["0","None","Aucune"]],"6");
    var o=out(b);btn(b,fr?"Vérifier le groupe":"Check the group",function(){var r=TV.grpCalc({text:ta.value,dep:dp.value,ret:rt.value,months:mo.value});if(!r||!r.rows.length){put(o,[fr?"Indiquez la liste et les deux dates.":"Enter the list and both dates."]);return}
      var tx={ok:fr?"correct":"fine",expired:fr?"expire avant l’arrivée":"expires before arrival",short:fr?"expire trop tôt (valable jusqu’au "+r.limit+" au moins)":"expires too soon (needs to be valid to "+r.limit+" at least)",fmt:fr?"ligne ou date illisible":"line or date not readable"};
      var L=[["b",r.bad?(fr?r.bad+" personne(s) à régler :":r.bad+" person(s) to sort out:"):(fr?"Tous les passeports passent ce contrôle.":"All passports pass this check.")]];
      r.rows.forEach(function(x){L.push((x.s==="ok"?"✓ ":"✗ ")+x.n+(x.e?" ("+x.e+")":"")+" : "+tx[x.s])});
      L.push(["m",fr?"Règle de validité courante seulement ; le pays de destination décide. Rien n’est enregistré.":"Common validity rule only; the destination country decides. Nothing is saved."]);put(o,L)})})};

/* 18. changing airports */
TV.airCalc=function(a,b){a=String(a||"").trim().toUpperCase();b=String(b||"").trim().toUpperCase();if(!/^[A-Z]{3}$/.test(a)||!/^[A-Z]{3}$/.test(b))return null;
  if(a===b)return {k:"same"};
  var G=[["CDG","ORY","BVA"],["LHR","LGW","STN","LTN","LCY","SEN"],["NRT","HND"],["IST","SAW"],["PEK","PKX"],["JFK","EWR","LGA"],["MXP","LIN","BGY"],["FCO","CIA"],["BER","SXF"],["ARN","BMA","NYO"],["WAW","WMI"],["BKK","DMK"],["SVO","DME","VKO"],["GRU","CGH","VCP"],["EZE","AEP"],["DXB","DWC"],["KUL","SZB"],["CGK","HLP"],["SHA","PVG"],["ICN","GMP"],["OSA","KIX","ITM"],["BOM"],["IAD","DCA","BWI"],["ORD","MDW"],["LAX","BUR","SNA","ONT","LGB"],["SFO","OAK","SJC"],["YYZ","YTZ"]];
  var same=G.some(function(g){return g.indexOf(a)>-1&&g.indexOf(b)>-1});return {k:same?"city":"far"}};
TV.airDom=function(fr){
  return card(fr,"Changing airports warning","Alerte : changement d’aéroport",function(b){
    b.appendChild(E("p",fr?"Vous arrivez à un aéroport et repartez d’un autre ? Entrez les deux codes à trois lettres.":"Landing at one airport and leaving from another? Enter the two three-letter codes.","m"));
    var a=document.createElement("input");a.maxLength=3;a.autocapitalize="characters";lab(b,fr?"Aéroport d’arrivée (ex. CDG)":"Arrival airport (e.g. CDG)",a);var c=document.createElement("input");c.maxLength=3;c.autocapitalize="characters";lab(b,fr?"Aéroport de départ suivant (ex. ORY)":"Next departure airport (e.g. ORY)",c);
    var o=out(b);btn(b,fr?"Vérifier":"Check",function(){var r=TV.airCalc(a.value,c.value);if(!r){put(o,[fr?"Entrez deux codes de trois lettres.":"Enter two three-letter codes."]);return}
      if(r.k==="same"){put(o,[["b",fr?"Même aéroport : c’est une correspondance normale.":"Same airport: this is a normal connection."]]);return}
      var L=[["b",r.k==="city"?(fr?"Deux aéroports de la même ville : il faut les rejoindre par la route.":"Two airports in the same city: you must travel between them by road or rail."):(fr?"Deux aéroports éloignés : prévoyez une vraie étape de voyage.":"Two distant airports: plan this as a real journey leg.")]];
      (fr?["Vous sortirez de la zone de sécurité : passage de l’immigration et de la douane possible.","Récupérez vos bagages : deux billets séparés ne sont pas enregistrés ensemble.","Un visa de transit ou d’entrée peut être nécessaire, même pour quelques heures.","Prévoyez au moins 5 à 6 heures, plus le trajet entre les deux aéroports.","Si le premier vol est en retard, la compagnie du second n’est pas obligée de vous rembarquer."]:["You will leave the secure area: immigration and customs may apply.","Collect your bags: separate tickets are not checked through.","A transit or entry visa may be needed, even for a few hours.","Allow at least 5 to 6 hours, plus the trip between the airports.","If the first flight is late, the second airline does not have to rebook you."]).forEach(function(t){L.push("• "+t)});
      L.push(["m",fr?"Les listes d’aéroports d’une même ville sont partielles. Vérifiez les règles de visa du pays de transit.":"The same-city airport lists are partial. Check the transit country’s visa rules."]);put(o,L)})})};

/* 19. trip papers date check */
TV.papCalc=function(o){function D(s){var t=Date.parse((s||"")+"T00:00:00");return isNaN(t)?null:t}
  var f=D(o.out),r=D(o.ret),h1=D(o.hin),h2=D(o.hout),i1=D(o.ins1),i2=D(o.ins2),v1=D(o.vis1),v2=D(o.vis2),I=[],day=86400000;
  if(f==null||r==null)return null;if(r<f)I.push("order");
  if(h1!=null&&h1>f+day)I.push("hotelLate");if(h1!=null&&h1<f-day)I.push("hotelEarly");
  if(h2!=null&&h2<r-day)I.push("hotelEnd");
  if(i1!=null&&i1>f)I.push("insStart");if(i2!=null&&i2<r)I.push("insEnd");
  if(v1!=null&&v1>f)I.push("visaNot");if(v2!=null&&v2<r)I.push("visaEnd");
  return {issues:I}};
TV.papDom=function(fr){
  return card(fr,"Trip papers date check","Cohérence des dates des documents",function(b){
    b.appendChild(E("p",fr?"Les dates du vol, de l’hôtel, de l’assurance et du visa doivent se recouvrir. Les champs facultatifs peuvent rester vides.":"Flight, hotel, insurance and visa dates must cover each other. Optional fields can stay empty.","m"));
    function d(t,e){var i=document.createElement("input");i.type="date";return lab(b,fr?t[1]:t[0],i)}
    var f=d(["Flight out (day you leave home)","Vol aller (jour du départ)"]),r=d(["Flight back (day you return)","Vol retour (jour du retour)"]),h1=d(["Hotel check-in (optional)","Hôtel : arrivée (facultatif)"]),h2=d(["Hotel check-out (optional)","Hôtel : départ (facultatif)"]),i1=d(["Insurance starts (optional)","Assurance : début (facultatif)"]),i2=d(["Insurance ends (optional)","Assurance : fin (facultatif)"]),v1=d(["Visa valid from (optional)","Visa valable à partir du (facultatif)"]),v2=d(["Visa valid until (optional)","Visa valable jusqu’au (facultatif)"]);
    var o=out(b);btn(b,fr?"Vérifier les dates":"Check the dates",function(){var x=TV.papCalc({out:f.value,ret:r.value,hin:h1.value,hout:h2.value,ins1:i1.value,ins2:i2.value,vis1:v1.value,vis2:v2.value});if(!x){put(o,[fr?"Indiquez au moins le vol aller et le vol retour.":"Enter at least the flights out and back."]);return}
      var T={order:fr?"Le retour est avant l’aller.":"The return is before the departure.",hotelLate:fr?"L’hôtel commence plus d’un jour après votre arrivée : où dormez-vous d’abord ?":"The hotel starts more than a day after you arrive: where do you sleep first?",hotelEarly:fr?"L’hôtel commence bien avant votre arrivée.":"The hotel starts well before you arrive.",hotelEnd:fr?"L’hôtel finit plus d’un jour avant votre retour : il manque des nuits.":"The hotel ends more than a day before you return: nights are missing.",insStart:fr?"L’assurance commence après votre départ.":"Insurance starts after you leave.",insEnd:fr?"L’assurance finit avant votre retour.":"Insurance ends before you return.",visaNot:fr?"Le visa n’est pas encore valable à votre arrivée.":"The visa is not yet valid when you arrive.",visaEnd:fr?"Le visa expire avant votre retour.":"The visa expires before you return."};
      var L=x.issues.length?[["b",fr?"À corriger :":"To fix:"]].concat(x.issues.map(function(k){return "• "+T[k]})):[["b",fr?"Les dates se recouvrent bien.":"The dates line up."]];L.push(["m",fr?"Contrôle de dates seulement. Rien n’est enregistré.":"A date check only. Nothing is saved."]);put(o,L)})})};

/* 20. Schengen multiple-entry cascade */
TV.casCalc=function(k){var M={none:["first","Start with a single or double-entry visa and use it properly. A first visa does not guarantee a longer one.","Commencez par un visa à une ou deux entrées et respectez-le. Un premier visa ne garantit pas un visa plus long."],
  three:["one","With three Schengen visas obtained in the last two years and lawfully used, you may be able to ask for a 1-year multiple-entry visa.","Avec trois visas Schengen obtenus durant les deux dernières années et utilisés légalement, vous pouvez peut-être demander un visa à entrées multiples d’un an."],
  one:["two","After a 1-year multiple-entry visa that you used lawfully, you may be able to ask for a 2-year one.","Après un visa d’un an à entrées multiples utilisé légalement, vous pouvez peut-être demander un visa de deux ans."],
  two:["five","After a 2-year multiple-entry visa that you used lawfully, you may be able to ask for a 5-year one.","Après un visa de deux ans à entrées multiples utilisé légalement, vous pouvez peut-être demander un visa de cinq ans."]};return M[k]||null};
TV.casDom=function(fr){
  return card(fr,"Schengen multiple-entry visa steps","Étapes du visa Schengen à entrées multiples",function(b){
    b.appendChild(E("p",fr?"Savoir quel visa vous pouvez demander ensuite, d’après ce que vous avez déjà utilisé.":"See which visa you may be able to ask for next, based on what you have already used.","m"));
    var s=sel(b,fr,fr?"Ce que j’ai déjà":"What I already have",[["none","No Schengen visa yet","Pas encore de visa Schengen"],["three","Three visas in the last 2 years, all used lawfully","Trois visas en 2 ans, tous utilisés légalement"],["one","A 1-year multiple-entry visa, used lawfully","Un visa d’un an à entrées multiples, utilisé légalement"],["two","A 2-year multiple-entry visa, used lawfully","Un visa de deux ans à entrées multiples, utilisé légalement"]],"none");
    var o=out(b);btn(b,fr?"Voir":"Show",function(){var r=TV.casCalc(s.value);put(o,[["b",r[fr?2:1]],["m",fr?"Règle générale de l’Union européenne, écrite de mémoire et non vérifiée : chaque consulat décide au cas par cas, et la compagnie ou le pays peut avoir d’autres règles. Ce n’est pas un avis juridique. Voir la page du pays.":"General EU rule, written from memory and not verified: each consulate decides case by case and national rules can differ. This is not legal advice. See the country page."]])})})};

/* 21. child travel papers checklist */
var CHD=[["Child’s own passport, valid long enough","Passeport propre à l’enfant, assez valable"],["Birth certificate (full, with both parents’ names)","Acte de naissance (complet, avec les noms des deux parents)"],["Visa or travel authorisation for the child","Visa ou autorisation de voyage pour l’enfant"],["Consent from the parent who is not travelling, if needed","Accord du parent qui ne voyage pas, si nécessaire"],["Copy of that parent’s ID","Copie de la pièce d’identité de ce parent"],["Court order or death certificate, if one parent has sole custody","Décision de justice ou acte de décès, si un seul parent a la garde"],["Contact details of both parents and of the host","Coordonnées des deux parents et de l’hôte"],["Airline form for an unaccompanied child, if the child travels alone","Formulaire de la compagnie pour enfant non accompagné, si l’enfant voyage seul"],["Vaccination record and any medicine letter","Carnet de vaccination et lettre pour les médicaments"],["Photocopies and photos of every paper, kept apart from the originals","Photocopies et photos de chaque papier, séparées des originaux"]];
TV.chdDom=function(fr){
  return card(fr,"Child travel papers checklist","Papiers de voyage d’un enfant",function(b){
    var K="vg-chd",st={};try{st=JSON.parse(localStorage.getItem(K)||"{}")||{}}catch(e){}
    b.appendChild(E("p",fr?"Cochez au fur et à mesure. Les règles varient selon les pays et les compagnies : vérifiez-les. Voir aussi les notes sur la lettre d’autorisation.":"Tick as you go. Rules differ by country and airline: check them. See also the notes on consent letters.","m"));
    var ms=E("p",null,"m");CHD.forEach(function(x,i){var c=chk(b,fr?x[1]:x[0],!!st[i]);c.addEventListener("change",function(){st[i]=c.checked?1:0;try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}var n=0;for(var k in st)if(st[k])n++;ms.textContent=n+"/"+CHD.length})});
    var n0=0;for(var k in st)if(st[k])n0++;ms.textContent=n0+"/"+CHD.length;b.appendChild(ms);
    btn(b,fr?"Tout décocher":"Clear ticks",function(){st={};try{localStorage.removeItem(K)}catch(e){}b.querySelectorAll("input[type=checkbox]").forEach(function(c){c.checked=false});ms.textContent="0/"+CHD.length})})};

/* 22. boarding document check record */
TV.brdDom=function(fr){
  return card(fr,"Boarding documents record","Registre : documents vérifiés avant l’embarquement",function(b){
    var K="vg-brd",a=[];try{a=JSON.parse(localStorage.getItem(K)||"[]")||[]}catch(e){}
    function save(){try{localStorage.setItem(K,JSON.stringify(a.slice(0,60)))}catch(e){}}
    b.appendChild(E("p",fr?"Notez ce que vous avez vérifié avant de partir. Seuls l’heure et vos mots restent sur ce téléphone. N’écrivez aucun numéro de passeport.":"Note what you checked before leaving. Only the time and your words stay on this phone. Do not type any passport number.","m"));
    var who=document.createElement("input");who.maxLength=40;lab(b,fr?"Voyageur ou voyage":"Traveller or trip",who);
    var cs=[chk(b,fr?"Passeport vérifié":"Passport checked"),chk(b,fr?"Visa ou autorisation vérifié":"Visa or authorisation checked"),chk(b,fr?"Billets et réservations vérifiés":"Tickets and bookings checked"),chk(b,fr?"Assurance vérifiée":"Insurance checked"),chk(b,fr?"Santé et vaccins vérifiés":"Health and vaccines checked")];
    var nt=document.createElement("input");nt.maxLength=80;lab(b,fr?"Note":"Note",nt);var lst=E("div");lst.style.marginTop="10px";
    var N2=[["Passport","Passeport"],["Visa","Visa"],["Tickets","Billets"],["Insurance","Assurance"],["Health","Santé"]];
    function stamp(t){var d=new Date(t);return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)+" "+("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)}
    function line(x){return stamp(x.t)+" "+(x.w||"-")+" : "+x.c.map(function(i){return N2[i][fr?1:0]}).join(", ")+(x.n?" ("+x.n+")":"")}
    function draw(){lst.textContent="";a.forEach(function(x){lst.appendChild(E("p",line(x),"m"))})}
    btn(b,fr?"Enregistrer":"Save the record",function(){var c=[];cs.forEach(function(k,i){if(k.checked)c.push(i)});if(!c.length)return;a.unshift({t:Date.now(),w:who.value.trim().slice(0,40),n:nt.value.trim().slice(0,80),c:c});save();nt.value="";cs.forEach(function(k){k.checked=false});draw()});
    b.appendChild(lst);copyBtn(b,fr,function(){return a.map(line).join("\n")});
    btn(b,fr?"Effacer le registre":"Clear the record",function(){a=[];try{localStorage.removeItem(K)}catch(e){}draw()});draw()})};

/* 23. ticketing deadline vs visa */
TV.tkCalc=function(o){function P(s){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||"");if(!m)return null;return Date.UTC(+m[1],+m[2]-1,+m[3])/864e5}
  function D(n){return new Date(n*864e5).toISOString().slice(0,10)}
  var ap=P(o.apply),tk=P(o.tick),dp=P(o.dep),pd=+o.days,bf=+o.buf||0;if(ap==null||pd!==pd||pd<0)return null;
  var ready=ap+pd+bf,r={ready:D(ready),flags:[]};
  if(tk!=null){r.latestTk=D(tk-pd-bf);if(ready>tk)r.flags.push("tick")}
  if(dp!=null){r.latestDep=D(dp-pd-bf);if(ready>dp)r.flags.push("dep")}
  if(tk==null&&dp==null)return null;return r};
TV.tkDom=function(fr){
  return card(fr,"Ticketing deadline vs visa approval","Date limite d’émission vs réponse du visa",function(b){
    b.appendChild(E("p",fr?"Vérifiez que le visa sera prêt avant d’émettre les billets. Les délais sont ceux que vous saisissez (consulat ou centre de visas) ; ce sont des estimations, pas des garanties.":"Check the visa will be ready before the tickets must be issued. The processing time is the one you enter (consulate or visa centre); it is an estimate, not a promise.","m"));
    var a=document.createElement("input");a.type="date";lab(b,fr?"Date de dépôt prévue":"Planned application date",a);
    var d=num(b,fr?"Jours de traitement":"Processing days",15,0,365,1),f=num(b,fr?"Jours de marge (courrier, retards)":"Extra buffer days (post, delays)",5,0,60,1);
    var t=document.createElement("input");t.type="date";lab(b,fr?"Date limite d’émission des billets":"Ticketing deadline",t);
    var p=document.createElement("input");p.type="date";lab(b,fr?"Date de départ":"Departure date",p);
    var o=out(b);btn(b,fr?"Vérifier":"Check",function(){var r=TV.tkCalc({apply:a.value,days:d.value,buf:f.value,tick:t.value,dep:p.value});
      if(!r){put(o,[fr?"Indiquez la date de dépôt, les jours, et au moins une date limite ou de départ.":"Enter the application date, the days, and at least a ticketing or departure date."]);return}
      var L=[["b",(fr?"Visa prêt vers le ":"Visa expected ready around ")+r.ready]];
      if(r.flags.indexOf("tick")>=0)L.push("✗ "+(fr?"Le visa arrive après la date limite d’émission. Déposez au plus tard le "+r.latestTk+", ou demandez une prolongation de l’option.":"The visa arrives after the ticketing deadline. Apply by "+r.latestTk+" at the latest, or ask for the hold to be extended."));
      else if(r.latestTk)L.push("✓ "+(fr?"Avant la date limite d’émission. Dernier dépôt possible : ":"Before the ticketing deadline. Latest application date: ")+r.latestTk);
      if(r.flags.indexOf("dep")>=0)L.push("✗ "+(fr?"Le visa arrive après le départ. Déposez au plus tard le "+r.latestDep+".":"The visa arrives after departure. Apply by "+r.latestDep+" at the latest."));
      else if(r.latestDep)L.push("✓ "+(fr?"Avant le départ. Dernier dépôt possible : ":"Before departure. Latest application date: ")+r.latestDep);
      L.push(["m",fr?"Astuce : choisissez un tarif ou une option de billet remboursable ou modifiable si le visa n’est pas encore accordé. Rien n’est enregistré.":"Tip: choose a refundable or changeable fare or hold if the visa is not granted yet. Nothing is saved."]);put(o,L)})})};

/* 24. group minimum-viable cutoff */
TV.cutCalc=function(o){var bk=Math.floor(+o.booked),mn=Math.floor(+o.min),ok=Math.floor(+o.ok||0),no=Math.floor(+o.no||0);
  if(!(bk>0)||!(mn>0)||mn>bk||ok<0||no<0||ok+no>bk)return null;
  var pend=bk-ok-no,best=ok+pend,spare=best-mn,st;
  if(ok>=mn)st="safe";else if(best<mn)st="lost";else st="risk";
  return {pend:pend,best:best,spare:spare,st:st,need:Math.max(0,mn-ok)}};
TV.cutDom=function(fr){
  return card(fr,"Group minimum alert (visa results)","Alerte seuil minimum du groupe (visas)",function(b){
    b.appendChild(E("p",fr?"Un groupe n’est viable qu’à partir d’un nombre minimum de voyageurs. Suivez combien de visas sont accordés, refusés ou en attente.":"A group is only viable above a minimum number of travellers. Track how many visas are approved, refused or still pending.","m"));
    var bk=num(b,fr?"Voyageurs réservés":"Travellers booked",20,1,2000,1),mn=num(b,fr?"Minimum pour maintenir le départ":"Minimum to run the departure",15,1,2000,1),ok=num(b,fr?"Visas accordés":"Visas approved",10,0,2000,1),no=num(b,fr?"Visas refusés":"Visas refused",2,0,2000,1);
    var o=out(b);btn(b,fr?"Calculer":"Calculate",function(){var r=TV.cutCalc({booked:bk.value,min:mn.value,ok:ok.value,no:no.value});
      if(!r){put(o,[fr?"Vérifiez les nombres : le minimum ne peut pas dépasser les réservations, et accordés + refusés non plus.":"Check the numbers: the minimum cannot exceed the bookings, and neither can approved plus refused."]);return}
      var L=[];
      if(r.st==="safe")L.push(["b",(fr?"✓ Seuil atteint : ":"✓ Minimum reached: ")+(fr?"le départ est viable.":"the departure is viable.")]);
      else if(r.st==="lost")L.push(["b",fr?"✗ Seuil hors d’atteinte : même si tous les dossiers en attente sont accordés, il manquera "+(mn-r.best)+" personne(s).":"✗ Minimum out of reach: even if every pending visa is approved you are "+(mn-r.best)+" short."]);
      else L.push(["b",fr?"⚠ À risque : il faut encore "+r.need+" visa(s) accordé(s) sur "+r.pend+" en attente. Vous pouvez en perdre au plus "+r.spare+".":"⚠ At risk: you still need "+r.need+" more approval(s) out of "+r.pend+" pending. You can afford to lose "+r.spare+" at most."]);
      L.push((fr?"En attente : ":"Pending: ")+r.pend+" · "+(fr?"Maximum possible : ":"Best case: ")+r.best);
      L.push(["m",fr?"Vérifiez aussi la date limite d’annulation sans frais auprès de vos fournisseurs. Rien n’est enregistré.":"Also check the free-cancellation date with your suppliers. Nothing is saved."]);put(o,L)})})};

/* 25. Schengen insurance check */
TV.insCalc=function(o){var m=+o.med,iss=[];
  if(!(m>=0)||m!==m)return null;
  if(m<30000)iss.push("med");
  if(!o.rep)iss.push("rep");if(!o.emg)iss.push("emg");if(!o.all)iss.push("all");if(!o.whole)iss.push("whole");
  return {issues:iss}};
TV.insDom=function(fr){
  return card(fr,"Schengen travel insurance check","Contrôle de l’assurance voyage Schengen",function(b){
    b.appendChild(E("p",fr?"Pour un visa Schengen, l’assurance doit généralement couvrir au moins 30 000 € de frais médicaux, le rapatriement et les soins d’urgence, dans tous les pays Schengen et pour tout le séjour. Lisez votre contrat et comparez.":"For a Schengen visa the insurance generally needs at least €30,000 of medical cover, repatriation and emergency care, valid in all Schengen states and for the whole stay. Read the policy and compare.","m"));
    var m=num(b,fr?"Couverture médicale (en euros)":"Medical cover (in euros)",30000,0,10000000,1000);
    var rp=chk(b,fr?"Rapatriement pour raison médicale (et décès)":"Repatriation for medical reasons (and death)",false),em=chk(b,fr?"Soins d’urgence à l’hôpital":"Emergency hospital treatment",false),al=chk(b,fr?"Valable dans tous les pays Schengen":"Valid in all Schengen states",false),wh=chk(b,fr?"Couvre toutes les dates du séjour, y compris jour d’arrivée et de départ":"Covers every date of the stay, arrival and departure days included",false);
    var o=out(b);btn(b,fr?"Vérifier":"Check",function(){var r=TV.insCalc({med:m.value,rep:rp.checked,emg:em.checked,all:al.checked,whole:wh.checked});
      if(!r){put(o,[fr?"Indiquez le montant de couverture.":"Enter the cover amount."]);return}
      var tx={med:fr?"couverture médicale inférieure à 30 000 €":"medical cover below €30,000",rep:fr?"rapatriement non confirmé":"repatriation not confirmed",emg:fr?"soins d’urgence non confirmés":"emergency treatment not confirmed",all:fr?"validité Schengen non confirmée":"Schengen-wide validity not confirmed",whole:fr?"dates du séjour non couvertes ou non confirmées":"stay dates not covered or not confirmed"};
      var L=[["b",r.issues.length?(fr?r.issues.length+" point(s) à régler :":r.issues.length+" point(s) to fix:"):(fr?"✓ Ces points semblent conformes.":"✓ These points look in order.")]];
      r.issues.forEach(function(k){L.push("✗ "+tx[k])});
      L.push(["m",fr?"Règle courante écrite de mémoire : le consulat décide et peut demander plus. Rien n’est enregistré.":"Common rule, written from general knowledge: the consulate decides and may ask for more. Nothing is saved."]);put(o,L)})})};

/* all tools together */
TV.tripDom=function(fr){
  var w=E("div");w.className="tvtrip";var h=E("h3",fr?"Outils de voyage":"Trip tools");w.appendChild(h);
  [TV.connDom,TV.jetDom,TV.claimDom,TV.railDom,TV.lugDom,TV.bagDom,TV.credDom,TV.authDom,TV.expDom,TV.fxDom,TV.saveDom,TV.dayDom,TV.roomDom,TV.vehDom,TV.readyDom,TV.grpDom,TV.airDom,TV.papDom,TV.casDom,TV.chdDom,TV.brdDom,TV.tkDom,TV.cutDom,TV.insDom,TV.readDom].forEach(function(f){try{w.appendChild(f(fr))}catch(e){}});
  w.appendChild(E("p",fr?"Ces outils donnent des repères et ne remplacent ni la compagnie, ni les textes officiels, ni un conseil juridique. Rien n’est envoyé : les crédits et les cases cochées restent sur ce téléphone.":"These tools give guidance. They do not replace the airline, the official texts or legal advice. Nothing is sent anywhere: credits and ticked steps stay on this phone.","m"));
  var dl=E("p",null,"m");var da=E("a",fr?"Annuaire des prestataires : agents visa, traducteurs, chauffeurs, maisons d’hôtes, guides, photographes":"Provider directory: visa agents, translators, drivers, guesthouses, guides, photographers");da.href="directory.html"+(fr?"#fr":"#en");dl.appendChild(da);w.appendChild(dl);
  return w};
})();
