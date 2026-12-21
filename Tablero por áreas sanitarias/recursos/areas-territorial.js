// Autor: Ariel Adaszko
'use strict';
(()=>{
  const datos=JSON.parse(document.getElementById('datos-tablero').textContent),t=datos.tablas,u=window.SVIH_UI,{el,sv,panel,tabla,tablaDefiniciones,barras,medidor,flujo,tortaCohorte,serieMixta,nota,f,selectorIndicador,configurarSelectorMultiple,resumenPorGenero}=u,$=id=>document.getElementById(id),regional=datos.ambito==='regional',general=t.general;
  const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim(),uniq=a=>[...new Set(a)],numeric=Number.isFinite;
  const esTotal=v=>/^total\b|^pais$|^provincia (de )?buenos aires$/.test(norm(v));
  const scope=()=>$('provincia').value,inst=()=>$('institucion').value,esPBA=v=>v===datos.totalArea;
  const filas=(id,soloScope=false)=>(t[id]||[]).filter(r=>(r.Provincia_atencion===scope()||(scope()===datos.totalArea&&['general','anual','esquemas','flujo','cv','cd4','localidades'].includes(id)&&r.Institucion&&!esTotal(r.Institucion)))&&(soloScope||r.Institucion===inst()));
  const actual=()=>filas('general')[0]||{},total=()=>filas('general',true).find(r=>esTotal(r.Institucion))||{};
  function referenciaTerritorial(){
    if(!esTotal(inst()))return {fila:total(),etiqueta:regional?'regional':'provincial'};
    const territorio=datos.totalArea;
    return {fila:scope()===territorio?null:general.find(r=>r.Provincia_atencion===territorio&&esTotal(r.Institucion)),etiqueta:regional?'provincial':'nacional'};
  }
  function mostrarReferencia(host,valor,etiqueta){
    if(numeric(valor))(host.querySelector('.numero-indicador')||host).append(el('span','referencia-nacional',f(valor,1)+'% '+etiqueta));
  }
  const campos={...window.SVIH_ETIQUETAS_INDICADORES,'Variación_TARV':'Variación interanual','Porc_prep':regional?'% del total provincial de personas en PrEP':'% de personas en PrEP por provincia donde retira'};
  const totalesRegionales=()=>general.filter(r=>esTotal(r.Institucion));
  const indicadoresComparables=filas=>Object.keys(campos).filter(k=>
    k==='Prop_perdida_seguimiento'||filas.some(r=>window.esIndicadorGeneroSVIH(k)
      ?window.valoresGeneroSVIH(r,k).some(v=>numeric(v.valor)):numeric(r[k])));
  const valorComparable=(fila,id)=>id==='Prop_perdida_seguimiento'
    ?window.porcentajePerdidaSeguimientoSVIH(fila):fila[id];
  const paginas=[['general','Principales indicadores'],['tratamiento','Tratamiento'],['laboratorio','Laboratorio'],['prevencion','PrEP y PeP'],['comparador',regional?'Comparador- por institución':'Comparación'],...(regional&&Object.keys(datos.codigosArea).length?[['regiones','Comparador por región sanitaria'],['mapa','Mapa']]:[]),['definiciones','Informes y definiciones']];
  const iconos={general:['#2765ca','M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z'],tratamiento:['#078d90','M4 12 12 4a5.66 5.66 0 0 1 8 8l-8 8a5.66 5.66 0 0 1-8-8ZM8 8l8 8'],laboratorio:['#b44b97','M9 2h6M10 2v8L3 21h18l-7-11V2M7 15h10'],prevencion:['#198869','M12 2 3 6v6c0 6 9 10 9 10s9-4 9-10V6ZM7 12l3 3 7-7'],comparador:['#b77b0e','M2 3v18h20M6 17V9h3v8ZM12 17V5h3v12ZM18 17v-6h3v6Z'],regiones:['#3976ac','M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17M15 5v17'],definiciones:['#7163aa','M2 3h7l3 3 3-3h7v17h-7l-3 2-3-2H2ZM12 6v16M5 8h4M5 12h4M15 8h4M15 12h4']};
  iconos.mapa=['#3976ac','M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3ZM9 2v17M15 5v17'];
  const nav=document.querySelector('nav');for(const[id,nombre]of paginas){const a=el('a'),[color,d]=iconos[id],icono=sv('svg',{viewBox:'0 0 24 24',class:'nav-icon',fill:'none',stroke:color,'stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'});icono.style.background=color+'18';icono.append(sv('path',{d}));a.href='#'+id;a.dataset.pagina=id;a.append(icono,el('span',null,nombre));nav.append(a)}
  const ordenar=(a,b)=>a.localeCompare(b,'es',{numeric:true}),roman=v=>{const z=norm(v).match(/(?:sanitaria|region)\s+([ivx]+)$/);if(!z)return 99;const x=z[1].split('').map(c=>({i:1,v:5,x:10})[c]);return x.reduce((s,v,i)=>s+(v<(x[i+1]||0)?-v:v),0)};
  const compararTerritorios=(a,b)=>regional&&roman(a)<99&&roman(b)<99?roman(a)-roman(b):u.compararJurisdicciones(a,b);
  const scopes=uniq(general.map(r=>r.Provincia_atencion)).filter(v=>v&&(v===datos.totalArea||norm(v)!=='desconocido')).sort((a,b)=>Number(b===datos.totalArea)-Number(a===datos.totalArea)||compararTerritorios(a,b));
  for(const v of scopes){const o=el('option',null,v);o.value=v;$('provincia').append(o)}
  $('provincia').value=regional?datos.totalArea:scopes.find(v=>v==='Ciudad de Buenos Aires')||scopes.find(v=>v!=='País')||scopes[0];
  const botonInforme=$('descargar-informe-territorial');
  const fechaCorte=String(datos.fecha).match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const corte=fechaCorte&&!datos.demostracion ? [fechaCorte[3],fechaCorte[2],fechaCorte[1]].join('-') : null;
  const paginaInforme=[...$('jurisdiccion-area').options].find(o=>o.defaultSelected)?.value;
  const claveInforme=paginaInforme==='index.html'?'buenos aires':paginaInforme?.split('.')[0].replaceAll('-',' ');
  function rutaInforme(){
    if(scope()===datos.totalArea){const nacional=window.svihInformesLocales;
      const archivo=nacional?.corte===corte?nacional.archivos?.[datos.jurisdiccionInforme]:null;
      return typeof archivo==='string'&&archivo.startsWith(corte+'/')&&/^[0-9-]+\/[a-f0-9]{16}\/informe-svih-[a-z0-9-]+[.]pdf$/.test(archivo)?'../Tablero%20nacional/Informes/'+archivo:null;}
    const catalogo=window.svihInformesAreas;
    const archivo=catalogo?.corte===corte?catalogo.jurisdicciones?.[claveInforme]?.[scope()]:null;
    return typeof archivo==='string'&&/^[0-9-]+\/[a-z0-9-]+\/informe-[a-z0-9-]+[.]pdf$/.test(archivo)&&archivo.startsWith(corte+'/')?'Informes/'+archivo:null;}
  function areaSinPersonas(){
    const area=scope(), fila=total();
    if(!Object.hasOwn(datos.codigosArea,area))return false;
    const totales=totalesRegionales(), totalProvincial=totales.find(r=>r.Provincia_atencion===datos.totalArea);
    const totalesAreas=totales.filter(r=>Object.hasOwn(datos.codigosArea,r.Provincia_atencion));
    const sinPersonasEn=campo=>{if(fila[campo]===0)return true;
      if(fila[campo]!=null||!numeric(totalProvincial?.[campo]))return false;
      const valores=totalesAreas.map(r=>r[campo]).filter(v=>v!=null);
      return valores.every(v=>numeric(v)&&v>=0)&&valores.reduce((s,v)=>s+v,0)===totalProvincial[campo];};
    if(!sinPersonasEn('N_TARV')||!sinPersonasEn('N_prep'))return false;
    if(filas('mapa_prep',true).some(r=>r.cantidad>0)||filas('mapa_pep',true).some(r=>r.Cantidad>0))return false;
    const pep=t.mapa_pep||[], provincial=pep.filter(r=>r.Provincia_atencion===datos.totalArea);
    const porArea=pep.filter(r=>Object.hasOwn(datos.codigosArea,r.Provincia_atencion));
    const suma=rows=>rows.reduce((n,r)=>n+r.Cantidad,0);
    return provincial.length>0&&[...provincial,...porArea].every(r=>numeric(r.Cantidad))&&suma(provincial)===suma(porArea);
  }
  function actualizarInforme(){const ruta=rutaInforme(),sinPersonas=areaSinPersonas();
    botonInforme.disabled=!ruta||sinPersonas;
    botonInforme.textContent='Descargar informe';
    for(const p of ['width','height','box-sizing','padding','font-size','line-height'])botonInforme.style.removeProperty(p);
    if(sinPersonas){const medida=botonInforme.getBoundingClientRect();
      if(medida.width>0){Object.assign(botonInforme.style,{width:medida.width+'px',height:medida.height+'px',
        boxSizing:'border-box',padding:'2px 4px',fontSize:'9px',lineHeight:'1.1'});}
      botonInforme.textContent='No hay personas en TARV, Prep o PeP';}
    botonInforme.title=sinPersonas?botonInforme.textContent:ruta?'Descargar informe de '+scope():'Informe sin PDF para esta selección y corte';}
  botonInforme.addEventListener('click',()=>{const ruta=rutaInforme();if(botonInforme.disabled||!ruta)return;
    const enlace=document.createElement('a');enlace.href=ruta;enlace.target='_blank';enlace.rel='noopener';
    document.body.append(enlace);enlace.click();enlace.remove();});
  const catalogoInformes=document.createElement('script');catalogoInformes.src='Informes/catalogo-'+claveInforme.replaceAll(' ','-')+'.js';
  catalogoInformes.onload=actualizarInforme;document.head.append(catalogoInformes);
  const catalogoNacional=document.createElement('script');catalogoNacional.src='../Tablero%20nacional/Informes/catalogo.js';
  catalogoNacional.onload=actualizarInforme;document.head.append(catalogoNacional);
  const nombrePep=r=>norm(r.Institucion);
  const selectorInstitucion=$('institucion'), buscarInstitucion=$('buscar-institucion');
  const controlInstitucion=$('abrir-instituciones'), panelInstituciones=$('panel-instituciones'),
    opcionesInstitucion=$('opciones-institucion');
  const conectores=new Set(['a','al','con','de','del','e','el','en','la','las','los','o','para','por','sin','u','y']);
  const siglas=new Set(['APS','CABA','CAPS','CEMAR','CESAC','CIC','CIS','CPS','HIGA','HIAEP','HNC','ITS','PAMI','SAMCO','SAME','SIES','UPA','VIH']);
  function nombreVisible(nombre){
    return nombre.toLocaleLowerCase('es').replace(/\p{L}+/gu,(palabra,pos)=>{
      const mayuscula=palabra.toLocaleUpperCase('es');
      if(siglas.has(mayuscula)||/^(?:i{1,3}|iv|v(?:i{0,3})|ix|x(?:i{0,3})|xiv|xv|xx(?:i{0,3})|xxiv|xxv)$/i.test(palabra))return mayuscula;
      return pos>0&&conectores.has(palabra)?palabra:mayuscula[0]+palabra.slice(1);
    });
  }
  let nombresInstituciones=[];
  function filtrarInstituciones(){
    const terminos=norm(buscarInstitucion.value).split(' ').filter(Boolean);
    const coincidencias=nombresInstituciones.filter(v=>terminos.every(t=>norm(v).includes(t)));
    opcionesInstitucion.replaceChildren(...coincidencias.map(v=>{
      const fila=el('li'), opcion=el('button',null,nombreVisible(v));
      opcion.type='button';opcion.tabIndex=-1;
      if(v===inst())opcion.setAttribute('aria-current','true');
      opcion.onclick=()=>{
        selectorInstitucion.value=v;
        selectorInstitucion.dispatchEvent(new Event('change'));
        controlInstitucion.focus();
      };
      fila.append(opcion);return fila;
    }));
    $('resultado-busqueda-institucion').textContent=coincidencias.length?'':'No hay coincidencias';
  }
  function cerrarInstituciones(){
    panelInstituciones.hidden=true;
    controlInstitucion.setAttribute('aria-expanded','false');
  }
  controlInstitucion.onclick=()=>{
    if(!panelInstituciones.hidden){cerrarInstituciones();return;}
    buscarInstitucion.value='';
    filtrarInstituciones();
    panelInstituciones.hidden=false;
    controlInstitucion.setAttribute('aria-expanded','true');
    buscarInstitucion.focus();
  };
  buscarInstitucion.oninput=filtrarInstituciones;
  panelInstituciones.onkeydown=e=>{
    const opciones=[...opcionesInstitucion.querySelectorAll('button')];
    const indice=opciones.indexOf(e.target);
    if(e.key==='Escape'){
      e.preventDefault();cerrarInstituciones();controlInstitucion.focus();
    }else if(e.key==='Enter'&&e.target===buscarInstitucion){
      e.preventDefault();opciones[0]?.click();
    }else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      if(e.key==='ArrowDown')opciones[indice+1]?.focus();
      else if(indice===0)buscarInstitucion.focus();
      else opciones[indice<0?opciones.length-1:indice-1]?.focus();
    }
  };
  for(const tipo of ['pointerdown','focusin'])document.addEventListener(tipo,e=>{
    if(!panelInstituciones.hidden&&!$('filtro-institucion').contains(e.target))cerrarInstituciones();
  });
  function mostrarInstitucionElegida(){
    $('institucion-elegida').textContent=selectorInstitucion.selectedOptions[0]?.textContent||'Sin hospitales';
    cerrarInstituciones();
  }
  function cargarInstituciones(reiniciar=false){
    const seleccion=reiniciar?'':inst();
    const candidatos=filas('general',true),totalTerritorial=candidatos.find(r=>esTotal(r.Institucion))?.Institucion;
    const pep=filas('mapa_pep',true).filter(r=>r.Cantidad>0);
    const conPep=new Set(pep.map(nombrePep));
    const conPrep=new Set(filas('dispensas_prep',true).map(r=>norm(r.Institucion)));
    const tarvHistorico=new Set(filas('anual',true).filter(r=>r.Valor>0&&['Personas_en_TARV','Dispensa_TARV','Anio_1er_TARV'].includes(r.Tipo_de_metrica)).map(r=>norm(r.Institucion)));
    const nombres=activa==='prevencion'
      ?[...candidatos.filter(r=>r.N_prep>0||conPrep.has(norm(r.Institucion))||conPep.has(norm(r.Institucion))).map(r=>r.Institucion),...filas('dispensas_prep',true).map(r=>r.Institucion),...pep.map(r=>r.Institucion),...filas('mapa_prep',true).map(r=>r.nombre_institucion)]
      :candidatos.filter(r=>r.N_TARV>0||r.N_TARV_hace_1_anio>0||tarvHistorico.has(norm(r.Institucion))).map(r=>r.Institucion);
    const opciones=new Map();
    for(const nombre of [totalTerritorial,...nombres]){
      const clave=norm(nombre);
      if(clave&&clave!=='desconocido'&&(!esTotal(nombre)||nombre===totalTerritorial)&&!opciones.has(clave))opciones.set(clave,nombre);
    }
    nombresInstituciones=[...opciones.values()].sort((a,b)=>Number(esTotal(b))-Number(esTotal(a))||ordenar(a,b));
    selectorInstitucion.replaceChildren(...nombresInstituciones.map(v=>{
      const opcion=el('option',null,nombreVisible(v));opcion.value=v;return opcion;
    }));
    selectorInstitucion.value=opciones.get(norm(seleccion))||totalTerritorial||nombresInstituciones[0]||'';
    controlInstitucion.disabled=!nombresInstituciones.length;
    mostrarInstitucionElegida();
  }
  let activa='general',indicador='N_TARV',seleccionComparador=null,seleccionRegiones=null;
  const ordenComparadores={instituciones:'valor',regiones:'valor'};
  const tarjeta=(host,titulo,valor,pct=false,cl='')=>{const p=panel(host,titulo,'territorial-tarjeta '+cl);const ayuda = titulo==='TARV · criterio ONUSIDA'?'N_TARV_criterio_OMS':cl==='tg-seguimiento'?'N_VIH_seguimiento':cl==='tg-notificados'?'Prop_notificados':cl==='tg-confirmados'?'Prop_caso_confirmado':cl==='tt-perdida'?'recuento_perdida':titulo==='Personas que ya deberían haber vuelto a retirar medicación'?'medicacion_agotada':null;if(ayuda){const texto=el('span',null,titulo);texto.append(window.botonAyudaSVIH(ayuda));p.parentElement.querySelector('.rotulo').replaceChildren(texto);}p.append(el('div','numero-indicador',f(valor,pct?1:0)+(pct&&numeric(valor)?'%':'')));return p};
  function supresion(host,principal=false){const r=actual(),cobertura=el('b',null,f(r.Prop_con_info_cv,1)+(numeric(r.Prop_con_info_cv)?'%':''));cobertura.style.color=window.colorInformacionCargaViralSVIH(r.Prop_con_info_cv);const p=panel(host,'Carga viral indetectable','territorial-supresion');const rotulo=p.parentElement.querySelector('.rotulo'),texto=el('span',null,'Carga viral indetectable');texto.append(el('span',principal?'umbral-indetectable':null,'\u00a0(<50)'));rotulo.replaceChildren(texto);const line=el('div','supresion-linea');const ref=referenciaTerritorial(),valor=el('div','supresion-valor'),disponibilidad=el('div','supresion-disponibilidad');
    const suficiente=numeric(r.Prop_con_info_cv)&&r.Prop_con_info_cv>=50;
    if(suficiente){
      valor.append(el('strong',null,f(r.Prop_indetectables,1)+(numeric(r.Prop_indetectables)?'%':'')));
      if(numeric(ref.fila?.Prop_con_info_cv)&&ref.fila.Prop_con_info_cv>=50)mostrarReferencia(valor,ref.fila.Prop_indetectables,ref.etiqueta);
    }else valor.append(el('p','sin-informacion-suficiente',principal?'Datos insuficientes para calcular este indicador':'Sin información suficiente'));
    const etiquetaCV=el('small',null,'Disponibilidad de información');if(!principal)etiquetaCV.append(window.botonAyudaSVIH('informacion_cv'));disponibilidad.append(etiquetaCV,cobertura);
    mostrarReferencia(disponibilidad,ref.fila?.Prop_con_info_cv,ref.etiqueta);
    line.append(valor);
    if(suficiente&&(principal||numeric(r.Prop_indetect_IC95_inf)&&numeric(r.Prop_indetect_IC95_sup)))line.append(el('p','ic-viral',`IC 95%: ${f(r.Prop_indetect_IC95_inf,1)}% — ${f(r.Prop_indetect_IC95_sup,1)}%`));
    line.append(disponibilidad);
    p.append(line);return p;}
  function institucionesMapa(id){const a=t[id]||[];const exactas=a.filter(r=>r.Provincia_atencion===scope());if(exactas.length)return exactas;if(scope()==='País')return a.filter(r=>r.Provincia_atencion!=='País');if(regional&&esPBA(scope()))return a.filter(r=>!esPBA(r.Provincia_atencion)&&r.Provincia_atencion!=='País');return exactas;}
  function mapa(host,rows,indicador,tratamiento,nombre='nombre_institucion',cantidad='cantidad'){
    const hospital=!esTotal(inst())?inst():null;
    const esHospital=r=>(tratamiento==='PeP'?nombrePep(r):norm(r[nombre]))===norm(hospital);
    const coordenadasValidas=r=>numeric(r.Latitud)&&Math.abs(r.Latitud)<=90&&numeric(r.Longitud)&&Math.abs(r.Longitud)<=180;
    if(hospital&&tratamiento!=='PeP'&&!rows.some(r=>esHospital(r)&&coordenadasValidas(r))){
      const coincide=r=>esHospital(r)&&coordenadasValidas(r);
      const otroMapa=institucionesMapa(tratamiento==='TARV'?'mapa_prep':'mapa').filter(coincide);
      const ubicaciones=otroMapa.length?otroMapa:institucionesMapa('ubicaciones_instituciones').filter(coincide);
      const valor=actual()?.[tratamiento==='TARV'?'N_TARV':'N_prep'];
      rows=[...rows.filter(r=>!esHospital(r)),...ubicaciones.map(r=>({...r,[cantidad]:valor}))];
    }
    const tituloExportacion=[indicador,scope(),hospital,`Corte: ${datos.fecha}`].filter(Boolean).join(' · ');
    window.crearMapaSVIH(host,rows,{nombre,cantidad,seleccion:scope(),
      jurisdiccionArea:datos.jurisdiccion, areaSeleccionada:scope()===datos.totalArea?null:scope(),hospitalSeleccionado:hospital?esHospital:undefined,capasJurisdiccion:!regional,zoomCaba:!regional&&esTotal(inst())?151.2:undefined,tituloExportacion,tratamiento,
      nombreHospital:hospital?nombreVisible(hospital):undefined,minimoRotulo:tratamiento==='TARV'?5:0});
  }
  function institucionesTabla(host,metrica='N_TARV'){const a=filas('general',true).filter(r=>!esTotal(r.Institucion)),den=total()[metrica],prepRegional=regional&&metrica==='N_prep';tabla(host,a.map(r=>({...r,participacion:prepRegional?r.Porc_prep:numeric(den)&&den>0&&numeric(r[metrica])?r[metrica]/den*100:null})),[['Institucion','Institución'],[metrica,'N'],['participacion',prepRegional?'% provincial':'%',1,true]]);}
  function resumenGeneral(host){const r=actual(),g=el('div','territorial-general');host.append(g);const kpis=el('div','tg-kpis');g.append(kpis);for(const[n,c,p,cl]of[['Personas en TARV','N_TARV',false,'acento'],['Hace 12 meses','N_TARV_hace_1_anio'],['Variación interanual','Variación_TARV',true,'tg-variacion'],['TARV · criterio ONUSIDA','N_TARV_criterio_OMS'],['Instituciones que dispensan TARV','N_instituciones_disp_TARV',false,'acento tg-instituciones']])tarjeta(kpis,n,r[c],p,cl);
    const referencia=referenciaTerritorial();
    mostrarReferencia(kpis.querySelector('.tg-variacion .interior'),referencia.fila?.['Variación_TARV'],referencia.etiqueta);
    const actividad=el('div','tg-actividad');g.append(actividad);tarjeta(actividad,'Al menos una dispensa este año',r['dispensa_TARV_'+datos.anio],false,'tg-dispensa');tarjeta(actividad,'Primera dispensa registrada este año',r['Anio_1er_TARV_'+datos.anio],false,'tg-inicios');tarjeta(actividad,'Personas con VIH con alguna prestación en '+datos.anio,r['N_VIH_seguimiento_'+datos.anio],false,'tg-seguimiento');const s=supresion(g,true);s.parentElement.classList.add('tg-supresion');
    const tituloPerdida=window.SVIH_CATALOGO_INDICADORES.Prop_perdida_seguimiento[0];
    const perdida=tarjeta(g,tituloPerdida,window.porcentajePerdidaSeguimientoSVIH(r),true,'tg-perdida');
    const etiqueta=el('span',null,tituloPerdida);
    etiqueta.append(window.botonPerdidaSVIH(r));
    perdida.parentElement.querySelector('.rotulo').replaceChildren(etiqueta);
    const ref=referenciaTerritorial();
    for(const [titulo,campo,clase] of [
      ['Notificados en el Sistema Nacional de Vigilancia de la Salud','Prop_notificados','tg-notificados'],
      ['Correctamente notificados en el Sistema Nacional de Vigilancia de la Salud','Prop_caso_confirmado','tg-confirmados']
    ])mostrarReferencia(tarjeta(g,titulo,r[campo],true,clase),ref.fila?.[campo],ref.etiqueta);
    const tipos=['N_VIH_seguimiento','Dispensa_TARV','Personas_en_TARV','Anio_1er_TARV'],nombres=['Con alguna prestación en servicios de salud','Al menos una dispensa en el año','En TARV al 30/6 del año','Primera dispensa ese año'];u.barrasPorAnio(panel(g,'Evolución de las personas en TARV por año','evolucion-anual tg-anual'),'tarv-anual',filas('anual').slice().sort((a,b)=>Number(b.Anio)-Number(a.Anio)||tipos.indexOf(a.Tipo_de_metrica)-tipos.indexOf(b.Tipo_de_metrica)).map(r=>({...r,Tipo_de_metrica:nombres[tipos.indexOf(r.Tipo_de_metrica)]||r.Tipo_de_metrica})),'Anio','Valor','Tipo_de_metrica',{horizontal:true});const lateral=el('div','tg-columna-territorial');g.append(lateral);mapa(panel(lateral,'Distribución de TARV','tg-mapa'),institucionesMapa('mapa'),'Instituciones de dispensa de TARV','TARV');const loc=filas('localidades'),den=r.N_TARV;tabla(panel(lateral,'Residencia de las personas en TARV','tg-localidades'),loc.map(x=>({...x,Porcentaje:numeric(den)&&den>0?100*x.Cantidad/den:null})),[['Localidad_residencia','Residencia'],['Cantidad','N'],['Porcentaje','%',1,true]]);
    nota(host,'(*) TARV y PrEP corresponden al subsector público. (**) Si el corte es previo al 30/6 del año, se muestra el último mes procesado.');}
  function tratamiento(host){const r=actual(),ref=referenciaTerritorial(),g=el('div','territorial-tratamiento');host.append(g);const resumen=el('div','tt-resumen');g.append(resumen);tarjeta(resumen,'Personas en TARV',r.N_TARV,false,'acento');mostrarReferencia(tarjeta(resumen,'Personas que ya deberían haber vuelto a retirar medicación',r.Porc_caducados,true),ref.fila?.Porc_caducados,ref.etiqueta);

    const perdida=window.porcentajePerdidaSeguimientoSVIH(r);
    mostrarReferencia(tarjeta(resumen,'Pérdida de seguimiento último año',perdida,true,'tt-perdida'),ref.fila?window.porcentajePerdidaSeguimientoSVIH(ref.fila):null,ref.etiqueta);
    medidor(panel(g,'Esquemas basados en DTG','tt-dtg'),r.Prop_DTG_tto,r.N_DTG_tto,ref.fila?.Prop_DTG_tto,ref.etiqueta);medidor(panel(g,'Biterapia','tt-biterapia'),r.Prop_biterapia,r.Biterapia,ref.fila?.Prop_biterapia,ref.etiqueta);tabla(panel(g,'Principales esquemas de personas en TARV','tt-esquemas'),filas('esquemas'),[['drogas','Esquema'],['cantidad','N'],['cantidad_p','%',1,true]]);const instit=panel(g,'Personas en TARV por institución','tt-instituciones');const numero=el('p','total-instituciones',`Instituciones que dispensan TARV: ${f(r.N_instituciones_disp_TARV)}`);instit.parentElement.prepend(numero);institucionesTabla(instit,'N_TARV');const meses=['1 mes','2 meses','3 meses o más'];
    const camposMeses=['Prop_TARV_1_mes','Prop_TARV_2_mes','Prop_TARV_3_mas'];
    const referencias=ref.fila?new Map(meses.map((mes,i)=>[mes,ref.fila[camposMeses[i]]])):null;
    const mesesPanel=u.anotarRecuentosPNG(panel(g,'Meses de medicación · última entrega','tt-meses'),r.N_TARV);
    barras(mesesPanel,meses.map((mes,i)=>({mes,valor:r[camposMeses[i]]})),'mes','valor',null,{pct:true,referencias,etiquetaReferencia:ref.etiqueta});
    const drogasPanel=u.anotarRecuentosPNG(panel(g,'Personas en TARV por fármaco','tt-drogas'),r.N_TARV);
    barras(drogasPanel,['XTC','DTG','DRV800','RAL','EFV','AZT','NVP'].map(v=>({droga:v,valor:r['Prop_'+v+'_tto']})),'droga','valor',null,{pct:true,horizontal:true});
    const evolucion=el('div','tt-evolucion');g.append(evolucion);
    flujo(panel(evolucion,'Evolución de las personas en TARV durante el último año','tt-flujo'),filas('flujo'));
    tortaCohorte(panel(evolucion,'Situación actual de quienes estaban en TARV hace un año','tt-cohorte evolucion-cohorte'),filas('flujo'));
    nota(host,'(*) Indicador afectado por demora en la carga de dispensas de TARV en las farmacias de los hospitales.');}
  function laboratorio(host){const g=el('div','territorial-laboratorio');host.append(g);const v=supresion(g);v.parentElement.classList.add('tl-viral');
    const r=actual(),cd=panel(g,'Distribución de CD4 en personas en TARV','tl-distribucion-cd4');
    const categorias=[['500 o más','N_CD4_500_mas','#9ed9fa'],['350 a 499','N_CD4_350_499','#f1ac60'],['200 a 349','N_CD4_200_349','#b2a0dd'],['<200','N_CD4_menor_200','#86bbc0']];
    const n=categorias.reduce((s,[,campo])=>s+(r[campo]??0),0);
    if(!(numeric(r.Prop_con_info_cd4)&&r.Prop_con_info_cd4>=50))cd.append(el('p','sin-informacion-suficiente','Sin información suficiente'));
    else if(n>0){
      const barra=el('div','cd4-barra'),leyenda=el('div','leyenda');
      for(const [nombre,campo,color] of categorias){
        const pct=100*r[campo]/n,segmento=el('span',nombre==='<200'?'cd4-menor-200':null,f(pct,1)+'%'),clave=el('span',null,nombre),muestra=el('i');
        segmento.style.width=pct+'%';segmento.style.background=color;segmento.title=nombre+': '+f(r[campo])+' personas ('+f(pct,1)+'%)';
        muestra.style.background=color;clave.prepend(muestra);barra.append(segmento);leyenda.append(clave);
      }
      cd.append(barra,leyenda);
    }else cd.append(el('p','sin-datos','Sin resultados válidos de CD4 para esta selección.'));
    const cobertura=el('div','cobertura-laboratorio'),valor=el('strong',null,numeric(r.Prop_con_info_cd4)?f(r.Prop_con_info_cd4,1)+'%':'—');
    valor.style.color=window.colorInformacionCargaViralSVIH(r.Prop_con_info_cd4);
    const etiquetaCD4=el('span',null,'Disponibilidad de información');etiquetaCD4.append(window.botonAyudaSVIH('informacion_cd4'));cobertura.append(etiquetaCD4,valor);cd.append(cobertura);
    for(const[id,titulo]of [['cv','Estudios de carga viral por año'],['cd4','Estudios de CD4 por año']]){const a=filas(id).map(r=>({...r,'Métrica':r.Metrica}));serieMixta(panel(g,titulo,'tl-'+id),a,id==='cv'?'CV':'CD4',id==='cv'?'CV_p':'CD4_p',id==='cv'?'Prom_cv':'Prom_cd4');}nota(host,'Los números bajos en algunas jurisdicciones pueden indicar que no se están cargando todos los datos en el sistema.');}
  function prevencion(host){const g=el('div','territorial-prevencion');host.append(g);const prepInstituciones=filas('mapa_prep',true),denPrep=general.find(r=>r.Provincia_atencion===datos.totalArea&&esTotal(r.Institucion))?.N_prep,prepInst=prepInstituciones.find(r=>norm(r.nombre_institucion)===norm(inst())),r=esTotal(inst())?total():{N_prep:prepInst?.cantidad,Porc_prep:prepInst&&numeric(denPrep)&&denPrep>0?100*prepInst.cantidad/denPrep:null},res=el('div','tp-resumen');g.append(res);tarjeta(res,'N° de personas en PrEP',r.N_prep,false,'acento');tarjeta(res,regional?campos.Porc_prep:'% de personas por provincia donde retira',r.Porc_prep,true);const prep=panel(g,'Personas en PrEP por institución','tp-instituciones');tabla(prep,prepInstituciones.map(r=>({...r,participacion:numeric(denPrep)&&denPrep>0?100*r.cantidad/denPrep:null})),[['nombre_institucion','Institución'],['cantidad','N'],['participacion','% provincial',1,true]]);mapa(panel(g,'Localización de instituciones que distribuyen PrEP','tp-mapa'),prepInstituciones,'Instituciones que distribuyen PrEP','PrEP');const h=el('h2','tp-separador','Profilaxis post exposición');g.append(h);u.barrasPorAnio(panel(g,esTotal(inst())?'PeP por año':'PeP por año · total territorial','tp-anual'),'pep-anual',filas('anual_pep',true),'Anio','Valor','Indicador');const registrosPep=filas('mapa_pep',true),den=registrosPep.reduce((s,r)=>s+(numeric(r.Cantidad)?r.Cantidad:0),0);tabla(panel(g,'Instituciones que dispensaron PeP los últimos 12 meses','tp-pep'),registrosPep.map(r=>({...r,Porcentaje:den>0?100*r.Cantidad/den:null})),[['Institucion','Institución'],['Cantidad','N'],['Porcentaje','%',1,true]]);
    mapa(panel(g,'Localización de instituciones que dispensaron PeP','tp-mapa-pep'),registrosPep,
      'Instituciones que dispensaron PeP en los últimos 12 meses','PeP','Institucion','Cantidad');
  }
  function comparador(host,porRegion=false){const controles=el('div','controles-comparador'),lab=el('label'),details=el('details'),summary=el('summary'),opts=el('div','opciones-periodos'),etiqueta=el('div','control-indicador', 'Indicador: ');details.append(summary,opts);lab.append(details);controles.append(lab,etiqueta);host.append(controles);const candidatos=porRegion?totalesRegionales():filas('general',true),clave=porRegion?'Provincia_atencion':'Institucion',valores=uniq(candidatos.map(r=>r[clave])).filter(v=>norm(v)!=='desconocido').sort(porRegion?compararTerritorios:(a,b)=>Number(esTotal(b))-Number(esTotal(a))||ordenar(a,b));let elegidos=porRegion?seleccionRegiones:seleccionComparador;if(!elegidos||!elegidos.every(v=>valores.includes(v)))elegidos=porRegion?[valores.find(esPBA)||valores[0]]:[valores.find(esTotal)||valores[0]];
    const indicators=indicadoresComparables(candidatos);if(!indicators.includes(indicador))indicador=indicators.includes('N_TARV')?'N_TARV':indicators[0];etiqueta.append(selectorIndicador(indicators,campos,indicador,id=>{indicador=id;dibujar()}));const graph=panel(host,porRegion?'Comparación entre regiones sanitarias':'Comparación por institución','tc-grafico historico-grafico'),stats=el('div','tc-resumen');host.append(stats);
    const tipoOrden=porRegion?'regiones':'instituciones',ordenHost=el('div','orden-historico'),ordenBoton=el('button','boton-orden-historico');ordenBoton.type='button';ordenHost.append(el('small',null,'Ordenar barras'),ordenBoton);controles.append(ordenHost);
    const definicion=el('section','definicion-indicador definicion-indicador-al-pie');
    definicion.setAttribute('aria-label','Definición del indicador seleccionado');
    host.append(definicion);
    ordenBoton.onclick=()=>{ordenComparadores[tipoOrden]=ordenComparadores[tipoOrden]==='valor'?'alfabetico':'valor';dibujar()};
    function dibujar(){summary.textContent=(porRegion?'Regiones':'Instituciones')+` (${elegidos.length}) ▾`;graph.replaceChildren();const pct=window.esPorcentajeIndicadorSVIH(indicador,campos[indicador])||(porRegion&&indicador==='Variación_TARV'),rows=candidatos.filter(r=>elegidos.includes(r[clave]));
      const porGenero=window.esIndicadorGeneroSVIH(indicador);
      ordenHost.hidden=porGenero;
      window.mostrarDefinicionIndicadorSVIH(definicion,indicador,datos.ambito);
      // Ordenar solo las filas visibles conserva totales, filtros y resúmenes.
      if(indicador==='Prop_perdida_seguimiento'){
        for(let i=0;i<rows.length;i++)rows[i]={...rows[i],Prop_perdida_seguimiento:valorComparable(rows[i],indicador)};
      }
      for(let i=0;i<rows.length;i++)if(window.coberturaInsuficienteSVIH(rows[i],indicador))rows[i]={...rows[i],[indicador]:null,insuficiente:true};
      rows.sort((a,b)=>{
        if(ordenComparadores[tipoOrden]==='valor'&&!porGenero){
          if(numeric(a[indicador])!==numeric(b[indicador]))return numeric(a[indicador])?-1:1;
          if(numeric(a[indicador])&&a[indicador]!==b[indicador])return b[indicador]-a[indicador];
        }
        return ordenar(a[clave],b[clave]);
      });
      ordenBoton.textContent=ordenComparadores[tipoOrden]==='valor'?'↓ Valor':porRegion?'A–Z Región':'A–Z Institución';ordenBoton.setAttribute('aria-pressed',String(ordenComparadores[tipoOrden]==='valor'));ordenBoton.title='Alternar orden alfabético y valor de mayor a menor. Empates por nombre; faltantes al final.';
      const datosGrafico=porGenero?rows.flatMap(r=>window.valoresGeneroSVIH(r,indicador).map(v=>({[clave]:r[clave],...v}))):rows;
      barras(graph,datosGrafico,clave,porGenero?'valor':indicador,porGenero?'genero':null,{
        etiquetasHorizontales:regional,ordenSeries:porGenero?window.SVIH_GENEROS_TARV.map(g=>g[1]):null,
        formato:v=>f(v,pct||porGenero||window.esPromedioLaboratorioSVIH(indicador)?1:0)+(pct?'%':'')});
      const grafico=graph.querySelector('.grafico-svg');
      if(grafico){
        grafico.dataset.tituloExportacion=campos[indicador]+(porRegion?' por región sanitaria':' por institución');
        grafico.dataset.ambitoExportacion=porRegion?'Total provincial':scope();
      }
      stats.replaceChildren();
      stats.classList.remove('resumen-generos');
      if(porGenero){
        resumenPorGenero(stats,datosGrafico,v=>f(v,1)+(pct?'%':' años'));
        return;
      }
      stats.hidden=graph.querySelectorAll('.barra-dato').length===1;
      if(stats.hidden)return;
      const visibles=rows.filter(r=>numeric(r[indicador])).map(r=>r[indicador]).sort((a,b)=>a-b),n=visibles.length,resumen={Mediana:n?(n%2?visibles[(n-1)/2]:visibles[n/2-1]/2+visibles[n/2]/2):null,'Máximo':n?visibles[n-1]:null,'Mínimo':n?visibles[0]:null};for(const[nombre,v]of Object.entries(resumen)){const x=el('div');x.append(el('span',null,nombre),el('strong',null,f(v,pct||!Number.isInteger(v)?1:0)+(pct&&numeric(v)?'%':'')));if(n&&nombre!=='Mediana')x.append(el('small',null,uniq(rows.filter(r=>r[indicador]===v).map(r=>r[clave])).sort(ordenar).join(' · ')));stats.append(x)}}
    configurarSelectorMultiple(details);
    const todo=el('label'),check=el('input');check.type='checkbox';check.checked=elegidos.length===valores.length;check.indeterminate=!!elegidos.length&&!check.checked;todo.append(check,document.createTextNode('Todos'));opts.append(todo);check.onchange=()=>{elegidos=check.checked?valores.slice():[];opts.querySelectorAll('[data-opcion]').forEach(x=>x.checked=check.checked);guardar();dibujar()};for(const v of valores){const l=el('label'),c=el('input');c.type='checkbox';c.dataset.opcion=v;c.checked=elegidos.includes(v);l.append(c,document.createTextNode(v));opts.append(l);c.onchange=()=>{elegidos=[...opts.querySelectorAll('[data-opcion]:checked')].map(x=>x.dataset.opcion);check.checked=elegidos.length===valores.length;check.indeterminate=!!elegidos.length&&!check.checked;guardar();dibujar()}}function guardar(){if(porRegion)seleccionRegiones=elegidos;else seleccionComparador=elegidos;}dibujar();}
  let indicadorMapaRegional='N_TARV',ordenMapaRegional='valor';
  function definicionesTerritoriales(){
    const porSolapa = {
      general: ["N_TARV", "N_TARV_hace_1_anio", "Variación_TARV", "N_TARV_criterio_OMS", "N_instituciones_disp_TARV",
        "Dispensa_TARV", "Anio_1er_TARV", "N_VIH_seguimiento", "Prop_indetectables", "Prop_con_info_cv",
        "Prop_perdida_seguimiento", "perdidos_90_179", "perdidos_180_mas", "Prop_notificados", "Prop_caso_confirmado", "Personas_en_TARV",
        "mapa_tarv", "residencia"],
      tratamiento: ["N_TARV", "Porc_caducados", "N_instituciones_disp_TARV", "Prop_perdida_seguimiento", "N_DTG_tto", "Prop_DTG_tto", "Biterapia",
        "Prop_biterapia", "esquemas", "tarv_institucion", "meses_dispensa", "farmacos", "flujo", "cohorte"],
      laboratorio: ["Prop_indetectables", "Prop_con_info_cv", "distribucion_cd4", "Prop_con_info_cd4", "estudios_cv", "estudios_cd4"],
      prevencion: ["N_prep", "Porc_prep", "prep_institucion", "pep_episodios", "pep_personas", "pep_institucion"],
      comparador: indicadoresComparables(general.filter(r => scopes.includes(r.Provincia_atencion)))
    };
    if (regional) {
      const indicadores = indicadoresComparables(totalesRegionales());
      porSolapa.regiones = indicadores;
      porSolapa.mapa = [...indicadores, "Porc_en_TARV_regional"];
    }
    return window.listadoDefinicionesSVIH(datos.ambito, paginas.map(([id, titulo]) => [titulo, porSolapa[id] || []]));
  }

  function mapaRegional(host){
    const totales=totalesRegionales(),etiquetas={...campos,Porc_en_TARV:'% de personas en TARV por región de atención'};
    const ids=indicadoresComparables(totales.filter(r=>Object.hasOwn(datos.codigosArea,r.Provincia_atencion))).flatMap(id=>{
      if(!window.esIndicadorGeneroSVIH(id))return [id];
      return window.opcionesMapaGeneroSVIH(id).map(o=>{etiquetas[o.id]=o.etiqueta;return o.id;});
    });
    ids.splice(ids.includes('N_TARV')?1:0,0,'Porc_en_TARV');
    if(!ids.includes(indicadorMapaRegional))indicadorMapaRegional=ids[0];
    const provincia=totales.find(r=>esPBA(r.Provincia_atencion));
    const baseRegiones=totales.filter(r=>Object.hasOwn(datos.codigosArea,r.Provincia_atencion));
    const valor=(r,id)=>{
      if(!r)return null;
      if(id==='Porc_en_TARV')return numeric(r.N_TARV)&&provincia?.N_TARV>0?100*r.N_TARV/provincia.N_TARV:null;
      return window.coberturaInsuficienteSVIH(r,id)?null:valorComparable(r,id);
    };
    const pagina=el('div','comparativo-grid mapa-regional-grid'),selector=el('div','selector-comparativo');
    const buscar=el('input','buscar-indicador'),lista=el('div','lista-indicadores');
    buscar.type='search';buscar.placeholder='Buscar indicador…';buscar.setAttribute('aria-label','Buscar indicador');
    selector.append(el('div','encabezado-selector','Indicador (1)'),buscar,lista);
    const vista=el('div','comparativo-vista'),cabecera=el('div','cabecera-comparativo');
    const titulo=el('h3','titulo-comparativo'),orden=el('button','boton-orden-historico');
    orden.type='button';cabecera.append(titulo,orden);
    const cuerpo=el('div','comparativo-cuerpo'),mapaHost=el('div','comparativo-mapa');
    const ranking=el('div','comparativo-barras');
    cuerpo.append(mapaHost,ranking);vista.append(cabecera,cuerpo);
    const definicion=el('section','definicion-indicador definicion-indicador-en-recuadro');
    definicion.setAttribute('aria-label','Definición del indicador seleccionado');definicion.tabIndex=0;
    pagina.append(selector,vista,definicion);host.append(pagina);
    let mapaDibujado=null;
    function dibujar(){
      const id=indicadorMapaRegional,etiqueta=etiquetas[id];
      const pct=window.esPorcentajeIndicadorSVIH(id,etiqueta)||id==='Variación_TARV';
      const edad=id.startsWith('Mediana_edad_tarv_');
      const formato=v=>numeric(v)?f(v,pct||edad||window.esPromedioLaboratorioSVIH(id)?1:0)+(pct?'%':edad?' años':''):'—';
      const filas=baseRegiones.map(r=>({
        codigo:datos.codigosArea[r.Provincia_atencion],
        region:r.Provincia_atencion,valor:valor(r,id),insuficiente:window.coberturaInsuficienteSVIH(r,id)
      }));
      titulo.textContent=etiqueta;
      const valorProvincial=valor(provincia,id);
      orden.textContent=ordenMapaRegional==='valor'?'↓ Valor':'Área sanitaria';
      orden.setAttribute('aria-label','Ordenar regiones por '+(ordenMapaRegional==='valor'?'número de región':'valor'));
      if(mapaDibujado!==id){
        const mostrarProvincial=id!=='Porc_en_TARV'&&id!=='Porc_prep';
        window.crearMapaRegionesSVIH(mapaHost,filas,{formato,provincial:valorProvincial,provincialInsuficiente:window.coberturaInsuficienteSVIH(provincia,id),mostrarProvincial,
          tituloExportacion:etiqueta+' · Áreas sanitarias · '+datos.fecha});
        window.mostrarDefinicionIndicadorSVIH(definicion,id === "Porc_en_TARV" ? "Porc_en_TARV_regional" : id, datos.ambito);
        mapaDibujado=id;
      }
      filas.sort((a,b)=>{
        if(ordenMapaRegional==='valor'){
          if(numeric(a.valor)!==numeric(b.valor))return numeric(a.valor)?-1:1;
          if(numeric(a.valor)&&a.valor!==b.valor)return b.valor-a.valor;
        }
        return roman(a.region)-roman(b.region);
      });
      ranking.replaceChildren();
      barras(ranking,[...filas,{region:'Total provincial',valor:valorProvincial,insuficiente:window.coberturaInsuficienteSVIH(provincia,id)}],'region','valor',null,{horizontal:true,formato});
      const grafico=ranking.querySelector('.grafico-svg');
      if(grafico){grafico.dataset.tituloExportacion=etiqueta;grafico.dataset.ambitoExportacion='Áreas sanitarias';}
    }
    orden.onclick=()=>{ordenMapaRegional=ordenMapaRegional==='valor'?'region':'valor';dibujar()};
    for(const id of ids){
      const fila=el('label'),radio=el('input');
      radio.type='radio';radio.name='indicador-mapa-regional';radio.value=id;radio.checked=id===indicadorMapaRegional;
      fila.append(radio,el('span',null,etiquetas[id]));lista.append(fila);
      radio.onchange=()=>{indicadorMapaRegional=id;dibujar()};
    }
    buscar.oninput=()=>{for(const fila of lista.children)fila.hidden=!norm(fila.textContent).includes(norm(buscar.value))};
    dibujar();
  }
  function ajustarTitulos(){document.querySelectorAll('.territorial-tarjeta .rotulo').forEach(x=>{let n=12;x.style.fontSize=n+'px';while(x.scrollHeight>x.clientHeight+1&&n>9){n-=.25;x.style.fontSize=n+'px'}})}
  // Editorial 3.0: reservar la misma cabecera/navegación en hospital y región.
  function distribuirEspacio(){
    if(innerWidth<700)return;
    const main=document.querySelector("main");
    main.style.setProperty("--top-titulo","181px");main.style.setProperty("--top-filtros","137px");main.style.setProperty("--top-datos","224px");main.style.setProperty("--alto-vista","478px");
  }
  function mostrar(){
    const informes=activa==='definiciones';
    $('titulo-vista').parentElement.querySelector('.buscar-definiciones')?.remove();
    botonInforme.hidden=!informes; const partes=['Tablero por área sanitaria y hospital',datos.jurisdiccion]; if(scope()!==datos.totalArea)partes.push(scope()); document.title=partes.join(' · '); $('titulo-areas').textContent=document.title;
    actualizarInforme();
    if(!regional)u.actualizarAccesoAreas($('acceso-regiones-sanitarias'),scope(),informes);
    document.querySelector('main').dataset.vista=activa;document.querySelector('main').dataset.ambito=datos.ambito;const vista=$('vista-territorial');vista.replaceChildren();$('filtro-institucion').hidden=['comparador','regiones','mapa','definiciones'].includes(activa);$('filtro-territorio').hidden=['regiones','mapa'].includes(activa);$('titulo-vista').textContent=({general:'Personas en TARV',tratamiento:'Características del TARV',laboratorio:'Carga viral y CD4',prevencion:'Personas en PrEP',comparador:'Comparador de indicadores por institución',regiones:'Comparador de indicadores por región sanitaria',mapa:'Mapa de regiones sanitarias',definiciones:'Definición de indicadores'})[activa];nav.querySelectorAll('a').forEach(a=>{a.classList.toggle('activo',a.dataset.pagina===activa);if(a.dataset.pagina===activa)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});distribuirEspacio();if(activa==='general'){const titulo=$('titulo-vista');titulo.append(el('small','subtitulo-tarv',' en el subsector público de salud'));titulo.querySelector('.subtitulo-tarv').append(window.botonAyudaSVIH('N_TARV'));resumenGeneral(vista);}if(activa==='tratamiento')tratamiento(vista);if(activa==='laboratorio')laboratorio(vista);if(activa==='prevencion')prevencion(vista);if(activa==='comparador'||activa==='regiones')comparador(vista,activa==='regiones');if(activa==='mapa')mapaRegional(vista);if(activa==='definiciones'){tablaDefiniciones(vista, $('titulo-vista'), definicionesTerritoriales());nota(vista,'SVIH: Sistema de gestión de insumos de VIH. TARV: Tratamiento antirretroviral. SNVS: Sistema Nacional de Vigilancia de la Salud.');}ajustarTitulos();}
  function reiniciarInstitucion(){cerrarInstituciones();buscarInstitucion.value='';seleccionComparador=null;cargarInstituciones(true);mostrar();}
  $('provincia').onchange=reiniciarInstitucion;
  window.addEventListener('pageshow',()=>setTimeout(()=>{
    const jurisdiccion=$('jurisdiccion-area');
    jurisdiccion.selectedIndex=[...jurisdiccion.options].findIndex(o=>o.defaultSelected);
    $('provincia').value=datos.totalArea;reiniciarInstitucion();
  },0));
  selectorInstitucion.onchange=()=>{mostrarInstitucionElegida();mostrar()};
  function ruta(){activa=paginas.some(([id])=>id===location.hash.slice(1))?location.hash.slice(1):'general';cargarInstituciones();mostrar()}window.addEventListener('hashchange',ruta);window.addEventListener('resize',()=>{if(activa==='definiciones')distribuirEspacio();else mostrar()});ruta();
})();
