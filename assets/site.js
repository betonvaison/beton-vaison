/* Béton Vaison Matériaux : script commun à toutes les pages. Chaque partie ne s'exécute que si sa page contient les éléments utiles. */
{
  const $=id=>document.getElementById(id);
  const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const nb=x=>{const y=parseFloat(String(x).replace(',','.'));return isFinite(y)&&y>0?y:0};
  const fr=(x,d)=>x.toLocaleString('fr-FR',{maximumFractionDigits:d});
  const up=(x,st)=>Math.ceil(x/st-1e-9)*st;
  const store={get:k=>{try{return JSON.parse(sessionStorage.getItem(k))}catch(_){return null}},set:(k,v)=>{try{sessionStorage.setItem(k,JSON.stringify(v))}catch(_){}},del:k=>{try{sessionStorage.removeItem(k)}catch(_){}}};
  /* Produits (sables & graviers) : source unique src/produits.json, injectée à la construction */
  const G=[{"groupe":"Sables","produits":[["Sable à bâtir","Maçonnerie, mortier, enduits",1.6],["Sable lavé 0/4","Chapes et pose de carrelage",1.6],["Sable de filtration silicieux","Filtres de piscine",1.5],["Sable lapin","Enrobage des réseaux en tranchée",1.5]]},{"groupe":"Graviers roulés","produits":[["Gravier roulé 6/16","Béton, drainage, déco",1.65],["Gravier roulé 11/22","Béton, drainage",1.65],["Gravier roulé 22/40 de rivière","Drainage, déco de massifs",1.7],["Mélange à béton 0/12,5","Béton fait sur place",2]]},{"groupe":"Concassés de carrière","produits":[["Concassé 0/20 beige","Sous-couche d'allées et de cours",1.7],["Concassé 0/31,5 beige","Fond de forme, chemins",1.7],["Concassé 0/63","Remblais, accès de chantier",1.7],["Concassé 6/14 beige","Allées, cours, déco",1.5],["Concassé 11/22 gris","Allées, drainage",1.5],["Ballast 40/80","Empierrement, drainage",1.7],["Grain de riz 4/6","Tranchées et réseaux",1.5],["Clapicette 0/6","Allées, terrains de pétanque",1.65]]},{"groupe":"Graviers décoratifs","produits":[["Gravier roulé déco 4/8 et 6/16","Massifs, allées, cours",1.5],["Concassé orange 6/14 et 16/22","Massifs, allées",1.5],["Concassé de Roussas 4/6 et 6/12","Allées, cours",1.5],["Pierres à muret","Murets en pierre sèche"]]},{"groupe":"Terre et recyclés","produits":[["Terre végétale non tamisée","Jardins, talus, espaces verts",1.3],["0/30 noir de rabotage","Chemins et parkings",1.5],["Recyclé 0/30","Remblais, plateformes",1.7],["Recyclé 0/80","Remblais",1.7],["Recyclé 30/80","Drainage, empierrement",1.5]]},{"groupe":"Dépose de déchets au dépôt","produits":[["Déchets inertes","Béton, briques, tuiles, pierres"],["Déblais terreux","Terre de terrassement"]]}];
  const VENTE=G.filter(g=>!g.groupe.startsWith('Dépose'));

  /* E-mail : jamais écrit en clair dans le HTML (robots) */
  const MAIL=['vaisonmateriaux','gmail.com'].join('@');
  document.querySelectorAll('a[data-m]').forEach(a=>{a.href='mailto:'+MAIL;a.textContent=MAIL});

  /* Anciennes adresses en # (aperçu) : redirection vers les vraies pages */
  if(location.pathname==='/'&&location.hash){const H={beton:'/beton/',graviers:'/sables-graviers/',calcul:'/calculateur/','calc-beton':'/calculateur/#beton','calc-graviers':'/calculateur/#graviers',contact:'/contact/',devis:'/contact/#devis',blocs:'/blocs-beton/',centrale:'/beton/#centrale'}[location.hash.slice(1)];if(H)location.replace(H)}

  /* Réalisations : voir plus / voir moins */
  if($('galmore'))$('galmore').addEventListener('click',e=>{const h=document.querySelectorAll('#gal [data-plus]'),open=h[0].hidden;
    h.forEach(f=>f.hidden=!open);e.currentTarget.textContent=open?'Voir moins':'Voir plus de réalisations';
    if(!open)$('realisations').scrollIntoView({block:'start'})});

  /* Carte de la zone de livraison (Leaflet, chargée quand la section approche) */
  if($('zmap'))(()=>{
    const box=$('zmap');
    const C=[44.2411,5.0744],R=40,hint=$('zhint');
    const km=(a,b)=>{const r=Math.PI/180,x=Math.sin((b[0]-a[0])*r/2),y=Math.sin((b[1]-a[1])*r/2);return 12742*Math.asin(Math.sqrt(x*x+Math.cos(a[0]*r)*Math.cos(b[0]*r)*y*y))};
    const fmt=d=>d<10?d.toFixed(1).replace('.',','):Math.round(d);
    const load=()=>new Promise((ok,ko)=>{
      const l=document.createElement('link');l.rel='stylesheet';l.href='/vendor/leaflet/leaflet.css';document.head.appendChild(l);
      const sc=document.createElement('script');sc.src='/vendor/leaflet/leaflet.js';sc.onload=ok;sc.onerror=ko;document.head.appendChild(sc);
    });
    const init=()=>{
      const touch=matchMedia('(pointer:coarse)').matches;
      const m=L.map(box,{center:C,zoom:9,minZoom:7,maxZoom:18,scrollWheelZoom:false,dragging:!touch,tap:false,zoomSnap:.5});
      window.zm=m;
      const att='© <a href="https://www.esri.com/" target="_blank" rel="noopener">Esri</a>, Maxar, Earthstar Geographics';
      const sat=L.layerGroup([
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:18,maxNativeZoom:18,attribution:att}),
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',{maxZoom:18,opacity:.55}),
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',{maxZoom:18})
      ]).addTo(m);
      const plan=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'});
      L.control.layers({'Satellite':sat,'Plan':plan},null,{position:'topright'}).addTo(m);
      L.control.scale({imperial:false}).addTo(m);
      m.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
      const ne=r=>[C[0]+r*Math.SQRT1_2/111.2,C[1]+r*Math.SQRT1_2/(111.2*Math.cos(C[0]*Math.PI/180))];
      const zone=L.circle(C,{radius:R*1000,color:'#4fd07f',weight:3,fillColor:'#1c9a46',fillOpacity:.12,interactive:false}).addTo(m);
      [10,20,30].forEach(r=>{L.circle(C,{radius:r*1000,color:'#fff',weight:1.2,opacity:.55,dashArray:'4 8',fill:false,interactive:false}).addTo(m);
        L.marker(ne(r),{icon:L.divIcon({className:'vlab',html:r+' km',iconSize:[50,16],iconAnchor:[0,16]}),interactive:false,keyboard:false}).addTo(m)});
      L.marker(ne(R),{icon:L.divIcon({className:'vlab',html:'<span style="font-size:15px;color:#4fd07f">40 km</span>',iconSize:[60,18],iconAnchor:[0,18]}),interactive:false,keyboard:false}).addTo(m);
      L.marker(C,{icon:L.divIcon({className:'',html:'<div class="bvpin"></div>',iconSize:[30,30],iconAnchor:[15,15],popupAnchor:[0,-14]}),title:'Béton Vaison Matériaux',zIndexOffset:1000}).addTo(m)
        .bindPopup('<b>Béton Vaison Matériaux</b><br>905 quai Maréchal Foch<br>84110 Vaison-la-Romaine<br><a href="https://www.google.com/maps/dir/?api=1&destination='+C.join(',')+'" target="_blank" rel="noopener">Itinéraire</a> · <a href="tel:+33490361416">04 90 36 14 16</a>');
      m.fitBounds(zone.getBounds(),{padding:[10,10]});
      let tmp=null;
      const here=ll=>{const d=km(C,[ll.lat,ll.lng]),inz=d<=R;
        if(tmp)m.removeLayer(tmp);
        tmp=L.layerGroup([L.polyline([C,ll],{color:'#fff',weight:2,dashArray:'6 6',interactive:false}),
          L.circleMarker(ll,{radius:8,color:'#fff',weight:3,fillColor:inz?'#1c9a46':'#d97706',fillOpacity:1})]).addTo(m);
        L.popup({offset:[0,-6],maxWidth:box.clientWidth<500?220:280,autoPanPaddingTopLeft:[8,84],autoPanPaddingBottomRight:[8,40]}).setLatLng(ll).setContent('<b>Votre chantier</b><br>À environ <b>'+fmt(d)+' km</b> de la centrale (à vol d\'oiseau).<br>'+(inz?'<span style="color:#1c9a46;font-weight:700">✓ Dans notre zone de livraison</span>':'<span style="color:#b45309;font-weight:700">Hors zone habituelle : appelez-nous, on trouve une solution.</span>')+'<br><a href="/contact/#devis">Demander un devis</a>').openOn(m);
      };
      m.on('click',e=>here(e.latlng));
      box.addEventListener('focus',()=>m.scrollWheelZoom.enable());
      m.on('click',()=>m.scrollWheelZoom.enable());
      box.addEventListener('mouseleave',()=>m.scrollWheelZoom.disable());
      if(touch){hint.hidden=false;
        const on=()=>{m.dragging.enable();hint.hidden=true};
        hint.addEventListener('click',on);
        new IntersectionObserver(es=>{if(!es[0].isIntersecting&&m.dragging.enabled()){m.dragging.disable();hint.hidden=false}}).observe(box);
      }
    };
    let started=false;
    const go=()=>{if(started)return;started=true;load().then(init).catch(()=>{box.innerHTML='<p class="nojs">Carte indisponible pour le moment. Nous livrons dans un rayon de 40 km autour de Vaison-la-Romaine.</p>'})};
    if('IntersectionObserver' in window)new IntersectionObserver((es,o)=>{if(es.some(e=>e.isIntersecting)){o.disconnect();go()}},{rootMargin:'600px'}).observe(box);else go();
  })();

  /* Calculateur (page /calculateur/) : le résultat est ajouté à la demande de devis de la page Contact */
  if($('cbt'))(()=>{
    const toDevis=it=>{const l=store.get('bv-ajouts')||[];l.push(it);store.set('bv-ajouts',l);location.href='/contact/#devis'};
    let cc='beton';
    const cchoose=k=>{cc=k;document.querySelectorAll('#cchoix button').forEach(b=>b.setAttribute('aria-selected',b.dataset.c===k));
      $('beton').hidden=k!=='beton';$('graviers').hidden=k!=='graviers'};
    $('cchoix').addEventListener('click',e=>{const b=e.target.closest('button[data-c]');if(b)cchoose(b.dataset.c)});
    const fromHash=()=>{const h=location.hash.slice(1);if(h==='graviers'||h==='calc-graviers')cchoose('graviers');else if(h==='beton'||h==='calc-beton')cchoose('beton')};
    window.addEventListener('hashchange',fromHash);fromHash();

    /* Béton */
    const SB={dalle:{n:'Dalle',l:['Longueur (m)','Largeur (m)','Épaisseur (cm)'],u:[1,1,.01],p:['ex. 6','ex. 4','ex. 12'],h:'Dalle coulée au sol : maison, garage, radier, terrasse. Souvent 12 à 15 cm, terrasse 10 à 12 cm.'},
      allee:{n:'Allée / chemin d\'accès',l:['Longueur (m)','Largeur (m)','Épaisseur (cm)'],u:[1,1,.01],p:['ex. 20','ex. 3','ex. 12'],h:'Allée ou chemin d\u2019accès carrossable : souvent 12 à 15 cm. Allée piétonne : 8 à 10 cm.'},
      fond:{n:'Fondations',l:['Longueur totale (m)','Largeur (cm)','Profondeur (cm)'],u:[1,.01,.01],p:['ex. 40','ex. 50','ex. 60'],h:'Semelle qui fait le tour de la maison : additionnez la longueur de tous les côtés.'},
      plancher:{n:'Plancher',l:['Longueur (m)','Largeur (m)','Épaisseur de béton (cm)'],u:[1,1,.01],p:['ex. 10','ex. 8','ex. 16'],h:''},
      mur:{n:'Murs / voiles',l:['Longueur (m)','Hauteur (m)','Épaisseur (cm)'],u:[1,1,.01],p:['ex. 8','ex. 2,5','ex. 20'],h:'Mur coulé en banches : souvent 15 à 20 cm d’épaisseur.'}};
    const AG={a20:{t:'Mur en agglos à bancher de 20',f:'Agglos à bancher',r:130,h:'Agglos à bancher de 20 : on compte 130 litres de béton par m² de mur.'},
      a27:{t:'Mur en agglos à bancher de 27',f:'Agglos à bancher',r:180,h:'Agglos à bancher de 27 : on compte 180 litres de béton par m² de mur.'}};
    /* Litres de béton par m² de plancher (fiches fabricants, hors chaînages et poutres) */
    const PL={beton:{h124:50,h125:60,h155:75,h164:60,h204:75,h205:85},pse:{h124:55,h125:65,h155:80,h164:65,h204:80,h205:90},
      pla:{h134:70,h135:75,h164:85,h185:90}};
    let sb='dalle',vb=0,txtb='',fer='',mt='banche',ho='',ht='';
    const plOpts=()=>{const sel=$('cbpl'),cur=sel.value,ks=Object.keys(PL[ht]);sel.innerHTML=ks.map(k=>'<option value="'+k+'">'+k.slice(1,-1)+'+'+k.slice(-1)+'</option>').join('');sel.value=ks.includes(cur)?cur:(ht==='pla'?'h134':'h155')};
    const ag=()=>{if(sb==='mur')return AG[mt];if(sb==='plancher'&&ho==='oui'&&ht){const r=PL[ht][$('cbpl').value],nm=$('cbpl').selectedOptions[0].text,[e,t]=nm.split('+'),mat={beton:'béton',pse:'polystyrène',pla:'plastique'}[ht];
      return{t:'Plancher hourdis '+mat+' '+nm,f:'Plancher',r,h:'Plancher '+nm+' en hourdis '+mat+' : '+e+' cm de hourdis + '+t+' cm de béton au-dessus. Les fabricants comptent environ '+r+' litres de béton par m², hors chaînages et poutres. Le chiffre exact est sur votre plan de pose.'}}return null};
    const pl0=()=>sb==='plancher'&&(!ho||(ho==='oui'&&!ht));
    const murUI=()=>{const a=ag(),o=SB[sb];$('cbmw').hidden=sb!=='mur';$('cbpw').hidden=sb!=='plancher';$('cbmatw').hidden=ho!=='oui';$('cbplw').hidden=!(ho==='oui'&&ht);
      $('cbmat').querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',x.dataset.t===ht));$('cb3w').hidden=!!a||pl0();
      $('cbho').querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',x.dataset.h===ho));
      $('cbm').querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',x.dataset.m===mt));
      $('cbh').textContent=a?a.h:sb==='plancher'?(ho==='non'?'Plancher sans hourdis (dalle pleine ou prédalle) : entrez l\u2019épaisseur de béton coulé, souvent 16 à 20 cm.':'Plancher sur vide sanitaire ou à l\u2019étage. Les hourdis sont les blocs posés entre les poutrelles. La taille (par exemple 15+5) est sur votre plan de pose.'):o.h};
    const ferOk=()=>sb==='dalle'||sb==='allee';
    const ferUI=()=>{$('cbfw').hidden=!ferOk();$('cbf').querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',x.dataset.f===fer));$('cbft').hidden=!(ferOk()&&fer==='non')};
    const cb=()=>{const o=SB[sb],a=ag(),x=[1,2,3].map(i=>nb($('cb'+i).value));if(a)x[2]=1;if(pl0())x[2]=0;
      if(x.every(Boolean)){const m2=x[0]*x[1],v=a?m2*a.r/1000:x[0]*o.u[0]*x[1]*o.u[1]*x[2]*o.u[2];vb=Math.max(.5,up(v,.5));
        $('cbx').textContent=fr(v,2)+' m³';
        $('cbv').innerHTML=fr(vb,1)+'<small>m³</small>';
        $('cbs').textContent='Arrondi au demi-m³ supérieur.';
        txtb=a?a.t+' : '+fr(x[0],2)+' m × '+fr(x[1],2)+' m = '+fr(m2,2)+' m² × '+a.r+' L/m² = '+fr(v,2)+' m³, conseillé '+fr(vb,1)+' m³'
          :(sb==='plancher'?'Plancher sans hourdis':o.n)+' : '+x.map((y,i)=>fr(y,2)+' '+(o.u[i]===1?'m':'cm')).join(' × ')+' = '+fr(v,2)+' m³, conseillé '+fr(vb,1)+' m³';
        $('cbgo').disabled=false}
      else{vb=0;$('cbv').textContent='–';$('cbx').textContent='–';$('cbs').textContent=pl0()?(ho?'Choisissez la matière de vos hourdis.':'Répondez d\u2019abord : avec ou sans hourdis ?'):a?(sb==='mur'?'Remplissez la longueur et la hauteur.':'Remplissez la longueur et la largeur.'):'Remplissez les trois cotes.';$('cbgo').disabled=true}};
    $('cbho').addEventListener('click',e=>{const b=e.target.closest('button[data-h]');if(!b)return;ho=b.dataset.h;murUI();cb()});
    $('cbmat').addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(!b)return;ht=b.dataset.t;plOpts();murUI();cb()});
    $('cbpl').addEventListener('change',()=>{murUI();cb()});
    $('cbm').addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(!b)return;mt=b.dataset.m;murUI();cb()});
    $('cbf').addEventListener('click',e=>{const b=e.target.closest('button[data-f]');if(!b)return;fer=b.dataset.f;ferUI()});
    ferUI();
    $('cbt').addEventListener('click',e=>{const b=e.target.closest('button[data-s]');if(!b)return;sb=b.dataset.s;
      $('cbt').querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',x===b));
      const o=SB[sb];[1,2,3].forEach(i=>{$('cb'+i+'l').textContent=o.l[i-1];$('cb'+i).placeholder=o.p[i-1]});$('cbh').textContent=o.h;ferUI();murUI();cb()});
    [1,2,3].forEach(i=>$('cb'+i).addEventListener('input',cb));
    $('cbgo').addEventListener('click',()=>{if(!vb)return;const fn=ag()?ag().f:SB[sb].n;
      toDevis({k:'beton',n:fn,v:fr(vb,1),msg:'Calcul : '+txtb+(ferOk()&&fer?(fer==='non'?' · sans ferraille':' · avec ferraille'):''),fl:'✓ '+fn+' : '+fr(vb,1)+' m³ ajouté à votre demande.'})});

    /* Sables & graviers : densité moyenne (t/m³) de la grille Béton Vaison Matériaux */
    const PG=[];VENTE.forEach(g=>g.produits.forEach(p=>{if(p[2])PG.push([g.groupe,p[0],p[2]])}));
    $('cgp').innerHTML=[...new Set(PG.map(x=>x[0]))].map(t=>'<optgroup label="'+esc(t)+'">'+PG.filter(x=>x[0]===t).map(x=>'<option>'+esc(x[1])+'</option>').join('')+'</optgroup>').join('');
    let tg=0,txtg='';
    const cg=()=>{const x=[1,2,3].map(i=>nb($('cg'+i).value)),pr=PG.find(p=>p[1]===$('cgp').value);
      if(x.every(Boolean)&&pr){const v=x[0]*x[1]*x[2]/100,te=v*pr[2];tg=Math.max(.5,up(te,.5));
        $('cgx').textContent=fr(v,2)+' m³ ≈ '+fr(te,2)+' t';
        $('cgv').innerHTML=fr(tg,1)+'<small>tonne'+(tg>1?'s':'')+'</small>';
        $('cgs').textContent='Arrondi à la demi-tonne supérieure'+(tg<=5?', soit '+Math.ceil(tg)+' big bag'+(Math.ceil(tg)>1?'s':'')+' d’1 tonne':'')+'.';
        txtg=pr[1]+' : '+fr(x[0],2)+' m × '+fr(x[1],2)+' m × '+fr(x[2],1)+' cm = '+fr(v,2)+' m³ ≈ '+fr(te,2)+' t, conseillé '+fr(tg,1)+' t';
        $('cggo').disabled=false}
      else{tg=0;$('cgv').textContent='–';$('cgx').textContent='–';$('cgs').textContent='Remplissez les trois cotes.';$('cggo').disabled=true}};
    [1,2,3].forEach(i=>$('cg'+i).addEventListener('input',cg));$('cgp').addEventListener('change',cg);
    $('cggo').addEventListener('click',()=>{if(!tg)return;const n=$('cgp').value;
      toDevis({k:'graviers',n,t:tg,msg:'Calcul : '+txtg,fl:'✓ '+n+' : '+fr(tg,1)+' t ajouté à votre demande.'})});
  })();

  /* Formulaire de devis (page /contact/) */
  if($('devis'))(()=>{
    $('gp').innerHTML=VENTE.map(g=>'<optgroup label="'+esc(g.groupe)+'">'+g.produits.map(p=>'<option>'+esc(p[0])+'</option>').join('')+'</optgroup>').join('')+'<option>Plusieurs produits / autre</option>';
    const OUV=['Fondations','Semelles','Dalle','Radier','Chape','Plancher','Murs / voiles','Agglos à bancher','Piscine','Terrasse','Allée / chemin d\'accès','Béton désactivé','Béton imprimé','Mortier','Grave ciment','Autre'];
    const bt=$('bt'),more=$('more'),addo=$('addo');
    const addRow=()=>{const d=document.createElement('div');d.className='o';d.innerHTML='<select aria-label="Ouvrage"><option value="">Choisissez…</option>'+OUV.map(n=>'<option>'+esc(n)+'</option>').join('')+'</select><input inputmode="decimal" placeholder="m³" aria-label="Volume en m³ (facultatif)"><button type="button" class="x" aria-label="Retirer cet ouvrage">×</button>';bt.appendChild(d);more.hidden=true;addo.hidden=true;return d};
    const ouvSel=()=>[...bt.querySelectorAll('.o')].map(d=>({n:d.querySelector('select').value,v:d.querySelector('input').value.trim()})).filter(o=>o.n);
    const ouvTot=()=>{const l=ouvSel(),t=l.reduce((a,o)=>a+nb(o.v),0);$('btot').textContent=l.length>1||t?l.length+' ouvrage'+(l.length>1?'s':'')+(t?' · volume total estimé : '+t.toLocaleString('fr-FR')+' m³':''):'';return t};
    const ouvReset=()=>{bt.innerHTML='';addRow();ouvTot()};
    bt.addEventListener('change',e=>{if(e.target.tagName==='SELECT'&&e.target.value&&e.target.closest('.o')===bt.lastElementChild){more.hidden=false;addo.hidden=true}ouvTot()});
    bt.addEventListener('input',ouvTot);
    bt.addEventListener('click',e=>{const x=e.target.closest('.x');if(!x)return;x.closest('.o').remove();if(!bt.children.length)addRow();if(more.hidden)addo.hidden=false;ouvTot();save()});
    $('moreY').addEventListener('click',()=>{addRow().querySelector('select').focus()});
    $('moreN').addEventListener('click',()=>{more.hidden=true;addo.hidden=false});
    addo.addEventListener('click',()=>{addRow().querySelector('select').focus()});
    ouvReset();
    let kind='beton';
    const TN={beton:'Bétons, chapes, mortiers, graves ciment : tout ce qui sort de la centrale.',graviers:'Sables, graviers, concassés, déco, terre et recyclés, à la tonne.',blocs:'Blocs béton entiers ou demi-blocs, finition picot ou plate.'};
    const tab=k=>{kind=k;for(const x of['beton','graviers','blocs'])$('t-'+x).setAttribute('aria-selected',x===k);$('pb').hidden=k!=='beton';$('pg').hidden=k!=='graviers';$('pk').hidden=k!=='blocs';$('tnote').textContent=TN[k]};
    document.querySelectorAll('.tabs button[data-k]').forEach(b=>b.addEventListener('click',()=>{tab(b.dataset.k);save()}));

    /* Blocs béton : calcul et dessin du mur */
    let W=80;const svgW=$('cwall');
    const num=id=>{const x=parseFloat($(id).value.replace(',','.'));return isFinite(x)&&x>0?x:0};
    let calc={};const P=(x,w)=>x+' '+w+(x>1?'s':'');
    const draw=()=>{
      const L=W===80?160:180,U=L/2,Hf=W,lenc=num('cl')*100,hc=num('ch')*100,top=$('ctop').checked;
      if(!lenc||!hc){calc={f:[0,0],h2:[0,0]};$('ctot').innerHTML='';$('cinfo').textContent='Entrez la longueur et la hauteur de votre mur : le nombre de blocs se calcule tout seul.';svgW.setAttribute('viewBox','0 0 320 40');svgW.setAttribute('width',320);svgW.setAttribute('height',40);svgW.style.aspectRatio='320/40';svgW.innerHTML='<text x="160" y="25" text-anchor="middle" font-size="14" fill="var(--mute)">Le dessin apparaît ici</text>';return}
      const n=Math.max(1,Math.ceil(lenc/U-1e-9)),rows=Math.max(1,Math.ceil(hc/Hf-1e-9));
      const R=[];let f=[0,0],h2=[0,0];
      for(let r=0;r<rows;r++){const shift=r%2===1;let rem=n;const row=[];if(shift&&rem>0){row.push(1);rem--}while(rem>=2){row.push(2);rem-=2}if(rem)row.push(1);const flat=top&&r===rows-1?1:0;for(const b of row){if(b===2)f[flat]++;else h2[flat]++}R.push({row,flat})}
      calc={f,h2};
      $('ctot').innerHTML='<div><b>'+(f[0]+f[1])+'</b><span>blocs '+L+' × '+W+' × '+W+'</span></div><div><b>'+(h2[0]+h2[1])+'</b><span>demi-blocs '+U+' × '+W+' × '+W+'</span></div>';
      $('cinfo').textContent=rows+' rang'+(rows>1?'s':'')+' de '+W+' cm. Mur réel : '+(n*U/100).toLocaleString('fr-FR')+' m de long × '+(rows*Hf/100).toLocaleString('fr-FR')+' m de haut. À picot : '+P(f[0],'bloc')+' et '+P(h2[0],'demi-bloc')+(top?' ; plats (dernier rang) : '+P(f[1],'bloc')+' et '+P(h2[1],'demi-bloc')+'.':'.');
      const cw=Math.max(280,Math.round(svgW.parentNode.clientWidth-28)||600),lm=40,pad=8,maxH=Math.min(420,cw*0.8);
      const pk=W===80?{2:4,1:2}:{2:6,1:3};
      const K=0.55,ca=Math.cos(Math.PI/6),sa=Math.sin(Math.PI/6);
      const sc=Math.min((cw-lm-pad)/(n*U+W*K*ca),(maxH-pad-30)/(rows*Hf+W*K*sa));
      const DX=W*sc*K*ca,DY=-W*sc*K*sa,bh=Hf*sc,ww=n*U*sc,wh=rows*bh;
      const ox=lm+((cw-lm-pad)-(ww+DX))/2,oy=pad-DY;
      const F=v=>v.toFixed(1),poly=(pts,fill,st)=>'<polygon points="'+pts.map(q=>F(q[0])+','+F(q[1])).join(' ')+'" fill="'+fill+'" stroke="'+(st||'#5c5f61')+'" stroke-width=".9" stroke-linejoin="round"/>';
      const studsAt=(x,y,w,np,dx,dy,h)=>{let o='';const s=Math.min(w/np*0.5,h*0.45),hs=Math.max(2,h*0.13),t=Math.min(hs,s*0.3);
        /* picot en tronc de pyramide : flancs biseautés à 45°, petit plat au-dessus */
        for(const jd of[0.75,0.25])for(let k=0;k<np;k++){const cx=x+(k+0.5)*w/np+dx*jd,cy=y+dy*jd;
          const P=(u,v,z)=>[cx+u+v*K*ca,cy-v*K*sa-z],a=s/2,b=s/2-t;
          const fl=P(-a,-a,0),fr=P(a,-a,0),br=P(a,a,0),bl=P(-a,a,0),tfl=P(-b,-b,hs),tfr=P(b,-b,hs),tbr=P(b,b,hs),tbl=P(-b,b,hs);
          o+=poly([bl,br,tbr,tbl],'#8f9294')+poly([fl,bl,tbl,tfl],'#a9acae')
            +poly([fl,fr,tfr,tfl],'#9c9fa1')+poly([fr,br,tbr,tfr],'#7f8284')+poly([tfl,tfr,tbr,tbl],'#dcdedf')}
        return o};
      let g='<defs><linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8babc"/><stop offset="1" stop-color="#9da0a2"/></linearGradient><linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfd1d2"/><stop offset="1" stop-color="#b3b6b8"/></linearGradient></defs>';
      if(rows*n<=3000){
        const gy=oy+wh;
        g+=poly([[ox-10,gy],[ox+ww+10,gy],[ox+ww+DX+10,gy+DY],[ox+DX-10,gy+DY]],'#c9b79c','none');
        R.forEach((o,ri)=>{const y=gy-(ri+1)*bh;let x=ox;
          o.row.forEach((b,bi)=>{const w=b*U*sc;
            g+='<rect x="'+F(x)+'" y="'+F(y)+'" width="'+F(w)+'" height="'+F(bh)+'" fill="url(#'+(o.flat?'gf':'gb')+')" stroke="#5c5f61" stroke-width="1.1"/>';
            if(bi===o.row.length-1)g+=poly([[x+w,y],[x+w+DX,y+DY],[x+w+DX,y+DY+bh],[x+w,y+bh]],o.flat?'#a3a6a8':'#8b8e90');
            if(ri===rows-1){g+=poly([[x,y],[x+w,y],[x+w+DX,y+DY],[x+DX,y+DY]],o.flat?'#e3e5e6':'#d0d2d3');if(!o.flat&&bh>10)g+=studsAt(x,y,w,pk[b],DX,DY,bh)}
            x+=w})});
        const hx=lm-14,y1=oy,y2=oy+wh;
        g+='<path d="M'+(hx-5)+' '+F(y1)+'h10M'+hx+' '+F(y1)+'V'+F(y2)+'M'+(hx-5)+' '+F(y2)+'h10" stroke="var(--g)" stroke-width="2" fill="none"/>';
        g+='<text x="'+(hx-7)+'" y="'+F((y1+y2)/2)+'" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ink)" transform="rotate(-90 '+(hx-7)+' '+F((y1+y2)/2)+')">'+(rows*Hf/100).toLocaleString('fr-FR')+' m</text>';
      } else g+='<text x="'+cw/2+'" y="40" text-anchor="middle" fill="var(--mute)" font-size="14">Mur trop grand pour être dessiné, le calcul reste juste.</text>';
      let ly=oy+wh+24;
      g+='<path d="M'+F(ox)+' '+(ly-15)+'H'+F(ox+ww)+'M'+F(ox)+' '+(ly-20)+'v10M'+F(ox+ww)+' '+(ly-20)+'v10" stroke="var(--g)" stroke-width="2" fill="none"/><text x="'+F(ox+ww/2)+'" y="'+ly+'" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ink)">'+(n*U/100).toLocaleString('fr-FR')+' m</text>';
      {const L2=2*U,ds=Math.min((cw*0.55)/(L2+W*K*ca),70/(Hf+W*K*sa)),bw=L2*ds,bhh=Hf*ds,dX=W*ds*K*ca,dY=-W*ds*K*sa,x=(cw-bw-dX)/2,y=ly+22-dY;
        g+='<rect x="'+F(x)+'" y="'+F(y)+'" width="'+F(bw)+'" height="'+F(bhh)+'" fill="url(#gb)" stroke="#5c5f61" stroke-width="1.1"/>'+poly([[x+bw,y],[x+bw+dX,y+dY],[x+bw+dX,y+dY+bhh],[x+bw,y+bhh]],'#8b8e90')+poly([[x,y],[x+bw,y],[x+bw+dX,y+dY],[x+dX,y+dY]],'#d0d2d3');
        g+=studsAt(x,y,bw,pk[2],dX,dY,bhh);
        ly=y+bhh+20;g+='<text x="'+F(cw/2)+'" y="'+F(ly)+'" text-anchor="middle" font-size="13" font-weight="700" fill="var(--mute)">Bloc '+L+' × '+W+' × '+W+' : '+pk[2]+' × 2 picots</text>'}
      const th=Math.round(ly+8);svgW.setAttribute('viewBox','0 0 '+cw+' '+th);svgW.setAttribute('width',cw);svgW.setAttribute('height',th);svgW.style.height='auto';svgW.style.aspectRatio=cw+'/'+th;svgW.innerHTML=g;
    };
    const setW=w=>{W=w;$('w80').setAttribute('aria-selected',w===80);$('w60').setAttribute('aria-selected',w===60);$('wnote').textContent=w===80?'Blocs 160 × 80 × 80 cm et demi-blocs 80 × 80 × 80 cm.':'Blocs 180 × 60 × 60 cm et demi-blocs 90 × 60 × 60 cm.';draw()};
    $('w80').addEventListener('click',()=>{setW(80);save()});
    $('w60').addEventListener('click',()=>{setW(60);save()});
    ['cl','ch','ctop'].forEach(id=>$(id).addEventListener('input',draw));
    $('ctop').addEventListener('change',draw);
    let lw=0;const roW=new ResizeObserver(()=>{const x=svgW.parentNode.clientWidth;if(x&&x!==lw){lw=x;draw()}});roW.observe(svgW.parentNode);

    /* Brouillon : ce qui est saisi est gardé le temps de la visite (onglet ouvert), pour pouvoir aller au calculateur et revenir */
    const F1=['gp','gt','cl','ch','nom','tel','mail','rue','cp','ville','date','msg'],C1=['bp','be','gl2','gbb','ctop','kl'];
    const save=()=>store.set('bv-devis',{kind,W,type:$('devis').querySelector('input[name=type]:checked').value,ouv:[...bt.querySelectorAll('.o')].map(d=>[d.querySelector('select').value,d.querySelector('input').value]),
      v:Object.fromEntries(F1.map(id=>[id,$(id).value])),c:Object.fromEntries(C1.map(id=>[id,$(id).checked]))});
    const restore=d=>{if(!d)return;tab(d.kind||'beton');if(d.W)setW(d.W);
      const r=$('devis').querySelector('input[name=type][value="'+d.type+'"]');if(r)r.checked=true;
      bt.innerHTML='';(d.ouv&&d.ouv.length?d.ouv:[['','']]).forEach(([n,v])=>{const row=addRow();row.querySelector('select').value=n;row.querySelector('input').value=v});
      if(bt.lastElementChild.querySelector('select').value){addo.hidden=false}
      ouvTot();
      for(const id of F1)if(d.v&&d.v[id]!=null)$(id).value=d.v[id];
      for(const id of C1)if(d.c&&d.c[id]!=null)$(id).checked=d.c[id];
      draw()};
    let st=0;const later=()=>{clearTimeout(st);st=setTimeout(save,250)};
    $('devis').addEventListener('input',later);$('devis').addEventListener('change',later);
    window.addEventListener('pagehide',save);

    const flash=(el,t)=>{el.textContent=t;el.hidden=false;clearTimeout(el._t);el._t=setTimeout(()=>el.hidden=true,8000)};
    const addMsg=t=>{const m=$('msg');m.value=(m.value.trim()?m.value.trim()+'\n':'')+t};
    /* Résultats envoyés par le calculateur */
    const ajouts=()=>{const l=store.get('bv-ajouts');if(!l||!l.length)return false;store.del('bv-ajouts');
      for(const it of l){
        if(it.k==='beton'){tab('beton');const row=[...bt.querySelectorAll('.o')].find(d=>!d.querySelector('select').value)||addRow();
          row.querySelector('select').value=it.n;row.querySelector('input').value=it.v;row.querySelector('select').dispatchEvent(new Event('change',{bubbles:true}));flash($('badd'),it.fl)}
        else if(it.k==='graviers'){tab('graviers');const gp=$('gp'),gt=$('gt');
          if(gt.value.trim()&&gp.value!==it.n){gp.value='Plusieurs produits / autre';gt.value=fr(nb(gt.value)+it.t,1)}else{gp.value=it.n;gt.value=fr(it.t,1)}
          flash($('gadd'),it.fl)}
        addMsg(it.msg)}
      save();return true};

    /* Ouverture de la page : brouillon, puis choix venu du lien (?devis=…), puis calculs */
    restore(store.get('bv-devis'));
    const q=new URLSearchParams(location.search);
    if(['beton','graviers','blocs'].includes(q.get('devis')))tab(q.get('devis'));
    if(q.get('pompe')==='1')$('bp').checked=true;
    if(q.get('centrale')==='1')$('be').checked=true;
    const added=ajouts();
    draw();
    if(added||location.hash==='#devis')setTimeout(()=>$('devis').scrollIntoView({block:'start'}),60);
    window.addEventListener('pageshow',e=>{if(e.persisted&&ajouts())$('devis').scrollIntoView({block:'start'})});

    /* Envoi (Web3Forms) */
    const FORM_URL='https://api.web3forms.com/submit',FORM_KEY='d1b9f4aa-9f48-45da-b3e6-05f1d9422ac4';
    const f=$('devis'),ok=$('ok'),recap=$('recap');
    const OBL=[['nom','votre nom'],['tel','votre téléphone'],['rue','le numéro et la rue (ou le lieu-dit)'],['cp','le code postal (5 chiffres)'],['ville','la commune']];
    OBL.forEach(([id])=>$(id).addEventListener('input',()=>{$(id).removeAttribute('aria-invalid');if(!OBL.some(([i])=>$(i).hasAttribute('aria-invalid')))$('ferr').hidden=true}));
    f.addEventListener('submit',e=>{
      e.preventDefault();
      const v=id=>$(id).value.trim();
      /* Champs nécessaires pour établir le devis sans rappeler le client */
      const cp=v('cp').replace(/\s/g,''),bad=OBL.filter(([id])=>id==='cp'?!/^\d{5}$/.test(cp):!v(id));
      OBL.forEach(([id])=>$(id).removeAttribute('aria-invalid'));$('ferr').hidden=true;
      if(bad.length){bad.forEach(([id])=>$(id).setAttribute('aria-invalid','true'));
        $('ferr').textContent='Il manque : '+bad.map(x=>x[1]).join(', ')+'.';$('ferr').hidden=false;$(bad[0][0]).focus();return}
      const t=f.querySelector('input[name=type]:checked').value,dfr=v('date')?v('date').split('-').reverse().join('/'):'';
      const c=id=>$(id).checked;
      const kg=W===80?['160 × 80 × 80','80 × 80 × 80']:['180 × 60 × 60','90 × 60 × 60'];
      const det=kind==='blocs'?['BLOCS BÉTON',v('cl')&&'Mur : '+v('cl')+' m de long × '+v('ch')+' m de haut, largeur '+W+' cm',calc.f[0]&&'Blocs '+kg[0]+' à picot : '+calc.f[0],calc.f[1]&&'Blocs '+kg[0]+' plats : '+calc.f[1],calc.h2[0]&&'Demi-blocs '+kg[1]+' à picot : '+calc.h2[0],calc.h2[1]&&'Demi-blocs '+kg[1]+' plats : '+calc.h2[1],c('kl')?'Je souhaite être livré':'Enlèvement au dépôt']:kind==='beton'?['BÉTON',...(ouvSel().length?ouvSel().map(o=>'• '+o.n+(nb(o.v)?' : '+o.v.replace('.',',')+' m³':'')):['Ouvrage : non précisé']),ouvTot()&&'Volume total estimé : '+ouvTot().toLocaleString('fr-FR')+' m³','Pompe : '+(c('bp')?'oui':'non'),c('be')?'Enlèvement à la centrale':'Livraison sur chantier']:['SABLES & GRAVIERS','Produit : '+v('gp'),v('gt')&&'Tonnage estimé : '+v('gt')+' t',c('gbb')&&'Conditionnement : big bag (1 tonne max par big bag)',c('gl2')?'Je souhaite être livré':'Enlèvement au dépôt'];
      recap.textContent=['Demande de devis ('+t+')',...det,'Nom : '+v('nom'),'Tél : '+v('tel'),v('mail')&&'Email : '+v('mail'),'Adresse : '+v('rue')+', '+cp+' '+v('ville'),v('date')&&'Date souhaitée : '+dfr,v('msg')&&'Précisions : '+v('msg')].filter(Boolean).join('\n');
      if($('hp').value)return;
      const body=recap.textContent,btn=$('send'),sent=$('sent');
      const fail=()=>{$('smsgo').href='sms:+33614707127?&body='+encodeURIComponent(body);$('mailgo').href='mailto:'+MAIL+'?subject='+encodeURIComponent('Demande de devis')+'&body='+encodeURIComponent(body);ok.style.display='block';ok.scrollIntoView({block:'nearest'})};
      ok.style.display='none';sent.hidden=true;btn.disabled=true;btn.textContent='Envoi en cours…';
      const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),15000);
      fetch(FORM_URL,{method:'POST',signal:ctl.signal,headers:{'Content-Type':'application/json','Accept':'application/json'},
        body:JSON.stringify({access_key:FORM_KEY,from_name:'Site Béton Vaison',botcheck:'',subject:'Devis '+det[0].toLowerCase()+' : '+v('nom')+' ('+v('ville')+')',...(v('mail')?{replyto:v('mail')}:{}),...Object.fromEntries([['Demande',det[0]+' · '+t],['Nom',v('nom')],['Téléphone',v('tel')],['Email',v('mail')],['Adresse',v('rue')],['Code postal',cp],['Commune',v('ville')],['Date souhaitée',dfr],['Détail',det.slice(1).filter(Boolean).join('\n')],['Précisions',v('msg')]].filter(x=>x[1]))})})
      .then(r=>r.ok?r.json():Promise.reject()).then(j=>{if(String(j.success)!=='true')throw 0;sent.hidden=false;sent.scrollIntoView({block:'nearest'});f.querySelectorAll('input:not([type=radio]):not([type=checkbox]),textarea').forEach(i=>{if(i.id!=='cl'&&i.id!=='ch')i.value=''});ouvReset();store.del('bv-devis')})
      .catch(fail).finally(()=>{clearTimeout(tm);btn.disabled=false;btn.textContent='Envoyer ma demande de devis'});
    });
    if($('copy'))$('copy').addEventListener('click',async e=>{
      try{await navigator.clipboard.writeText(recap.textContent);e.target.textContent='Copié'}catch(_){e.target.textContent='Copie impossible'}
    });
  })();

  /* Animations (voir la fin de site.css). Sans ce script, tout reste affiché normalement. */
  if('IntersectionObserver' in window&&matchMedia('(prefers-reduced-motion:no-preference)').matches){
    const doux=[...document.querySelectorAll('.gal figure:not([hidden]),.trio figure,.uses li,.steps li,.fleet>div,.avisg figure,.sz,.fin>div')].filter(e=>e.getBoundingClientRect().top>innerHeight);
    doux.forEach(e=>{e.classList.add('rv');e.style.setProperty('--i',Math.min([...e.parentNode.children].indexOf(e),4)%(innerWidth<700?2:4))});
    document.documentElement.classList.add('js');
    const o1=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){x.target.classList.add('vu');o1.unobserve(x.target)}}),{rootMargin:'0px 0px -6% 0px'});
    doux.forEach(e=>o1.observe(e));
    /* Scènes. Rien n'attend l'animation : la page s'affiche d'abord, les images arrivent après, et la scène ne démarre
       que lorsque toutes ses images sont prêtes. Tout le mouvement passe par la carte graphique (transform), donc reste fluide. */
    const va=(e,k,o)=>e.animate(k,{fill:'both',...o});
    const depart=(sc,g)=>Math.round(g.getBoundingClientRect().right-sc.getBoundingClientRect().left+20);
    const scenes={
      toupie(sc,g){
        const d=depart(sc,g),T=Math.min(5200,3000+d*1.3),frein='cubic-bezier(.3,.55,.45,1)',tour=d/(g.offsetWidth*g.dataset.tour)*360;
        va(g,[{transform:'translate3d('+-d+'px,0,0)'},{transform:'none'}],{duration:T,easing:frein});
        sc.querySelectorAll('.roue').forEach(r=>va(r,[{transform:'rotate('+-tour+'deg)'},{transform:'none'}],{duration:T,easing:frein}));
        /* logo enroulé sur la cuve : dessiné ligne par ligne, chaque ligne à sa place sur l'arrondi ; il ralentit puis s'arrête de face */
        const box=sc.querySelector('.cuve'),im=box.querySelector('img'),cv=document.createElement('canvas'),x=cv.getContext('2d'),D=T+2600,
          w=cv.width=Math.min(im.naturalWidth,Math.round(box.offsetWidth*Math.min(3,devicePixelRatio||1))),h=cv.height=Math.round(w*im.naturalHeight/im.naturalWidth*2.02);
        box.append(cv);x.beginPath();[[0,.955],[.123,1],[.895,1],[1,.975]].forEach(([a,r])=>x.lineTo(a*w,h/2*(1-r)));[[1,.87],[.62,.98],[.123,1],[0,.955]].forEach(([a,r])=>x.lineTo(a*w,h/2*(1+r)));x.clip();
        const dessine=p=>{x.clearRect(0,0,w,h);const a=(1-p)**2*2*Math.PI*1.15-.07;
          for(let y=0;y<h;y++){const f=Math.asin(1-2*y/h),n=Math.asin(Math.max(-1,1-2*(y+1)/h));let v=.5-(f-a);v-=Math.floor(v/Math.PI)*Math.PI;
            if(v<1)x.drawImage(im,0,v*im.naturalHeight,im.naturalWidth,Math.max(.5,Math.min(f-n,1-v)*im.naturalHeight),0,y,w,1)}};
        const horloge=va(cv,[{opacity:1},{opacity:1}],{duration:D}),suite=()=>{const p=Math.min(1,(horloge.currentTime||0)/D);dessine(p);if(p<1)requestAnimationFrame(suite)};suite()},
      charg(sc,g){
        /* arrive godet vide au ras du sol, plante dans le tas, cave en refermant le godet, lève, puis recule avec sa charge */
        const d=depart(sc,g),H=sc.offsetHeight,k=H*.27,T1=Math.min(5000,3000+d*1.2),R=x=>x/(g.offsetWidth*g.dataset.tour)*360,D=T1+4700,
          t=ms=>ms/D,b=sc.querySelector('.bras'),q=sc.querySelector('.godet'),frein='cubic-bezier(.3,.5,.5,1)',doux='cubic-bezier(.45,0,.35,1)';
        const roule=(e,f)=>va(e,[{transform:f(-d),easing:frein},{transform:f(k),offset:t(T1),easing:'linear'},{transform:f(k),offset:t(T1+1900),easing:doux},{transform:f(0),offset:t(T1+4200)},{transform:f(0)}],{duration:D});
        roule(g,x=>'translate3d('+x+'px,0,0)');sc.querySelectorAll('.roue').forEach(e=>roule(e,x=>'rotate('+R(x)+'deg)'));
        va(q,[{transform:'rotate(37deg)'},{transform:'rotate(37deg)',offset:t(T1-150),easing:doux},{transform:'rotate(-4deg)',offset:t(T1+1250)},{transform:'rotate(12deg)'}],{duration:D});
        va(b,[{transform:'rotate(-3.5deg)'},{transform:'rotate(-3.5deg)',offset:t(T1+350),easing:doux},{transform:'rotate(-15deg)',offset:t(T1+3100)},{transform:'rotate(-15deg)'}],{duration:D});
        va(sc.querySelector('.charge'),[{opacity:0},{opacity:1}],{duration:200,delay:T1-100});
        va(sc.querySelector('.tas:not(.tas2)'),[{opacity:1},{opacity:0}],{duration:500,delay:T1+850,easing:'ease-in-out'})},
      mur(sc){
        const h=sc.querySelector('.mur').offsetHeight*.3;
        sc.querySelectorAll('.pose').forEach((e,i)=>{const o={duration:820,delay:i*330};
          va(e,[{transform:'translate3d(0,'+-h+'px,0)',easing:'cubic-bezier(.45,.05,.35,1)'},{transform:'none'}],o);va(e,[{opacity:0},{opacity:1}],{duration:260,delay:i*330})});
        const s=sc.querySelector('.ombre');va(s,[{opacity:0},{opacity:1}],{duration:3000,delay:500})}
    };
    const pret=e=>e.pret||(e.pret=Promise.all([...e.querySelectorAll('img')].map(i=>{i.loading='eager';return i.decode()})));
    const o3=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){pret(x.target).catch(()=>{});o3.unobserve(x.target)}}),{rootMargin:'700px 0px'});
    const o2=new IntersectionObserver(l=>l.forEach(x=>{if(x.intersectionRatio>=.45){const e=x.target,g=e.querySelector('.engin');o2.unobserve(e);
      pret(e).then(()=>requestAnimationFrame(()=>{e.classList.add('joue');g?scenes[g.classList[1]](e,g):scenes.mur(e)})).catch(()=>{})}}),{threshold:[0,.45]});
    document.querySelectorAll('[data-anim]').forEach(e=>{o3.observe(e);o2.observe(e)})}

  /* Bouton « Haut » : visible après un écran et demi, caché pendant qu'on remplit un champ */
  {const h=document.createElement('button');h.type='button';h.className='haut';h.setAttribute('aria-label','Remonter en haut de la page');
    h.innerHTML='<svg viewBox="0 0 62 62" aria-hidden="true"><circle class="an" cx="31" cy="31" r="27" stroke="rgba(255,255,255,.18)"/><circle class="an plein" cx="31" cy="31" r="27" pathLength="100" transform="rotate(-90 31 31)"/><path class="fl" d="M31 34V17M23.5 24.5 31 17l7.5 7.5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><text x="31" y="47">Haut</text></svg>';
    document.body.append(h);let att=0,champ=false;
    const maj=()=>{att=0;const y=scrollY,m=document.documentElement.scrollHeight-innerHeight;h.classList.toggle('on',!champ&&y>innerHeight*1.5);h.style.setProperty('--lu',m>0?Math.min(100,y/m*100).toFixed(1):0)},vite=()=>{if(!att)att=requestAnimationFrame(maj)};
    addEventListener('scroll',vite,{passive:true});addEventListener('resize',vite,{passive:true});
    const saisie=e=>e.target.matches&&e.target.matches('input:not([type=checkbox]):not([type=radio]),textarea,select');
    document.addEventListener('focusin',e=>{champ=!!saisie(e);vite()});document.addEventListener('focusout',()=>{champ=false;vite()});
    h.addEventListener('click',()=>{h.classList.add('part');setTimeout(()=>h.classList.remove('part'),600);scrollTo({top:0})});maj()}

  /* Appli sur l'écran d'accueil */
  if($('inst')){let dp=null;const ib=$('inst');
    window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;ib.style.display='inline-flex';$('howto').textContent='Ajoutez notre icône à votre écran d\'accueil pour demander un devis en un geste.'});
    ib.addEventListener('click',async()=>{if(!dp)return;dp.prompt();try{await dp.userChoice}catch(_){}dp=null;ib.style.display='none'});
    if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)$('app').style.display='none'}
  if($('copymaps'))$('copymaps').addEventListener('click',async e=>{
    try{await navigator.clipboard.writeText($('maps').href);e.target.textContent='Lien copié'}catch(_){e.target.textContent='Copie impossible'}
  });
  if('serviceWorker' in navigator&&location.protocol==='https:'){navigator.serviceWorker.register('/sw.js').catch(()=>{})}
}
