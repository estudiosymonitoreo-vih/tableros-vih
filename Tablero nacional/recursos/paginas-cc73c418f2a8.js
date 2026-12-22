// Autor: Ariel Adaszko
"use strict";
(() => {
  const d = JSON.parse(document.getElementById("datos-tablero").textContent), t = d.tablas;
  const $ = id => document.getElementById(id), colores = ["#9ed9fa","#f1ac60","#b2a0dd","#86bbc0","#65b8cb","#d5cc8e","#d6a3ca"];
  const f = (v,n=0) => Number.isFinite(v) ? new Intl.NumberFormat("es-AR",{maximumFractionDigits:n,minimumFractionDigits:n}).format(v) : "—";
  const el = (tag,cl,text) => { const e=document.createElement(tag); if(cl)e.className=cl; if(text!==undefined)e.textContent=text; return e; };
  const ns="http://www.w3.org/2000/svg", sv=(tag,attrs={},text)=>{const e=document.createElementNS(ns,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;return e;};
  const uniq=a=>[...new Set(a)], numeric=v=>Number.isFinite(v);
  const normalizarJurisdiccion=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/, argentina$/,'');
  const desconocida=v=>normalizarJurisdiccion(v)==='desconocido';
  function ordenJurisdiccion(v){const n=normalizarJurisdiccion(v);return n==='pais'?0:['ciudad de buenos aires','ciudad autonoma de buenos aires','caba'].includes(n)?1:['provincia de buenos aires','buenos aires'].includes(n)?2:n==='hospitales nacionales'?4:n==='servicios penitenciarios'?5:3;}
  const compararJurisdicciones=(a,b)=>ordenJurisdiccion(a)-ordenJurisdiccion(b)||a.localeCompare(b,'es');
  const etiquetaJurisdiccion=v=>ordenJurisdiccion(v)===1?'Ciudad de Buenos Aires':ordenJurisdiccion(v)===2?'Buenos Aires':v;
  const provincia=()=>$("provincia").value;
  const filas=id=>(t[id]||[]).filter(r=>r.Provincia_atencion===provincia());
  const botonInforme=$("descargar-informe-provincial");
  function actualizarAccesoAreas(boton, jurisdiccion, ocultar = false) {
    if (!boton) return;
    const clave = String(jurisdiccion).normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .trim().toLowerCase().replace(/, argentina$/, "").replace(/^provincia (de )?/, "");
    const alias = ["ciudad de buenos aires", "ciudad autonoma de buenos aires"].includes(clave) ? "caba" : clave;
    const jurisdicciones = ["buenos aires", "caba", "catamarca", "chaco", "chubut", "cordoba",
      "corrientes", "entre rios", "formosa", "jujuy", "la pampa", "la rioja", "mendoza", "misiones",
      "neuquen", "rio negro", "salta", "san juan", "san luis", "santa cruz", "santa fe",
      "santiago del estero", "tierra del fuego", "tucuman", "hospitales nacionales",
      "servicios penitenciarios", "desconocido"];
    boton.hidden = ocultar || !jurisdicciones.includes(alias);
    if (!boton.hidden) {
      const pagina = alias === "buenos aires" ? "index" : alias.replaceAll(" ", "-");
      boton.href = "../Tablero%20por%20%C3%A1reas%20sanitarias/" + pagina + ".html";
    }
  }
  function conectarInformeLocal(boton, jurisdiccion, corte, carpeta, carpetaRegional = null) {
    const ambitoRegional=v=>carpetaRegional!==null && /^Región Sanitaria [IVX]+$/.test(v);
    function rutaInformeLocal(){
      const ambito=jurisdiccion(), regional=ambitoRegional(ambito);
      const catalogo=regional?window.svihInformesRegionales:window.svihInformesLocales;
      if(!catalogo || catalogo.corte!==corte || !catalogo.archivos || !Object.hasOwn(catalogo.archivos,ambito))return null;
      const archivo=catalogo.archivos[ambito];
      if(typeof archivo!=="string" || !archivo.startsWith(corte+"/") ||
         !/^\d{4}-\d{2}-\d{2}\/[a-f0-9]{16}\/informe-svih-[a-z0-9-]+\.pdf$/.test(archivo))return null;
      return (regional?carpetaRegional:carpeta)+archivo;
    }
    function actualizar(){
      const ruta=rutaInformeLocal();
      boton.disabled=!ruta;
      boton.title=ruta?"Descargar informe de "+jurisdiccion():"Informe no disponible para esta jurisdicción y corte";
    }
    boton.addEventListener("click",()=>{
      const ruta=rutaInformeLocal();
      if(!ruta)return;
      const enlace=el("a");
      enlace.href=ruta;
      enlace.target="_blank";
      enlace.rel="noopener";
      document.body.append(enlace);
      enlace.click();
      enlace.remove();
    });
    if(corte && (location.protocol==="file:" || ["localhost","127.0.0.1","[::1]"].includes(location.hostname) ||
      (location.origin==="https://estudiosymonitoreo-vih.github.io" && location.pathname.startsWith("/tableros-vih/")))){
      const version=Date.now();
      for(const base of [carpeta,carpetaRegional].filter(Boolean)){
        const catalogo=el("script");
        catalogo.src=base+"catalogo.js?v="+version;
        catalogo.addEventListener("load",actualizar);
        document.head.append(catalogo);
      }
    }
    actualizar();
    return actualizar;
  }
  const actualizarBotonInforme=botonInforme && conectarInformeLocal(botonInforme,provincia,
    d.demostracion?null:d.corte,"Informes/");
  // Editorial 3.0: navegación dentro del lienzo para escalar junto al contenido, sin restar una barra lateral.
  const main=document.querySelector("main"),viewport=el("div","reporte-viewport");main.querySelector("header").after(document.querySelector("aside"));main.querySelector("footer").append(document.querySelector(".volver-tableros"));main.before(viewport);viewport.append(main);
  function dimensionar(){const movil=innerWidth<700,ancho=innerWidth-32,escala=movil?1:Math.min(ancho/1366,Math.max(1,innerHeight-24)/768);main.style.transform=movil?"none":`scale(${escala})`;viewport.style.width=movil?"100%":`${1366*escala}px`;viewport.style.height=movil?"auto":`${768*escala}px`;}
  dimensionar();
  const general=()=>d.general.find(r=>r.Provincia_atencion===provincia())||{};
  const filaPais=id=>(t[id]||[]).find(r=>normalizarJurisdiccion(r.Provincia_atencion)==="pais");
  const referenciaPais=v=>ordenJurisdiccion(provincia())!==0&&numeric(v)?f(v,1)+"% nacional":null;
  function agregarReferencia(host,v,prefijo){
    const texto=referenciaPais(v);
    if(texto)host.append(el("span","referencia-nacional",prefijo?prefijo+" "+f(v,1)+"%":texto));
  }
  const vacio=host=>host.append(el("p","sin-datos","Sin datos disponibles para esta selección."));
  const titulosExportacion={
    "perfil-genero":"Distribución por género de las personas en TARV",
    "perfil-mediana":"Mediana de edad de las personas en TARV según género",
    "perfil-edad":"Distribución por género y edad de las personas en TARV",
    meses:"Distribución de las personas en TARV por meses de medicación en el último retiro",
    lineas:"Distribución por línea de tratamiento de las personas en TARV de 15 años o más",
    "tt-meses":"Distribución de las personas en TARV por meses de medicación en el último retiro",
    "evolucion-flujo":"Evolución de las personas en TARV durante el último año",
    "evolucion-cohorte":"Situación actual de quienes estaban en TARV hace un año",
    "evolucion-mensual":"Evolución mensual de las personas en TARV con valores al 30 de junio de cada año",
    "tt-dtg":"Proporción de personas en TARV con esquemas basados en DTG",
    "tt-biterapia":"Proporción de personas en TARV con biterapia (DTG/3TC o DTG/DRV800)",
    "tp-anual":"Personas y dispensas de PeP por año"
  };
  const panel=(host,titulo,cl="")=>{const p=el("section","grafico-panel "+cl);
    let tituloPng=titulosExportacion[cl];
    if(cl==="profilaxis-genero"||cl==="profilaxis-edad"){
      const grupo=cl==="profilaxis-genero"?"género":"género y edad";
      tituloPng=`Distribución por ${grupo} de las personas ${host.classList.contains("es-prep")?"en PrEP":"que recibieron PeP"}`;
    }
    if(cl==="profilaxis-anual")tituloPng=host.classList.contains("es-pep")?
      "Personas y dispensas de PeP por año":"Personas en PrEP por año según tipo de retiro";
    if(tituloPng)p.dataset.tituloExportacion=tituloPng;
    const rotulo=el("h3","rotulo",titulo);
    const ayuda = {meses:"meses_dispensa", "tt-meses":"meses_dispensa", "evolucion-flujo":"flujo", "tt-flujo":"flujo", recomendado:"primera_eleccion", biterapia:"biterapia", "tt-biterapia":"biterapia"}[cl] || (cl==="mini" && titulo==="Ya deberían haber retirado nuevamente medicación" ? "medicacion_agotada" : null);
    if(ayuda){
      const texto=el("span",null,titulo);
      texto.append(window.botonAyudaSVIH(ayuda));
      rotulo.replaceChildren(texto);
      if(!tituloPng)p.dataset.tituloExportacion=titulo;
    }
    p.append(rotulo);const c=el("div","interior");p.append(c);host.append(p);return c;};
  const nota=(host,text)=>host.append(el("p","nota",text));
  function alternarUnidad(host, dibujar){
    const panel=host.parentElement, boton=el('button','alternar-unidad');
    panel.classList.add('grafico-con-unidad');
    boton.type='button';
    let absoluto=false;
    const actualizar=()=>{
      boton.textContent=absoluto?'Ver porcentajes':'Ver números absolutos';
      host.replaceChildren();
      dibujar(absoluto);
    };
    boton.onclick=()=>{absoluto=!absoluto;actualizar();};
    panel.append(boton);
    actualizar();
  }
  const participacion=(a,k)=>{const total=a.reduce((s,r)=>s+(numeric(r[k])?r[k]:0),0);return a.map(r=>({...r,participacion:total>0&&numeric(r[k])?100*r[k]/total:null}));};
  const sonOtrosEsquemas=r=>/^otros esquemas$/i.test(String(r?.drogas).trim());
  const ordenarOtrosEsquemas=(a,cols)=>cols[0][0]==='drogas'
    ?a.slice().sort((x,y)=>Number(sonOtrosEsquemas(x))-Number(sonOtrosEsquemas(y)))
    :a;
  const leyenda=(host,labels,paleta=colores)=>{const l=el("div","leyenda");labels.forEach((s,i)=>{const x=el("span",null,s),c=el("i");c.style.background=paleta[i%paleta.length];x.prepend(c);l.append(x)});host.append(l);};
  function tabla(host,datos,cols,limite=6,buscador=null) {
    if(!datos.length)return vacio(host);
    const estado={q:"",col:host.classList.contains("tabla-definiciones")?null:cols[1]?.[0]||cols[0][0],desc:true};
    const entrada = buscador || el("input", "buscar");
    const normalizar = buscador
      ? texto => String(texto ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase().trim()
      : texto => String(texto ?? "").toLocaleLowerCase();
    if (!buscador) {
      entrada.type="search";entrada.placeholder="Buscar…";entrada.setAttribute("aria-label","Buscar en tabla");
      host.classList.add('tabla-con-controles');const toggle=el('button','abrir-busqueda','⌕');toggle.type='button';toggle.setAttribute('aria-label','Mostrar búsqueda en tabla');toggle.onclick=()=>{host.classList.toggle('tabla-buscando');if(host.classList.contains('tabla-buscando'))entrada.focus()};
      host.append(toggle, entrada);
    }
    const vista=el("div","tabla-scroll"),pie=el("div","paginacion");host.append(vista,pie);
    function pintar(){
      let a=datos.filter(r=>cols.some(([k])=>normalizar(r[k]).includes(estado.q)));
      if(estado.col)a=a.slice().sort((x,y)=>{const v=x[estado.col],w=y[estado.col];return (numeric(v)&&numeric(w)?v-w:String(v??"").localeCompare(String(w??""),"es"))*(estado.desc?-1:1)});
      a=ordenarOtrosEsquemas(a,cols);
      vista.tabIndex=0;vista.setAttribute("aria-label","Lista desplazable; usar rueda o flechas");
      const table=el("table"),head=el("thead"),tr=el("tr");
      cols.forEach(([k,n])=>{const th=el("th"),b=el("button",null,n+(estado.col===k?(estado.desc?" ▾":" ▴"):""));b.type="button";b.onclick=()=>{estado.desc=estado.col===k?!estado.desc:false;estado.col=k;pintar()};th.append(b);tr.append(th)});head.append(tr);table.append(head);
      const body=el("tbody");a.forEach(r=>{const row=el("tr");cols.forEach(([k,,dec=0,pct=false])=>{row.append(el("td",null,numeric(r[k])?f(r[k],dec)+(pct?"%":""):String(r[k]??"—")))});body.append(row)});table.append(body);vista.replaceChildren(table);
      pie.replaceChildren(el("span",null,`${a.length} registros`));
    }
    entrada.oninput=()=>{estado.q=normalizar(entrada.value);vista.scrollTop=0;pintar()};pintar();
  }
  function tablaDefiniciones(host, titulo, fichas) {
    const entrada = el("input", "buscar-definiciones");
    entrada.type = "search";
    entrada.placeholder = "Buscar indicador…";
    entrada.setAttribute("aria-label", "Buscar indicador");
    titulo.after(entrada);
    const lista = el("div", "tabla-definiciones");
    host.append(lista);
    const columnas = ["PÁGINA DEL TABLERO", "INDICADOR", "DESCRIPCIÓN", "OBSERVACIONES"];
    tabla(lista, fichas, columnas.map(columna => [columna, columna]), 50, entrada);
  }
  function barras(host,datos,x,y,serie=null,{horizontal=false,pct=false,linea=false,log=false,conBarras=false,formato=null,etiquetasHorizontales=false,ordenSeries=null,referencias=null,etiquetaReferencia="nacional",paleta=null,brecha=null,lineasPais=[],tituloVista=null}={}) {
    const a=datos.filter(r=>(numeric(r[y])||r.insuficiente||r.sinPersonas||r.sinBrecha)&&r[x]!==null&&r[x]!==undefined);
    if(!a.length)return vacio(host);
    const xs=uniq(a.map(r=>String(r[x]))),ss=ordenSeries||(serie?uniq(a.map(r=>String(r[serie]))):["Valor"]);
    // Nunca sumar claves repetidas silenciosamente.
    if(new Set(a.map(r=>JSON.stringify([r[x],serie?r[serie]:""]))).size!==a.length){nota(host,"Hay claves duplicadas en la fuente; no se agregaron valores.");return;}
    const territorial=!!host.closest('.territorial'),historico=!!host.closest('.historico-grafico'),cs=paleta?ss.map((_,i)=>paleta.barra(i,ss.length)):historico?["#f6a04d","#4285f4","#ae7ce5","#86bbc0"]:colores;
    const anualTarv=!!host.closest('.evolucion-absoluta'),anualPrep=!!host.closest('.es-prep .profilaxis-anual'),anualPep=!!host.closest('.es-pep .profilaxis-anual'),reserva=anualTarv?106:anualPrep?56:anualPep?20:serie?32:12;
    const anualTerritorial=horizontal&&!!host.closest('.tg-anual');
    const perfilMediana=!!host.closest('.perfil-mediana'),comparadorTerritorial=!!host.closest('.tc-grafico');
    const rankingRegional=horizontal&&!!host.closest('.mapa-regional-grid');
    const etiquetasCompactas=etiquetasHorizontales||comparadorTerritorial;
    const comparadorHospital=comparadorTerritorial&&!!host.closest('[data-ambito="provincial"]');
    // Recuperar altura de trazado bajo los títulos de Evolución TARV, sin mover sus paneles.
    const mensualTarv=!!host.closest('.evolucion-mensual');
    const evolucionCompacta=anualTarv||mensualTarv;
    // El límite cuenta barras reales (también varios períodos), no categorías.
    // El intervalo más denso determina el ancho incluso al desplazar el gráfico.
    const maxBarrasVisibles=comparadorHospital?10:20;
    const limitarBarras=historico&&!horizontal&&!linea&&a.length>maxBarrasVisibles;
    let anchoLimite=0;
    if(limitarBarras){
      const posiciones=a.map(r=>xs.indexOf(String(r[x]))+.1+(serie?ss.indexOf(String(r[serie])):0)*.8/ss.length).sort((a,b)=>a-b);
      const espacio=Math.min(...posiciones.slice(maxBarrasVisibles).map((p,i)=>p-posiciones[i]-.72/ss.length));
      anchoLimite=78+xs.length*(host.clientWidth+1)/espacio;
    }
    // Cada barra histórica conserva su valor: reservar ancho mínimo evita que
    // múltiples períodos terminen con fuentes ilegibles; móvil permite desplazar.
    const anchoAvisos=historico&&a.some(r=>r.sinPersonas||r.insuficiente)?xs.length*ss.length*105+78:0;
    const brechaHorizontal=horizontal&&brecha;
    // Reserve room outside both ends of the scale for signed value labels.
    const anchoBrecha=brechaHorizontal?Math.max(formato(-brecha.limite).length,
      formato(brecha.limite).length)*7+12:0;
    const reservaVertical=tituloVista&&!territorial?24:(perfilMediana?0:reserva)+(historico?14:0);
    const margenFarmacos=host.closest('.diseno-tratamiento .drogas')?76:null;
    const W=Math.max(brechaHorizontal?170+2*anchoBrecha+100:200,host.clientWidth,anchoLimite,anchoAvisos,historico&&!comparadorHospital?xs.length*ss.length*(comparadorTerritorial?34:12)+78:0),H=Math.max(120,host.clientHeight-reservaVertical,host.closest(".perfil-residencia")?xs.length*26+60:0),left=horizontal?(margenFarmacos??(anualTerritorial?39:anualTarv||anualPrep?45:Math.min(170,W*.38)))+anchoBrecha:52,right=horizontal?Math.max(58,anchoBrecha):26,top=host.closest(".comparativo-barras")?4:comparadorHospital?28:comparadorTerritorial?56:historico?28:anualTarv?38:evolucionCompacta?4:22,bottom=horizontal?(host.closest(".comparativo-barras")?14:26):comparadorTerritorial?54:historico?(xs.length<=8?42:110):anualPep?30:perfilMediana?42:territorial?(referencias?56:38):mensualTarv?22:56,iw=W-left-right,ih=H-top-bottom;
    const magnitudes=[...a.map(r=>r[y]),...lineasPais.map(r=>r.valor)].filter(numeric);
    const bruto=Math.max(0,...magnitudes),pot=10**Math.floor(Math.log10(bruto/4||1)),salto=[1,2,2.5,5,10].find(z=>z*pot>=bruto/4)*pot;
    const max=pct?100:Math.ceil(bruto/(salto||1))*(salto||1),min=Math.min(0,...magnitudes);
    const minDato=Math.min(...magnitudes),estricta=log&&minDato>0&&bruto/minDato>=10,simetrica=log&&minDato<=0;
    const trans=v=>estricta?Math.log10(v):simetrica?Math.sign(v)*Math.log10(1+Math.abs(v)):v;
    const lo=brecha?-brecha.limite:estricta?Math.floor(Math.log10(minDato)):trans(min),hi=brecha?brecha.limite:estricta?Math.ceil(Math.log10(max)):trans(max);
    const unit=v=>estricta&&v===0?0:(trans(v)-lo)/(hi-lo||1);
    const notaUnidad=brecha?.unidad==="pp"?"pp = puntos porcentuales de diferencia con valor nacional":null;
    const s=sv("svg",{viewBox:`0 0 ${W} ${H+(notaUnidad?28:0)}`,class:"grafico-svg",role:"img","aria-label":tituloVista||host.parentElement.querySelector("h3")?.textContent||"Gráfico"});
    if(anualTerritorial)s.setAttribute('preserveAspectRatio','xMinYMid meet');
    if(historico){s.style.minWidth=W+'px';host.style.overflowX=limitarBarras?'scroll':'auto';host.classList.add('comparador-desplazable');host.tabIndex=0;host.setAttribute('aria-label',`Gráfico de comparación; hasta ${maxBarrasVisibles} ${comparadorHospital?'instituciones':'barras'} visibles. Desplazar horizontalmente para ver las restantes.`);}
    if(host.closest(".perfil-residencia")){s.style.minHeight=H+"px";s.style.flex="none";}
    const ticks=estricta?Array.from({length:Math.max(1,Math.round(hi-lo)+1)},(_,i)=>lo+i):(horizontal&&W<280?[0,2,4]:[0,1,2,3,4]).map(i=>lo+(hi-lo)*i/4);
    if(tituloVista){
      s.append(sv("text",{x:left,y:13,fill:"white","font-size":12,"font-weight":600},tituloVista));
      if(lo<0&&hi>0&&!ticks.includes(0)){
        const masCercano=ticks.reduce((i,v,j)=>Math.abs(v)<Math.abs(ticks[i])?j:i,0);
        ticks[masCercano]=0;
      }
    }
    ticks.forEach(v=>{const q=(v-lo)/(hi-lo||1),pos=horizontal?left+iw*q:top+ih-ih*q,val=estricta?10**v:simetrica?Math.sign(v)*(10**Math.abs(v)-1):v,txt=formato?formato(val):null;const texto=txt?.endsWith('%')?txt:Math.abs(val)>=1000?f(val/1000,Math.abs(val)%1000?1:0)+" mil":txt||f(val,pct?0:Math.abs(val)<2&&val!==0?1:0)+(pct?"%":"");s.append(sv("line",horizontal?{x1:pos,y1:top,x2:pos,y2:top+ih,stroke:(brecha||tituloVista)&&v===0?"#ffffff":"#ffffff38"}:{x1:left,y1:pos,x2:W-right,y2:pos,stroke:(brecha||tituloVista)&&v===0?"#ffffff":"#ffffff38"}));s.append(sv("text",{x:horizontal?pos:left-5,y:horizontal?H-8:pos+4,"text-anchor":horizontal?"middle":"end",fill:"white","font-size":11},texto));});
    xs.forEach((label,i)=>{
      if(!horizontal&&!historico&&xs.length>12&&i%Math.ceil(xs.length/18)!==0&&i!==xs.length-1)return;
      const pos=(i+.5)*(horizontal?ih:iw)/xs.length,x=horizontal?left-anchoBrecha-7:left+pos,y=horizontal?top+pos+4:historico?H-bottom+(xs.length<=8&&!comparadorTerritorial?16:10):anualPep?H-12:perfilMediana?H-13:referencias?H-40:territorial?H-bottom+18:H-36,attrs={class:'etiqueta-categoria',x,y,"text-anchor":horizontal?"end":"middle",fill:"white","font-size":11};
      if(!horizontal&&!etiquetasCompactas&&xs.length>12){attrs.transform=`rotate(${historico?-90:-55} ${x} ${y})`;attrs["text-anchor"]="end";attrs["font-size"]=historico?10:9;}
      const text=/^\d{4}-\d{2}-\d{2}$/.test(label)?label.slice(0,7):rankingRegional?label:label.replace(/^Provincia de /i,'');
      const limite=rankingRegional?32:comparadorTerritorial?27:historico?20:24,visible=text.length>limite?(comparadorTerritorial?text.slice(0,9)+'…'+text.slice(-17):text.slice(0,limite-1)+'…'):text,node=sv('text',attrs,visible);
      if(etiquetasCompactas&&!horizontal){
        node.setAttribute('y',y+6);
        const ancho=iw/xs.length, fuente=ancho<80?9:11;
        const caracteres=Math.max(4,Math.floor((ancho-6)/(fuente*.72)));
        const lineas=[];
        let actual='';
        for(const palabra of text.trim().split(/\s+/)){
          const partes=palabra.match(new RegExp(`.{1,${caracteres}}`,'g'))||[];
          for(const parte of partes){
            if(actual&&actual.length+parte.length+1>caracteres){lineas.push(actual);actual='';}
            actual=actual?actual+' '+parte:parte;
          }
        }
        if(actual)lineas.push(actual);
        if(lineas.length>3)lineas[2]=lineas[2].slice(0,caracteres-1)+'…';
        node.textContent='';
        node.setAttribute('font-size',fuente);
        lineas.slice(0,3).forEach((parte,i)=>node.append(sv('tspan',{x,dy:i?fuente+1:0},parte)));
      }
      if(!horizontal&&!etiquetasCompactas&&xs.length<=8&&text.includes(' ')){node.textContent='';const words=text.split(' '),parts=words.length>2?[words.slice(0,2).join(' '),words.slice(2).join(' ')]:words;parts.forEach((v,j)=>node.append(sv('tspan',{x,dy:j?11:0},v)));}
      const valorPais=referencias?.get(label);
      if(numeric(valorPais)&&(etiquetaReferencia!=="nacional"||ordenJurisdiccion(provincia())!==0)){
        const referencia=sv("text",{class:"referencia-grafico",x,y:y+(node.childElementCount||1)*11+4,"text-anchor":"middle"});
        referencia.append(sv("tspan",{x},pct?f(valorPais,1)+"%":f(valorPais)),sv("tspan",{x,dy:11},etiquetaReferencia));
        s.append(referencia);
      }
      node.append(sv('title',{},label));s.append(node);
    });
    const rotulosPuntos=new Map();
    ss.forEach((name,j)=>{
      const colorLinea=paleta?cs[j%cs.length]:colores[j%colores.length];
      let path=[];
      xs.forEach((label,i)=>{const r=a.find(r=>String(r[x])===label&&(!serie||String(r[serie])===name));if(!r){if(path.length){s.append(sv("polyline",{points:path.join(" "),fill:"none",stroke:colorLinea,"stroke-width":2}));path=[];}return;}
        const step=(horizontal?ih:iw)/xs.length,band=step*.8/ss.length;
        if(r.insuficiente||r.sinPersonas||r.sinBrecha){
          const labelX=horizontal?left+5:left+i*step+step*.1+(j+.45)*band;
          const labelY=horizontal?top+i*step+step*.1+(j+.6)*band:top+ih-20;
          const lineas=r.sinPersonas?["No hay personas","en este grupo"]:r.sinBrecha?["—"]:["Sin información","suficiente"];
          const texto=lineas.join(" ");
          const aviso=sv("text",{class:"etiqueta-insuficiente",x:labelX,y:labelY,fill:"#dce6f5","font-size":10,"text-anchor":horizontal?"start":"middle","aria-label":texto});
          if(!horizontal&&band<115){for(const [k,parte] of lineas.entries())aviso.append(sv("tspan",{x:labelX,dy:k?11:0},parte));}
          else aviso.textContent=texto;
          aviso.append(sv("title",{},r.detalleBrecha||texto));s.append(aviso);return;
        }
        const base=horizontal?left+iw*unit(0):top+ih-ih*unit(0),pos=horizontal?left+iw*unit(r[y]):top+ih-ih*unit(r[y]);
        if(linea){
          const px=left+(i+.5)*iw/xs.length;
          if(conBarras)s.append(sv("rect",{x:left+i*step+step*.1,y:Math.min(base,pos),width:step*.8,height:Math.abs(pos-base),fill:colores[1]}));
          path.push(`${px},${pos}`);
          const punto=sv("circle",{cx:px,cy:pos,r:2.5,fill:colorLinea});
          punto.append(sv("title",{},`${label} · ${name}: ${f(r[y],anualTarv?0:2)}`));
          s.append(punto);
          if(anualTarv){
            if(!rotulosPuntos.has(label))rotulosPuntos.set(label,[]);
            rotulosPuntos.get(label).push({x:px,y:pos-6,color:colorLinea,valor:f(r[y])});
          }
          return;
        }
        const color=brecha&&horizontal?colorBrecha(r[y],brecha.limite):cs[(serie?j:!horizontal&&xs.length<=8?i:0)%cs.length];
        const unica=!horizontal&&a.length===1&&ss.length===1,ancho=unica?Math.min(64,band*.9):band*.9,bx=unica?left+iw/2-ancho/2:left+i*step+step*.1+j*band;
        const rect=sv("rect",horizontal?{x:Math.min(base,pos),y:top+i*step+step*.1+j*band,width:Math.max(0.5,Math.abs(pos-base)),height:band*.9,fill:color}:{x:bx,y:Math.min(base,pos),width:ancho,height:Math.max(.5,Math.abs(pos-base)),fill:color});if(brecha&&!horizontal){rect.setAttribute("tabindex",0);rect.setAttribute("aria-label",r.detalleBrecha);}if(horizontal){const cy=top+i*step+step*.1+(j+.45)*band;const grosor=rankingRegional||anualTarv||anualPrep?4:2;rect.setAttribute('y',cy-grosor/2);rect.setAttribute('height',grosor);rect.setAttribute('rx',grosor/2);rect.setAttribute('opacity',.7);const punto=sv('circle',{cx:pos,cy,r:Math.max(2.4,Math.min(4,band*.32)),fill:color,class:'punto-dato','data-categoria':label,'data-valor':r[y]});if(brecha){punto.setAttribute('tabindex',0);punto.setAttribute('aria-label',r.detalleBrecha);}punto.append(sv('title',{},brecha?r.detalleBrecha:`${label} · ${name}: ${f(r[y],2)}${pct?'%':''}`));s.append(punto);}rect.setAttribute('class','barra-dato');rect.setAttribute('data-categoria',label);rect.setAttribute('data-valor',r[y]);rect.append(sv("title",{},brecha?r.detalleBrecha:`${label} · ${name}: ${f(r[y],2)}${pct?"%":""}`));s.append(rect);
        if((historico||xs.length<=8||horizontal)&&!(horizontal&&band<11)){
          const aLaIzquierda=brechaHorizontal&&r[y]<0;
          const texto=formato?formato(r[y]):f(r[y],pct?1:0)+(pct?"%":""),tx=horizontal?(aLaIzquierda?pos-8:Math.min(W-5,pos+8)):unica?left+iw/2:bx+ancho/2,ty=horizontal?top+i*step+step*.1+(j+.65)*band:Math.min(base,pos)-5;
          const fuente=historico||anualTarv?Math.max(8,Math.min(11,band*.9/(texto.length*.6))):horizontal?10:11,girar=(historico||anualTarv)&&texto.length*fuente*.6>band*.9;
          const attrs={class:"etiqueta-valor",x:tx,y:ty,fill:"white","font-size":fuente,"text-anchor":aLaIzquierda?"end":girar||horizontal?"start":"middle"};
          if(girar)attrs.transform=`rotate(-90 ${tx} ${ty})`;
          s.append(sv("text",attrs,texto));
        }
      });if(path.length)s.append(sv("polyline",{points:path.join(" "),fill:"none",stroke:colorLinea,"stroke-width":2}));
    });
    for(const rotulos of rotulosPuntos.values()){
      let limite=Infinity;
      rotulos.sort((a,b)=>b.y-a.y).forEach(({x,y,color,valor})=>{
        const posicion=Math.min(y,limite);
        s.append(sv("text",{class:"evolucion-valor",x,y:posicion,fill:color,"text-anchor":"middle"},valor));
        limite=posicion-12;
      });
    }
    const referenciasPais=lineasPais.map(({nombre,valor,color="#ffdc83"})=>{
      const pos=horizontal?left+iw*unit(valor):top+ih-ih*unit(valor);
      const detalle=nombre+": "+(formato?formato(valor):f(valor,1));
      const linea=sv("line",{class:"linea-referencia-pais","data-valor":valor,tabindex:0,"aria-label":detalle,
        stroke:color,"stroke-width":2,"stroke-dasharray":"6 4",
        ...(horizontal?{x1:pos,x2:pos,y1:top,y2:top+ih}:{x1:left,x2:W-right,y1:pos,y2:pos})});
      linea.append(sv("title",{},detalle));
      s.append(linea);
      return {detalle,color};
    });
    if(notaUnidad)s.append(sv("text",{x:W/2,y:H+23,"text-anchor":"middle",fill:"white","font-size":11},notaUnidad));
    host.append(s);
    if(serie||referenciasPais.length){
      const series=serie?ss:[];
      leyenda(host,[...series,...referenciasPais.map(r=>r.detalle)],
        [...series.map((_,i)=>cs[i%cs.length]),...referenciasPais.map(r=>r.color)]);
      const marcas=host.lastElementChild.querySelectorAll("i");
      referenciasPais.forEach(({color},i)=>{
        const marca=marcas[series.length+i];
        marca.style.background="transparent";
        marca.style.borderTop=`2px dashed ${color}`;
        marca.style.height="0";
      });
    }
    if(anualTarv)nota(host,"(**) Si la fecha de actualización es previa al 30/6 del año, se toma el último mes procesado.");if(log)host.dataset.escala=estricta?"logaritmica":simetrica?"simetrica":"lineal";
  }
  function dona(host,a,label,valor,pctCampo=null,solida=false){
    const datos=a.filter(r=>numeric(r[valor])&&r[valor]>=0),total=datos.reduce((s,r)=>s+r[valor],0);if(!total)return vacio(host);
    const genero=["Genero","género"].includes(label);if(genero){const orden=host.closest('.es-pep')?["Mujer CIS","Mujer","Varón CIS","Varón","Mujer trans","Varón trans","Otro","Otros","SD","Desconocido"]:["Varón CIS","Varón","Mujer CIS","Mujer","Mujer trans","Varón trans","Otro","Otros","SD","Desconocido"];datos.sort((x,y)=>{const a=orden.indexOf(x[label]),b=orden.indexOf(y[label]);return (a<0?99:a)-(b<0?99:b)})}
    const indiceGenero=n=>/^Varón( CIS| cis)?$/.test(n)?0:/^Mujer( CIS| cis)?$/.test(n)?1:n==='Mujer trans'?2:n==='Varón trans'?3:n==='Otro'||n==='Otros'?4:5,paleta=datos.map((r,i)=>colores[genero?indiceGenero(r[label]):i%7]);
    const cohorte=!!host.closest(".evolucion-cohorte");
    const s=sv("svg",{viewBox:cohorte?"0 0 300 240":"38 8 224 224",class:"dona-svg",role:"img","aria-label":"Distribución"});let offset=0;const radio=solida?(cohorte?40:55):83,circ=2*Math.PI*radio;
    const labels=[],externas=[];
    datos.forEach((r,i)=>{const p=r[valor]/total,c=sv("circle",{cx:150,cy:120,r:radio,fill:"none",stroke:paleta[i],"data-categoria":r[label],"data-valor":r[valor],"data-porcentaje":p*100,"stroke-width":solida?(cohorte?80:110):55,"stroke-dasharray":`${p*circ} ${circ*(1-p)}`,"stroke-dashoffset":-offset*circ,transform:"rotate(-90 150 120)"});const texto=`${r[label]}: ${f(r[valor])} · ${f(pctCampo?r[pctCampo]:p*100,1)}%`;c.append(sv("title",{},texto));s.append(c);if(p>.07||cohorte&&p>0){const angle=(offset+p/2)*2*Math.PI-Math.PI/2,rr=solida?45:83;if(cohorte&&p<=.07){externas.push({angle,texto:f(p*100,1)+"%",lado:Math.cos(angle)<0?-1:1,y:120+100*Math.sin(angle)});}else labels.push(sv("text",{x:150+rr*Math.cos(angle),y:124+rr*Math.sin(angle),"text-anchor":"middle",fill:"#183051","font-size":13},f(pctCampo?r[pctCampo]:p*100,1)+"%"));}offset+=p;});labels.forEach(x=>s.append(x));
    for(const lado of [-1,1]){const grupo=externas.filter(e=>e.lado===lado).sort((a,b)=>a.y-b.y);grupo.forEach((e,i)=>e.y=Math.max(16,e.y,i?grupo[i-1].y+17:16));if(grupo.length&&grupo.at(-1).y>224){const exceso=grupo.at(-1).y-224;grupo.forEach(e=>e.y-=exceso)}grupo.forEach(e=>{const x=150+lado*105;s.append(sv('polyline',{points:[(150+80*Math.cos(e.angle))+','+(120+80*Math.sin(e.angle)),(150+92*Math.cos(e.angle))+','+e.y,x+','+e.y].join(' '),fill:'none',stroke:'#ffffffaa','stroke-width':1}));s.append(sv('text',{x:x+lado*3,y:e.y+4,'text-anchor':lado<0?'end':'start',fill:'white','font-size':12,class:'porcentaje-segmento'},e.texto))})}
    host.append(s);leyenda(host,datos.map(r=>String(r[label]).replace(" CIS","").replace("Desconocido","SD").replace(/^En TARV$/,'Continúa en TARV')),paleta);
  }
  function apiladas(host,a,genero,edad,valor){
    const datos=a.filter(r=>numeric(r[valor])&&r[valor]>=0);if(!datos.length)return vacio(host);host.classList.add("apilado-host");const gs=uniq(datos.map(r=>r[genero]));let es=uniq(datos.map(r=>r[edad]));if(es.includes("<18")){const o=["<18","18-24","65 o más","25-34","35-44","45-54","55-64"];es.sort((a,b)=>o.indexOf(a)-o.indexOf(b))}
    const W=Math.max(180,host.clientWidth-95),H=Math.max(180,host.clientHeight),L=36,T=22,B=42,iw=W-L-5,ih=H-T-B,s=sv("svg",{viewBox:`0 0 ${W} ${H}`,class:"grafico-svg",role:"img","aria-label":"Distribución porcentual por género y edad"});
    [0,25,50,75,100].forEach(v=>{const y=T+ih-v/100*ih;s.append(sv("line",{x1:L,y1:y,x2:W-5,y2:y,stroke:"#ffffff40"}));s.append(sv("text",{x:L-3,y:y+4,fill:"white","font-size":10,"text-anchor":"end"},v+"%"));});
    gs.forEach((g,i)=>{let base=0;es.forEach((e,j)=>{const r=datos.find(r=>r[genero]===g&&r[edad]===e);if(!r)return;const x=L+i*iw/gs.length+3,w=iw/gs.length-6,rect=sv("rect",{x,y:T+ih-(base+r[valor])/100*ih,width:w,height:r[valor]/100*ih,fill:colores[j%7]});rect.append(sv("title",{},`${g} · ${e}: ${f(r[valor],1)}%`));s.append(rect);if(r[valor]>8)s.append(sv("text",{x:x+w/2,y:T+ih-(base+r[valor]/2)/100*ih+3,"text-anchor":"middle",fill:"#18284b","font-size":9},f(r[valor],1)+"%"));base+=r[valor];});const text=sv("text",{x:L+(i+.5)*iw/gs.length,y:host.closest('.perfil-edad')?H-13:H-23,"text-anchor":"middle",fill:"white","font-size":10});String(g).replace(" CIS","").split(" ").forEach((v,j)=>text.append(sv("tspan",{x:L+(i+.5)*iw/gs.length,dy:j?11:0},v)));s.append(text);});host.append(s);leyenda(host,es);const lista=host.querySelector(".leyenda");[...lista.children].reverse().forEach(n=>lista.append(n));
  }
  function medidor(host,v,n,valorPais,etiquetaReferencia="nacional"){if(!numeric(v)){vacio(host);return;}const s=sv("svg",{viewBox:"0 0 240 82",class:"medidor medidor-lineal",role:"img","aria-label":`${f(v,1)}%`});s.append(sv("text",{x:0,y:38,fill:"#9ed9fa","font-size":"inherit","font-weight":700},f(v,1)+"%"),sv("rect",{x:0,y:50,width:240,height:8,fill:"#536385"}),sv("rect",{x:0,y:50,width:240*Math.max(0,Math.min(100,v))/100,height:8,fill:"#9ed9fa"}),sv("text",{x:0,y:76,fill:"white","font-size":10},"0%"),sv("text",{x:240,y:76,fill:"white","font-size":10,"text-anchor":"end"},"100%"));const referencia=etiquetaReferencia==="nacional"?referenciaPais(valorPais):numeric(valorPais)?f(valorPais,1)+"% "+etiquetaReferencia:null;if(referencia){s.firstElementChild.append(sv("tspan",{class:"referencia-grafico",dx:7},referencia));s.setAttribute("aria-label",f(v,1)+"%, "+referencia);}const numero=el("div","numero-indicador",f(n));
    host.append(numero,s);
    // El SVG centra su viewBox si la altura limita el ancho de la barra.
    new ResizeObserver(([{contentRect:{width,height}}])=>{
      const vista=s.viewBox.baseVal;
      const margen=Math.max(0,(width-height*vista.width/vista.height)/2);
      numero.style.marginLeft=margen+"px";
    }).observe(s);
  }
  function mapa(host,a,nombre="nombre_institucion",cantidad="cantidad"){
    const indicador=activa==="prep"?"Instituciones que distribuyen PrEP":"Instituciones que dispensaron PeP en los últimos 12 meses";
    window.crearMapaSVIH(host,a,{nombre,cantidad,seleccion:provincia(),zoomCaba:151.2,tratamiento:activa==="prep"?"PrEP":"PeP",
      tituloExportacion:`${indicador} · ${etiquetaJurisdiccion(provincia())} · Corte: ${d.fecha}`});
  }
  const rangosAnios=new Map();
  $("restablecer")?.addEventListener("click",()=>rangosAnios.clear(),true);

  // El pie permanece montado al redibujar el SVG para conservar el foco y el arrastre.
  function conRangoAnios(host,clave,datos,campo,dibujar){
    const anio=r=>Number(String(r[campo]).slice(0,4));
    const disponibles=uniq(datos.map(anio).filter(a=>Number.isInteger(a)&&a>=1000)).sort((a,b)=>a-b);
    if(disponibles.length<2)return dibujar(datos);
    const panel=host.closest(".grafico-panel"),pie=el("div","descarga-grafico-svih pie-periodo");
    const grupo=el("div","rango-anios"),pista=el("div","pista-anios");
    grupo.setAttribute("role","group");
    grupo.setAttribute("aria-label","Años · "+panel.querySelector(".rotulo").textContent);
    const inicio=el("span"),fin=el("span"),ultimo=disponibles.length-1;
    grupo.append(el("span",null,"Años"),inicio,pista,fin);
    pie.append(grupo);
    panel.append(pie);
    const previo=rangosAnios.get(clave);
    const indices=previo?.map(a=>disponibles.indexOf(a));
    const valores=indices?.every(i=>i>=0)&&indices[0]<indices[1]?indices:[0,ultimo];
    for(let i=1;i<ultimo;i++){
      const marca=el("span","marca-anio");
      marca.style.left=`${100*i/ultimo}%`;
      pista.append(marca);
    }
    const controles=["Desde","Hasta"].map((nombre,i)=>{
      const input=el("input");
      input.type="range";
      input.min=0;
      input.max=ultimo;
      input.value=valores[i];
      input.setAttribute("aria-label",nombre);
      input.title=nombre+" (mínimo dos años disponibles)";
      input.oninput=()=>{
        const valor=i?Math.max(valores[0]+1,input.valueAsNumber):Math.min(valores[1]-1,input.valueAsNumber);
        input.value=valor;
        if(valores[i]===valor)return;
        valores[i]=valor;
        if(valores[0]===0&&valores[1]===ultimo)rangosAnios.delete(clave);
        else rangosAnios.set(clave,valores.map(j=>disponibles[j]));
        actualizar();
      };
      pista.append(input);
      return input;
    });
    function actualizar(){
      const [desde,hasta]=valores.map(i=>disponibles[i]);
      inicio.textContent=desde;
      fin.textContent=hasta;
      controles.forEach((input,i)=>{
        input.setAttribute("aria-valuetext",disponibles[valores[i]]);
        pista.style.setProperty(i?"--hasta":"--desde",i?1-valores[i]/ultimo:valores[i]/ultimo);
      });
      const visible=a=>a>=desde&&a<=hasta;
      if(clave==="tarv-anual"&&grupo.parentElement===host){
        [...host.children].forEach(n=>{if(n!==grupo)n.remove();});
      }else host.replaceChildren();
      dibujar(datos.filter(r=>visible(anio(r))));
      if(clave==="tarv-anual"){
        const grafico=host.querySelector(":scope > svg");
        if(grafico){
          if(grupo.parentElement===host)grupo.before(grafico);
          else grafico.after(grupo);
        }
      }
    }
    actualizar();
  }

  function barrasPorAnio(host,clave,datos,campo,...opciones){
    conRangoAnios(host,clave,datos,campo,filas=>barras(host,filas,campo,...opciones));
  }

  function serieMixta(host,a,estudios,personas,promedio){
    conRangoAnios(host,estudios,a,"Año",filas=>dibujarSerieMixta(host,filas,estudios,personas,promedio));
  }
  function dibujarSerieMixta(host,a,estudios,personas,promedio){
    if(!a.length)return vacio(host);
    const contadores=a.filter(r=>[personas,estudios].includes(r["Métrica"])).map(r=>({...r,"Métrica":r["Métrica"]===personas?"Personas":"Estudios"}));
    contadores.sort((x,y)=>(x["Métrica"]==="Personas"?0:1)-(y["Métrica"]==="Personas"?0:1)||x["Año"]-y["Año"]);
    barras(host,contadores,"Año","Valor","Métrica");
    const s=host.querySelector("svg");if(!s)return;
    const ratios=a.filter(r=>r["Métrica"]===promedio&&numeric(r.Valor)).sort((x,y)=>x["Año"]-y["Año"]),xs=uniq(contadores.map(r=>String(r["Año"]))),max=Math.ceil(Math.max(1,...ratios.map(r=>r.Valor))*2)/2;
    const width=s.viewBox.baseVal.width,height=s.viewBox.baseVal.height,base=height-60,plot=height-76;
    const points=ratios.map(r=>`${55+(xs.indexOf(String(r["Año"]))+.5)*(width-73)/xs.length},${base-r.Valor/max*plot}`);
    s.querySelectorAll('.etiqueta-valor').forEach(e=>{const ex=Number(e.getAttribute('x')),ey=Number(e.getAttribute('y'));ratios.forEach(r=>{const rx=55+(xs.indexOf(String(r['Año']))+.5)*(width-73)/xs.length,ry=base-r.Valor/max*plot;if(Math.abs(ex-rx)<(width-73)/xs.length*.45&&Math.abs(ey-ry)<18)e.setAttribute('y',Math.min(ey,ry-20));});});
    s.append(sv("polyline",{points:points.join(" "),fill:"none",stroke:"white","stroke-width":2}));
    ratios.forEach(r=>{const x=55+(xs.indexOf(String(r["Año"]))+.5)*(width-73)/xs.length,y=base-r.Valor/max*plot;s.append(sv("circle",{cx:x,cy:y,r:2.5,fill:"white"}),sv("text",{x:x-24,y:y-10,fill:"white","font-size":11,"text-anchor":"middle"},f(r.Valor,2)))});
    for(let v=0;v<=max+.001;v+=max<=3?.5:1)s.append(sv("text",{x:width-2,y:base-v/max*plot+4,fill:"white","font-size":11,"text-anchor":"end"},f(v,Number.isInteger(v)?0:1)));
    const legend=host.querySelector('.leyenda'),prom=el('span'),line=el('i');line.style.background='white';line.style.height='2px';prom.append(line,document.createTextNode('Promedio'));legend?.append(prom);
  }
  function flujo(host,a){
    const orderSources=['En_TARV','Alta'],orderTargets=['En TARV','Perdidos 180 días o más','Posiblemente migró de subsistema de salud','Perdidos 90 a 179 días','Fallecido'];
    const rows=a.filter(r=>numeric(r.value)&&r.value>0).slice().sort((a,b)=>orderSources.indexOf(a.source)-orderSources.indexOf(b.source)||orderTargets.indexOf(a.target)-orderTargets.indexOf(b.target));if(!rows.length)return vacio(host);
    const order=['En TARV','Perdidos 180 días o más','Posiblemente migró de subsistema de salud','Perdidos 90 a 179 días','Fallecido'],sources=uniq(rows.map(r=>r.source)).sort((a,b)=>(a==='En_TARV'?-1:1)),targets=uniq(rows.map(r=>r.target)).sort((a,b)=>order.indexOf(a)-order.indexOf(b)),sums=(key,v)=>rows.filter(r=>r[key]===v).reduce((s,r)=>s+r.value,0),total=rows.reduce((s,r)=>s+r.value,0),W=host.clientWidth,H=host.clientHeight,L=48,R=W-48,gap=host.closest(".tt-evolucion")?14:host.closest(".territorial")?22:12,scale=Math.max(30,H-24-Math.max(0,targets.length-1)*gap)/total;
    const s=sv("svg",{viewBox:`0 0 ${W} ${H}`,class:"grafico-svg",role:"img","aria-label":"Flujos de situación de tratamiento"}),sy={},ty={},paleta=['#bd79aa','#b09a37','#989354','#8c8d3c','#6dbac4'];let y=10;sources.forEach(v=>{sy[v]=y;s.append(sv("rect",{x:L,y,width:12,height:sums('source',v)*scale,fill:v==='Alta'?'#7873ba':'#c1a340'}));s.append(sv("text",{x:L+16,y:y+12,fill:"white","font-size":10},v==='En_TARV'?'Hace un año':v));s.append(sv("text",{x:L-5,y:y+Math.max(9,sums('source',v)*scale/2),"text-anchor":"end",fill:"white","font-size":11,class:"valor-nodo"},f(sums('source',v))));y+=sums('source',v)*scale+gap});y=10;targets.forEach((v,i)=>{ty[v]=y;s.append(sv("rect",{x:R,y,width:12,height:sums('target',v)*scale,fill:paleta[i%5]}));s.append(sv("text",{x:R-5,y:y+10,"text-anchor":"end",fill:"white","font-size":9},v==='En TARV'?'Ahora':v==='Posiblemente migró de subsistema de salud'?'Posible cambio de subsector':v==='Perdidos 180 días o más'?'Sin retiro ≥180 días':v==='Perdidos 90 a 179 días'?'Sin retiro 90–179 días':v));s.append(sv("text",{x:R+16,y:y+Math.max(9,sums('target',v)*scale/2),fill:"white","font-size":11,class:"valor-nodo"},f(sums('target',v))));y+=sums('target',v)*scale+gap});rows.forEach(r=>{const h=r.value*scale,path=sv("path",{d:`M${L+12} ${sy[r.source]} C${W*.4} ${sy[r.source]},${W*.6} ${ty[r.target]},${R} ${ty[r.target]} L${R} ${ty[r.target]+h} C${W*.6} ${ty[r.target]+h},${W*.4} ${sy[r.source]+h},${L+12} ${sy[r.source]+h} Z`,fill:paleta[targets.indexOf(r.target)%5],'fill-opacity':.55,class:'cinta-sankey','data-source':r.source,'data-target':r.target,'data-inicio':sy[r.source],'data-fin':ty[r.target],'data-alto':h});path.append(sv('title',{},`${r.source} → ${r.target}: ${f(r.value)}`));s.prepend(path);if(r.source==='En_TARV'&&r.target==='En TARV')s.append(sv('text',{x:(L+12+R)/2,y:(sy[r.source]+ty[r.target]+h)/2,'text-anchor':'middle','dominant-baseline':'middle',fill:'white','font-size':12,'font-weight':700,class:'valor-cinta-principal'},f(r.value)));sy[r.source]+=h;ty[r.target]+=h});host.append(s);
  }
  function sumarRecuentos(valores){
    return valores.length&&valores.every(numeric)?valores.reduce((total,n)=>total+n,0):null;
  }
  function anotarRecuentosPNG(host,total,grupos=[],titulo="Total de personas"){
    const lineas=numeric(total)?[`${titulo}: ${f(total)}`]:[];
    const detalle=grupos.filter(([,n])=>numeric(n)).map(([nombre,n])=>`${nombre}: N = ${f(n)}`);
    if(detalle.length)lineas.push(detalle.join(' · '));
    host.parentElement.dataset.recuentosPng=JSON.stringify(lineas);
    return host;
  }
  function tortaCohorte(host,rows){
    const orden=['En TARV','Perdidos 180 días o más','Posiblemente migró de subsistema de salud','Perdidos 90 a 179 días','Fallecido'];
    const cohorte=rows.filter(r=>r.source==='En_TARV').sort((a,b)=>orden.indexOf(a.target)-orden.indexOf(b.target));
    anotarRecuentosPNG(host,sumarRecuentos(cohorte.map(r=>r.value)));
    dona(host,cohorte,'target','value',null,true);
  }
  // Motor visual compartido; las vistas territoriales tienen filtros y contratos propios.
  function selectorIndicador(ids,etiquetas,seleccionado,alElegir){
    const selector=el("details","selector-indicador");
    const resumen=el("summary",null,etiquetas[seleccionado]);
    const opciones=el("div","opciones-indicador");
    const buscar=el("input","buscar-indicador");
    const resultados=el("div","resultados-indicador");
    const sinResultados=el("p",null,"No se encontraron indicadores.");
    resumen.setAttribute("aria-label",`Indicador: ${etiquetas[seleccionado]}`);
    buscar.type="search";
    buscar.placeholder="Buscar indicador…";
    buscar.setAttribute("aria-label","Buscar indicador");
    sinResultados.setAttribute("role","status");
    opciones.append(buscar,resultados,sinResultados);
    selector.append(resumen,opciones);

    const normalizar=texto=>texto.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();
    const permitirBusqueda=()=>{
      const consulta=normalizar(buscar.value);
      resultados.replaceChildren();
      for(const id of ids){
        if(!normalizar(etiquetas[id]).includes(consulta))continue;
        const opcion=el("button",null,etiquetas[id]);
        opcion.type="button";
        opcion.dataset.indicador=id;
        opcion.setAttribute("aria-pressed",String(id===seleccionado));
        opcion.onclick=()=>{
          seleccionado=id;
          resumen.textContent=etiquetas[id];
          resumen.setAttribute("aria-label",`Indicador: ${etiquetas[id]}`);
          selector.open=false;
          resumen.focus();
          alElegir(id);
        };
        resultados.append(opcion);
      }
      sinResultados.hidden=!!resultados.firstElementChild;
    };
    buscar.addEventListener("input",permitirBusqueda);
    buscar.addEventListener("keydown",e=>{
      if(e.key!=="Enter"&&e.key!=="ArrowDown")return;
      e.preventDefault();
      if(e.key==="Enter"&&resultados.children.length===1)resultados.firstElementChild.click();
      else resultados.firstElementChild?.focus();
    });
    selector.addEventListener("toggle",()=>{
      if(!selector.open)return;
      buscar.value="";
      permitirBusqueda();
      buscar.focus();
    });
    selector.addEventListener("keydown",e=>{
      if(e.key!=="Escape")return;
      e.preventDefault();
      selector.open=false;
      resumen.focus();
    });
    selector.addEventListener("focusout",e=>{
      if(e.relatedTarget&&!selector.contains(e.relatedTarget))selector.open=false;
    });
    return selector;
  }
  function configurarSelectorMultiple(selector){
    selector.classList.add("selector-multiple-svih");
    selector.addEventListener("keydown",e=>{
      if(e.key!=="Escape"||!selector.open)return;
      e.preventDefault();
      selector.open=false;
      selector.querySelector("summary").focus();
    });
  }
  document.addEventListener("click",e=>{
    for(const selector of document.querySelectorAll("details.selector-multiple-svih[open]")){
      if(!selector.contains(e.target))selector.open=false;
    }
  },true);
  function resumenPorGenero(host,filas,formato){
    host.classList.add("resumen-generos");
    for(const [,nombre] of window.SVIH_GENEROS_TARV){
      const valores=filas.filter(r=>r.genero===nombre&&numeric(r.valor)).map(r=>r.valor).sort((a,b)=>a-b);
      const n=valores.length;
      if(n<2)continue;
      const grupo=el("section","resumen-genero");
      grupo.append(el("h3",null,nombre));
      const medio=Math.floor(n/2),mediana=n%2?valores[medio]:(valores[medio-1]+valores[medio])/2;
      for(const [rotulo,valor] of [["Mediana",mediana],["Máximo",valores[n-1]],["Mínimo",valores[0]]]){
        const linea=el("p");
        linea.append(el("span",null,rotulo),el("strong",null,formato(valor)));
        grupo.append(linea);
      }
      host.append(grupo);
    }
    host.hidden=!host.childElementCount;
  }
  window.SVIH_UI={barrasPorAnio,el,sv,panel,tabla:tablaEditorial,tablaDefiniciones,barras,medidor,flujo,tortaCohorte,serieMixta,mapa,nota,leyenda,f,dimensionar,compararJurisdicciones,etiquetaJurisdiccion,selectorIndicador,configurarSelectorMultiple,resumenPorGenero,conectarInformeLocal,actualizarAccesoAreas,anotarRecuentosPNG};
  actualizarAccesoAreas($("acceso-regiones-sanitarias"), $("provincia")?.value);
  if(d.ambito&&d.ambito!=="nacional"){window.addEventListener("resize",dimensionar);return;}
  const generalPais=d.general.find(r=>normalizarJurisdiccion(r.Provincia_atencion)==="pais");
  const home=el("div","pagina pagina-principal");home.id="vista-general";
  document.querySelectorAll("main>section").forEach(s=>home.append(s));document.querySelector("main").insertBefore(home,document.querySelector("footer"));
  const mini=el("div");mini.id="mini-mapa";home.append(mini);window.crearMapaComparativoSVIH(mini,[],{mini:true,seleccion:provincia()});
  const notas=el("div","notas-principal");notas.append(el("p",null,"(*) Los indicadores epidemiológicos corresponden a información suministrada por todos los subsistemas de salud al SNVS. TARV y PrEP corresponden al subsector público."),el("p",null,"(**) Si la fecha de actualización es previa al 30/6 del año, se toma el último mes procesado."));main.querySelector("footer").append(notas);
  const otras=el("div","pagina");otras.id="vista-pagina";home.after(otras);
  const paginas=[["general","Principales indicadores"],["perfil","Perfil personas en TARV"],["tratamiento","Tratamiento"],["evolucion","Evolución TARV"],["laboratorio","Laboratorio"],["prep","PrEP"],["pep","PeP"],["comparativo","Mapeo de datos"],["historico","Evolución y comparación"],["definiciones","Informe y definiciones"]];
  let historicoBrecha=false,comparativoBrecha=false;
  let activa="general",histIndicador=null,histPeriodos=null,histJurisdicciones=null,histOrden='alfabetico',indicadorComparativo="N_TARV",comparativoOrden='valor';
  const controlesComparacion=el("div","filtros-demograficos");
  const filtrosDemograficos=el("div","seleccion-demografica");
  controlesComparacion.append(filtrosDemograficos);
  $("fecha").before(controlesComparacion);
  const seleccionDemografica={Genero:"todos",Grupo_edad:"todas"};
  const sinFiltroDemografico=()=>seleccionDemografica.Genero==="todos"&&seleccionDemografica.Grupo_edad==="todas";
  const gruposEdad=["15-19","20-24","25-34","35-44","45-54","55-64","65 o más"];
  const gruposEdadRevision=["0-14",...gruposEdad,"desconocida"];
  const datosDemograficos=t.genero_edad||[];
  const indicadoresDemograficos=new Set(datosDemograficos.map(r=>r.Indicador));
  const claveTarv=r=>JSON.stringify([r.Periodo,normalizarJurisdiccion(etiquetaJurisdiccion(r.Provincia_atencion))]);
  const territoriosTarv=new Map(datosDemograficos.filter(r=>r.Indicador==="N_TARV")
    .map(r=>[claveTarv(r),{Provincia_atencion:r.Provincia_atencion,Periodo:r.Periodo}]));
  function filasDemograficas(){
    const filas=datosDemograficos.filter(r=>
      r.Genero===seleccionDemografica.Genero&&r.Grupo_edad===seleccionDemografica.Grupo_edad);
    const presentes=new Set(filas.filter(r=>r.Indicador==="N_TARV").map(claveTarv));
    // Un cruce ausente vale cero si el territorio tiene recuentos desagregados
    // para el corte. Una fila presente con valor reservado conserva su nulo.
    for(const [clave,territorio] of territoriosTarv){
      if(!presentes.has(clave))filas.push({...territorio,...seleccionDemografica,Indicador:"N_TARV",Valor:0});
    }
    return filas;
  }
  const tonosGenero={varones:215,mujeres:335,mujeres_trans:275,varones_trans:170,otros:45};
  const tonosEdad=[28,63,105,150,195,245,305];
  function paletaDemografica(usandoTotal){
    if(usandoTotal)return null;
    const indiceEdad=gruposEdad.indexOf(seleccionDemografica.Grupo_edad);
    const genero=tonosGenero[seleccionDemografica.Genero];
    const tono=genero===undefined?(tonosEdad[indiceEdad]??30):genero+(indiceEdad<0?0:[-24,-16,-8,8,16,24,32][indiceEdad]);
    return {
      mapa: valor=>`hsl(${tono}, 72%, ${87-48*valor}%)`,
      barra: (serie,total)=>{
        const posicion=total>1?serie/(total-1):.5;
        return `hsl(${tono+32*(posicion-.5)}, 78%, ${57+27*posicion}%)`;
      }
    };
  }
  const epidemiologicos=new Set([
    "Casos_2024","Porc_casos","Tasa_2024",
    "Casos_VIH_2025","Proporcion_diagnosticos_2025","Tasa_VIH_2025",
    "Dx_tardio_2024_2025","Enf_avanzada_2024_2025","Mortalidad_sida_2024","Sifilis_2025",
    "Dx_tardio_2023_2024","Enf_avanz_2023_2024","Mortalidad_2023","Sifilis_2024",
    ...(d.contexto_epidemiologico?.indicadores||[]).map(indicador=>indicador.campo)
  ]);
  const admiteDesglose=(id,campo)=>indicadoresDemograficos.has(campo)&&
    !["Mediana_edad_tarv","Prop_genero_tarv"].some(campo=>id===campo||id.startsWith(campo+"_"));
  const usaTotal=(id,campo=id)=>{
    const admite=admiteDesglose(id,campo);
    filtrosDemograficos.hidden=!admite;
    return !admite||sinFiltroDemografico();
  };
  function selectorDemografico(campo,titulo,opciones){
    const etiqueta=el("label",null,titulo),selector=el("select");
    for(const [valor,texto] of opciones){
      const opcion=el("option",null,texto);
      opcion.value=valor;
      selector.append(opcion);
    }
    selector.value=seleccionDemografica[campo];
    selector.addEventListener("change",()=>{
      seleccionDemografica[campo]=selector.value;
      mostrar();
    });
    etiqueta.append(selector);
    filtrosDemograficos.append(etiqueta);
  }
  if(t.genero_edad?.length){
    selectorDemografico("Genero","Género",[
      ["todos","Todos los géneros"],...window.SVIH_GENEROS_TARV,
      ...(d.revision_local?[["otros","Otros o sin dato de género"]]:[])
    ]);
    selectorDemografico("Grupo_edad","Grupo de edad",[
      ["todas","Todas las edades"],...(d.revision_local?gruposEdadRevision:gruposEdad)
        .map(edad=>[edad,edad==="desconocida"?"Sin dato de edad":edad.replace("-","–")])
    ]);
  }
  // Símbolos semánticos a color: tablero, población, cápsula, trayectoria,
  // laboratorio, prevención, urgencia, territorio, comparación y glosario.
  const iconos={
    general:['#2765ca','M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z'],
    perfil:['#9354b4','M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M1 21v-3a5 5 0 0 1 10 0v3M17 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6M14 21v-3a4 4 0 0 1 8 0v3'],
    tratamiento:['#078d90','M4 12 12 4a5.66 5.66 0 0 1 8 8l-8 8a5.66 5.66 0 0 1-8-8ZM8 8l8 8'],
    evolucion:['#3b8c47','M2 6h5v5M3 10a9 9 0 1 0 3-6M8 16l3-4 3 2 4-6'],
    laboratorio:['#b44b97','M9 2h6M10 2v8L3 21h18l-7-11V2M7 15h10M10 18h.1M14 17h.1'],
    prep:['#198869','M12 2 3 6v6c0 6 9 10 9 10s9-4 9-10V6ZM7 12l3 3 7-7'],
    pep:['#d45b26','M4 3h16v18H4ZM10 6h4v4h4v4h-4v4h-4v-4H6v-4h4Z'],
    comparativo:['#3976ac','M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17M15 5v17'],
    historico:['#b77b0e','M2 3v18h20M6 17V9h3v8ZM12 17V5h3v12ZM18 17v-6h3v6Z'],
    definiciones:['#7163aa','M2 3h7l3 3 3-3h7v17h-7l-3 2-3-2H2ZM12 6v16M5 8h4M5 12h4M15 8h4M15 12h4']
  };
  const nav=document.querySelector("nav");nav.replaceChildren();paginas.forEach(([id,nombre])=>{const a=el("a"),[color,dibujo]=iconos[id],icono=sv("svg",{viewBox:"0 0 24 24",class:"nav-icon","aria-hidden":"true",fill:"none",stroke:color,"stroke-width":1.8,"stroke-linejoin":"round","stroke-linecap":"round"});icono.style.background=color+'18';icono.append(sv("path",{d:dibujo}));a.append(icono,el("span",null,nombre));a.href="#"+id;a.dataset.pagina=id;nav.append(a);});
  const tarjetasTotal=(host,items)=>items.forEach(([nombre,v,pct])=>{const p=panel(host,nombre,"mini");p.append(el("div","numero-indicador",f(v,pct?1:0)+(pct?"%":"")));});
  // Composición de las maquetas aprobadas, con datos del contrato original.
  // Las vistas completas comparten diálogo nativo, cierre y limpieza (también Escape).
  function abrirDialogoEditorial(titulo, dibujar) {
    const modal=el('dialog','editorial-dialog'),cabecera=el('div','dialog-cabecera');
    const encabezado=el('h2',null,titulo);encabezado.id='titulo-vista-completa';modal.setAttribute('aria-labelledby',encabezado.id);
    const cerrar=el('button',null,'Cerrar');cerrar.type='button';cerrar.onclick=()=>modal.close();
    const cuerpo=el('div','dialog-tabla');cabecera.append(encabezado,cerrar);modal.append(cabecera,cuerpo);document.body.append(modal);
    modal.addEventListener('close',()=>modal.remove());modal.showModal();dibujar(cuerpo);
  }
  function tablaEditorial(host, datos, cols, limite = 5) {
    if(host.classList.contains("tabla-definiciones"))return tabla(host,datos,cols,limite);
    if (!datos.length) return vacio(host);
    const clave = cols[1]?.[0] || cols[0][0];
    const orden = ordenarOtrosEsquemas(datos.slice().sort((a,b) => numeric(a[clave]) && numeric(b[clave]) ? b[clave]-a[clave] : String(b[clave]??'').localeCompare(String(a[clave]??''),'es')),cols);
    const vista = el('div','tabla-editorial-previa');
    host.append(vista);
    tabla(vista, orden, cols);
    vista.querySelector('.paginacion')?.remove();
    vista.querySelector('.abrir-busqueda')?.remove();
    vista.querySelectorAll('td:first-child').forEach(td => td.title=td.textContent);
    const abrir = el('button','ver-completo',`${f(datos.length)} registros · ver tabla completa`);
    const acciones=el('div','tabla-acciones'),titulo=host.closest('.grafico-panel')?.querySelector('h3')?.textContent||'Tabla completa';
    abrir.type='button';acciones.append(abrir);host.append(acciones);
    abrir.onclick=()=>abrirDialogoEditorial(titulo,cuerpo=>tabla(cuerpo,datos,cols));
    if(host.closest('.instituciones,.profilaxis-instituciones,.tt-instituciones,.tp-instituciones,.tp-pep')){
      const descargar=el('button','ver-completo','Descargar XLSX');
      descargar.type='button';acciones.append(descargar);
      descargar.onclick=()=>{
        const vinculo=el('a');
        vinculo.href=URL.createObjectURL(libroTablaSVIH(orden,cols,titulo));
        vinculo.download=titulo.replace(/[\\/:*?"<>|]/g,'-')+'.xlsx';
        vinculo.click();
        setTimeout(()=>URL.revokeObjectURL(vinculo.href),1000);
      };
    }
  }

  function libroTablaSVIH(datos,cols,titulo) {
    const escalar=x=>String(x??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'')
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const xml='<?xml version="1.0" encoding="UTF-8"?>';
    const ss='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
    const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const pkg='http://schemas.openxmlformats.org/package/2006/relationships';
    const tipo='application/vnd.openxmlformats-officedocument.spreadsheetml';
    const fecha=new Intl.DateTimeFormat('es-AR',{timeZone:'America/Argentina/Buenos_Aires',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date());
    const cadenas=new Map();
    const texto=(v,estilo=0)=>{
      const valor=String(v??'');
      if(!cadenas.has(valor))cadenas.set(valor,cadenas.size);
      return `<c t="s"${estilo?' s="'+estilo+'"':''}><v>${cadenas.get(valor)}</v></c>`;
    };
    const filas=[
      [texto(titulo,2)],
      ['Fuente de datos','SVIH - SISA'].map(v=>texto(v)),
      ['Fecha de exportación',fecha].map(v=>texto(v)),
      [],
      cols.map(([,nombre])=>texto(nombre)),
      ...datos.map(r=>cols.map(([k,,,pct])=>numeric(r[k])
        ?`<c${pct?' s="1"':''}><v>${pct?r[k]/100:r[k]}</v></c>`:texto(r[k])))
    ];
    const contenido=filas.map((celdas,i)=>`<row r="${i+1}">${celdas.map((celda,j)=>
      celda.replace('<c',`<c r="${String.fromCharCode(65+j)}${i+1}"`)).join('')}</row>`).join('');
    return zipTablaSVIH({
      '[Content_Types].xml':xml+`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${tipo}.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${tipo}.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${tipo}.styles+xml"/><Override PartName="/xl/sharedStrings.xml" ContentType="${tipo}.sharedStrings+xml"/></Types>`,
      '_rels/.rels':xml+`<Relationships xmlns="${pkg}"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
      'xl/workbook.xml':xml+`<workbook xmlns="${ss}" xmlns:r="${rel}"><sheets><sheet name="Datos" sheetId="1" r:id="rId1"/></sheets></workbook>`,
      'xl/_rels/workbook.xml.rels':xml+`<Relationships xmlns="${pkg}"><Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${rel}/styles" Target="styles.xml"/><Relationship Id="rId3" Type="${rel}/sharedStrings" Target="sharedStrings.xml"/></Relationships>`,
      'xl/sharedStrings.xml':xml+`<sst xmlns="${ss}">${[...cadenas.keys()].map(v=>`<si><t xml:space="preserve">${escalar(v)}</t></si>`).join('')}</sst>`,
      'xl/styles.xml':xml+`<styleSheet xmlns="${ss}"><numFmts count="1"><numFmt numFmtId="164" formatCode="0.0%"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
      'xl/worksheets/sheet1.xml':xml+`<worksheet xmlns="${ss}"><cols><col min="1" max="1" width="55" customWidth="1"/><col min="2" max="${Math.max(2,cols.length)}" width="18" customWidth="1"/></cols><sheetData>${contenido}</sheetData></worksheet>`
    });
  }

  // Contenedor ZIP sin compresión para que la descarga también funcione sin red.
  function zipTablaSVIH(archivos) {
    const codificador=new TextEncoder(),local=[],central=[];
    let desplazamiento=0,tamanoCentral=0;
    const bloque=n=>new DataView(new ArrayBuffer(n));
    const crc32=bytes=>{
      let crc=0xffffffff;
      for(const b of bytes){
        crc^=b;
        for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
      }
      return (crc^0xffffffff)>>>0;
    };
    for(const [nombre,contenido] of Object.entries(archivos)){
      const n=codificador.encode(nombre),datos=codificador.encode(contenido),crc=crc32(datos);
      const l=bloque(30),c=bloque(46);
      l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);
      l.setUint32(14,crc,true);l.setUint32(18,datos.length,true);l.setUint32(22,datos.length,true);l.setUint16(26,n.length,true);
      c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);
      c.setUint32(16,crc,true);c.setUint32(20,datos.length,true);c.setUint32(24,datos.length,true);c.setUint16(28,n.length,true);
      c.setUint32(42,desplazamiento,true);
      local.push(l.buffer,n,datos);central.push(c.buffer,n);
      desplazamiento+=30+n.length+datos.length;
      tamanoCentral+=46+n.length;
    }
    const fin=bloque(22),n=central.length/2;
    fin.setUint32(0,0x06054b50,true);fin.setUint16(8,n,true);fin.setUint16(10,n,true);
    fin.setUint32(12,tamanoCentral,true);fin.setUint32(16,desplazamiento,true);
    return new Blob([...local,...central,fin.buffer],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  }
  function jurisdiccionesPerfil(host) {
    if(claveResidencia(provincia())!=='pais'){
      const total=perfilFilas('totales')[0]?.N_TARV;
      const registros=perfilFilas('cruces').filter(r=>numeric(r.Personas)&&total>0)
        .map(r=>({Jurisdiccion:ordenJurisdiccion(r.Jurisdiccion_atencion)===1?"CABA":etiquetaJurisdiccion(r.Jurisdiccion_atencion),Porcentaje:100*r.Personas/total}))
        .sort((a,b)=>b.Porcentaje-a.Porcentaje);
      if(!registros.length)return vacio(host);
      const dibujar=cuerpo=>barras(cuerpo,registros,'Jurisdiccion','Porcentaje',null,{horizontal:true,pct:true});
      dibujar(host);
      nota(host,'Porcentaje de las personas en TARV residentes de la jurisdicción seleccionada.');
      const ver=el('button','ver-completo','Ver todas las jurisdicciones');
      ver.type='button';ver.onclick=()=>abrirDialogoEditorial('Jurisdicción de atención de residentes',dibujar);
      host.parentElement.append(ver);
      return;
    }
    // Ambas series usan el total nacional TARV al corte. El Porcentaje de residencia
    // del caché excluye NA en su denominador y por eso no se compara directamente.
    const total=d.general.find(r=>ordenJurisdiccion(r.Provincia_atencion)===0)?.N_TARV;
    if(!numeric(total)||total<=0){nota(host,'No hay un total nacional de personas en TARV válido para calcular los porcentajes.');return;}
    const clave=v=>ordenJurisdiccion(v)===1?'caba':ordenJurisdiccion(v)===2?'buenos aires':normalizarJurisdiccion(v);
    const datos=new Map();let duplicada=false;
    const incorporar=(filas,campo,numerador,serie)=>{
      const vistas=new Set();
      filas.forEach(r=>{
        const nombre=r[campo];if(typeof nombre!=='string'||!nombre.trim()||ordenJurisdiccion(nombre)===0)return;
        const k=clave(nombre);if(vistas.has(k)){duplicada=true;return;}vistas.add(k);
        if(!datos.has(k))datos.set(k,{jurisdiccion:etiquetaJurisdiccion(nombre.replace(/, Argentina$/i,'')),residencia:null,atencion:null});
        datos.get(k)[serie]=numeric(r[numerador])&&r[numerador]>=0?100*r[numerador]/total:null;
      });
    };
    incorporar(t.residencia||[],'Prov_residencia','Personas','residencia');
    incorporar(d.general,'Provincia_atencion','N_TARV','atencion');
    if(duplicada){nota(host,'Hay jurisdicciones duplicadas en la fuente; no se agregaron valores.');return;}
    const filas=[...datos.values()].sort((a,b)=>(b.residencia??-1)-(a.residencia??-1)||(b.atencion??-1)-(a.atencion??-1)||compararJurisdicciones(a.jurisdiccion,b.jurisdiccion));
    if(!filas.length)return vacio(host);
    const dibujar=(cuerpo,completo=false)=>{
      if(completo)cuerpo.closest('dialog').classList.add('dialogo-jurisdicciones');
      cuerpo.classList.add('perfil-jurisdicciones');
      leyenda(cuerpo,['Residencia','Atención']);
      const scroll=el('div','perfil-jurisdicciones-grafico');scroll.tabIndex=0;scroll.setAttribute('aria-label','Jurisdicciones: residencia y atención; lista desplazable');cuerpo.append(scroll);
      nota(cuerpo,'Porcentaje del total nacional de personas en TARV. —: sin dato en la fuente.');
      // La ventana conserva una sola columna y distribuye todas las filas en
      // su altura útil, sin desplazar ni cambiar el orden de jurisdicciones.
      const W=Math.max(280,scroll.clientWidth),T=24,disponible=scroll.clientHeight;
      const columnas=1,filasColumna=filas.length,separacion=0;
      const anchoColumna=(W-separacion*(columnas-1))/columnas,L=anchoColumna>550?225:Math.min(170,anchoColumna*.46),R=48;
      const paso=completo?Math.min(26,Math.max(1,(disponible-T-12)/filasColumna)):26,H=T+filasColumna*paso+12,iw=anchoColumna-L-R,fuente=Math.min(11,paso*.54);
      const max=Math.max(10,Math.ceil(Math.max(...filas.flatMap(r=>[r.residencia??0,r.atencion??0]))/10)*10);
      const s=sv('svg',{viewBox:`0 0 ${W} ${H}`,class:'grafico-svg',role:'img','aria-label':'Porcentaje del total nacional de personas en TARV por jurisdicción de residencia y atención'});
      s.style.height=H+'px';s.style.minHeight=H+'px';
      for(let columna=0;columna<columnas;columna++)for(let i=0;i<=4;i++){const valor=max*i/4,x=columna*(anchoColumna+separacion)+L+iw*i/4;s.append(sv('line',{x1:x,y1:T,x2:x,y2:H-10,stroke:'#ffffff38'}),sv('text',{x,y:15,'text-anchor':'middle',fill:'white','font-size':10},f(valor,valor%1?1:0)+'%'));}
      filas.forEach((r,i)=>{
        const origen=Math.floor(i/filasColumna)*(anchoColumna+separacion),y=T+(i%filasColumna)*paso,limite=Math.floor((L-10)/(fuente*.53));
        const label=sv('text',{x:origen+L-8,y:y+paso/2+fuente*.35,'text-anchor':'end',fill:'white','font-size':fuente},r.jurisdiccion.length>limite?r.jurisdiccion.slice(0,limite-1)+'…':r.jurisdiccion);
        label.append(sv('title',{},r.jurisdiccion));s.append(label);
        ['residencia','atencion'].forEach((serie,j)=>{
          const valor=r[serie],by=y+(paso-13)/2+j*7.5,color=colores[j],texto=numeric(valor)?f(valor,1)+'%':'—';
          if(numeric(valor)){
            const barra=sv('rect',{x:origen+L,y:by,width:iw*valor/max,height:5.5,fill:color,class:'barra-dato','data-categoria':r.jurisdiccion,'data-serie':serie,'data-valor':valor});
            barra.append(sv('title',{},`${r.jurisdiccion} · ${j?'Atención':'Residencia'}: ${texto}`));s.append(barra);
          }
          s.append(sv('text',{x:origen+L+(numeric(valor)?iw*valor/max:0)+4,y:by+6,fill:color,'font-size':Math.min(8,fuente),class:'etiqueta-valor'},texto));
        });
      });scroll.append(s);
      if(completo)scroll.setAttribute('aria-label','Todas las jurisdicciones: residencia y atención');
    };
    dibujar(host);
    const ver=el('button','ver-completo','Ver todas las jurisdicciones');ver.type='button';ver.setAttribute('aria-haspopup','dialog');
    ver.onclick=()=>abrirDialogoEditorial('Jurisdicción de residencia y atención',cuerpo=>dibujar(cuerpo,true));host.parentElement.append(ver);
  }
  let verCajasEdad=false;
  function medianaEditorial(host, datos, cajas=false) {
    const campos=cajas?['Bigote_inferior','Q1','Mediana_edad','Q3','Bigote_superior']:['Mediana_edad'];
    const a=datos.filter(r=>campos.every(c=>numeric(r[c])));if(!a.length)return vacio(host);
    const W=Math.max(320,host.clientWidth),H=Math.max(120,host.clientHeight),L=34,R=12,T=17,B=28;
    const tope=Math.max(60,Math.ceil(Math.max(...a.map(r=>r[campos.at(-1)]))/10)*10);
    const paso=tope>80?20:10,iw=W-L-R,ih=H-T-B,altura=v=>T+(1-v/tope)*ih;
    const titulo=cajas?'Caja y bigotes de edad según género':'Mediana de edad según género';
    const s=sv('svg',{viewBox:`0 0 ${W} ${H}`,class:'grafico-svg',role:'img','aria-label':titulo+', en años'});
    s.dataset.tituloExportacion=titulo;
    for(let v=0;v<=tope;v+=paso){const y=altura(v);s.append(sv('line',{x1:L,y1:y,x2:W-R,y2:y,stroke:'#ffffff20'}),sv('text',{x:L-7,y:y+4,fill:'white','font-size':11,'text-anchor':'end'},String(v)));}
    a.forEach((r,i)=>{const x=L+(i+.5)*iw/a.length,y=altura(r.Mediana_edad);
      const valor=f(r.Mediana_edad,Number.isInteger(r.Mediana_edad)?0:1);
      s.append(sv('text',{x,y:H-11,fill:'white','font-size':11,'text-anchor':'middle'},r.Genero));
      if(cajas){
        const w=Math.min(32,iw/a.length*.54),grupo=sv('g',{class:'caja-edad',tabindex:'0',role:'img'});
        const etiqueta=`${r.Genero}. Edades válidas: ${f(r.N_edad)}. Bigotes: ${f(r.Bigote_inferior,1)} y ${f(r.Bigote_superior,1)} años. Cuartiles: ${f(r.Q1,1)}, ${valor} y ${f(r.Q3,1)} años.`;
        grupo.setAttribute('aria-label',etiqueta);
        grupo.append(sv('title',{},etiqueta));
        const linea=(x1,x2,y1,y2,color='#d9edfa')=>sv('line',{x1,x2,y1,y2,stroke:color,'stroke-width':2});
        grupo.append(linea(x,x,altura(r.Bigote_superior),altura(r.Bigote_inferior)));
        for(const extremo of [r.Bigote_superior,r.Bigote_inferior])grupo.append(linea(x-w/4,x+w/4,altura(extremo),altura(extremo)));
        grupo.append(sv('rect',{x:x-w/2,y:altura(r.Q3),width:w,height:Math.max(2,altura(r.Q1)-altura(r.Q3)),stroke:'#d9edfa',fill:'#9ed9fa'}));
        grupo.append(linea(x-w/2,x+w/2,y,y,'#243550'));
        s.append(grupo);
        return;
      }
      const punto=sv('circle',{cx:x,cy:y,r:5,fill:'#9ed9fa','data-valor':r.Mediana_edad});punto.append(sv('title',{},`${r.Genero}: ${valor} años`));s.append(punto,sv('text',{x,y:y-9,fill:'white','font-size':12,'font-weight':600,'text-anchor':'middle'},valor));
    });host.append(s);
  }
  function edadEditorial(host, datos, absoluto) {
    const campo=absoluto?'Casos':'Porcentaje', formato=v=>absoluto?f(v):f(v,1)+'%';
    const a=datos.filter(r=>numeric(r[campo])&&r[campo]>=0);if(!a.length)return vacio(host);
    const grupos=['Mujer','Mujer trans','Varón','Varón trans'],edades=uniq(a.map(r=>r.Grupo_edad)),paleta=['#577ab3','#7895ca','#a6b9e0','#4294d0','#64b8bf','#acd5ca','#edc77b'];
    const W=Math.max(320,host.clientWidth),H=Math.max(125,host.clientHeight-30),L=100,T=4,B=24,iw=W-L-15,ih=H-T-B,paso=ih/4,alto=Math.min(21,paso*.64);
    const s=sv('svg',{viewBox:`0 0 ${W} ${H}`,class:'grafico-svg',role:'img','aria-label':absoluto?'Personas por género y grupo de edad':'Porcentajes por género y grupo de edad'});
    const recuentos=grupos.map(g=>{
      const filasGenero=a.filter(r=>r.Genero===g);
      return [g,filasGenero.length?sumarRecuentos(filasGenero.map(r=>r.Casos)):0];
    });
    const max=absoluto?Math.max(4,...recuentos.map(([,n])=>n||0)):100;
    const limite=absoluto?Math.ceil(max/4)*4:100;
    for(let i=0;i<=4;i++){
      const x=L+i/4*iw, valor=i*limite/4;
      s.append(sv('line',{x1:x,y1:T,x2:x,y2:H-B,stroke:'#ffffff18'}),
        sv('text',{x,y:H-5,fill:'#dce7f4','font-size':11,'text-anchor':'middle'},absoluto?f(valor):valor+'%'));
    }
    anotarRecuentosPNG(host,sumarRecuentos(recuentos.map(([,n])=>n)),recuentos);
    grupos.forEach((g,i)=>{const cy=T+(i+.5)*paso,y=cy-alto/2;let acumulado=0;
      s.append(sv('text',{x:L-12,y:cy+4,fill:'white','font-size':12,'text-anchor':'end'},g));
      if(recuentos[i][1]===0)s.append(sv('text',{x:L+6,y:cy+3,fill:'#dce7f4','font-size':9,
        visibility:'hidden','data-solo-png':''},'Sin personas en esta categoría'));
      edades.forEach((edad,j)=>{const r=a.find(r=>r.Genero===g&&r.Grupo_edad===edad);if(!r)return;const valor=r[campo],x=L+acumulado/limite*iw,w=valor/limite*iw;
        const rect=sv('rect',{x,y,width:w,height:alto,fill:paleta[j%paleta.length],stroke:'#242c50','stroke-width':.6,'data-valor':valor});rect.append(sv('title',{},`${g} · ${edad}: ${formato(valor)}`));s.append(rect);
        if(w>=39)s.append(sv('text',{x:x+w/2,y:cy+3,'text-anchor':'middle',fill:j>=2?'#12283c':'white','font-size':9,'font-weight':600},formato(valor)));
        acumulado+=valor;
      });
    });host.append(s);leyenda(host,edades,paleta);
  }
  const claveResidencia=v=>normalizarJurisdiccion(etiquetaJurisdiccion(v));
  const perfilFilas=id=>{
    const registros=t.perfil_residencia?.[id]||[];
    if(!registros.length&&d.demostracion)return id==='totales'?[general()]:filas(id);
    return registros.filter(r=>claveResidencia(r.Provincia_residencia)===claveResidencia(provincia()));
  };
  function proximidadPerfil(host){
    const p=panel(host,'Proximidad territorial a la dispensa de TARV','perfil-proximidad');
    const pais=(t.proximidad||[]).find(r=>claveResidencia(r.Provincia_residencia)==='pais');
    const clave=claveResidencia;
    const a=(t.proximidad||[]).find(r=>clave(r.Provincia_residencia)===clave(provincia()));
    const pct=v=>numeric(v)?f(v,1)+'%':'—';
    const esPais=normalizarJurisdiccion(provincia())==='pais';
    const indicador=(nombre,campo)=>{
      const fila=el('div','proximidad-indicador');
      fila.append(el('span',null,nombre),el('strong',null,pct(a?.[campo])));
      if(!esPais)fila.append(el('small',null,'País '+pct(pais?.[campo])));
      p.append(fila);
    };
    indicador('Coincidencia entre localidad de residencia y de dispensa','concordancia');
    indicador('Distancia entre residencia y dispensa < 10km','km10');
    const coloresDist=['#9ed9fa','#75c3ca','#accfc4','#e6c97d','#f1ac60'];
    const etiquetas=['<10 km','10 a <25 km','25 a <50 km','50 a <100 km','≥100 km'];
    const intervalos=r=>r&&numeric(r.km100)?[r.km10,r.km25-r.km10,r.km50-r.km25,r.km100-r.km50,100-r.km100]:[];
    const valores=intervalos(a),nacionales=intervalos(pais);
    const grafico=sv('svg',{class:'grafico-svg proximidad-distancias',viewBox:'0 0 220 180',role:'img',
      'aria-label':'Distribución de distancias a la última dispensa'});
    grafico.dataset.tituloExportacion='Distribución de distancias entre residencia y última dispensa de TARV';
    const x=2,w=49,top=4,alto=172;
    let acumulado=0;
    etiquetas.forEach((etiqueta,i)=>{
      const valor=valores[i],altura=numeric(valor)?alto*valor/100:0;
      const y=top+alto-acumulado-altura;
      const color=coloresDist[i];
      if(altura>0){
        const segmento=sv('rect',{x,y,width:w,height:altura,fill:color});
        segmento.append(sv('title',{},etiqueta+' · '+pct(valor)));
        grafico.append(segmento);
        if(altura>=7){
          grafico.append(sv('text',{x:x+w/2,y:y+altura/2,'text-anchor':'middle',
            'dominant-baseline':'middle',fill:'#18284b','font-size':Math.min(10,altura-0.5),'font-weight':700},pct(valor)));
        }
        acumulado+=altura;
      }
      const fila=34+i*28;
      grafico.append(sv('rect',{x:60,y:fila-8,width:8,height:8,fill:color}),
        sv('text',{x:72,y:fila,fill:'#fff','font-size':10},etiqueta));
      if(altura<7)grafico.append(sv('text',{x:177,y:fila,fill:'#fff','font-size':10,
        'text-anchor':'end','font-weight':700},pct(valor)));
      if(!esPais)grafico.append(sv('text',{x:218,y:fila,fill:'#d2d9e8','font-size':10,
        'text-anchor':'end'},pct(nacionales[i])));
    });
    if(!esPais)grafico.append(sv('text',{x:218,y:11,fill:'#d2d9e8','font-size':10,'text-anchor':'end'},'País'));
    if(!valores.length)grafico.append(sv('text',{x:x+w/2,y:90,fill:'#fff','font-size':14,'text-anchor':'middle'},'—'));
    p.append(grafico);
    anotarRecuentosPNG(p,a?.con_km,[],'Personas con distancia estimable');
    indicador('Disponibilidad potencial de entrega de TARV en misma localidad de residencia','disponibilidad');
    const info=el('button','ayuda-indicador','i');
    info.title='Información de los indicadores';info.setAttribute('aria-label',info.title);
    info.type='button';info.onclick=()=>abrirDialogoEditorial('Proximidad territorial a la dispensa de TARV',c=>{
      const cobertura=(n,r)=>r?.total>0?pct(100*r[n]/r.total):'—';
      c.append(el('p',null,'La distribución geográfica y los indicadores de proximidad territorial pueden estar afectados por un sesgo debido a la desactualización de la localidad de residencia registrada de las personas en TARV. Se excluyen las personas cuya última dispensa fue en otra provincia a más de 100 km de la residencia estimada. Se conservan las distancias dentro de la provincia y los casos sin información suficiente para aplicar el filtro.'));
      c.append(el('p',null,'Se agrupa por provincia de residencia. La red activa incluye los establecimientos registrados en la última dispensa de al menos una persona en TARV en todo el país.'));
      c.append(el('p',null,'Concordancia: misma localidad de residencia y última dispensa entre quienes tienen ambas identificadas. Población evaluable: '+cobertura('pares',a)+'.'));
      c.append(el('p',null,'Distancia: línea recta entre la última dispensa y el punto territorial de residencia, incluyendo aproximaciones por departamento, comuna o localidad. Población evaluable: '+cobertura('con_km',a)+'. IIG global para <10 km: '+pct(a?.iig10_inf)+' a '+pct(a?.iig10_sup)+'. No es un intervalo de confianza estadístico.'));
      c.append(el('p',null,'Disponibilidad potencial: al menos un establecimiento activo en la localidad de residencia entre personas con localidad identificada. Población evaluable: '+cobertura('identificadas',a)+'. CABA se considera una localidad única.'));
    });p.parentElement.querySelector(".rotulo").append(info);
  }
  function perfil(host){
    const g=el('div','diseno-perfil');host.append(g);
    const resumen=panel(g,'Personas en TARV','perfil-resumen'),hero=el('div','perfil-total');hero.append(el('strong',null,f(perfilFilas('totales')[0]?.N_TARV)),el('span',null,'personas en TARV'));resumen.append(hero);
    const grupos=[['Varones',['Varón CIS','Varón cis','Varón']],['Mujeres',['Mujer CIS','Mujer cis','Mujer']],['Mujeres trans',['Mujer trans']],['Varones trans',['Varón trans']],['Otros',['Otros','Otro']],['Sin información',['Desconocido','SD']]];
    const cifras=el('div','cifras-genero');grupos.forEach(([nombre,aliases])=>{const r=perfilFilas('genero').find(r=>aliases.includes(r.Genero)),c=el('div');c.append(el('small',null,nombre),el('strong',null,f(r?.Casos)));cifras.append(c)});resumen.append(cifras);
    const porcentaje=r=>numeric(r?.Porcentaje)?f(r.Porcentaje,1)+'%':'—';
    const ceroVisible=porcentaje({Porcentaje:0});
    const datosGenero=perfilFilas('genero').filter(r=>porcentaje(r)!==ceroVisible);
    const composicion=panel(g,'Distribución por género','perfil-genero'),ring=el('div','genero-ring'),lista=el('div','genero-leyenda');
    composicion.append(ring,lista);
    anotarRecuentosPNG(composicion,perfilFilas('totales')[0]?.N_TARV);
    dona(ring,datosGenero,'Genero','Casos','Porcentaje');
    ring.querySelector('.leyenda')?.remove();
    const dibujo=ring.querySelector('svg');dibujo?.querySelectorAll('text').forEach(e=>e.remove());
    const paleta=['#9ed9fa','#f1ac60','#b2a0dd','#75c3ca','#bfdceb','#edf2f8'];
    grupos.forEach(([nombre,aliases],i)=>{
      const r=datosGenero.find(r=>aliases.includes(r.Genero));
      if(!r)return;
      const linea=el('div'),muestra=el('i');
      muestra.style.background=paleta[i];
      linea.append(muestra,el('span',null,nombre),el('span',null,porcentaje(r)));
      lista.append(linea);
    });
    dibujo?.querySelectorAll('circle[data-categoria]').forEach(c=>{
      const categoria=c.dataset.categoria,r=datosGenero.find(r=>r.Genero===categoria);
      const i=grupos.findIndex(([,aliases])=>aliases.includes(categoria));
      if(i>=0)c.setAttribute('stroke',paleta[i]);
      c.querySelector('title').textContent=`${i>=0?grupos[i][0]:categoria}: ${porcentaje(r)}`;
    });
    tablaEditorial(panel(g,'Residencia de las personas en TARV','perfil-localidades'),participacion(perfilFilas('localidades'),'Cantidad'),[['Localidad_residencia','Localidad'],['Cantidad','Personas'],['participacion','%',1,true]],5);
    const nacional=claveResidencia(provincia())==='pais';
    const residencia=panel(g,nacional?'Jurisdicción de residencia y atención':'Jurisdicción de atención de residentes','perfil-residencia');
    residencia.parentElement.dataset.excepcion=nacional?'nacional':'residencia';
    jurisdiccionesPerfil(residencia);
    proximidadPerfil(g);
    const orden=['Mujer CIS','Varón CIS','Mujer trans','Varón trans'],adultos=r=>orden.includes(r.Genero);
    const edad=panel(g,'Mediana de edad según género','perfil-mediana');
    edad.id='grafico-edad-perfil';
    const preparar=id=>perfilFilas(id).filter(adultos).sort((a,b)=>orden.indexOf(a.Genero)-orden.indexOf(b.Genero)).map(r=>({...r,Genero:r.Genero.replace(' CIS','')}));
    const medianas=preparar('mediana'),cajas=preparar('caja_edad');
    const control=el('button','alternar-cajas-edad','Ver otros estadísticos');
    control.type='button';control.setAttribute('aria-controls',edad.id);
    control.disabled=!cajas.length;
    if(control.disabled)control.title='El corte seleccionado no dispone de cuartiles y bigotes.';
    const tituloEdad=edad.parentElement.querySelector('.rotulo');
    edad.parentElement.append(control);
    function dibujarEdad(){
      const activo=verCajasEdad&&cajas.length>0;
      control.setAttribute('aria-pressed',String(activo));
      control.textContent=activo?'Volver a medianas':'Ver otros estadísticos';
      tituloEdad.textContent=activo?'Distribución de edad según género':'Mediana de edad según género';
      edad.replaceChildren();
      const datos=activo?cajas:medianas;
      const recuentos=datos.filter(r=>numeric(r.Mediana_edad)).map(r=>[r.Genero,
        activo?r.N_edad:cajas.find(c=>c.Genero===r.Genero&&c.Mediana_edad===r.Mediana_edad)?.N_edad]);
      anotarRecuentosPNG(edad,sumarRecuentos(recuentos.map(([,n])=>n)),recuentos);
      medianaEditorial(edad,datos,activo);
    }
    control.onclick=()=>{verCajasEdad=!verCajasEdad;dibujarEdad();};
    dibujarEdad();
    const distribucion=panel(g,'Distribución por género y edad','perfil-edad');
    const edades=perfilFilas('edad').filter(adultos).map(r=>({...r,Genero:r.Genero.replace(' CIS','')}));
    alternarUnidad(distribucion,absoluto=>edadEditorial(distribucion,edades,absoluto));
  }
  function tratamiento(host){
    const a=filas('tratamiento')[0]||{},pais=filaPais('tratamiento'),g=el('div','diseno-tratamiento');host.append(g);
    const superior=el('div','tratamiento-superior');g.append(superior);
    tarjetasTotal(superior,[['Personas en TARV',general().N_TARV],['Ya deberían haber retirado nuevamente medicación',a.Porc_caducados,true],['Instituciones que dispensan TARV',general().N_instituciones_disp_TARV]]);
    agregarReferencia(superior.children[1].querySelector('.numero-indicador'),pais?.Porc_caducados);
    [['Esquemas basados en DTG','Prop_DTG_tto','N_DTG_tto','dtg'],['Biterapia','Prop_biterapia','Biterapia','biterapia'],['Primera línea de primera elección','Porc_recomendado','N_recomendado','recomendado']].forEach(([n,p,v,cl])=>medidor(panel(g,n,cl),a[p],a[v],pais?.[p]));
    tablaEditorial(panel(g,'Principales esquemas','esquemas'),filas('esquemas'),[['drogas','Esquema'],['cantidad','Personas'],['cantidad_p','%',1,true]],5);
    tablaEditorial(panel(g,'Personas en TARV por institución','instituciones'),participacion(d.mapa.filter(r=>r.Provincia_atencion===provincia()),'cantidad'),[['nombre_institucion','Institución'],['cantidad','Personas'],['participacion','%',1,true]],5);
    const meses=['1 mes','2 meses','3 meses o más'];
    const camposMeses=['Prop_TARV_1_mes','Prop_TARV_2_mes','Prop_TARV_3_mas'];
    const barrasConReferencia=(titulo,clase,etiquetas,campos,total)=>{
      const datos=etiquetas.map((categoria,i)=>({categoria,valor:a[campos[i]]}));
      const referencias=new Map(etiquetas.map((categoria,i)=>[categoria,pais?.[campos[i]]]));
      barras(anotarRecuentosPNG(panel(g,titulo,clase),total),datos,'categoria','valor',null,{pct:true,referencias});
    };
    barrasConReferencia('Meses de medicación en última entrega','meses',meses,camposMeses,a.N_TARV);
    const drogas=anotarRecuentosPNG(panel(g,'Personas en TARV por fármaco','drogas'),a.N_TARV);
    alternarUnidad(drogas,absoluto=>{
      const datos=['XTC','DTG','DRV800','RAL','EFV','AZT','NVP'].map(k=>({droga:k,valor:a[(absoluto?'N_':'Prop_')+k+'_tto']}));
      barras(drogas,datos,'droga','valor',null,{pct:!absoluto,horizontal:true});
    });
    const lineas=anotarRecuentosPNG(panel(g,'Líneas de tratamiento · 15 años o más','lineas'),
      sumarRecuentos([a.N_tto_1,a.N_tto_2,a.N_tto_3,a.N_tto_NA]));
    alternarUnidad(lineas,absoluto=>{
      const prefijo=absoluto?'N_tto_':'Porc_tto_';
      const datos=[1,2,3].map(k=>({categoria:k+'ª línea',valor:a[prefijo+k],referencia:pais?.[prefijo+k]}));
      const referencias=new Map(datos.map(r=>[r.categoria,r.referencia]));
      barras(lineas,datos,'categoria','valor',null,{pct:!absoluto,referencias});
    });
  }
  let mostrarVariacionTarv=false;
  function variacionTarv(filasAnuales,tipo,anios){
    const valores=new Map(filasAnuales.filter(r=>r.Tipo_de_metrica===tipo).map(r=>[Number(r.Anio),r.Valor]));
    return anios.map(anio=>{
      const actual=valores.get(anio),anterior=valores.get(anio-1);
      return numeric(actual)&&numeric(anterior)&&anterior>0?100*(actual-anterior)/anterior:null;
    });
  }
  function barrasVariacionTarv(grafico,series,anios,ancho,x){
    const valores=series.flatMap(s=>s.valores).filter(numeric);
    if(!valores.length){
      grafico.append(sv("text",{x:48,y:34,fill:"white","font-size":11},"Sin datos disponibles."));
      return;
    }
    const minimo=Math.min(0,...valores),maximo=Math.max(0,...valores);
    const paso=10**Math.floor(Math.log10((maximo-minimo)||1))/2;
    const inferior=Math.floor(minimo/paso)*paso,superior=Math.ceil(maximo/paso)*paso;
    const margen=(superior-inferior||paso)*.2;
    const pasoAnio=(ancho-66)/anios.length;
    const anchoBarra=Math.min(17,pasoAnio*.26);
    const y=v=>7+54*(superior+margen-v)/(superior-inferior+2*margen);
    const porcentaje=v=>(v>0?"+":"")+f(v,1)+"%";
    uniq([inferior,0,superior]).filter(v=>v===0||Math.abs(y(v)-y(0))>=12).forEach(v=>{
      grafico.append(sv("line",{x1:48,x2:ancho-18,y1:y(v),y2:y(v),stroke:v===0?"#b4c6d9":"#ffffff38"}),
        sv("text",{x:43,y:y(v)+3,"text-anchor":"end",fill:"white","font-size":10},porcentaje(v)));
    });
    series.forEach(({etiqueta,valores,color},indice)=>{
      valores.forEach((valor,i)=>{
        if(!numeric(valor))return;
        const separacion=Math.min(40,pasoAnio*.45);
        const centro=x(i)+(indice-(series.length-1)/2)*separacion;
        const barra=sv("rect",{x:centro-anchoBarra/2,y:Math.min(y(0),y(valor)),
          width:anchoBarra,height:Math.max(1,Math.abs(y(valor)-y(0))),fill:color,tabindex:0,
          "aria-label":`${etiqueta}, ${anios[i]} vs. ${anios[i]-1}: ${porcentaje(valor)}`});
        barra.append(sv("title",{},barra.getAttribute("aria-label")));
        grafico.append(barra,sv("text",{class:"evolucion-valor",x:centro,
          y:y(valor)+(valor<0?11:-5),fill:color,"text-anchor":"middle"},porcentaje(valor)));
      });
    });
  }
  function evolucion(host){
    const g=el("div","diseno-evolucion");host.append(g);
    const nombres={N_VIH_seguimiento:"Con alguna prestación en servicios de salud",Dispensa_TARV:"Al menos una dispensa en el año",Personas_en_TARV:"En TARV al 30/6 del año",Anio_1er_TARV:"Primera dispensa ese año"};
    const tipos=["N_VIH_seguimiento","Dispensa_TARV","Personas_en_TARV","Anio_1er_TARV"];
    const anual=filas("anual_tarv").filter(r=>tipos.includes(r.Tipo_de_metrica)).sort((a,b)=>Number(a.Anio)-Number(b.Anio));
    const pais=(t.anual_tarv||[]).filter(r=>ordenJurisdiccion(r.Provincia_atencion)===0);
    const esPais=ordenJurisdiccion(provincia())===0;
    const interiorAnual=panel(g,"Evolución de las personas en TARV por año","evolucion-anual");
    const selector=el("div","evolucion-selector"),contenido=el("div","evolucion-contenido");
    selector.setAttribute("role","group");selector.setAttribute("aria-label","Vista del gráfico anual");
    interiorAnual.append(selector,contenido);
    const botones=["Valores absolutos","Variación interanual"].map((texto,i)=>{
      const boton=el("button",null,texto);boton.type="button";
      boton.onclick=()=>{mostrarVariacionTarv=i===1;configurarAnual();};
      selector.append(boton);return boton;
    });
    function configurarAnual(){
      contenido.querySelector(":scope > .rango-anios")?.remove();
      interiorAnual.parentElement.querySelector(".pie-periodo")?.remove();
      const disponibles=new Set([...anual,...pais].map(r=>Number(r.Anio)));
      const comparables=[...disponibles].filter(a=>disponibles.has(a-1)).sort((a,b)=>a-b);
      const datos=mostrarVariacionTarv?comparables.map(Anio=>({Anio})):anual;
      conRangoAnios(contenido,"tarv-anual",datos,"Anio",dibujarAnual);
    }
    function dibujarAnual(visibles){
      botones.forEach((boton,i)=>boton.setAttribute("aria-pressed",String(mostrarVariacionTarv===(i===1))));
      [...contenido.children].forEach(n=>{if(!n.matches(".rango-anios"))n.remove();});
      contenido.classList.toggle("evolucion-absoluta",!mostrarVariacionTarv);
      if(!mostrarVariacionTarv){
        barras(contenido,visibles.map(r=>({...r,Tipo_de_metrica:nombres[r.Tipo_de_metrica]})),
          "Anio","Valor","Tipo_de_metrica",{linea:true,ordenSeries:tipos.map(tipo=>nombres[tipo]),
            paleta:{barra:i=>tipos[i]==="Anio_1er_TARV"?"#a5d475":colores[i]}});
        return;
      }
      const anios=visibles.map(r=>r.Anio);
      if(!anios.length)return vacio(contenido);
      const territorial=etiquetaJurisdiccion(provincia());
      const ancho=Math.max(260,contenido.clientWidth),alturaFila=83,ejeY=tipos.length*alturaFila+12,alto=ejeY+20;
      const pasoAnio=(ancho-66)/anios.length,x=i=>48+(i+.5)*pasoAnio;
      const titulo="Variación interanual de los indicadores de TARV";
      const grafico=sv("svg",{class:"grafico-svg evolucion-interanual-svg",viewBox:`0 0 ${ancho} ${alto}`,
        height:alto,role:"img","aria-label":titulo,"data-titulo-exportacion":titulo});
      anios.slice(1).forEach((_,i)=>{
        const limite=x(i)+pasoAnio/2;
        grafico.append(sv("line",{x1:limite,x2:limite,y1:2,y2:ejeY-13,stroke:"#bfc7d4",
          "stroke-width":.7,"stroke-opacity":.5}));
      });
      tipos.forEach((tipo,i)=>{
        const bloque=sv("g",{transform:`translate(0 ${i*alturaFila})`,role:"group","aria-label":nombres[tipo]});
        bloque.append(sv("text",{class:"evolucion-rotulo",x:1,y:11,fill:"white","font-size":11,"font-weight":700},nombres[tipo]));
        const barras=sv("g",{transform:"translate(0 13)"});
        bloque.append(barras);grafico.append(bloque);
        const series=[{etiqueta:territorial,valores:variacionTarv(anual,tipo,anios),color:colores[esPais?1:0]}];
        if(!esPais)series.push({etiqueta:"País",valores:variacionTarv(pais,tipo,anios),color:colores[1]});
        barrasVariacionTarv(barras,series,anios,ancho,x);
      });
      anios.forEach((anio,i)=>grafico.append(sv("text",{x:x(i),y:ejeY,"text-anchor":"middle",fill:"white","font-size":13},anio)));
      const indice2024=anios.indexOf(2024);
      if(indice2024>=0){
        grafico.append(sv("text",{x:x(indice2024),y:ejeY+13,"text-anchor":"middle",fill:"#dce6f4","font-size":10},"en relación a 2023"));
      }
      contenido.append(grafico);
      const pie=el("div","evolucion-pie-interanual");
      contenido.append(pie);
      leyenda(pie,esPais?["País"]:[territorial,"País"],esPais?[colores[1]]:colores);
      if(d.corte&&!d.corte.endsWith("-12-31")){
        const [anio,mes,dia]=d.corte.split("-");
        nota(pie,`${anio} al ${dia}/${mes}/${anio}. La comparación usa los totales del tablero para cada año.`);
      }
    }
    const encabezado=el("div","evolucion-encabezado"),resumen=el("section","evolucion-resumen"),indicadores=el("div","evolucion-indicadores");
    resumen.setAttribute("aria-label","Personas en TARV y pérdida de seguimiento");
    resumen.append(indicadores);encabezado.append(host.querySelector(".titulo-pagina"),resumen);host.prepend(encabezado);
    const cad=filas("tratamiento")[0]?.N_TARV_caducado;
    const {N_TARV,perdidos_90_179,perdidos_180_mas}=general();
    const categorias=[
      ["En TARV normal",numeric(cad)&&numeric(N_TARV)?N_TARV-cad:null],
      ["Ya deberían haber vuelto",cad],
      ["3 a 6 meses sin retiro",perdidos_90_179],
      ["180 días o más sin retiro",perdidos_180_mas]
    ];
    const agregarGrupo=(clase,etiqueta,recuentos)=>{
      const grupo=el("div","evolucion-recuentos "+clase),suma=el("span","evolucion-signo-suma","+");
      grupo.setAttribute("role","group");
      grupo.setAttribute("aria-label",etiqueta);
      suma.setAttribute("aria-hidden","true");
      tarjetasTotal(grupo,recuentos);
      grupo.insertBefore(suma,grupo.children[1]);
      indicadores.append(grupo);
      return grupo;
    };
    const grupoTarv=agregarGrupo("evolucion-grupos-tarv","Recuentos de personas en TARV",categorias.slice(0,2));
    const totalTarv=el("div","evolucion-total-tarv");
    tarjetasTotal(totalTarv,[["Total de personas en TARV",N_TARV]]);
    const igual=el("span","evolucion-signo-suma","=");
    igual.setAttribute("aria-hidden","true");
    grupoTarv.prepend(totalTarv,igual);
    const grupoPerdida=agregarGrupo("evolucion-grupos-perdida","Recuentos que se suman para la pérdida de seguimiento",categorias.slice(2));
    const porcentaje=el("small","porcentaje-caducados",f(filas("tratamiento")[0]?.Porc_caducados,1)+"% de las personas en TARV");grupoTarv.lastElementChild.append(porcentaje);
    const perdida=window.porcentajePerdidaSeguimientoSVIH(general());
    const resultado=el("div","evolucion-perdida"),flecha=el("span","evolucion-perdida-flecha","→");
    flecha.setAttribute("aria-hidden","true");
    resultado.append(flecha,el("div","evolucion-perdida-etiqueta","Pérdida de seguimiento último año"),
      el("div","numero-indicador",perdida===null?"—":f(perdida,1)+"%"));
    agregarReferencia(resultado.querySelector(".numero-indicador"),generalPais?window.porcentajePerdidaSeguimientoSVIH(generalPais):null);
    grupoPerdida.append(resultado);
    grupoTarv.append(window.botonAyudaSVIH("recuento_tarv"));
    grupoPerdida.append(window.botonAyudaSVIH("recuento_perdida"));
    configurarAnual();
    flujo(panel(g,"Evolución de las personas en TARV durante el último año","evolucion-flujo"),filas("flujo"));
    tortaCohorte(panel(g,"Situación actual de quienes estaban en TARV hace un año","evolucion-cohorte"),filas("flujo"));
    const inferior=el("div","evolucion-inferior");g.append(inferior);
    const cobertura=filas("tratamiento")[0]||{};
    const panelCobertura=anotarRecuentosPNG(panel(inferior,"Cobertura de medicación TARV · últimos 12 meses","evolucion-cobertura"),cobertura.N_cobertura_tarv);
    panelCobertura.parentElement.querySelector(".rotulo").append(window.botonAyudaSVIH("cobertura_tarv"));
    const categoriasCobertura=[
      ["<50%",cobertura.Cobertura_tarv_menor_50,"#9ed9fa"],
      ["50–<80%",cobertura.Cobertura_tarv_50_79,"#f6a04d"],
      ["80–<95%",cobertura.Cobertura_tarv_80_94,"#b6a4e4"],
      ["≥95%",cobertura.Cobertura_tarv_95_mas,"#86bbc0"]
    ];
    if(categoriasCobertura.every(([,valor])=>numeric(valor))&&cobertura.N_cobertura_tarv>0){
      const W=Math.max(220,panelCobertura.clientWidth-10), H=Math.max(120,panelCobertura.clientHeight-2), superior=5, alto=H-superior-4, x=35, ancho=Math.min(62,W*.28);
      const grafico=sv("svg",{viewBox:`0 0 ${W} ${H}`,class:"grafico-svg cobertura-apilada",role:"img","aria-label":"Columna vertical apilada de cobertura TARV al 100%"});
      let y=superior+alto;
      grafico.append(sv("text",{x:x-5,y:superior+9,"text-anchor":"end",fill:"white","font-size":10},"100%"),
        sv("text",{x:x-5,y:superior+alto,"text-anchor":"end",fill:"white","font-size":10},"0%"));
      categoriasCobertura.forEach(([categoria,valor,color],i)=>{
        const segmento=alto*valor/100;
        y-=segmento;
        const rect=sv("rect",{x,y,width:ancho,height:segmento,fill:color,class:"segmento-cobertura","data-categoria":categoria,"data-valor":valor});
        rect.append(sv("title",{},`${categoria}: ${f(valor,1)}%`));grafico.append(rect);
        const rotulo=f(valor,1)+"%", cabe=segmento>=13;
        if(cabe)grafico.append(sv("text",{x:x+ancho/2,y:y+segmento/2,"dominant-baseline":"central","text-anchor":"middle",fill:"#182842","font-size":12,"font-weight":700},rotulo));
        const lx=x+ancho+14,ly=superior+(i+.5)*alto/4+4;
        grafico.append(sv("rect",{x:lx,y:ly-9,width:10,height:10,fill:color}),
          sv("text",{x:lx+15,y:ly,fill:"white","font-size":11},cabe?categoria:`${categoria} · ${rotulo}`));
      });
      panelCobertura.append(grafico);
    }else vacio(panelCobertura);
    panelCobertura.parentElement.querySelector(".rotulo")?.append(el("small","cobertura-total","N = "+(numeric(cobertura.N_cobertura_tarv)?f(cobertura.N_cobertura_tarv):"—")));
    const mensual=panel(inferior,"Personas en TARV al 30 de junio de cada año","evolucion-mensual");
    const mesesTarv=filas('mensual_tarv').filter(r=>numeric(r.Valor)).sort((a,b)=>a.Fecha.localeCompare(b.Fecha));
    conRangoAnios(mensual,"tarv-mensual",mesesTarv,"Fecha",datosMes=>{
      barras(mensual,datosMes,"Fecha","Valor",null,{linea:true});
      const grafMes=mensual.querySelector('svg');
      if(grafMes&&datosMes.length){
        const junios=datosMes.filter(r=>r.Fecha.slice(5,7)==='06').slice(-5),fechasJunio=new Set(junios.map(r=>r.Fecha)),ultimoJunio=junios.at(-1)?.Fecha;
        const puntos=[...grafMes.querySelectorAll('circle')],{width:W,height:H}=grafMes.viewBox.baseVal;
        grafMes.querySelectorAll('.etiqueta-categoria').forEach(n=>n.remove());
        const fuente=Math.max(10,Math.min(16,(W-78)/Math.max(1,junios.length)/4.5));
        datosMes.forEach((r,i)=>{
          if(!fechasJunio.has(r.Fecha)||!puntos[i])return;
          const x=puntos[i].getAttribute('cx'),anio=r.Fecha.slice(0,4);
          grafMes.append(sv('text',{class:'corte-junio-anio','data-fecha':r.Fecha,x,y:H-9,'text-anchor':'middle',fill:'white','font-size':11},anio),sv('text',{class:'corte-junio-valor','data-fecha':r.Fecha,x,y:H-39,'text-anchor':'middle',fill:r.Fecha===ultimoJunio?'#f6a04d':'white','font-size':fuente},f(r.Valor)));
        });
        grafMes.querySelectorAll('polyline').forEach(p=>p.setAttribute('stroke','#b8d8f6'));
        puntos.forEach((p,i)=>p.setAttribute('fill',i===puntos.length-1?'#f6a04d':'#b8d8f6'));
        puntos.at(-1)?.setAttribute('r',4);
      }
    });
  }
  function laboratorio(host){
    const g=el("div","diseno-laboratorio");host.append(g);const resumen=panel(g,"% de personas en TARV con carga viral indetectable (<50)","laboratorio-viral"),actual=general();
    const supresion=el("div","viral-supresion");
    const suficienteCV=numeric(actual.Prop_con_info_cv)&&actual.Prop_con_info_cv>=50;
    if(suficienteCV){
      supresion.append(el("strong","viral-valor",numeric(actual.Prop_indetectables)?f(actual.Prop_indetectables,1)+"%":"—"));
      if(generalPais?.Prop_con_info_cv>=50)agregarReferencia(supresion,generalPais?.Prop_indetectables);
    }else supresion.append(el("p","sin-informacion-suficiente","Sin información suficiente"));
    resumen.append(supresion);
    if(suficienteCV&&numeric(actual.Prop_indetect_IC95_inf)&&numeric(actual.Prop_indetect_IC95_sup))resumen.append(el("div","viral-ic",`IC 95   ${f(actual.Prop_indetect_IC95_inf,1)}%  ${f(actual.Prop_indetect_IC95_sup,1)}%`));
    const cobertura=el("div","viral-cobertura cobertura-laboratorio"),valorCobertura=el("strong",null,numeric(actual.Prop_con_info_cv)?f(actual.Prop_con_info_cv,1)+"%":"—");valorCobertura.style.color=window.colorInformacionCargaViralSVIH(actual.Prop_con_info_cv);const etiquetaCV=el("span",null,"Disponibilidad de información");etiquetaCV.append(window.botonAyudaSVIH("informacion_cv"));cobertura.append(etiquetaCV,valorCobertura);agregarReferencia(cobertura,generalPais?.Prop_con_info_cv);resumen.parentElement.append(cobertura);
    const cd=panel(g,"Distribución de CD4 en personas en TARV","laboratorio-cd4"),info=el("div","cd4-cobertura cobertura-laboratorio");
    const proporcionCD4=filas("cd4_cobertura")[0]?.Prop_con_info_cd4,valorCD4=el("strong",null,numeric(proporcionCD4)?f(proporcionCD4,1)+"%":"—");
    valorCD4.style.color=window.colorInformacionCargaViralSVIH(proporcionCD4);
    const etiquetaCD4=el("span",null,"Disponibilidad de información");etiquetaCD4.append(window.botonAyudaSVIH("informacion_cd4"));info.append(etiquetaCD4,valorCD4);agregarReferencia(info,filaPais("cd4_cobertura")?.Prop_con_info_cd4);cd.parentElement.append(info);
    const ordenCD4=["500 o más","350 a 499","200 a 349","<200"],dist=filas("cd4_distribucion").slice().sort((a,b)=>ordenCD4.indexOf(a.intervalo_cd4)-ordenCD4.indexOf(b.intervalo_cd4));if(!(numeric(proporcionCD4)&&proporcionCD4>=50))cd.append(el("p","sin-informacion-suficiente","Sin información suficiente"));else if(!dist.length)vacio(cd);else{const bar=el("div","cd4-barra");dist.forEach((r,i)=>{const seg=el("span",r.intervalo_cd4==="<200"?"cd4-menor-200":null,f(r.porcentaje,1)+"%");seg.style.width=(numeric(r.porcentaje)?r.porcentaje:0)+"%";seg.style.background=colores[i%7];seg.title=r.intervalo_cd4+": "+f(r.n_personas)+" personas";bar.append(seg)});cd.append(bar);leyenda(cd,dist.map(r=>r.intervalo_cd4));
      const cd4Pais=t.cd4_distribucion?.find(r=>ordenJurisdiccion(r.Provincia_atencion)===0&&r.intervalo_cd4==="<200");
      agregarReferencia(cd.querySelector(".leyenda"),cd4Pais?.porcentaje,"CD4 <200 nacional");
    }
    serieMixta(panel(g,"Estudios de carga viral por año","laboratorio-estudios-cv"),filas("cv"),"CV","CV_p","Promedio_CV");
    serieMixta(panel(g,"Estudios de CD4 por año","laboratorio-estudios-cd4"),filas("cd4"),"CD4","CD4_p","Promedio_CD4");
    const avisos=el('div','notas-laboratorio');avisos.append(el('p',null,document.querySelector('.aviso-origen').textContent),el('p',null,'(*) Los números bajos en algunas jurisdicciones indican que en las mismas no se están cargando los datos en el sistema.'));host.append(avisos);
  }
  function profilaxis(host,tipo){
    const prep=tipo==="prep",g=el("div","diseno-profilaxis "+(prep?"es-prep":"es-pep"));host.append(g);
    if(prep){const r=filas("prep")[0]||{},c=panel(g,"Personas en PrEP","profilaxis-resumen");const tarjetas=[["N° de personas en PrEP",r.N_prep]];if(provincia()!=="País")tarjetas.push(["% por provincia donde retira",r.Porc_prep,true]);tarjetasTotal(c,tarjetas);}
    const anual=prep?filas("anual_prep").filter(r=>r.etiqueta===(provincia()==="País"?"País":"TOTAL PROVINCIA")).sort((a,b)=>b.anio-a.anio||(a.indicador==="Inicios"?-1:1)).map(r=>({...r,indicador:r.indicador==="Inicios"?"Personas con primer retiro ese año":"Personas con al menos un retiro en el año"})):filas("anual_pep");
    barrasPorAnio(panel(g,prep?"Evolución personas en PrEP":"PeP por año","profilaxis-anual"),tipo+"-anual",anual,prep?"anio":"Anio",prep?"valor":"Valor",prep?"indicador":"Indicador",{horizontal:prep});
    const inst=filas("mapa_"+tipo),nombre=prep?"nombre_institucion":"Institucion",cant=prep?"cantidad":"Cantidad";
    tablaEditorial(panel(g,prep?"Personas en PrEP por institución":"Instituciones que dispensaron PeP los últimos 12 meses","profilaxis-instituciones"),participacion(inst,cant),[[nombre,"Institución"],[cant,"N"],["participacion","%",1,true]],6);
    mapa(panel(g,prep?"Localización de instituciones que distribuyen PrEP":"Instituciones que dispensaron PeP los últimos 12 meses","profilaxis-mapa"),inst,nombre,cant);
    const mes=prep?"Fecha":"periodo",valor=prep?"Valor":"valor";
    const serie=filas("mensual_"+tipo).sort((a,b)=>String(a[mes]).localeCompare(String(b[mes])));
    const mensual=panel(g,prep?"Evolución de personas en PrEP por mes y año":"Evolución de las personas en PeP por mes","profilaxis-mensual");
    conRangoAnios(mensual,tipo+"-mensual",serie,mes,filasMes=>{
      const ultimo=filasMes.filter(r=>numeric(r[valor])).at(-1);
      delete mensual.parentElement.dataset.recuentosPng;
      if(ultimo)anotarRecuentosPNG(mensual,ultimo[valor],[],`Personas en el último mes (${ultimo[mes]})`);
      barras(mensual,filasMes,mes,valor,null,{linea:prep,conBarras:prep});
      if(!prep&&ultimo){
        const ultimaBarra=[...mensual.querySelectorAll("rect.barra-dato")].at(-1);
        if(ultimaBarra)ultimaBarra.dataset.rotuloPng=`N = ${f(ultimo[valor])}`;
      }
    });
    const grupo=prep?"género":"Genero",casos=prep?"casos":"Personas",pct=prep?"porcentaje":"Porcentaje";
    const porGenero=filas("genero_"+tipo);
    dona(anotarRecuentosPNG(panel(g,"Distribución por género","profilaxis-genero"),sumarRecuentos(porGenero.map(r=>r[casos]))),
      porGenero,grupo,casos,pct);
    const orden=prep?["Varón trans","Varón CIS","Mujer trans","Mujer CIS"]:["Varón CIS","Mujer CIS","Mujer trans","Varón trans"];
    const porEdad=filas("edad_"+tipo).filter(r=>orden.includes(r[grupo])&&numeric(r[pct])&&r[pct]>=0)
      .sort((a,b)=>orden.indexOf(a[grupo])-orden.indexOf(b[grupo]));
    const recuentos=orden.map(g=>{
      const valores=porEdad.filter(r=>r[grupo]===g).map(r=>r[casos]);
      return [g.replace(" CIS",""),valores.length?sumarRecuentos(valores):0];
    });
    apiladas(anotarRecuentosPNG(panel(g,"Distribución por género y edad","profilaxis-edad"),
      sumarRecuentos(recuentos.map(([,n])=>n)),recuentos),porEdad,grupo,prep?"grupo_edad":"Grupo_edad",pct);
  }
  function opcionesBrecha(alCambiar){
    const label=el("label","selector-brecha", "Vista");
    const select=el("select");
    for(const [valor, texto] of [["valor","Valor observado"],["brecha","Brecha con País"]]){
      const opcion=el("option",null,texto);
      opcion.value=valor;
      select.append(opcion);
    }
    select.onchange=()=>alCambiar(select.value==="brecha");
    label.append(select);
    return {label, select};
  }

  function colorBrecha(valor,limite){
    const medio=[143,153,166], extremo=valor<0?[222,99,24]:[38,138,229];
    const peso=Math.min(1,Math.abs(valor)/limite);
    return `rgb(${medio.map((tono,i)=>Math.round(tono+(extremo[i]-tono)*peso)).join(",")})`;
  }

  function escalaBrecha(valores,unidad){
    const limite=Math.max(...valores.filter(numeric).map(Math.abs),0)||1;
    return {limite,unidad,formato:v=>numeric(v)?`${v>0?"+":""}${f(v,2)} ${unidad}`:"—"};
  }

  function detalleBrecha(nombre,valor,pais,diferencia,formato,observado,cobertura){
    const partes=[nombre,`Jurisdicción: ${observado(valor)}`,`País: ${observado(pais)}`,`Brecha: ${formato(diferencia)}`];
    if(numeric(cobertura))partes.push(`Cobertura provincial: ${f(cobertura,1)}%`);
    return partes.join(" · ");
  }

  function referenciasHistoricas(filas,indicador,periodos,usandoTotal){
    const campo=window.campoCoberturaSVIH(indicador);
    const claveCobertura=r=>JSON.stringify([r.Provincia_atencion,r.Periodo]);
    const coberturas=new Map(filas.filter(r=>r.Indicador===campo).map(r=>[claveCobertura(r),r.Valor]));
    if(usandoTotal&&campo==="Prop_con_info_cv"){
      for(const r of d.general)coberturas.set(claveCobertura({...r,Periodo:d.corte}),r.Prop_con_info_cv);
    }
    const cobertura=r=>coberturas.get(claveCobertura(r));
    const referencias=filas.filter(r=>r.Indicador===indicador&&periodos.includes(r.Periodo)
      &&ordenJurisdiccion(r.Provincia_atencion)===0&&numeric(r.Valor)
      &&(!campo||cobertura(r)>=50));
    return {referencias,cobertura};
  }

  function calcularBrechasHistoricas(seleccion,indicador,referencias,cobertura,formato){
    const clave=r=>JSON.stringify([r.Periodo,r.Genero??null]);
    const nacional=new Map(referencias.map(r=>[clave(r),r.Valor]));
    const campo=window.campoCoberturaSVIH(indicador);
    const filasBrecha=seleccion.filter(r=>ordenJurisdiccion(r.Provincia_atencion)!==0).map(r=>{
      const pais=nacional.get(clave(r)),coberturaProvincial=cobertura(r);
      const suficiente=!campo||coberturaProvincial>=50;
      const valor=suficiente&&numeric(r.Valor)&&numeric(pais)?r.Valor-pais:null;
      return {...r,Valor:valor,observado:r.Valor,pais,cobertura:coberturaProvincial,sinBrecha:!numeric(valor)};
    });
    const unidad=window.esPorcentajeIndicadorSVIH(indicador,window.SVIH_ETIQUETAS_INDICADORES[indicador])
      ?"pp":indicador==="Mediana_edad_tarv"?"años":"estudios/persona";
    const brecha=escalaBrecha(filasBrecha.map(r=>r.Valor),unidad);
    for(const r of filasBrecha){
      const nombre=[etiquetaJurisdiccion(r.Provincia_atencion),r.Genero,r.periodo_visible].filter(Boolean).join(" · ");
      r.detalleBrecha=detalleBrecha(nombre,r.observado,r.pais,r.Valor,brecha.formato,formato,r.cobertura);
    }
    return {filasBrecha,brecha};
  }

  function filasHistoricas(){
    const indicadorPerdida="Prop_perdida_seguimiento";
    const tieneCorte=typeof d.corte==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d.corte);
    const filasCorte=tieneCorte?d.general.map(r=>({
      Provincia_atencion:r.Provincia_atencion, Indicador:indicadorPerdida, Periodo:d.corte,
      Valor:window.porcentajePerdidaSeguimientoSVIH(r)
    })).filter(r=>numeric(r.Valor)):[];
    if(tieneCorte)for(const r of t.tarv_comparacion||[])for(const id of window.SVIH_INDICADORES_TARV){
      const fila={Provincia_atencion:r.Provincia_atencion,Indicador:id,Periodo:d.corte};
      const valores=window.esIndicadorGeneroSVIH(id)?window.valoresGeneroSVIH(r,id):[{valor:r[id]}];
      for(const v of valores)if(numeric(v.valor))filasCorte.push({...fila,Genero:v.genero,Valor:v.valor});
    }
    if(tieneCorte)for(const r of d.general.filter(r=>numeric(r.Variación_TARV))){
      filasCorte.push({Provincia_atencion:r.Provincia_atencion, Indicador:"Variación_TARV",
        Periodo:d.corte, Valor:r.Variación_TARV});
    }
    for(const r of t.proximidad_historico||[])filasCorte.push({...r,Provincia_atencion:r.Provincia_residencia});
    const claveFila=r=>JSON.stringify([r.Provincia_atencion,r.Indicador,r.Periodo,r.Genero??null]);
    const clavesCorte=new Set(filasCorte.map(claveFila));
    const anteriores=(t.historico||[]).filter(r=>!clavesCorte.has(claveFila(r)));
    const fuentes=[...anteriores,...filasCorte];
    const claveCorte=(r,id)=>JSON.stringify([r.Provincia_atencion,r.Periodo,id]);
    const coberturas=new Map(fuentes.filter(r=>["Prop_con_info_cv","Prop_con_info_cd4"].includes(r.Indicador)).map(r=>[claveCorte(r,r.Indicador),r.Valor]));
    for(const r of d.general)coberturas.set(claveCorte({...r,Periodo:d.corte},"Prop_con_info_cv"),r.Prop_con_info_cv);
    return fuentes.filter(r=>!desconocida(r.Provincia_atencion)&&!epidemiologicos.has(r.Indicador)).map(r=>{
      const campo=window.campoCoberturaSVIH(r.Indicador);
      return campo&&window.coberturaInsuficienteSVIH({[campo]:coberturas.get(claveCorte(r,campo))},r.Indicador)
        ?{...r,Valor:null,insuficiente:true}:r;
    });
  }
  const indicadoresHistoricos = rows => uniq(rows.map(r => r.Indicador))
    .filter(id => Object.hasOwn(window.SVIH_ETIQUETAS_INDICADORES, id));
  function historico(host){
    const rows=filasHistoricas(),controles=el("div","controles-historicos con-orden");
    host.append(controles);
    const etiquetas=window.SVIH_ETIQUETAS_INDICADORES,inds=indicadoresHistoricos(rows);
    if(!inds.length){vacio(host);return;}
    if(!inds.includes(histIndicador))histIndicador=inds.includes("N_TARV")?"N_TARV":inds[0];
    const proximidad=Object.hasOwn(window.SVIH_INDICADORES_PROXIMIDAD,histIndicador);
    const disponibles=proximidad?rows.filter(r=>r.Indicador===histIndicador):rows;
    const periodos=uniq(disponibles.map(r=>r.Periodo)).sort().reverse();
    if(!histPeriodos)histPeriodos=periodos.slice(0,1);
    else histPeriodos=histPeriodos.filter(v=>periodos.includes(v));
    const jurisdicciones=uniq(disponibles.map(r=>r.Provincia_atencion)).sort(compararJurisdicciones);
    if(histJurisdicciones===null)histJurisdicciones=jurisdicciones.includes("País")?["País"]:jurisdicciones.slice(0,1);else histJurisdicciones=histJurisdicciones.filter(v=>jurisdicciones.includes(v));
    const jurisd=el('details','selector-jurisdicciones'),resumenJurisd=el('summary'),opcionesJurisd=el('div','opciones-periodos');jurisd.append(resumenJurisd,opcionesJurisd);controles.append(jurisd);
    configurarSelectorMultiple(jurisd);
    const resumenSeleccion=()=>{resumenJurisd.textContent=histJurisdicciones.length===jurisdicciones.length?'Jurisdicciones: todas ▾':histJurisdicciones.length===1?etiquetaJurisdiccion(histJurisdicciones[0])+' ▾':`Jurisdicciones (${histJurisdicciones.length}) ▾`;};resumenSeleccion();
    const todasLabel=el('label'),todas=el('input');todas.type='checkbox';todas.checked=histJurisdicciones.length===jurisdicciones.length;todasLabel.append(todas,document.createTextNode('Todos'));opcionesJurisd.append(todasLabel);
    jurisdicciones.forEach(v=>{const l=el('label'),c=el('input');c.type='checkbox';c.value=v;c.checked=histJurisdicciones.includes(v);c.dataset.jurisdiccion=v;l.append(c,document.createTextNode(etiquetaJurisdiccion(v)));opcionesJurisd.append(l);c.onchange=()=>{histJurisdicciones=[...opcionesJurisd.querySelectorAll('[data-jurisdiccion]:checked')].map(x=>x.value);todas.checked=histJurisdicciones.length===jurisdicciones.length;todas.indeterminate=histJurisdicciones.length>0&&!todas.checked;resumenSeleccion();dibujar()};});
    todas.indeterminate=histJurisdicciones.length>0&&!todas.checked;todas.onchange=()=>{histJurisdicciones=todas.checked?jurisdicciones.slice():[];opcionesJurisd.querySelectorAll('[data-jurisdiccion]').forEach(c=>c.checked=todas.checked);resumenSeleccion();dibujar()};
    controles.append(selectorIndicador(inds,etiquetas,histIndicador,id=>{const nuevo=Object.hasOwn(window.SVIH_INDICADORES_PROXIMIDAD,id);histIndicador=id;if(proximidad||nuevo){histPeriodos=null;mostrar();}else dibujar();}));
    const periodLabel=el("div","selector-periodos"),multi=el("details"),summary=el("summary"),opciones=el("div","opciones-periodos");multi.append(summary,opciones);periodLabel.append(multi);controles.append(periodLabel);
    configurarSelectorMultiple(multi);
    const actualizarResumen=()=>{summary.textContent=histPeriodos.length===1?"Período: "+new Date(histPeriodos[0]+"T12:00:00").toLocaleDateString("es-AR",{day:"2-digit",month:"short",year:"numeric"})+" ▾":`Período (${histPeriodos.length}) ▾`;};actualizarResumen();
    periodos.forEach(v=>{const l=el("label"),c=el("input");c.type="checkbox";c.value=v;c.checked=histPeriodos.includes(v);l.append(c,document.createTextNode(new Date(v+"T12:00:00").toLocaleDateString("es-AR",{day:"2-digit",month:"short",year:"numeric"})));opciones.append(l);c.onchange=()=>{histPeriodos=[...opciones.querySelectorAll("input:checked")].map(i=>i.value);actualizarResumen();dibujar()};});
    const ordenHost=el('div','orden-historico'),ordenAyuda=el('small',null,'Ordenar barras'),ordenBoton=el('button','boton-orden-historico');ordenBoton.type='button';ordenHost.append(ordenAyuda,ordenBoton);controles.append(ordenHost);
    const graf=panel(host,"Evolución de indicadores por período","historico-grafico"),estadisticas=el("div","resumen-historico");
    const definicion=el("section","definicion-indicador definicion-indicador-al-pie");
    definicion.setAttribute("aria-label","Definición del indicador seleccionado");
    host.append(estadisticas,definicion);
    const vistaBrecha=opcionesBrecha(valor=>{historicoBrecha=valor;dibujar();});
    controlesComparacion.append(vistaBrecha.label);
    const dibujar=()=>{
      window.mostrarDefinicionIndicadorSVIH(definicion,histIndicador);
      const usandoTotal=usaTotal(histIndicador);
      const filasFiltradas=usandoTotal?rows:filasDemograficas()
        .map(r=>({...r,sinPersonas:r.Sin_personas===true,
          insuficiente:Boolean(window.campoCoberturaSVIH(r.Indicador)&&r.Insuficiente===true)}));
      const porGenero=window.esIndicadorGeneroSVIH(histIndicador);
      const admiteBrecha=window.admiteBrechaSVIH(histIndicador);
      const {referencias,cobertura}=referenciasHistoricas(filasFiltradas,histIndicador,histPeriodos,usandoTotal);
      const vistaDisponible=admiteBrecha&&referencias.length>0;
      const mostrarBrecha=vistaDisponible&&historicoBrecha;
      vistaBrecha.select.value=mostrarBrecha?"brecha":"valor";
      vistaBrecha.label.hidden=!vistaDisponible;
      ordenHost.hidden=false;
      ordenBoton.hidden=porGenero;
      ordenAyuda.hidden=ordenBoton.hidden;
      graf.replaceChildren();
      if(admiteBrecha&&histPeriodos.length&&!vistaDisponible){
        nota(graf,"Sin brecha con País. Los períodos seleccionados no tienen una referencia nacional válida.");
      }
      estadisticas.replaceChildren();
      estadisticas.hidden=true;
      const pct=window.esPorcentajeIndicadorSVIH(histIndicador,etiquetas[histIndicador]);
      const fechaVisible=corte=>new Date(corte+"T12:00:00").toLocaleDateString("es-AR",
        {day:"2-digit",month:"short",year:"numeric"});
      const formato=v=>numeric(v)?f(v,pct||porGenero||window.esPromedioLaboratorioSVIH(histIndicador)?1:0)
        +(pct?"%":histIndicador==="Mediana_edad_tarv"?" años":""):"—";
      let a=filasFiltradas.filter(r=>r.Indicador===histIndicador&&histPeriodos.includes(r.Periodo)
        &&histJurisdicciones.includes(r.Provincia_atencion))
        .map(r=>({...r,periodo_visible:fechaVisible(r.Periodo),
          serie:porGenero&&histPeriodos.length>1?r.Genero+" · "+fechaVisible(r.Periodo):r.Genero}));
      let brecha=null;
      if(mostrarBrecha){
        const calculo=calcularBrechasHistoricas(a,histIndicador,referencias,cobertura,formato);
        a=calculo.filasBrecha;
        brecha=calculo.brecha;
        if(!a.length){nota(graf,"Seleccioná al menos una jurisdicción con datos para el período.");return;}
      }
      if(!mostrarBrecha&&!usandoTotal&&!a.some(r=>numeric(r.Valor)||r.insuficiente||r.sinPersonas)){
        vacio(graf);
        return;
      }
      // Comparar jurisdicciones por el último corte seleccionado evita sumar
      // períodos o separar sus barras. NA al final; empates por nombre visible.
      const periodoOrden=histPeriodos.slice().sort().at(-1),valoresOrden=new Map(a.filter(r=>r.Periodo===periodoOrden&&numeric(r.Valor)).map(r=>[r.Provincia_atencion,r.Valor]));
      const alfabetico=(x,y)=>etiquetaJurisdiccion(x).localeCompare(etiquetaJurisdiccion(y),'es');
      a.sort((x,y)=>{
        if(histOrden==='valor'&&!porGenero){
          const vx=valoresOrden.get(x.Provincia_atencion),vy=valoresOrden.get(y.Provincia_atencion);
          if(numeric(vx)!==numeric(vy))return numeric(vx)?-1:1;
          if(numeric(vx)&&vx!==vy)return mostrarBrecha?Math.abs(vy)-Math.abs(vx):vy-vx;
        }
        return alfabetico(x.Provincia_atencion,y.Provincia_atencion)||y.Periodo.localeCompare(x.Periodo);
      });
      ordenBoton.textContent=histOrden==='valor'?(mostrarBrecha?'↓ Brecha absoluta':'↓ Valor'):'A–Z Jurisdicción';ordenBoton.setAttribute('aria-pressed',String(histOrden==='valor'));
      ordenBoton.title=histOrden==='valor'?(mostrarBrecha?'Mayor a menor diferencia absoluta con País en el último período seleccionado.':'Mayor a menor valor en el último período seleccionado.'):'Orden alfabético por jurisdicción.';
      ordenAyuda.textContent=histOrden==='valor'&&periodoOrden?'Valor al '+new Date(periodoOrden+'T12:00:00').toLocaleDateString('es-AR'):'Ordenar barras';
      const ordenSeries=porGenero?window.SVIH_GENEROS_TARV.flatMap(g=>histPeriodos.length>1
        ?histPeriodos.slice().sort().reverse().map(corte=>g[1]+" · "+fechaVisible(corte)):[g[1]]):null;
      const lineasPais=(mostrarBrecha||!admiteBrecha?[]:referencias).map((r,i)=>({
        nombre:["País",r.Genero,histPeriodos.length>1?fechaVisible(r.Periodo):null].filter(Boolean).join(" · "),
        valor:r.Valor,color:["#ffdc83","#8ad9fc","#ffc5ea","#a2e7c0"][i%4]
      }));
      barras(graf,a,"Provincia_atencion","Valor",porGenero?"serie":"periodo_visible",{
        ordenSeries,paleta:paletaDemografica(usandoTotal),formato:brecha?.formato||formato,brecha,lineasPais,
        tituloVista:mostrarBrecha?"Brecha con País · Valor provincial menos valor nacional"
          :lineasPais.length===1?`Valor observado · País: ${formato(lineasPais[0].valor)}`:"Valor observado"});
      const grafico=graf.querySelector(".grafico-svg");
      if(grafico){
        grafico.dataset.tituloExportacion=(mostrarBrecha?"Brecha con País · ":"")+etiquetas[histIndicador]+" por jurisdicción y período";
        grafico.dataset.ambitoExportacion="";
      }
      if(mostrarBrecha)return;
      const cantidadBarras=graf.querySelectorAll('.barra-dato').length;
      estadisticas.hidden=false;
      estadisticas.classList.remove("resumen-generos");
      if(porGenero){
        resumenPorGenero(estadisticas,a.map(r=>({genero:r.Genero,valor:r.Valor})),
          v=>f(v,1)+(pct?"%":" años"));
        return;
      }
      estadisticas.hidden=cantidadBarras===1;
      if(estadisticas.hidden)return;
      const hayBarras=cantidadBarras>0,periodosVisibles=uniq(histPeriodos).sort().reverse();
      estadisticas.classList.toggle('varios-periodos',periodosVisibles.length>1);
      for(const periodo of periodosVisibles){
        const grupo=el('section','resumen-periodo');grupo.dataset.periodo=periodo;grupo.append(el('h3',null,new Date(periodo+'T12:00:00').toLocaleDateString('es-AR',{day:'2-digit',month:'short',year:'numeric'})));estadisticas.append(grupo);
        const visibles=hayBarras?a.filter(r=>r.Periodo===periodo&&numeric(r.Valor)):[],valores=visibles.map(r=>r.Valor).sort((a,b)=>a-b),n=valores.length;
        const resumen={Mediana:n?(n%2?valores[(n-1)/2]:valores[n/2-1]/2+valores[n/2]/2):null,'Máximo':n?valores[n-1]:null,'Mínimo':n?valores[0]:null};
        for(const [nombre,v]of Object.entries(resumen)){
          const c=el('div','estadistica-periodo'),valor=el('strong',null,n?f(v,pct||!Number.isInteger(v)?1:0)+(pct?'%':''):'—');valor.dataset.valor=n?v:'';c.dataset.estadistica=nombre;c.append(el('span',null,nombre),valor);
          if(n&&nombre!=='Mediana'){const nombres=uniq(visibles.filter(r=>r.Valor===v).map(r=>r.Provincia_atencion)).sort(compararJurisdicciones).map(etiquetaJurisdiccion);c.append(el('small','jurisdiccion-extremo',nombres.join(' · ')));}
          grupo.append(c);
        }
      }
      if(!periodosVisibles.length)estadisticas.append(el('p','sin-datos','Sin períodos seleccionados.'));
    };
    ordenBoton.onclick=()=>{histOrden=histOrden==='valor'?'alfabetico':'valor';dibujar()};
    dibujar();
  }

  const indicadoresMapeo = () => window.SVIH_COMPARATIVO.filter(cfg => !epidemiologicos.has(cfg.id));

  function definicionesNacionales(){
    const porSolapa = {
      general: [...window.SVIH_INDICADORES_PRINCIPALES, "Prop_con_info_cv", "mapa_tarv"],
      perfil: ["N_TARV", "perfil_genero", "residencia", "cruce_residencia", "Mediana_edad_tarv", "perfil_edad_genero", ...Object.keys(window.SVIH_INDICADORES_PROXIMIDAD)],
      tratamiento: ["N_TARV", "Porc_caducados", "N_instituciones_disp_TARV", "N_DTG_tto", "Prop_DTG_tto", "Biterapia", "Prop_biterapia",
        "N_recomendado", "Porc_recomendado", "esquemas", "tarv_institucion", "meses_dispensa", "farmacos", "lineas"],
      evolucion: ["N_TARV", "N_TARV_vigente", "N_TARV_caducado", "Porc_caducados", "perdidos_90_179", "perdidos_180_mas",
        "Prop_perdida_seguimiento", "N_VIH_seguimiento", "Dispensa_TARV", "Personas_en_TARV", "Anio_1er_TARV",
        "tarv_interanual", "flujo", "cohorte", "cobertura_tarv"],
      laboratorio: ["Prop_indetectables", "Prop_con_info_cv", "distribucion_cd4", "Prop_con_info_cd4", "estudios_cv", "estudios_cd4"],
      prep: ["N_prep", "Porc_prep", "PrEP_inicios", "PrEP_retiros", "prep_institucion", "prep_mensual", "PrEP_genero", "PrEP_genero_edad"],
      pep: ["pep_episodios", "pep_personas", "pep_institucion", "pep_mensual", "pep_genero", "pep_genero_edad"],
      comparativo: indicadoresMapeo().map(cfg => cfg.id),
      historico: indicadoresHistoricos(filasHistoricas())
    };
    return window.listadoDefinicionesSVIH("nacional", paginas.map(([id, titulo]) => [titulo, porSolapa[id] || []]));
  }

  function comparativo(host){
    const agregados=new Map((t.tarv_comparacion||[]).map(r=>[normalizarJurisdiccion(etiquetaJurisdiccion(r.Provincia_atencion)),r]));
    const perdidas=new Map(d.general.map(r=>[
      normalizarJurisdiccion(etiquetaJurisdiccion(r.Provincia_atencion)),
      window.porcentajePerdidaSeguimientoSVIH(r)
    ]));
    const coberturaCV=new Map(d.general.map(r=>[normalizarJurisdiccion(etiquetaJurisdiccion(r.Provincia_atencion)),r.Prop_con_info_cv]));
    const datos=(t.comparativo||[]).map(r=>({...agregados.get(normalizarJurisdiccion(etiquetaJurisdiccion(r.Provincia_atencion))),...r,
      Prop_con_info_cv:coberturaCV.get(normalizarJurisdiccion(etiquetaJurisdiccion(r.Provincia_atencion))),
      Prop_perdida_seguimiento:perdidas.get(normalizarJurisdiccion(etiquetaJurisdiccion(r.Provincia_atencion)))??null
    }));
    const g=el("div","comparativo-grid"),selector=el("div","selector-comparativo"),encabezado=el("div","encabezado-selector","Indicador (1)"),buscar=el("input","buscar-indicador"),lista=el("div","lista-indicadores"),vista=el("div","comparativo-vista"),titulo=el("h3","titulo-comparativo"),cuerpo=el("div","comparativo-cuerpo"),mapaHost=el("div","comparativo-mapa"),barHost=el("div","comparativo-barras");buscar.type="search";buscar.placeholder="Escribí el término de búsqueda";buscar.setAttribute("aria-label","Buscar indicador provincial");selector.append(encabezado,buscar,lista);cuerpo.append(mapaHost,barHost);vista.append(titulo,cuerpo);g.append(selector,vista);host.append(g);
    const cabecera=el('div','cabecera-comparativo'),ordenHost=el('div','orden-historico'),ordenBoton=el('button','boton-orden-historico');ordenBoton.type='button';ordenHost.append(el('small',null,'Ordenar barras'),ordenBoton);vista.insertBefore(cabecera,titulo);cabecera.append(titulo,ordenHost);
    const definicion=el("section","definicion-indicador definicion-indicador-en-recuadro");
    definicion.setAttribute("aria-label","Definición del indicador seleccionado");
    definicion.tabIndex=0;
    g.append(definicion);
    let indicadorMapa=null;
    const vistaBrecha=opcionesBrecha(valor=>{comparativoBrecha=valor;dibujar();});
    controlesComparacion.append(vistaBrecha.label);
    const configs=indicadoresMapeo();
    const detalle=new Map();
    for(const fila of sinFiltroDemografico()?[]:filasDemograficas()){
      if(fila.Periodo!==d.corte) continue;
      const tipo=detalle.get(fila.Indicador)||new Map();
      tipo.set(normalizarJurisdiccion(etiquetaJurisdiccion(fila.Provincia_atencion)),fila);
      detalle.set(fila.Indicador,tipo);
    }
    function dibujar(){
      const cfg=configs.find(x=>x.id===indicadorComparativo);
      const usandoTotal=usaTotal(cfg.id,cfg.campo);
      const paleta=paletaDemografica(usandoTotal);
      const formato=v=>numeric(v)?f(v,cfg.tipo==="numero"?0:1)+(cfg.tipo==="porcentaje"?"%":cfg.tipo==="edad"?" años":""):"—";
      titulo.textContent=cfg.titulo;
      const valores=detalle.get(cfg.campo);
      const filaDetalle=r=>valores?.get(normalizarJurisdiccion(etiquetaJurisdiccion(r?.Provincia_atencion)));
      const valor=r=>{
        if(usandoTotal)return window.valorComparativoSVIH(r,cfg);
        return filaDetalle(r)?.Valor??null;
      };
      const insuficiente=r=>usandoTotal?window.coberturaInsuficienteSVIH(r,cfg.id):
        Boolean(window.campoCoberturaSVIH(cfg.id)&&filaDetalle(r)?.Insuficiente===true);
      const campoProximidad=window.SVIH_INDICADORES_PROXIMIDAD[cfg.id];
      const fuente=campoProximidad?(t.proximidad||[]).map(r=>({Provincia_atencion:r.Provincia_residencia,[cfg.campo]:r[campoProximidad]})):datos;
      let rows=fuente.filter(r=>r.Provincia_atencion!=="País"&&!desconocida(r.Provincia_atencion))
        .map(r=>({...r,sinPersonas:!usandoTotal&&filaDetalle(r)?.Sin_personas===true,
          insuficiente:insuficiente(r),valor:insuficiente(r)?null:valor(r)}));
      const pais=fuente.find(r=>r.Provincia_atencion==="País");
      const admiteBrecha=window.admiteBrechaSVIH(cfg.id);
      const campoCobertura=window.campoCoberturaSVIH(cfg.id);
      const cobertura=r=>usandoTotal?r?.[campoCobertura]:detalle.get(campoCobertura)
        ?.get(normalizarJurisdiccion(etiquetaJurisdiccion(r?.Provincia_atencion)))?.Valor;
      const nacional=insuficiente(pais)?null:valor(pais);
      const coberturaNacional=cobertura(pais);
      const referenciaValida=numeric(nacional)&&(!campoCobertura||coberturaNacional>=50);
      const vistaDisponible=admiteBrecha&&referenciaValida;
      const dibujarBrecha=vistaDisponible&&comparativoBrecha;
      const sinReferencia=admiteBrecha&&!referenciaValida;
      vistaBrecha.select.value=dibujarBrecha?"brecha":"valor";
      vistaBrecha.label.hidden=!vistaDisponible;
      let brecha=null;
      if(dibujarBrecha){
        const unidad=cfg.tipo==="porcentaje"?"pp":cfg.tipo==="edad"?"años":"estudios/persona";
        rows=rows.map(r=>{
          const suficiente=!campoCobertura||cobertura(r)>=50;
          const diferencia=suficiente&&numeric(r.valor)&&numeric(nacional)?r.valor-nacional:null;
          return {...r, observado:r.valor, valor:diferencia,insuficiente:r.insuficiente||!suficiente};
        });
        brecha=escalaBrecha(rows.map(r=>r.valor),unidad);
        for(const r of rows)r.detalleBrecha=detalleBrecha(etiquetaJurisdiccion(r.Provincia_atencion),
          r.observado,nacional,r.valor,brecha.formato,formato,cobertura(r));
        titulo.textContent=cfg.titulo+" · Brecha con País";
      }
      if(sinReferencia)titulo.textContent=cfg.titulo+" · Valor observado";
      const formatoGrafico=brecha?.formato||formato;
      const claveMapa=JSON.stringify([cfg.id,dibujarBrecha]);
      // Alternar el ranking no reconstruye el mapa ni pierde su zoom.
      if(indicadorMapa!==claveMapa){
        window.mostrarDefinicionIndicadorSVIH(definicion,cfg.id);
        const alcance=/jurisdicción|provincia/i.test(cfg.titulo)?", Argentina":" según jurisdicción, Argentina";
        window.crearMapaComparativoSVIH(mapaHost,rows,{formato:formatoGrafico,nacional,nacionalInsuficiente:insuficiente(pais),
          brecha,formatoNacional:formato,seleccion:provincia(),
          colorEscala:brecha?z=>colorBrecha((2*z-1)*brecha.limite,brecha.limite):paleta?.mapa,
          tituloExportacion:`${titulo.textContent}${alcance} · Corte: ${d.fecha}`});
        indicadorMapa=claveMapa;
      }
      const ordenadas=rows.slice().sort((a,b)=>{
        if(comparativoOrden==='valor'){
          if(numeric(a.valor)!==numeric(b.valor))return numeric(a.valor)?-1:1;
          if(numeric(a.valor)&&a.valor!==b.valor)return dibujarBrecha?Math.abs(b.valor)-Math.abs(a.valor):b.valor-a.valor;
        }
        return etiquetaJurisdiccion(a.Provincia_atencion).localeCompare(etiquetaJurisdiccion(b.Provincia_atencion),'es');
      });
      ordenBoton.textContent=comparativoOrden==='valor'?(dibujarBrecha?'↓ Brecha absoluta':'↓ Valor'):'A–Z Jurisdicción';ordenBoton.setAttribute('aria-pressed',String(comparativoOrden==='valor'));ordenBoton.title=comparativoOrden==='valor'?(dibujarBrecha?'Mayor a menor diferencia absoluta con País.':'Mayor a menor valor.'):'Orden alfabético por jurisdicción.';
      barHost.replaceChildren();
      if(sinReferencia){
        const laboratorio=campoCobertura==="Prop_con_info_cd4"?"CD4":"carga viral";
        const motivo=campoCobertura&&!(coberturaNacional>=50)
          ?numeric(coberturaNacional)
            ?`País tiene ${f(coberturaNacional,1)}% de cobertura de ${laboratorio} (mínimo 50%).`
            :`Falta la cobertura nacional de ${laboratorio}.`
          :"Falta un valor nacional comparable.";
        nota(barHost,"Sin brecha con País. "+motivo+" Se muestran los valores observados.");
      }
      barras(barHost,ordenadas,"Provincia_atencion","valor",null,{horizontal:true,log:cfg.tipo==="numero",formato:formatoGrafico,paleta,brecha,
        lineasPais:!dibujarBrecha&&vistaDisponible?[{nombre:"País",valor:nacional}]:[]});const grafico=barHost.querySelector(".grafico-svg");
      if(grafico){grafico.dataset.tituloExportacion=titulo.textContent;grafico.dataset.ambitoExportacion="Argentina";}lista.querySelectorAll("input").forEach(i=>i.checked=i.value===indicadorComparativo);mapaHost.dataset.indicador=cfg.id;barHost.dataset.indicador=cfg.id;}
    ordenBoton.onclick=()=>{comparativoOrden=comparativoOrden==='valor'?'alfabetico':'valor';dibujar()};
    configs.forEach(cfg=>{const l=el("label"),radio=el("input");radio.type="radio";radio.name="indicador-provincial";radio.value=cfg.id;l.append(radio,el("span",null,cfg.etiqueta));lista.append(l);radio.onchange=()=>{indicadorComparativo=radio.value;dibujar()};});buscar.oninput=()=>{const q=buscar.value.toLocaleLowerCase();lista.querySelectorAll("label").forEach(l=>l.hidden=!l.textContent.toLocaleLowerCase().includes(q));};dibujar();
  }
  const titulos={perfil:"Perfil de las personas con VIH que están en TARV",tratamiento:"Características del TARV",evolucion:"Evolución del TARV",laboratorio:"Carga viral y CD4",prep:"Personas en PrEP",pep:"Profilaxis post exposición",comparativo:"Mapeo de datos",historico:"Evolución indicadores y comparador interjurisdiccional",definiciones:"Definición de indicadores"};
  function mostrar(){
    main.dataset.vista=activa;
    const etiquetaProvincia=document.querySelector('label[for="provincia"]');
    if(etiquetaProvincia)etiquetaProvincia.textContent=activa==='perfil'?'Jurisdicción de residencia:':'Jurisdicción de atención:';
    const selectorProvincia=$('provincia');
    if(selectorProvincia){
      const opcionesResidencia=new Set((t.perfil_residencia?.totales||[]).map(r=>claveResidencia(r.Provincia_residencia)));
      for(const opcion of selectorProvincia.options){
        if(opcion.dataset.ocultaPerfil){opcion.hidden=false;opcion.disabled=false;delete opcion.dataset.ocultaPerfil;}
        if(activa==='perfil'&&opcionesResidencia.size&&!opcionesResidencia.has(claveResidencia(opcion.value))){
          opcion.hidden=true;opcion.disabled=true;opcion.dataset.ocultaPerfil='1';
        }
      }
      if(activa==='perfil'&&selectorProvincia.selectedOptions[0]?.disabled){
        selectorProvincia.value='País';
        selectorProvincia.dispatchEvent(new Event('change',{bubbles:true}));
        return;
      }
    }
    botonInforme.hidden=activa!=="definiciones";
    actualizarBotonInforme();
    controlesComparacion.hidden=activa!=="comparativo"&&activa!=="historico";
    controlesComparacion.querySelector(".selector-brecha")?.remove();
    home.hidden=activa!=="general";otras.hidden=activa==="general";nav.querySelectorAll("a").forEach(a=>{a.classList.toggle("activo",a.dataset.pagina===activa);if(a.dataset.pagina===activa)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
    if(activa==="general"){otras.replaceChildren();window.ajustarRotulosSVIH?.();return;}otras.replaceChildren(el("h2","titulo-pagina",titulos[activa]));
    if(activa==="perfil")perfil(otras);if(activa==="tratamiento")tratamiento(otras);if(activa==="evolucion")evolucion(otras);if(activa==="laboratorio")laboratorio(otras);if(activa==="prep"||activa==="pep")profilaxis(otras,activa);
    if(activa==="comparativo")comparativo(otras);
    if(activa==="historico")historico(otras);
    if(activa==="definiciones"){tablaDefiniciones(otras, otras.querySelector(".titulo-pagina"), definicionesNacionales());nota(otras,"Abreviaturas:\nDRVIHyT: Dirección de Respuesta al VIH, ITS, Hepatitis Virales y TB.\nSNVS: Sistema Nacional de Vigilancia de la Salud.\nSVIH: Sistema de gestión de insumos de la DRVIHyT.\nTARV: Tratamiento antirretroviral de VIH.");}
  }
  function ruta(){const id=location.hash.slice(1);activa=paginas.some(([k])=>k===id)?id:"general";mostrar();}
  document.addEventListener("territorio-tablero",mostrar);window.addEventListener("hashchange",ruta);window.addEventListener("resize",()=>{dimensionar();if(activa!=="definiciones")mostrar()});ruta();
})();
