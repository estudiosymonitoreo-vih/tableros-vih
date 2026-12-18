// Autor: Ariel Adaszko
"use strict";
// Mapa vectorial local. No carga teselas, fuentes, nombres geográficos ni servicios externos.
window.crearMapaSVIH = (() => {
  const colorHospitalSeleccionado = "#15803d";
  const base = JSON.parse(document.getElementById("cartografia-tablero").textContent);
  const ns = "http://www.w3.org/2000/svg";
  const svg = (tag, attrs = {}, text) => {
    const e = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text !== undefined) e.textContent = text;
    return e;
  };
  const fmt = n => Number.isFinite(n) ? new Intl.NumberFormat("es-AR").format(n) : "—";
  const project = ([lon, lat]) => [lon, -180 / Math.PI * Math.log(Math.tan(Math.PI / 4 + Math.max(-85, Math.min(85, lat)) * Math.PI / 360))];
  function path(geometry) {
    const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.type === "MultiPolygon" ? geometry.coordinates : [];
    return polygons.map(p => p.map(r => r.map((c, i) => {
      const [x, y] = project(c);
      return (i ? "L" : "M") + x.toFixed(6) + " " + y.toFixed(6);
    }).join("") + "Z").join("")).join("");
  }
  // Las geometrías se proyectan una vez, no por punto ni por evento de zoom.
  const paises = base.paises.features.map(f => path(f.geometry));
  const provincias = base.provincias.features.map(f => path(f.geometry));
  const normalizar = s => String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/, argentina$/,"").replace(/^provincia de /,"").replace(/^ciudad autonoma de buenos aires$/,"ciudad de buenos aires").replace(/^caba$|^caba, argentina$/,"ciudad de buenos aires").trim();
  // Posiciones de rótulos y burbujas agregadas; nunca sustituyen coordenadas institucionales.
  const rotulos = {'buenos aires':[-60,-36.8],'ciudad de buenos aires':[-55.8,-35.5],catamarca:[-67.6,-26.1],chaco:[-60.5,-26.1],chubut:[-68.3,-43.5],cordoba:[-64,-32.2],corrientes:[-57.8,-28.8],'entre rios':[-59.2,-32.4],formosa:[-59.5,-24.5],jujuy:[-65.9,-23], 'la pampa':[-65,-37.6],'la rioja':[-67,-29.6],mendoza:[-69,-34.3],misiones:[-54.6,-26.9],neuquen:[-70,-38.5],'rio negro':[-67,-40.8],salta:[-64.1,-24.6],'san juan':[-68.8,-30.8],'san luis':[-66,-33.7],'santa cruz':[-69,-49.5],'santa fe':[-61,-30.9],'santiago del estero':[-63.4,-28], 'tierra del fuego':[-67.5,-54.4],tucuman:[-65.3,-26.9]};
  const coordenadas = g => g.type === 'Polygon' ? g.coordinates.flat() : g.type === 'MultiPolygon' ? g.coordinates.flat(2) : [];
  function contienePunto(geometry, punto) {
    const anillo = a => {let dentro=false;for(let i=0,j=a.length-1;i<a.length;j=i++){
      const [x,y]=a[i],[u,v]=a[j];
      if((y>punto[1])!==(v>punto[1])&&punto[0]<(u-x)*(punto[1]-y)/(v-y)+x)dentro=!dentro;
    }return dentro;};
    const poligonos=geometry.type==='Polygon'?[geometry.coordinates]:geometry.type==='MultiPolygon'?geometry.coordinates:[];
    return poligonos.some(p=>anillo(p[0])&&!p.slice(1).some(anillo));
  }
  // Provincia geográfica de la institución; no confundir con su jurisdicción de atención.
  const cacheProvincia=new Map();
  const provinciasPorPunto=base.provincias.features.slice().sort((a,b)=>Number(normalizar(b.id)==='ciudad de buenos aires')-Number(normalizar(a.id)==='ciudad de buenos aires'));
  function provinciaDePunto(r){const clave=`${r.Longitud},${r.Latitud}`;
    if(!cacheProvincia.has(clave))cacheProvincia.set(clave,provinciasPorPunto.find(p=>contienePunto(p.geometry,[r.Longitud,r.Latitud]))||null);
    return cacheProvincia.get(clave);
  }
  // Límites públicos en gris, detrás de los puntos y textos. Se dibuja solo lo visible.
  const capasDetalle=[['departamentos',12,.55],['barrios_caba',.45,.6],['localidades_ba',.8,.5]];
  const cacheDetalle={};
  const claveCaba="ciudad de buenos aires", anchoDetalleCaba=.7;
  const cacheLimitesCaba = new Map();
  function limitesInternosCaba(comunas = false) {
    if (cacheLimitesCaba.has(comunas)) return cacheLimitesCaba.get(comunas);
    const geometrías = comunas ? comunasParaExportacion().map(f => f.geometria) :
      (base.barrios_caba?.features || []).map(f => f.geometry);
    const aristas=new Map();
    for(const geometry of geometrías){
      const poligonos=geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates;
      for(const poligono of poligonos)for(const anillo of poligono)for(let i=1;i<anillo.length;i++){
        const extremos=[anillo[i-1],anillo[i]];
        const clave=extremos.map(p=>p.map(v=>v.toFixed(6)).join(',')).sort().join(';');
        const arista=aristas.get(clave);
        if (arista) arista.compartida ||= arista.geometry !== geometry;
        else aristas.set(clave, {extremos, geometry, compartida:false});
      }
    }
    const trazado=[...aristas.values()].filter(a=>a.compartida)
      .map(({extremos})=>extremos.map((p,i)=>(i?'L':'M')+project(p).join(' ')).join('')).join('');
    cacheLimitesCaba.set(comunas, trazado);
    return trazado;
  }
  function crearDetalleCartografico(mapa,antes=null,detalleCaba=false){
    const capas=capasDetalle.map(([nombre,umbral,grosor])=>{const g=svg('g',{class:'limites-'+nombre,fill:'none',stroke:'#8d9298','stroke-opacity':.65,'pointer-events':'none'});mapa.insertBefore(g,antes);return{nombre,umbral,grosor,g,clave:''}});
    return vista=>capas.forEach(c=>{
      if(vista.w>(detalleCaba&&c.nombre==="barrios_caba"?anchoDetalleCaba:c.umbral)){c.g.style.display='none';return}c.g.style.display='';
      if(detalleCaba&&c.nombre==='barrios_caba'){
        if(!c.g.firstChild)c.g.append(svg('path',{d:limitesInternosCaba(),'stroke-width':c.grosor,'vector-effect':'non-scaling-stroke'}));
        return;
      }
      if(!cacheDetalle[c.nombre])cacheDetalle[c.nombre]=(base[c.nombre]?.features||[]).map((f,i)=>{const p=coordenadas(f.geometry).map(project),xs=p.map(p=>p[0]),ys=p.map(p=>p[1]);return{i,geometry:f.geometry,b:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}});
      const visibles=cacheDetalle[c.nombre].filter(f=>(!detalleCaba||c.nombre!=='departamentos'||vista.w>anchoDetalleCaba||normalizar(base.departamentos.features[f.i].properties.provincia)!==claveCaba)&&f.b[0]<=vista.x+vista.w&&f.b[2]>=vista.x&&f.b[1]<=vista.y+vista.h&&f.b[3]>=vista.y),clave=visibles.map(f=>f.i).join(',');
      if(c.clave===clave)return;c.clave=clave;c.g.replaceChildren(...visibles.map(f=>{if(!f.d)f.d=path(f.geometry);return svg('path',{d:f.d,'stroke-width':c.grosor,'vector-effect':'non-scaling-stroke'})}));
    });
  }
  // Matriz QR de https://estudiosymonitoreo-vih.github.io/tableros-vih/index.html, incorporada para exportar también sin conexión.
  const qrPortal = [
    "1111111000001100100001000010101111111",
    "1000001001111101100011111101101000001",
    "1011101011011010001001110011101011101",
    "1011101010110000010010111111101011101",
    "1011101010100001111111010110101011101",
    "1000001010100011010011001001101000001",
    "1111111010101010101010101010101111111",
    "0000000011110110011001111000100000000",
    "1011111000100011100101000100001111100",
    "0100000011011101011010101100100100110",
    "1100111000101001101100100001011011011",
    "0001010110001001001111101011111100001",
    "1011111000110101110100000111011011111",
    "0001000111000100100110010100110100000",
    "0110001111101101101010100111100111011",
    "1111010000001010100110010001011110000",
    "0000111110010000001011111110011110101",
    "1101110101001101100000000100100100010",
    "0001111101011110000011111011001100011",
    "1001010100000110100001110010110110001",
    "0101001110001000010000111110011010100",
    "0100110110000000011111110100110001000",
    "1001111110001111110001001001000111011",
    "0100000011010100111111100001101110011",
    "0110001110100010100101001111001010101",
    "1001110001110011001011101110100001000",
    "1010101100100101111100101111111111111",
    "1011100111100111001111000011001000001",
    "1001001111000001011100110110111111101",
    "0000000011110110101100010001100011000",
    "1111111000001001101000100010101010111",
    "1000001010000101000000001000100011001",
    "1011101010011110001111111111111110111",
    "1011101010001001110000010100011010101",
    "1011101010111110010011000110010000111",
    "1000001000011000101001100001110010001",
    "1111111011101110010000111110010010111"
  ];

  function repartirTexto(ctx,texto,ancho) {
    const lineas = [];
    for (const palabra of texto.split(/\s+/)) {
      const ultima = lineas.at(-1);
      if (ultima && ctx.measureText(ultima + " " + palabra).width <= ancho)
        lineas[lineas.length - 1] += " " + palabra;
      else lineas.push(palabra);
    }
    return lineas;
  }

  async function exportarImagen(dibujo, titulo, leyenda, escala, rango, grafico=false, anchoInstituciones=600) {
    const margen = 20, vista = dibujo.viewBox.baseVal;
    const ancho = grafico ? Math.max(640, Math.min(3000, Math.ceil(vista.width)+2*margen)) : anchoInstituciones+2*margen;
    const altoMapa = grafico ? Math.max(85,Math.min(4000,Math.round(vista.height/vista.width*(ancho-2*margen)))) : 520;
    const lienzo = document.createElement("canvas");
    const ctx = lienzo.getContext("2d");
    ctx.font = "bold 20px Arial";
    const lineas = repartirTexto(ctx,titulo,ancho-2*margen);
    ctx.font = "13px Arial";
    const anchoPie=ancho-110;
    const pie=[...leyenda,"Elaboración a cargo de la DRVIHyT · Ministerio de Salud de la Nación"]
      .flatMap(entrada=>{
        const {texto,color}=typeof entrada==="string"?{texto:entrada}:entrada;
        return repartirTexto(ctx,texto,anchoPie-24).map((linea,i)=>({linea,color:i===0?color:null,sangria:color?18:0}));
      });
    const yMapa = margen + lineas.length * 25, alto = yMapa + altoMapa + Math.max(120, 45+pie.length*18+(rango?19:0));
    lienzo.width = ancho * escala;
    lienzo.height = alto * escala;
    ctx.scale(escala, escala);
    ctx.fillStyle = "#242c50";
    ctx.fillRect(0, 0, ancho, alto);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 20px Arial";
    lineas.forEach((linea, i) => ctx.fillText(linea, margen, margen + 18 + i * 25));
    const copia = dibujo.cloneNode(true);
    copia.setAttribute("width", (ancho - 2 * margen) * escala);
    copia.setAttribute("height", altoMapa * escala);
    copia.querySelectorAll('[vector-effect="non-scaling-stroke"][stroke-width]').forEach(elemento => {
      elemento.setAttribute("stroke-width", Number(elemento.getAttribute("stroke-width")) * escala);
    });
    const urlSvg = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copia)], {type:"image/svg+xml"}));
    try {
      const imagen = new Image();
      imagen.src = urlSvg;
      await imagen.decode();
      ctx.fillStyle = grafico ? "#242c50" : "#e3edf1";
      ctx.fillRect(margen, yMapa, ancho - 2 * margen, altoMapa);
      ctx.drawImage(imagen, margen, yMapa, ancho - 2 * margen, altoMapa);
    } finally {
      URL.revokeObjectURL(urlSvg);
    }
    let y = yMapa + altoMapa + 24;
    if (rango) {
      const gradiente = ctx.createLinearGradient(margen, y, margen + 115, y);
      gradiente.addColorStop(0, rango[3] ?? (rango[2] ? "#678dc6" : "#b9ddf4"));
      gradiente.addColorStop(1, rango[4] ?? (rango[2] ? "#678dc6" : "#146fc7"));
      ctx.fillStyle = gradiente;
      ctx.fillRect(margen, y - 9, 115, 9);
      ctx.fillStyle = "#fff";
      ctx.font = "13px Arial";
      ctx.fillText(rango[0] === rango[1] ? rango[0] : rango[0] + " a " + rango[1], margen + 125, y);
      y += 19;
    }
    ctx.fillStyle = "#fff";
    ctx.font = "13px Arial";
    for (const {linea,color,sangria} of pie) {
      if(color){
        ctx.fillStyle=color;
        ctx.fillRect(margen,y-9,10,10);
        ctx.fillStyle="#fff";
      }
      ctx.fillText(linea,margen+sangria,y,anchoPie-sangria);
      y += 18;
    }
    const lado = qrPortal.length + 8, xQr = ancho - margen - lado, yQr = alto - margen - lado;
    ctx.fillRect(xQr, yQr, lado, lado);
    ctx.fillStyle = "#000";
    qrPortal.forEach((fila, dy) => Array.from(fila).forEach((modulo, dx) => {
      if (modulo === "1") ctx.fillRect(xQr + 4 + dx, yQr + 4 + dy, 1, 1);
    }));
    const png = await new Promise(resolve => lienzo.toBlob(resolve, "image/png"));
    if (!png) throw new Error("No se pudo crear el PNG");
    const url = URL.createObjectURL(png), enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = titulo.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + escala + "x.png";
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const selectorGraficos="svg.grafico-svg, svg.dona-svg, svg.medidor-lineal, .cd4-barra";
  const graficosRegistrados=new WeakSet();
  const piesGraficos=new Map();

  function copiarGrafico(original) {
    if(original.matches(".cd4-barra")){
      const dibujo=svg("svg",{viewBox:"0 0 600 55"});
      let x=0;
      for(const segmento of original.children){
        const ancho=parseFloat(segmento.style.width)*6;
        if(!(ancho>0))continue;
        dibujo.append(svg("rect",{x,y:8,width:ancho,height:30,fill:segmento.style.background}));
        if(ancho>=32)dibujo.append(svg("text",{x:x+ancho/2,y:28,"text-anchor":"middle",fill:"#fff","font-size":12},segmento.textContent));
        x+=ancho;
      }
      return dibujo;
    }
    const dibujo=original.cloneNode(true);
    const nodos=[original,...original.querySelectorAll("*")];
    const propiedades=["fill","fill-opacity","stroke","stroke-width","stroke-opacity","stroke-dasharray","stroke-dashoffset",
      "font-size","font-weight","font-family","text-anchor","paint-order","opacity"];
    [dibujo,...dibujo.querySelectorAll("*")].forEach((copia,i)=>{
      const estilo=getComputedStyle(nodos[i]);
      for(const propiedad of propiedades)copia.style.setProperty(propiedad,estilo.getPropertyValue(propiedad));
    });
    for(const rotulo of dibujo.querySelectorAll("[data-solo-png]"))rotulo.removeAttribute("visibility");
    for(const barra of dibujo.querySelectorAll("rect[data-rotulo-png]")){
      const x=Number(barra.getAttribute("x"))+Number(barra.getAttribute("width"))/2;
      const y=Math.max(10,Number(barra.getAttribute("y"))-4);
      dibujo.append(svg("text",{x,y,fill:"#fff","font-size":11,"font-weight":700,
        "font-family":"Arial, sans-serif","text-anchor":"end"},barra.dataset.rotuloPng));
    }
    return dibujo;
  }

  function rotularDonaGenero(dibujo) {
    dibujo.setAttribute("viewBox","0 0 450 315");
    const centroX=165,centroY=199,anillo=svg("g",{transform:"translate(15 79)"});
    const porciones=[...dibujo.querySelectorAll("circle[data-categoria]")];
    const chicas=[];
    let acumulado=0;
    dibujo.append(anillo);
    for(const porcion of porciones){
      anillo.append(porcion);
      const proporcion=Number(porcion.dataset.porcentaje)/100;
      const angulo=(acumulado+proporcion/2)*2*Math.PI-Math.PI/2;
      acumulado+=proporcion;
      const texto=porcion.querySelector("title").textContent;
      if(proporcion<.15){
        chicas.push({angulo,texto,color:porcion.getAttribute("stroke")});
        continue;
      }
      const x=centroX+83*Math.cos(angulo),y=centroY+83*Math.sin(angulo);
      const separador=texto.lastIndexOf(": ");
      const rotulo={x,fill:"#18284b","text-anchor":"middle","font-family":"Arial, sans-serif","font-size":12,"font-weight":700};
      dibujo.append(svg("text",{...rotulo,y:y-2},texto.slice(0,separador)),
        svg("text",{...rotulo,y:y+12},texto.slice(separador+2)));
    }
    chicas.forEach(({angulo,texto,color},i)=>{
      const x=centroX+110*Math.cos(angulo),y=centroY+110*Math.sin(angulo);
      const fila=16+i*14,quiebre=centroX+116*Math.cos(angulo);
      dibujo.append(svg("polyline",{points:`${x},${y} ${quiebre},${fila-4} 302,${fila-4}`,fill:"none",stroke:color,"stroke-width":1}),
        svg("text",{x:307,y:fila,fill:"#fff","font-family":"Arial, sans-serif","font-size":11},texto));
    });
    return dibujo;
  }

  function agregarDescargasGraficos() {
    for(const [grafico,pie] of piesGraficos){
      if(!grafico.isConnected){
        if(pie.classList.contains("pie-periodo"))pie.querySelector("button")?.remove();
        else pie.remove();
        piesGraficos.delete(grafico);
      }
    }
    for(const original of principal.querySelectorAll(selectorGraficos)){
      if(graficosRegistrados.has(original))continue;
      const panel=original.closest(".grafico-panel,.comparativo-barras,.tarjeta");
      if(!panel||original.matches(".dtg .medidor-lineal,.biterapia .medidor-lineal,.recomendado .medidor-lineal"))continue;
      graficosRegistrados.add(original);
      const pie=panel.querySelector(":scope > .pie-periodo")||document.createElement("div");
      const boton=document.createElement("button");
      pie.classList.add("descarga-grafico-svih");
      boton.type="button";
      boton.textContent="↓ PNG";
      boton.title="Descargar gráfico en alta resolución";
      boton.setAttribute("aria-label",boton.title);
      boton.onclick=async()=>{
        boton.disabled=true;
        boton.textContent="↓ PNG";
        try{
          const alcanceNacional=panel.matches(".perfil-residencia");
          const titulo=original.dataset.tituloExportacion||panel.dataset.tituloExportacion||
            (alcanceNacional?original.getAttribute("aria-label"):panel.querySelector(".rotulo")?.textContent)||
            original.getAttribute("aria-label")||"Gráfico";
          const jurisdiccion=original.dataset.ambitoExportacion??(alcanceNacional?"Argentina":
            document.querySelector("#provincia")?.selectedOptions[0]?.textContent);
          const hospital=original.dataset.ambitoExportacion===undefined&&!alcanceNacional&&!document.querySelector("#filtro-institucion")?.hidden?
            document.querySelector("#institucion")?.selectedOptions[0]?.textContent:null;
          const nombreHospital=hospital&&!/^(total\b|pa[ií]s$|provincia (?:de )?buenos aires$)/i.test(hospital.trim())?hospital:null;
          const contexto=[jurisdiccion==="País"?"Argentina":jurisdiccion,nombreHospital].filter(Boolean);
          const leyenda=[...panel.querySelectorAll(".leyenda > span")].map(item=>({
            texto:item.textContent.trim(),color:item.querySelector("i")?.style.background
          }));
          const copia=copiarGrafico(original);
          const dibujo=panel.matches(".perfil-genero")?rotularDonaGenero(copia):copia;
          const fecha=document.querySelector("#fecha")?.textContent.replace(/^(?:Fecha|Corte):\s*/i,"").trim();
          const notaInteranual=original.matches(".evolucion-interanual-svg")?
            panel.querySelector(".evolucion-contenido .nota")?.textContent.trim():null;
          if(notaInteranual)leyenda.push(notaInteranual);
          else if(fecha)leyenda.push("Fecha de corte: "+fecha);
          const recuentos=JSON.parse(panel.dataset.recuentosPng||"[]");
          await exportarImagen(dibujo,[titulo,...contexto].join(" · "),
            [...recuentos,...leyenda,"Fuente: SVIH / SISA"],3,null,true);
        }catch{
          boton.textContent="Reintentar";
        }finally{
          boton.disabled=false;
        }
      };
      pie.append(boton);
      piesGraficos.set(original,pie);
      if(pie.isConnected)continue;
      if(panel.matches(".grafico-panel"))panel.append(pie);
      else original.after(pie);
    }
  }

  const principal=document.querySelector("main");
  if(principal){
    new MutationObserver(agregarDescargasGraficos).observe(principal,{childList:true,subtree:true});
    agregarDescargasGraficos();
  }

  function controlExportacion(host, titulo, crearImagen, opcionesInstituciones, barra = host) {
    host.classList.add("mapa-con-descarga");
    const menu = document.createElement(opcionesInstituciones ? "details" : "div");
    menu.className = "mapa-exportacion";
    const estado = document.createElement("span");
    estado.setAttribute("role", "status");
    function agregarBoton(contenedor, texto) {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.textContent = texto;
      contenedor.append(boton);
      return boton;
    }
    let descargando = false;
    async function descargar(opciones) {
        if (descargando) return;
        descargando = true;
        estado.textContent = "";
        try {
          const {mapa, leyenda, rango, instituciones, totalPersonas, tratamiento, anchoInstituciones} = crearImagen(opciones);
          const ambito = opciones?.territorio ? `${titulo} · ${opciones.territorio.titulo}` : titulo;
          const tituloPng = instituciones === undefined ? ambito :
            `${ambito} · ${fmt(instituciones)} ${instituciones === 1 ? "institución" : "instituciones"}`;
          const personas = tratamiento ?
            ` · ${fmt(totalPersonas)} ${totalPersonas === 1 ? "persona" : "personas"} con retiro de ${tratamiento}` : "";
          await exportarImagen(mapa, tituloPng + personas, leyenda, 3, rango, false, anchoInstituciones);
          if (opcionesInstituciones) menu.open = false;
        } catch {
          estado.textContent = "No se pudo descargar la imagen.";
        } finally {
          descargando = false;
        }
    }
    if (!opcionesInstituciones) {
      const boton = agregarBoton(menu, "Descargar imagen");
      boton.onclick = () => descargar();
      menu.append(estado);
      host.append(menu);
      return;
    }
    const resumen = document.createElement("summary");
    resumen.textContent = barra === host ? "Descargar imagen" : "Descargar";
    menu.append(resumen);
    const valores = agregarBoton(menu, "Solo valores");
    const nombres = agregarBoton(menu, "Valores y nombres abreviados");
    const {obtenerTerritorios, descargaCompleta = "Descargar provincia completa", completaConNombres = false} = opcionesInstituciones;
    valores.onclick = () => descargar();
    nombres.onclick = () => descargar({nombresVisibles:true});
    if (obtenerTerritorios) {
      const selectores = document.createElement("div");
      selectores.hidden = true;
      menu.append(selectores);
      const provinciaCompleta = agregarBoton(selectores, descargaCompleta);
      let nombresVisibles = false;
      provinciaCompleta.onclick = () => descargar({nombresVisibles});
      function elegirModo(incluirNombres) {
        nombresVisibles = incluirNombres;
        provinciaCompleta.hidden = incluirNombres && !completaConNombres;
        valores.setAttribute("aria-pressed", String(!incluirNombres));
        nombres.setAttribute("aria-pressed", String(incluirNombres));
        if (selectores.children.length === 1) {
          for (const {etiqueta, lugares} of obtenerTerritorios()) {
            const etiquetaSelector = document.createElement("label");
            etiquetaSelector.className = "mapa-exportacion-partido";
            etiquetaSelector.textContent = etiqueta;
            const selector = document.createElement("select");
            selector.append(new Option(lugares.length ? "Elegí una opción" : "Sin opciones disponibles", ""));
            lugares.forEach((lugar,i) => selector.append(new Option(lugar.nombre, String(i))));
            selector.disabled = !lugares.length;
            selector.onchange = () => {
              if (selector.value === "") return;
              const territorio = lugares[Number(selector.value)];
              selector.value = "";
              return descargar({nombresVisibles, territorio});
            };
            etiquetaSelector.append(selector);
            selectores.append(etiquetaSelector);
          }
        }
        selectores.hidden = false;
        estado.textContent = "";
      }
      valores.onclick = () => elegirModo(false);
      nombres.onclick = () => elegirModo(true);
      menu.addEventListener("toggle", () => {
        if (menu.open) return;
        selectores.hidden = true;
        valores.setAttribute("aria-pressed", "false");
        nombres.setAttribute("aria-pressed", "false");
      });
    }
    menu.append(estado);
    barra.append(menu);
  }

  const departamentos = base.departamentos?.features || [];
  const contornosExportacion = base.jurisdicciones_exportacion?.features || [];
  function comunasParaExportacion() {
    // Ley 1777, art. 6. Nombres según la capa de barrios del GCBA.
    const barriosPorComuna = [
      "RETIRO|SAN NICOLAS|PUERTO MADERO|SAN TELMO|MONSERRAT|CONSTITUCION",
      "RECOLETA",
      "BALVANERA|SAN CRISTOBAL",
      "BOCA|BARRACAS|PARQUE PATRICIOS|NUEVA POMPEYA",
      "ALMAGRO|BOEDO",
      "CABALLITO",
      "FLORES|PARQUE CHACABUCO",
      "VILLA SOLDATI|VILLA RIACHUELO|VILLA LUGANO",
      "LINIERS|MATADEROS|PARQUE AVELLANEDA",
      "VILLA REAL|MONTE CASTRO|VERSALLES|FLORESTA|VELEZ SARSFIELD|VILLA LURO",
      "VILLA GRAL. MITRE|VILLA DEVOTO|VILLA DEL PARQUE|VILLA SANTA RITA",
      "COGHLAN|SAAVEDRA|VILLA URQUIZA|VILLA PUEYRREDON",
      "NUÑEZ|BELGRANO|COLEGIALES",
      "PALERMO",
      "CHACARITA|VILLA CRESPO|PATERNAL|VILLA ORTUZAR|AGRONOMIA|PARQUE CHAS"
    ];
    const barrios = new Map((base.barrios_caba?.features || []).map(f => [f.properties.nombre, f.geometry]));
    return barriosPorComuna.map((grupo, i) => {
      const localidades = grupo.split("|").flatMap(barrio => {
        const geometria = barrios.get(barrio);
        if (!geometria) return [];
        return [{nombre:barrio, geometria}];
      });
      const coordenadas = localidades.flatMap(({geometria}) =>
        geometria.type === "Polygon" ? [geometria.coordinates] : geometria.coordinates);
      const nombre = `Comuna ${i + 1}`;
      return {nombre, titulo:nombre, barrios:localidades, geometria:{type:"MultiPolygon", coordinates:coordenadas}};
    });
  }
  function controlesCapas(mapa, antes, barra, jurisdiccion, recorte) {
    const esCaba = jurisdiccion === claveCaba;
    const esBuenosAires = jurisdiccion === "buenos aires";
    const admin = departamentos.filter(f => normalizar(f.properties.provincia) === jurisdiccion);
    const referencia = (base.areas_sanitarias_2020?.features || [])
      .filter(f => normalizar(f.properties.PROV) === jurisdiccion);
    const sanitarias = esBuenosAires ? contornosExportacion.filter(f => f.properties.region) : referencia;
    const denominacionesSanitarias = {
      "áreas programáticas": ["catamarca", "chubut", "tucuman"],
      "distritos sanitarios": ["formosa"],
      "zonas sanitarias": ["chaco", "jujuy", "la rioja", "misiones", "neuquen", "rio negro",
        "san juan", "san luis", "santa cruz", "santiago del estero"]
    };
    const tipoSanitario = Object.keys(denominacionesSanitarias)
      .find(tipo => denominacionesSanitarias[tipo].includes(jurisdiccion)) || "regiones sanitarias";
    const etiquetaSanitaria = tipoSanitario[0].toUpperCase() + tipoSanitario.slice(1);
    const capas = [];
    function agregar(etiqueta, disponible, inicial, obtenerTrazado, destacado = false, clipId) {
      const control = document.createElement("label");
      control.className = "mapa-capa-control";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.setAttribute("role", "switch");
      input.checked = disponible && inicial;
      input.disabled = !disponible;
      const pista = document.createElement("span");
      pista.className = "mapa-capa-pista";
      pista.setAttribute("aria-hidden", "true");
      control.append(input, pista, etiqueta);
      if (!disponible) {
        const aviso = document.createElement("small");
        aviso.textContent = "Sin cartografía";
        control.append(aviso);
      }
      barra.append(control);
      if (!disponible) return;
      const capa = svg("path", {class:"mapa-capa-limites", fill:"none",
        stroke:destacado ? "#72355f" : "#707b86", "stroke-width":destacado ? 1.5 : .75,
        "vector-effect":"non-scaling-stroke", "pointer-events":"none"});
      if (destacado) capa.setAttribute("stroke-dasharray", "5 3");
      if (clipId) capa.setAttribute("clip-path", "url(#" + clipId + ")");
      mapa.insertBefore(capa, antes);
      capas.push({etiqueta, input, capa, fuenteReferencia: Boolean(clipId && referencia.length)});
      function actualizar() {
        if (input.checked && !capa.hasAttribute("d")) capa.setAttribute("d", obtenerTrazado());
        capa.style.display = input.checked ? "" : "none";
      }
      input.addEventListener("change", actualizar);
      actualizar();
    }
    if (esCaba) {
      const disponible = Boolean(base.barrios_caba?.features.length);
      agregar("Barrios", disponible, true, () => limitesInternosCaba());
      agregar("Comunas", disponible, false, () => limitesInternosCaba(true), true);
    } else {
      agregar("Departamentos", admin.length > 0, true, () => admin.map(f => path(f.geometry)).join(""));
    }
    if (sanitarias.length) {
      agregar(etiquetaSanitaria, true, false, () => sanitarias.map(f => path(f.geometry)).join(""), true, recorte);
    }
    if (referencia.length) {
      const fuente = document.createElement("a");
      fuente.className = "mapa-capa-fuente";
      fuente.href = "https://hdl.handle.net/11336/276738";
      fuente.target = "_blank";
      fuente.rel = "noopener noreferrer";
      fuente.textContent = "Cartografía sanitaria de referencia · 2020";
      fuente.title = "Pablo Ernesto de Grande · CONICET · CC BY 4.0";
      barra.append(fuente);
    }
    return () => capas.filter(({input}) => input.checked);
  }

  function dibujarLimitesExportados(mapa, divisiones, {antes = null, recorte, grosor = .85, trazado = divisiones.map(f => path(f.geometry)).join("")} = {}) {
    if (!trazado) return;
    const atributos = {class:"limites-exportados", d:trazado,
      fill:"none", stroke:"#9ca7b2", "stroke-width":grosor,
      "vector-effect":"non-scaling-stroke"};
    if (recorte) {
      const mascara = svg("clipPath",{id:"recorte-limites"});
      mascara.append(svg("path",{d:path(recorte),"clip-rule":"evenodd"}));
      mapa.prepend(mascara);
      atributos["clip-path"] = "url(#recorte-limites)";
    }
    mapa.insertBefore(svg("path",atributos),antes);
  }

  function nombreInstitucionExportado(nombre) {
    const breve=String(nombre||"Institución").trim()
      .replace(/,\s*(?:CABA|Buenos Aires|Ciudad de Buenos Aires|Región Sanitaria [IVX\d]+)$/i,"")
      .replace(/^Hosp(?:ital|\.)?\s+(?:(?:General|Interzonal|Zonal|Gral\.?|Interz\.?|Municipal|de|Agudos)\s+)*Dr(?:a)?\.?\s+(?:Juan\s+A\.\s+)?/i,"Hosp. ")
      .replace(/^Hospital(?:\s+(?:General|Interzonal|Zonal|de|Agudos))+\s+/i,"Hosp. ")
      .replace(/^Hospital\s+/i,"Hosp. ").replace(/^Centro de Salud\s+/i,"C. de Salud ")
      .replace(/\bFERNANDEZ\b/gi,"Fernández")
      .replace(/[A-ZÁÉÍÓÚÑÜ]{4,}/g,p=>p[0]+p.slice(1).toLocaleLowerCase("es"));
    return breve.length>25?breve.slice(0,24).trimEnd()+"…":breve;
  }

  function rotularInstitucionesExportadas(mapa, marcas, unidad, origenX, origenY, ocupados) {
    const medidor=document.createElement("canvas").getContext("2d");
    const libre=c=>c.x>=2&&c.y>=2&&c.x+c.w<=598&&c.y+c.h<=518&&
      !ocupados.some(o=>c.x<o.x+o.w&&o.x<c.x+c.w&&c.y<o.y+o.h&&o.y<c.y+c.h);
    const rotulo=(x,y,tamano,texto,negrita)=>svg("text",{
      x:origenX+x*unidad,y:origenY+y*unidad,"text-anchor":"middle","font-family":"Arial",
      "font-size":tamano*unidad,"font-weight":negrita?700:400,fill:"#172b40",
      stroke:"#fff","stroke-width":1.8*unidad,"paint-order":"stroke","stroke-linejoin":"round"
    },texto);
    let fuera=0,ancho=600;
    for(const marca of marcas){
      const {x,y,cx,cy,texto,nombre}=marca;
      medidor.font="7px Arial";
      const wNombre=Math.ceil(medidor.measureText(nombre).width)+8;
      medidor.font="bold 11px Arial";
      const wValor=Math.ceil(medidor.measureText(texto).width)+8;
      const arriba={x:x-wValor/2,y:y-20,w:wValor,h:13};
      const abajo={x:x-wNombre/2,y:y+7,w:wNombre,h:10};
      if(libre(arriba)&&libre(abajo)){
        ocupados.push(arriba,abajo);
        marca.etiquetas=[rotulo(x,y-9,11,texto,true),rotulo(x,y+15,7,nombre,false)];
        continue;
      }
      const w=Math.max(wValor,wNombre),h=25;
      let caja;
      for(let distancia=18;distancia<=144&&!caja;distancia+=9){
        const posiciones=[[x-w/2,y+distancia],[x-w/2,y-distancia-h],
          [x+distancia,y-h/2],[x-distancia-w,y-h/2],[x+distancia,y+distancia],
          [x-distancia-w,y+distancia],[x+distancia,y-distancia-h],[x-distancia-w,y-distancia-h]];
        caja=posiciones.map(([x,y])=>({x,y,w,h})).find(libre);
      }
      if(!caja){
        caja={x:610+Math.floor(fuera/19)*260,y:8+(fuera%19)*27,w,h};
        fuera++;
        ancho=Math.max(ancho,caja.x+260);
      }
      ocupados.push(caja);
      const hastaX=Math.max(caja.x,Math.min(x,caja.x+caja.w)),hastaY=Math.max(caja.y,Math.min(y,caja.y+caja.h));
      mapa.append(svg("line",{x1:cx,y1:cy,x2:origenX+hastaX*unidad,y2:origenY+hastaY*unidad,
        stroke:"#63788c","stroke-width":".55","vector-effect":"non-scaling-stroke"}));
      marca.etiquetas=[rotulo(caja.x+w/2,caja.y+10,11,texto,true),rotulo(caja.x+w/2,caja.y+20,7,nombre,false)];
    }
    if(ancho>600)mapa.setAttribute("viewBox",[origenX,origenY,ancho*unidad,520*unidad].join(" "));
    return ancho;
  }

  function rotularBarriosExportados(mapa, barrios, unidad, origenX, origenY, ocupados, cruza) {
    const medidor = document.createElement("canvas").getContext("2d");
    medidor.font = "10px Arial";
    const plano = punto => {
      const [x,y] = project(punto);
      return [(x-origenX)/unidad,(y-origenY)/unidad];
    };
    for (const {nombre, geometria} of barrios) {
      const poligonos = geometria.type === "Polygon" ? [geometria.coordinates] : geometria.coordinates;
      const barrio = {type:"MultiPolygon", coordinates:poligonos.map(p => p.map(a => a.map(plano)))};
      const puntos = coordenadas(barrio);
      const xs = puntos.map(p => p[0]), ys = puntos.map(p => p[1]);
      const izq = Math.min(...xs), der = Math.max(...xs), sup = Math.min(...ys), inf = Math.max(...ys);
      const cx = (izq+der)/2, cy = (sup+inf)/2;
      const texto = nombre.toLocaleLowerCase("es").replace(/(^| )(?!del\b)(\p{L})/gu, (_, espacio, letra) => espacio+letra.toUpperCase());
      const w = Math.ceil(medidor.measureText(texto).width)+4, h = 13;
      const candidatos = [];
      for (let i=1;i<12;i++) for (let j=1;j<12;j++) {
        const x = izq+(der-izq)*i/12, y = sup+(inf-sup)*j/12;
        candidatos.push({x:x-w/2,y:y-h/2,w,h,distancia:(x-cx)**2+(y-cy)**2});
      }
      candidatos.sort((a,b) => a.distancia-b.distancia);
      const caja = candidatos.find(c => c.x>=2 && c.y>=2 && c.x+w<=598 && c.y+h<=518 &&
        contienePunto(barrio,[c.x+w/2,c.y+h/2]) && !ocupados.some(o => cruza(c,o)));
      if (!caja) continue;
      ocupados.push(caja);
      mapa.append(svg("text", {x:origenX+(caja.x+w/2)*unidad,y:origenY+(caja.y+10)*unidad,
        "text-anchor":"middle","font-family":"Arial","font-size":10*unidad,fill:"#747d85",
        stroke:"#f5f5ee","stroke-width":1.5*unidad,"paint-order":"stroke"},texto));
    }
  }

  function mapaJurisdiccionExportado(geometria, filas, territorio, codigoRegion, cantidad, tratamiento, nombre, {nombresVisibles = false, territorio: recorte, capasActivas, cantidadVisible = () => true, hospitalSeleccionado} = {}) {
    const jurisdiccion = normalizar(territorio);
    codigoRegion = recorte?.codigoRegion || codigoRegion;
    // El perímetro y las divisiones internas salen de la misma capa del IGN.
    const contorno = contornosExportacion.find(f => codigoRegion ?
      normalizar(f.properties.region) === codigoRegion :
      normalizar(f.properties.provincia) === jurisdiccion);
    geometria = recorte?.geometria || contorno?.geometry || geometria;
    const vertices = coordenadas(geometria).map(project);
    const xs = vertices.map(p => p[0]), ys = vertices.map(p => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const ancho = Math.max(maxX - minX, 0.005), alto = Math.max(maxY - minY, 0.005);
    const unidad = Math.max(ancho / 550, alto / 470);
    const origenX = (minX + maxX - 600 * unidad) / 2;
    const origenY = (minY + maxY - 520 * unidad) / 2;
    const mapa = svg("svg", {viewBox:`${origenX} ${origenY} ${600 * unidad} ${520 * unidad}`});
    mapa.append(svg("path", {d:path(geometria), fill:"#f5f5ee", stroke:"#52677e",
      "stroke-width":"1.2", "vector-effect":"non-scaling-stroke", "fill-rule":"evenodd"}));
    const divisiones = capasActivas || (recorte && !codigoRegion) ? [] : departamentos.filter(f => codigoRegion ?
      normalizar(f.properties.region) === codigoRegion :
      normalizar(f.properties.provincia) === jurisdiccion);
    if (capasActivas) {
      const clip = svg("clipPath", {id:"recorte-limites"});
      clip.append(svg("path", {d:path(geometria), "clip-rule":"evenodd"}));
      mapa.prepend(clip);
      for (const {capa} of capasActivas) {
        const copia = capa.cloneNode(false);
        copia.setAttribute("clip-path", "url(#recorte-limites)");
        mapa.append(copia);
      }
    } else {
      dibujarLimitesExportados(mapa,divisiones,{recorte:geometria,
        trazado:!recorte&&jurisdiccion===claveCaba?limitesInternosCaba()||undefined:undefined});
    }
    const puntos = filas.filter(fila => contienePunto(geometria,[fila.Longitud,fila.Latitud]));
    const marcas = puntos.map(fila => {
      const [cx, cy] = project([fila.Longitud, fila.Latitud]);
      const seleccionado=hospitalSeleccionado?.(fila);
      return {x:(cx-origenX)/unidad, y:(cy-origenY)/unidad, texto:cantidadVisible(fila)?fmt(fila[cantidad]):seleccionado?"":null,
        nombre:nombreInstitucionExportado(fila[nombre]), cx, cy, seleccionado};
    });
    const conNombres=nombresVisibles||Boolean(hospitalSeleccionado);
    const margen = conNombres ? 6 : 5;
    const ocupados = marcas.map(({x,y}) => ({x:x-margen,y:y-margen,w:2*margen,h:2*margen}));
    const rotuladas=marcas.filter(m=>m.texto!==null);
    const anchoInstituciones=conNombres?rotularInstitucionesExportadas(mapa,rotuladas,unidad,origenX,origenY,ocupados):undefined;
    const cruza = (a,b) => a.x<b.x+b.w && a.x+a.w>b.x && a.y<b.y+b.h && a.y+a.h>b.y;
    for (const marca of conNombres?[]:rotuladas) {
      const {x,y,texto,cx,cy} = marca;
      const w = texto.length * 7 + 4, h = 14;
      let caja;
      for (let distancia=7;distancia<=105&&!caja;distancia+=7) {
        const candidatos = [[x+distancia,y-h/2],[x-distancia-w,y-h/2],[x-w/2,y-distancia-h],[x-w/2,y+distancia],
          [x+distancia,y+distancia],[x-distancia-w,y+distancia],[x+distancia,y-distancia-h],[x-distancia-w,y-distancia-h]];
        caja = candidatos.map(([x,y])=>({x,y,w,h})).find(c=>c.x>=2&&c.y>=2&&c.x+w<=598&&c.y+h<=518&&
          !ocupados.some(o=>cruza(c,o)));
      }
      caja ||= {x:Math.min(598-w,x+7),y:Math.max(2,y-h/2),w,h};
      ocupados.push(caja);
      marca.etiqueta = svg("text",{x:origenX+(caja.x+2)*unidad,y:origenY+(caja.y+11)*unidad,
        "font-family":"Arial","font-size":12*unidad,"font-weight":"700",fill:"#172b40",
        stroke:"#fff","stroke-width":2.4*unidad,"paint-order":"stroke","stroke-linejoin":"round"},texto);
      const xLinea = Math.max(caja.x,Math.min(x,caja.x+w)), yLinea = Math.max(caja.y,Math.min(y,caja.y+h));
      if (Math.hypot(xLinea-x,yLinea-y)>10)
        mapa.append(svg("line",{x1:cx,y1:cy,x2:origenX+xLinea*unidad,y2:origenY+yLinea*unidad,
          stroke:"#63788c","stroke-width":".7","vector-effect":"non-scaling-stroke"}));
    }
    if (recorte?.barrios?.length && (!capasActivas || capasActivas.some(c => c.etiqueta === "Barrios"))) rotularBarriosExportados(mapa,recorte.barrios,unidad,origenX,origenY,ocupados,cruza);
    for (const {cx,cy,seleccionado} of marcas.slice().sort((a,b)=>Number(!!a.seleccionado)-Number(!!b.seleccionado)))
      mapa.append(svg("circle", {cx, cy, r:4.4*unidad, fill:seleccionado?colorHospitalSeleccionado:"#1961c9", stroke:"#fff",
        "stroke-width":".7", "vector-effect":"non-scaling-stroke"}));
    for (const {etiqueta,etiquetas} of rotuladas) mapa.append(...(etiquetas||[etiqueta]));
    const leyenda = [marcas.length ?
      (hospitalSeleccionado?"● Verde: hospital seleccionado · Azul: otras instituciones":
        nombresVisibles?"● Institución · cantidad de personas y nombre abreviado":"● Institución · la etiqueta indica la cantidad de personas") :
      "Sin instituciones con ubicación válida en la jurisdicción.",
      "Fuente: SVIH / SISA · Cartografía: Natural Earth, IGN y GCBA"];
    if (capasActivas?.length) {
      leyenda.splice(1, 0, "Límites internos: " + capasActivas.map(c => c.etiqueta).join(" · "));
      if (capasActivas.some(c => c.fuenteReferencia))
        leyenda.push("Cartografía sanitaria de referencia 2020 · Pablo Ernesto de Grande / CONICET · CC BY 4.0");
    } else if (divisiones.length) {
      const tipo = jurisdiccion === "ciudad de buenos aires" ? "comunas" :
        (codigoRegion || jurisdiccion === "buenos aires" ? "partidos" : "departamentos");
      leyenda.splice(1,0,"Límites internos: " + tipo);
    }
    if(tratamiento)leyenda.push("Total de personas: suma de las instituciones representadas.");
    return {mapa, leyenda, anchoInstituciones, instituciones:marcas.length,
      totalPersonas:puntos.reduce((total,fila)=>total+fila[cantidad],0), tratamiento};
  }

  const zoomMaximo = 1024;
  let contadorMapas = 0;
  function ajustarRotulosRegionales(mapa,vista,zoom){
    const rotulos=mapa.querySelectorAll('.valor-region');
    if(!rotulos.length)return;
    const margen=(Number(mapa.getAttribute('data-margen-rotulos'))||.035)/zoom;
    const ocupados=[];
    for(const rotulo of rotulos){
      const base=Number(rotulo.getAttribute('data-tamano'))||.25;
      const tamaño=base*(1+.12*(1-1/zoom))/zoom;
      rotulo.setAttribute('font-size',tamaño);
      rotulo.setAttribute('stroke-width',base*.16/zoom);
      const b=rotulo.getBBox();
      const visible=b.x+b.width>=vista.x&&b.x<=vista.x+vista.w&&b.y+b.height>=vista.y&&b.y<=vista.y+vista.h;
      const superpuesto=visible&&ocupados.some(a=>b.x<a.x+a.width+margen&&b.x+b.width+margen>a.x&&
        b.y<a.y+a.height+margen&&b.y+b.height+margen>a.y);
      rotulo.setAttribute('visibility',superpuesto?'hidden':'visible');
      if(visible&&!superpuesto)ocupados.push(b);
    }
  }
  const leyendaGenero=()=>window.SVIH_GENEROS_TARV.map(([,grupo,icono])=>`${icono} ${grupo}`).join(' · ');
  function rotuloGenero(x,y,valores,formato,tamano){
    const texto=svg('text',{x,y,class:'valor-region','data-tamano':tamano,
      'text-anchor':'middle',fill:'#132c47',stroke:'#fff','paint-order':'stroke',
      'font-family':'Arial, sans-serif','font-size':tamano,'font-weight':700});
    for(let i=0;i<valores.length;i+=2){
      const linea=valores.slice(i,i+2).map(v=>`${v.icono} ${formato(v.valor)}`).join('   ');
      texto.append(svg('tspan',{x,dy:i?'1.1em':0},linea));
    }
    return texto;
  }
  const detalleGenero=(valores,formato)=>valores.map(v=>`${v.genero}: ${formato(v.valor)}`).join(' · ');
  function encuadrar(coordenadasMapa, inicial, zoomPreferido) {
    const puntos=coordenadasMapa.map(project);
    const xs=puntos.map(p=>p[0]),ys=puntos.map(p=>p[1]);
    const cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
    const ancho=Math.max(.7,Math.max(...xs)-Math.min(...xs))*1.25;
    const alto=Math.max(.7,Math.max(...ys)-Math.min(...ys))*1.25;
    const zoom=Math.max(1,Math.min(zoomMaximo,zoomPreferido??Math.min(inicial.w/ancho,inicial.h/alto)));
    const w=inicial.w/zoom,h=inicial.h/zoom;
    return {vista:{x:cx-w/2,y:cy-h/2,w,h},zoom};
  }
  function navegarComparativo(caja, mapa, inicial={x:-79,y:21,w:36,h:48}, territorio) {
    const actualizarLimites=crearDetalleCartografico(mapa,mapa.querySelector('.valores-provinciales'));
    let vista={...inicial},zoom=1;
    mapa.setAttribute('tabindex','0');mapa.setAttribute('role','application');
    mapa.setAttribute('aria-label','Mapa provincial. Usar botones, rueda, flechas o arrastrar para navegar.');
    const controles=document.createElement('div');controles.className='mapa-controles';
    const estado=document.createElement('span');estado.className='mapa-zoom';estado.setAttribute('aria-live','polite');
    const pintar=()=>{mapa.setAttribute('viewBox',`${vista.x} ${vista.y} ${vista.w} ${vista.h}`);caja.dataset.zoom=String(zoom);estado.textContent=zoom.toFixed(1)+'×';mapa.querySelectorAll('path:not([vector-effect="non-scaling-stroke"])').forEach(p=>{if(!p.dataset.grosor)p.dataset.grosor=p.getAttribute('stroke-width')||.12;p.setAttribute('stroke-width',Number(p.dataset.grosor)/zoom)});mapa.querySelectorAll('.valor-provincia').forEach(p=>{p.setAttribute('font-size',.94/zoom);p.setAttribute('stroke-width',.22/zoom)});ajustarRotulosRegionales(mapa,vista,zoom);actualizarLimites(vista);};
    const punto=(x,y)=>new DOMPoint(x,y).matrixTransform(mapa.getScreenCTM().inverse());
    function acercar(factor,centro={x:vista.x+vista.w/2,y:vista.y+vista.h/2}){const nuevo=Math.max(1,Math.min(zoomMaximo,zoom*factor)),k=zoom/nuevo;vista={x:centro.x+(vista.x-centro.x)*k,y:centro.y+(vista.y-centro.y)*k,w:vista.w*k,h:vista.h*k};zoom=nuevo;pintar();}
    const destino=territorio?.geometry?encuadrar(coordenadas(territorio.geometry),inicial):{vista:inicial,zoom:1};
    const restablecer=()=>{vista={...destino.vista};zoom=destino.zoom;pintar()};
    [['+','Acercar mapa',()=>acercar(2)],['−','Alejar mapa',()=>acercar(.5)],['⌂',territorio?'Restablecer encuadre de '+territorio.id:'Restablecer encuadre del mapa',restablecer]].forEach(([t,l,fn])=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-label',l);b.onclick=fn;controles.append(b)});controles.append(estado);caja.append(controles);
    mapa.addEventListener('wheel',e=>{e.preventDefault();acercar(Math.exp(-Math.max(-300,Math.min(300,e.deltaY))*.004),punto(e.clientX,e.clientY))},{passive:false});
    mapa.addEventListener('dblclick',e=>{e.preventDefault();acercar(2,punto(e.clientX,e.clientY))});
    const punteros=new Map();let distancia=0;
    mapa.addEventListener('pointerdown',e=>{if(e.button!==0)return;punteros.set(e.pointerId,{x:e.clientX,y:e.clientY});mapa.setPointerCapture(e.pointerId)});
    mapa.addEventListener('pointermove',e=>{if(!punteros.has(e.pointerId))return;const anterior=punteros.get(e.pointerId);punteros.set(e.pointerId,{x:e.clientX,y:e.clientY});if(punteros.size===2){const[a,b]=[...punteros.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(distancia>0)acercar(d/distancia,punto((a.x+b.x)/2,(a.y+b.y)/2));distancia=d;}else{const a=punto(anterior.x,anterior.y),b=punto(e.clientX,e.clientY);vista.x+=a.x-b.x;vista.y+=a.y-b.y;pintar();}});
    ['pointerup','pointercancel'].forEach(t=>mapa.addEventListener(t,e=>{punteros.delete(e.pointerId);distancia=0}));
    mapa.addEventListener('keydown',e=>{if(['+','=','-','Home','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))e.preventDefault();if(e.key==='+'||e.key==='=')acercar(2);if(e.key==='-')acercar(.5);if(e.key==='Home')restablecer();if(e.key==='ArrowLeft')vista.x-=vista.w*.1;if(e.key==='ArrowRight')vista.x+=vista.w*.1;if(e.key==='ArrowUp')vista.y-=vista.h*.1;if(e.key==='ArrowDown')vista.y+=vista.h*.1;if(e.key.startsWith('Arrow'))pintar();});pintar();
  }
  window.crearMapaComparativoSVIH = function(host, filas, {formato = v => fmt(v), nacional = null, nacionalInsuficiente=false, mini = false, seleccion = "País", genero=null, colorEscala=null, brecha=null, formatoNacional=formato, tituloExportacion} = {}) {
    host.replaceChildren();
    host.classList.remove("mapa-con-descarga");
    const caja = document.createElement("div"); caja.className = mini ? "mini-argentina" : "mapa-coropletico"; host.append(caja);
    const s = svg("svg",{viewBox:"-82 15 35 57",role:"img","aria-label":mini?"Jurisdicción seleccionada en Argentina":"Mapa de indicadores por provincia de Argentina"});
    const textoInsuficiente = host.closest("main[data-vista=comparativo]") ? "Sin información suficiente" : window.SVIH_DATOS_INSUFICIENTES;
    const detalle = r=>r?.detalleBrecha||(r?.insuficiente?textoInsuficiente:formato(r?.valor));
    const validos = filas.filter(r=>Number.isFinite(r.valor)&&base.provincias.features.some(f=>normalizar(f.id)===normalizar(r.Provincia_atencion))), valores = validos.map(r=>r.valor), min = brecha?-brecha.limite:valores.length?Math.min(...valores):null, max = brecha?brecha.limite:valores.length?Math.max(...valores):null;
    const extremos = max === min ? [.5,.5] : [0,1];
    const tonos = colorEscala ? (brecha?[0,.5,1]:extremos).map(colorEscala) : [];
    if(brecha){
      const patron=svg("pattern",{id:"brecha-sin-datos",width:.35,height:.35,patternUnits:"userSpaceOnUse"});
      patron.append(svg("rect",{width:.35,height:.35,fill:"#dedede"}),
        svg("path",{d:"M0 .35L.35 0",stroke:"#9da5ae","stroke-width":.09}));
      const defs=svg("defs");
      defs.append(patron);
      s.append(defs);
    }
    paises.forEach((d,i)=>{if(!mini||base.paises.features[i].id==='Islas Malvinas')s.append(svg("path",{d,fill:"#c4c4c4",stroke:"#999","stroke-width":.1}));});
    provincias.forEach((d,i)=>{
      const nombre = base.provincias.features[i].id;
      const r = filas.find(r=>normalizar(r.Provincia_atencion)===normalizar(nombre));
      let fill=brecha?"url(#brecha-sin-datos)":"#f5f5ee";
      if (mini) {if(normalizar(seleccion)===normalizar(nombre))fill="#4285f4";}
      else if(!genero&&Number.isFinite(r?.valor)){const z=max===min ? 0.5 : (r.valor-min)/(max-min);fill=colorEscala?colorEscala(z):`rgb(${Math.round(185-165*z)},${Math.round(221-110*z)},${Math.round(244-45*z)})`;}
      const p=svg("path",{d,fill,stroke:mini?"#aaa":"#516474","stroke-width":mini ? 0.12 : 0.09,class:"provincia-indicador","data-jurisdiccion":nombre||"","data-valor":Number.isFinite(r?.valor)?r.valor:""});
      const texto=`${nombre}: ${genero?detalleGenero(window.valoresGeneroSVIH(r,genero),formato):detalle(r)}`;
      if(brecha){p.setAttribute("tabindex",0);p.setAttribute("aria-label",texto);}
      p.append(svg("title",{},texto));s.append(p);
    });
    if(!mini){
      const etiquetas=svg('g',{class:'valores-provinciales','pointer-events':'none'});
      base.provincias.features.forEach(f=>{
        const clave=normalizar(f.id),pos=rotulos[clave];if(!pos)return;
        const r=filas.find(r=>normalizar(r.Provincia_atencion)===clave),[x,y]=project(pos);
        if(clave==='ciudad de buenos aires'){const [cx,cy]=project([-58.45,-34.6]);etiquetas.append(svg('path',{d:`M${cx} ${cy}L${x} ${y}`,fill:'none',stroke:'#203751','stroke-width':.12,class:'linea-caba'}));}
        if(genero){
          etiquetas.append(rotuloGenero(x,y,window.valoresGeneroSVIH(r,genero),formato,.8));
          return;
        }
        const texto=svg('text',{x,y,'text-anchor':'middle','dominant-baseline':'middle',class:'valor-provincia','data-jurisdiccion':f.id,fill:'#132c47',stroke:'#fff','stroke-width':.22,'paint-order':'stroke','stroke-linejoin':'round','font-family':'Arial','font-size':.94,'font-weight':700},r?.insuficiente?'':formato(r?.valor));
        if(r?.insuficiente)texto.append(svg('tspan',{x,'font-size':'.72em'},textoInsuficiente.replace(/ suficiente$/, '')),svg('tspan',{x,dy:'.9em','font-size':'.72em'},'suficiente'));
        texto.append(svg('title',{},`${f.id}: ${detalle(r)}`));etiquetas.append(texto);
      });s.append(etiquetas);
    }caja.append(s);if(!mini)navegarComparativo(caja,s,undefined,
      base.provincias.features.find(f=>normalizar(f.id)===normalizar(seleccion)));
    if(!mini){
      if(!genero){const valor=document.createElement("div");valor.className="valor-pais-mapa";const label=document.createElement("small");label.textContent="PAÍS";const strong=document.createElement("strong");strong.textContent=nacionalInsuficiente?textoInsuficiente:formatoNacional(nacional);if(nacionalInsuficiente)strong.style.fontSize="12px";valor.append(label,strong);caja.append(valor);}
      const superposicion=document.createElement("div");superposicion.className="controles-inferiores-mapa";
      const leyenda=document.createElement("div");leyenda.className=genero?"leyenda-genero-mapa":"escala-mapa";const a=document.createElement("span"),b=document.createElement("span"),grad=document.createElement("i");a.textContent=formato(min);b.textContent=formato(max);if(genero)leyenda.textContent=leyendaGenero();else leyenda.append(a,grad,b);if(tonos.length)grad.style.background=`linear-gradient(90deg, ${tonos.join(", ")})`;superposicion.append(leyenda);
      if(tituloExportacion)controlExportacion(superposicion,tituloExportacion,()=>({mapa:s.cloneNode(true),
        leyenda:[genero?leyendaGenero():`Total país: ${(nacionalInsuficiente?textoInsuficiente:formatoNacional(nacional))} · ${brecha?"0: País · Trama: sin valor comparable":"Gris claro: sin datos"}`,
          "Fuente: SVIH / SISA · Cartografía: Natural Earth, IGN y GCBA"],
        rango:!genero&&valores.length?[formato(min),formato(max),min===max,tonos[0],tonos.at(-1)]:null}));
      caja.append(superposicion);
    }
  };
  window.crearMapaRegionesSVIH = function(host, filas, {formato, provincial, provincialInsuficiente=false, mostrarProvincial=true, porGenero=false, tituloExportacion}) {
    const regiones=base.regiones_sanitarias?.features||[];
    host.replaceChildren();
    if(!regiones.length)return;
    const puntos=regiones.flatMap(r=>coordenadas(r.geometry).map(project));
    const xs=puntos.map(p=>p[0]),ys=puntos.map(p=>p[1]);
    const anchoMapa=Math.max(...xs)-Math.min(...xs), altoMapa=Math.max(...ys)-Math.min(...ys);
    const margen=Math.max(anchoMapa,altoMapa)*.06;
    const x=Math.min(...xs)-margen,y=Math.min(...ys)-margen;
    const vista={x,y,w:anchoMapa+2*margen,h:altoMapa+2*margen};
    const caja=document.createElement('div');
    caja.className='mapa-coropletico';
    const mapa=svg('svg'),datos=new Map(filas.map(r=>[r.codigo,r]));
    const valores=regiones.map(r=>datos.get(r.properties.region)?.valor).filter(Number.isFinite);
    const min=valores.length?Math.min(...valores):null,max=valores.length?Math.max(...valores):null;
    const etiquetas=svg('g',{class:'valores-provinciales','pointer-events':'none'});
    for(const region of regiones){
      const codigo=region.properties.region,fila=datos.get(codigo),valor=fila?.valor;
      const z=min===max?.5:(valor-min)/(max-min);
      const fill=!porGenero&&Number.isFinite(valor)?`rgb(${Math.round(185-165*z)},${Math.round(221-110*z)},${Math.round(244-45*z)})`:'#f5f5ee';
      const forma=svg('path',{d:path(region.geometry),fill,stroke:'#516474','stroke-width':vista.w*.002,'data-region':codigo});
      forma.append(svg('title',{},`${region.properties.nombre || codigo}: ${porGenero?detalleGenero(fila?.generos||[],formato):fila?.insuficiente?window.SVIH_DATOS_INSUFICIENTES:formato(valor)}`));
      mapa.append(forma);
      const vertices=coordenadas(region.geometry),lon=vertices.map(p=>p[0]),lat=vertices.map(p=>p[1]);
      const oeste=Math.min(...lon),sur=Math.min(...lat),ancho=Math.max(...lon)-oeste,alto=Math.max(...lat)-sur;
      const centro=[oeste+ancho/2,sur+alto/2],candidatos=[centro];
      for(let i=1;i<6;i++)for(let j=1;j<6;j++)candidatos.push([oeste+ancho*i/6,sur+alto*j/6]);
      const dist=p=>Math.hypot(p[0]-centro[0],p[1]-centro[1]);
      const interior=candidatos.filter(p=>contienePunto(region.geometry,p)).sort((a,b)=>dist(a)-dist(b))[0]||centro;
      const [cx,cy]=project(interior);
      const nombre=region.properties.nombre||codigo;
      const tamano=Math.min(vista.w*.028,ancho/Math.max(3,nombre.length)*1.6);
      etiquetas.append(porGenero?rotuloGenero(cx,cy,fila?.generos||[],formato,.28):svg('text',{x:cx,y:cy,class:'valor-region','text-anchor':'middle','dominant-baseline':'middle',
        fill:'#132c47',stroke:'#fff','stroke-width':tamano*.16,'paint-order':'stroke','font-size':tamano,'data-tamano':tamano,'font-weight':700},nombre));
    }
    mapa.append(etiquetas);
    caja.append(mapa);
    host.append(caja);
    mapa.setAttribute('data-margen-rotulos',vista.w*.008); navegarComparativo(caja,mapa,vista);
    mapa.setAttribute('aria-label','Mapa de áreas sanitarias de la jurisdicción.');
    const controles=document.createElement('div'),leyenda=document.createElement('div');
    controles.className='controles-inferiores-mapa';
    leyenda.className=porGenero?'leyenda-genero-mapa':'escala-mapa';
    const primero=document.createElement('span'),ultimo=document.createElement('span'),gradiente=document.createElement('i');
    primero.textContent=formato(min);
    ultimo.textContent=formato(max);
    if(porGenero)leyenda.textContent=leyendaGenero();else leyenda.append(primero,gradiente,ultimo);
    if(mostrarProvincial){
      const referencia=document.createElement('div'),provincia=document.createElement('span'),total=document.createElement('strong');
      referencia.className='mapa-regional-total';
      provincia.textContent='Total provincial';
      total.textContent=provincialInsuficiente?window.SVIH_DATOS_INSUFICIENTES:formato(provincial);if(provincialInsuficiente)total.style.fontSize="12px";
      referencia.append(provincia,total);
      controles.append(referencia);
    }
    controles.append(leyenda);
    controlExportacion(controles,tituloExportacion,()=>({
      mapa:mapa.cloneNode(true),
      leyenda:[porGenero?leyendaGenero():mostrarProvincial?`Total provincia de Buenos Aires: ${(provincialInsuficiente?window.SVIH_DATOS_INSUFICIENTES:formato(provincial))} · Gris claro: sin datos`:'Gris claro: sin datos',
        'Fuente: SVIH / SISA · Límites sanitarios a partir de cartografía IGN'],
      rango:!porGenero&&valores.length?[formato(min),formato(max),min===max]:null
    }));
    caja.append(controles);
  };
  return function crearMapa(host, datos, {nombre = "nombre_institucion", cantidad = "cantidad", seleccion = "País", encuadrarPuntos = false, jurisdiccionArea, areaSeleccionada = null, hospitalSeleccionado, nombreHospital, zoomCaba, tituloExportacion, tratamiento, capasJurisdiccion = true, minimoRotulo = 1} = {}) {
    const focoHospital=Boolean(hospitalSeleccionado), esHospital=hospitalSeleccionado||(()=>false);
    host.replaceChildren();
    host.classList.remove("mapa-con-descarga");
    const validos = datos.filter(r => Number.isFinite(r.Latitud) && Number.isFinite(r.Longitud) &&
      Math.abs(r.Latitud) <= 90 && Math.abs(r.Longitud) <= 180 &&
      (esHospital(r) || Number.isFinite(r[cantidad]) && r[cantidad] > 0));
    const frame = document.createElement("div"); frame.className = "mapa-interactivo";
    const map = svg("svg", {role: "application", tabindex: "0", "aria-label": "Mapa de Argentina e instituciones. Use más y menos para acercar o alejar; flechas para desplazar."});
    frame.append(map); host.append(frame);
    const width = () => Math.max(1, map.getBoundingClientRect().width || 260);
    const height = () => Math.max(1, map.getBoundingClientRect().height || 300);
    const norte = project([-64, -20])[1], sur = project([-64, -56.5])[1];
    let h = (sur - norte) * 1.08, w = h * width() / height();
    if (w < 24) { w = 24; h = w * height() / width(); }
    const inicial = {x: -64 - w / 2, y: (norte + sur) / 2 - h / 2, w, h};
    let vista = {...inicial}, zoom = 1, moved = false, ultimaDistancia = 0;
    const jurisdiccion = normalizar(jurisdiccionArea || seleccion);
    const indiceProvincia = base.provincias.features.findIndex(f => normalizar(f.id) === jurisdiccion);
    const provinciaSeleccionada = base.provincias.features[indiceProvincia];
    const codigoRegion = jurisdiccion.match(/^region sanitaria ([ivx]+)$/)?.[1];
    const poligonoArea = areaSeleccionada===null?null:base.regiones_sanitarias?.features.find(f =>
      normalizar(f.properties.nombre)===normalizar(areaSeleccionada));
    const territorio = poligonoArea || provinciaSeleccionada || base.regiones_sanitarias?.features.find(f =>
      codigoRegion && normalizar(f.properties.region) === codigoRegion);
    const preferido = jurisdiccion === claveCaba && Number.isFinite(zoomCaba) ? zoomCaba : undefined;
    const candidatos = focoHospital ? validos.filter(esHospital) : validos;
    const puntosIniciales = encuadrarPuntos && candidatos.length ? candidatos.map(r=>[r.Longitud,r.Latitud]) : null;
    const encuadreTerritorial = territorio ? encuadrar(coordenadas(territorio.geometry),inicial,preferido) : null;
    const puntoUnico = focoHospital && puntosIniciales?.every(([x,y])=>x===puntosIniciales[0][0]&&y===puntosIniciales[0][1]);
    const apertura = puntosIniciales ? encuadrar(puntosIniciales,inicial,puntoUnico?zoomMaximo:preferido) : encuadreTerritorial;
    const destino = (focoHospital && puntosIniciales && apertura) || encuadreTerritorial ||
      (jurisdiccion !== "pais" && apertura) || {vista:inicial,zoom:1};
    if(apertura){
      vista={...apertura.vista};zoom=apertura.zoom;
      frame.dataset.foco=seleccion;
    }
    const tierra = svg("g", {class: "tierra-vecina"});
    paises.forEach(p => tierra.append(svg("path", {d: p, fill: "#c4c4c4", stroke: "#939393", "stroke-width": ".65", "vector-effect": "non-scaling-stroke", "fill-rule": "evenodd"})));
    const division = svg("g", {class: "division-provincial"});
    provincias.forEach(p => division.append(svg("path", {d: p, fill: "#f5f5ee", stroke: "#7c8586", "stroke-width": ".8", "vector-effect": "non-scaling-stroke", "fill-rule": "evenodd"})));
    const puntos = svg("g", {class: "puntos-instituciones"}), nombres = svg("g", {class: "nombres-instituciones", "pointer-events": "none"}), agrupados=svg('g',{class:'burbujas-provincias'});
    map.append(tierra, division);
    if(poligonoArea)map.append(svg('path',{class:'limite-area-sanitaria',d:path(poligonoArea.geometry),fill:'none',stroke:'#42798c','stroke-width':1.5,'vector-effect':'non-scaling-stroke','pointer-events':'none'}));
    map.append(puntos, nombres, agrupados);
    const mostrarCapas = capasJurisdiccion && Boolean(provinciaSeleccionada);
    const barra = mostrarCapas ? document.createElement("div") : host;
    const idMapa = ++contadorMapas;
    let mascaraProvincia, bordeProvincia, obtenerCapasActivas;
    if (mostrarCapas) {
      const recorte = "recorte-sanitario-" + idMapa;
      const clip = svg("clipPath", {id:recorte});
      mascaraProvincia = svg("path", {"clip-rule":"evenodd"});
      clip.append(mascaraProvincia);
      map.prepend(clip);
      bordeProvincia = svg("path", {class:"mapa-limite-provincia", fill:"none", stroke:"#237c47",
        "stroke-width":1.8, "vector-effect":"non-scaling-stroke", "pointer-events":"none"});
      barra.className = "mapa-barra-capas";
      host.classList.add("mapa-con-descarga");
      host.append(barra);
      obtenerCapasActivas = controlesCapas(map, puntos, barra, jurisdiccion, recorte);
      map.insertBefore(bordeProvincia, puntos);
    }
    const actualizarLimites = mostrarCapas ? null : crearDetalleCartografico(map,puntos,true);
    const detalladas=['buenos aires',claveCaba].flatMap(clave=>{
      const i=base.provincias.features.findIndex(f=>normalizar(f.id)===clave);
      const detalle=contornosExportacion.find(f=>normalizar(f.properties.provincia)===clave);
      return i>=0&&detalle?[{i,detalle,nodo:division.children[i],clave,d:null}]:[];
    });
    const centroCaba=project([-58.43,-34.62]);
    let mostrandoDetalleCaba=false;
    function actualizarContornoCaba(){
      const [x,y]=centroCaba;
      const mostrar=detalladas.length===2&&vista.w<=anchoDetalleCaba&&x>=vista.x-.25&&x<=vista.x+vista.w+.25&&y>=vista.y-.25&&y<=vista.y+vista.h+.25;
      if(mostrar===mostrandoDetalleCaba)return;
      mostrandoDetalleCaba=mostrar;
      for(const f of detalladas){
        if(mostrar&&!f.d)f.d=path(f.detalle.geometry);
        f.nodo.setAttribute('d',mostrar?f.d:provincias[f.i]);
        f.nodo.setAttribute('stroke',mostrar&&f.clave==='buenos aires'?'none':'#7c8586');
      }
    }
    const popup = document.createElement("div"); popup.className = "mapa-detalle"; popup.hidden = true; frame.append(popup);
    const tooltip=document.createElement('div');tooltip.className='mapa-tooltip';tooltip.id='mapa-tooltip-'+idMapa;tooltip.setAttribute('role','tooltip');tooltip.hidden=true;frame.append(tooltip);
    function ubicarTooltip(clientX,clientY){
      const r=frame.getBoundingClientRect(),escala=r.width/frame.clientWidth||1,x=(clientX-r.left)/escala,y=(clientY-r.top)/escala;
      tooltip.style.left=Math.max(6,Math.min(frame.clientWidth-tooltip.offsetWidth-6,x+10))+'px';
      tooltip.style.top=Math.max(6,Math.min(frame.clientHeight-tooltip.offsetHeight-6,y+12))+'px';
    }
    const nodos = [], max = Math.max(1, ...validos.map(r => r[cantidad] || 0));
    const cantidadVisible=r=>!focoHospital||esHospital(r)&&Number.isFinite(r[cantidad])&&r[cantidad]>=minimoRotulo;
    const descripcion=(r,separador)=>[r[nombre]||"Institución sin nombre",
      cantidadVisible(r)?`${fmt(r[cantidad])} personas`:null].filter(Boolean).join(separador);
    function detalle(r) {
      tooltip.hidden=true;
      const cerrar = document.createElement("button"); cerrar.type = "button"; cerrar.textContent = "×"; cerrar.setAttribute("aria-label", "Cerrar detalle de institución");
      cerrar.onclick = () => {popup.hidden = true;};
      const texto = document.createElement("span"); texto.textContent = descripcion(r," · ");
      popup.replaceChildren(cerrar, texto); popup.hidden = false;
    }
    // Los puntos grandes van detrás de los pequeños para facilitar la selección.
    validos.slice().sort((a,b)=>Number(esHospital(a))-Number(esHospital(b))||(b[cantidad]||0)-(a[cantidad]||0)).forEach(r => {
      const [x, y] = project([r.Longitud, r.Latitud]);
      const radio = focoHospital?(esHospital(r)?8:5):2.5 + 22 * Math.sqrt(r[cantidad] / max);
      const c = svg("circle", {cx: x, cy: y, fill: esHospital(r)?colorHospitalSeleccionado:"#4285f4", "fill-opacity": ".8", stroke: "#e4f0ff", "stroke-width": ".6", "vector-effect": "non-scaling-stroke", tabindex: "0", role: "button", "aria-label": descripcion(r,": ")});
      c.setAttribute('aria-describedby',tooltip.id);
      const mostrarTooltip=(x,y)=>{tooltip.textContent=descripcion(r,"\n");tooltip.hidden=false;ubicarTooltip(x,y)};
      c.addEventListener('mouseenter',e=>mostrarTooltip(e.clientX,e.clientY));
      c.addEventListener('mousemove',e=>{if(!tooltip.hidden)ubicarTooltip(e.clientX,e.clientY)});
      c.addEventListener('mouseleave',()=>{tooltip.hidden=true});
      c.addEventListener('focus',()=>{const r=c.getBoundingClientRect();mostrarTooltip(r.left+r.width/2,r.top+r.height/2)});
      c.addEventListener('blur',()=>{tooltip.hidden=true});
      c.addEventListener("click", e => {if (!moved || e.detail === 0) detalle(r);});
      c.addEventListener("keydown", e => {if (e.key === "Enter" || e.key === " ") {e.preventDefault(); e.stopPropagation(); detalle(r);}});
      const texto = svg("text", {class: "nombre-institucion", fill: "#203049", "paint-order": "stroke", stroke: "#fff", "stroke-linejoin": "round"}, String(r[nombre] || "Institución sin nombre"));
      puntos.append(c); nombres.append(texto); nodos.push({r, x, y, radio, c, texto});
    });
    const grupos=new Map();let sinProvincia=0;
    validos.forEach(r=>{const p=provinciaDePunto(r);if(!p){sinProvincia++;return;}
      if(!grupos.has(p.id))grupos.set(p.id,{provincia:p,total:0,instituciones:0});
      const g=grupos.get(p.id);g.total+=r[cantidad]||0;g.instituciones++;
    });
    const maxProvincia=Math.max(1,...[...grupos.values()].map(g=>g.total)),burbujas=[];
    [...grupos.values()].sort((a,b)=>b.total-a.total).forEach(g=>{
      const clave=normalizar(g.provincia.id),coords=clave==='ciudad de buenos aires'?[-58.44,-34.61]:rotulos[clave];
      if(!coords)return;
      const [x,y]=project(coords),radio=24*Math.sqrt(g.total/maxProvincia);
      const resumen=`${g.provincia.id}: ${fmt(g.total)} personas · ${fmt(g.instituciones)} instituciones de esta selección`;
      const c=svg('circle',{cx:x,cy:y,fill:'#4285f4','fill-opacity':.8,stroke:'#e4f0ff','stroke-width':.8,'vector-effect':'non-scaling-stroke',tabindex:0,role:'button','aria-label':resumen,'data-provincia':g.provincia.id,'data-cantidad':g.total});
      c.append(svg('title',{},resumen));c.setAttribute('aria-describedby',tooltip.id);
      const mostrar=(x,y)=>{tooltip.textContent=resumen+'\nAcercar para ver instituciones';tooltip.hidden=false;ubicarTooltip(x,y)};
      c.addEventListener('mouseenter',e=>mostrar(e.clientX,e.clientY));c.addEventListener('mousemove',e=>ubicarTooltip(e.clientX,e.clientY));c.addEventListener('mouseleave',()=>tooltip.hidden=true);
      c.addEventListener('focus',()=>{const b=c.getBoundingClientRect();mostrar(b.left+b.width/2,b.top+b.height/2)});c.addEventListener('blur',()=>tooltip.hidden=true);
      const enfocar=()=>{tooltip.hidden=true;popup.hidden=true;const a=coordenadas(g.provincia.geometry).map(project),xs=a.map(p=>p[0]),ys=a.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
        let fw=Math.max(.7,Math.max(...xs)-Math.min(...xs))*1.25,fh=Math.max(.7,Math.max(...ys)-Math.min(...ys))*1.25;const aspecto=width()/height();if(fw/fh<aspecto)fw=fh*aspecto;else fh=fw/aspecto;
        zoom=Math.max(1.21,Math.min(zoomMaximo,inicial.w/fw));vista={x:cx-inicial.w/zoom/2,y:cy-inicial.h/zoom/2,w:inicial.w/zoom,h:inicial.h/zoom};pintar();
      };
      c.addEventListener('click',e=>{if(!moved||e.detail===0)enfocar()});c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();enfocar()}});
      agrupados.append(c);burbujas.push({c,radio});
    });
    const avisoProvincia=document.createElement('small');avisoProvincia.className='mapa-agrupacion-nota';avisoProvincia.textContent=`${sinProvincia} instituciones sin provincia cartográfica: visibles al acercar.`;frame.append(avisoProvincia);
    const controles = document.createElement("div"); controles.className = "mapa-controles";
    function boton(texto, label, accion) {const b = document.createElement("button"); b.type = "button"; b.textContent = texto; b.setAttribute("aria-label", label); b.onclick = accion; controles.append(b);}
    const estado = document.createElement("span"); estado.className = "mapa-zoom"; estado.setAttribute("aria-live", "polite");
    const credito = document.createElement("small"); credito.className = "mapa-creditos"; credito.textContent = "Natural Earth · IGN · GCBA";
    function pintar() {
      map.setAttribute("viewBox", `${vista.x} ${vista.y} ${vista.w} ${vista.h}`);
      actualizarContornoCaba();
      if (bordeProvincia) {
        const trazado = division.children[indiceProvincia].getAttribute("d");
        if (bordeProvincia.getAttribute("d") !== trazado) {
          bordeProvincia.setAttribute("d", trazado);
          mascaraProvincia.setAttribute("d", trazado);
        }
      }
      actualizarLimites?.(vista);
      const unidad = vista.w / width(), ocupados = [];
      const agrupar=!focoHospital&&zoom<=1.2;
      if(frame.dataset.agrupacion!==(agrupar?'provincia':'institucion')){tooltip.hidden=true;popup.hidden=true;}
      puntos.style.display=agrupar?'none':'';nombres.style.display=agrupar?'none':'';agrupados.style.display=agrupar?'':'none';
      frame.dataset.agrupacion=agrupar?'provincia':'institucion';frame.dataset.sinProvincia=sinProvincia;
      avisoProvincia.hidden=!agrupar||sinProvincia===0||normalizar(seleccion)==="pais";
      burbujas.forEach(n=>n.c.setAttribute('r',n.radio*unidad));
      nodos.forEach(n => {n.c.setAttribute("r", n.radio * unidad); n.texto.style.display = "none";});
      // Desde 4×: solo nombres visibles y sin superposición. Hover/clic siempre da el nombre completo.
      if (focoHospital || zoom >= 4) nodos.forEach(n => {
        const px = (n.x - vista.x) / unidad, py = (n.y - vista.y) / unidad;
        if (px < 0 || py < 0 || px > width() || py > height()) return;
        if(focoHospital&&!esHospital(n.r))return;
        const nombrePunto=String((focoHospital&&nombreHospital)||n.r[nombre]||"Institución sin nombre");
        const maxCaracteres=Math.max(12,Math.min(35,Math.floor((width()-24)/6.3)));
        const lineas=focoHospital
          ? nombrePunto.match(new RegExp(`.{1,${maxCaracteres}}(?:\\s|$)|.{1,${maxCaracteres}}`, "gu")).map(s=>s.trim())
          : [nombrePunto.length>33?nombrePunto.slice(0,32)+"…":nombrePunto];
        if(focoHospital&&cantidadVisible(n.r))lineas.push(fmt(n.r[cantidad]));
        const largo = Math.max(...lineas.map(s=>s.length))*6.3;
        let tx = px + n.radio + 4;
        if (tx + largo > width()) tx = px - n.radio - largo - 4;
        if(focoHospital)tx=Math.max(0,Math.min(width()-largo,tx));
        const alto=16+12*(lineas.length-1);
        const ty=focoHospital?Math.max(0,Math.min(height()-alto,py-alto/2)):py-9;
        const box = {x: tx, y: ty, w: largo, h: alto};
        if (box.x < 0 || ocupados.some(b => box.x < b.x + b.w && box.x + box.w > b.x && box.y < b.y + b.h && box.y + box.h > b.y)) return;
        ocupados.push(box);
        const x=vista.x+tx*unidad;
        n.texto.setAttribute("x",x);n.texto.setAttribute("y",vista.y+(ty+12)*unidad);
        n.texto.replaceChildren(...lineas.map((s,i)=>svg("tspan",{x,dy:i?12*unidad:0},s)));
        n.texto.setAttribute("font-size", 11 * unidad); n.texto.setAttribute("stroke-width", 3 * unidad);
        n.texto.style.display = "block";
      });
      frame.dataset.zoom = zoom.toFixed(2); estado.textContent = `${zoom.toFixed(1)}×`;
    }
    function acercar(factor, ax = width() / 2, ay = height() / 2) {
      const nuevo = Math.min(zoomMaximo, Math.max(1, zoom * factor)), k = zoom / nuevo;
      vista.x += vista.w * ax / width() * (1 - k); vista.y += vista.h * ay / height() * (1 - k);
      vista.w *= k; vista.h *= k; zoom = nuevo; pintar();
    }
    boton("+", "Acercar mapa", () => acercar(2));
    boton("−", "Alejar mapa", () => acercar(.5));
    const restablecer = () => {vista = {...destino.vista}; zoom = destino.zoom; popup.hidden = true; tooltip.hidden = true; pintar();};
    boton("⌂", focoHospital&&puntosIniciales ? "Restablecer encuadre del hospital" :
      territorio ? "Restablecer encuadre de " + seleccion : "Restablecer encuadre del mapa", restablecer);
    controles.append(estado); frame.append(controles, credito);
    map.addEventListener("wheel", e => {e.preventDefault(); const r = map.getBoundingClientRect(); acercar(Math.exp(-Math.max(-300, Math.min(300, e.deltaY)) * .004), e.clientX - r.left, e.clientY - r.top);}, {passive: false});
    map.addEventListener("dblclick", e => {e.preventDefault(); const r = map.getBoundingClientRect(); acercar(2, e.clientX - r.left, e.clientY - r.top);});
    const pointers = new Map();
    map.addEventListener("pointerdown", e => {if (e.button !== 0) return; tooltip.hidden=true; moved = false; pointers.set(e.pointerId, {x: e.clientX, y: e.clientY}); e.target.setPointerCapture(e.pointerId);});
    map.addEventListener("pointermove", e => {
      if (!pointers.has(e.pointerId)) return;
      const prev = pointers.get(e.pointerId); pointers.set(e.pointerId, {x: e.clientX, y: e.clientY});
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()], distancia = Math.hypot(a.x - b.x, a.y - b.y);
        if (ultimaDistancia > 0) {const r = map.getBoundingClientRect(); acercar(distancia / ultimaDistancia, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);}
        ultimaDistancia = distancia; moved = true;
      } else {
        const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
        if (dx || dy) {moved = true; vista.x -= dx * vista.w / width(); vista.y -= dy * vista.h / height(); pintar();}
      }
    });
    const fin = e => {pointers.delete(e.pointerId); ultimaDistancia = 0;};
    map.addEventListener("pointerup", fin); map.addEventListener("pointercancel", fin);
    map.addEventListener("keydown", e => {
      if (["+", "=", "-", "Home", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) e.preventDefault();
      if (e.key === "+" || e.key === "=") acercar(2);
      if (e.key === "-") acercar(.5);
      if (e.key === "Home") restablecer();
      if (e.key === "ArrowLeft") vista.x -= vista.w * .1;
      if (e.key === "ArrowRight") vista.x += vista.w * .1;
      if (e.key === "ArrowUp") vista.y -= vista.h * .1;
      if (e.key === "ArrowDown") vista.y += vista.h * .1;
      if (e.key.startsWith("Arrow")) pintar();
    });
    if(tituloExportacion && territorio) {
      const esBuenosAires = jurisdiccion === "buenos aires";
      const esCaba = jurisdiccion === claveCaba;
      const obtenerTerritorios = provinciaSeleccionada ? () => {
        const tieneInstituciones = lugar => validos.some(fila =>
          contienePunto(lugar.geometria, [fila.Longitud, fila.Latitud]));
        if (esCaba) return [{etiqueta:"Comuna", lugares:comunasParaExportacion().filter(tieneInstituciones)}];
        const tipo = esBuenosAires ? "Partido" : "Departamento";
        const divisiones = departamentos
          .filter(f => normalizar(f.properties.provincia) === jurisdiccion)
          .map(f => ({nombre:f.properties.nombre, titulo:`${tipo} de ${f.properties.nombre}`, geometria:f.geometry}))
          .filter(tieneInstituciones)
          .sort((a,b) => a.nombre.localeCompare(b.nombre, "es"));
        const grupos = [{etiqueta:tipo, lugares:divisiones}];
        if (!esBuenosAires) return grupos;
        const ordenRegiones = "i ii iii iv v vi vii viii ix x xi xii".split(" ");
        const regiones = contornosExportacion.filter(f => f.properties.region).map(f => {
          const codigoRegion = normalizar(f.properties.region);
          const nombre = `Región Sanitaria ${f.properties.region}`;
          return {nombre, titulo:nombre, codigoRegion, geometria:f.geometry};
        }).sort((a,b) => ordenRegiones.indexOf(a.codigoRegion) - ordenRegiones.indexOf(b.codigoRegion));
        grupos.push({etiqueta:"Región sanitaria", lugares:regiones});
        return grupos;
      } : undefined;
      controlExportacion(host,tituloExportacion,opciones =>
        mapaJurisdiccionExportado(territorio.geometry,validos,seleccion,codigoRegion,cantidad,focoHospital?undefined:tratamiento,nombre,
          {...opciones, capasActivas:obtenerCapasActivas?.(), cantidadVisible, hospitalSeleccionado}),
        {obtenerTerritorios, completaConNombres:!esBuenosAires,
          descargaCompleta:esCaba ? "Descargar ciudad completa" : undefined}, barra);
    }
    else if (tituloExportacion && normalizar(seleccion)==="pais") {
      host.classList.add("mapa-con-descarga");
      const ayuda = document.createElement("p");
      ayuda.className = "mapa-exportacion-ayuda";
      ayuda.textContent = "Para descargar la imagen, elegí una provincia en Jurisdicción.";
      host.append(ayuda);
    }
    if (!validos.length) {const mensaje = document.createElement("span"); mensaje.className = "mapa-sin-puntos"; mensaje.textContent = "Sin instituciones con coordenadas y cantidad válidas."; frame.append(mensaje);}
    pintar();
    return {registros: validos.length, excluidos: datos.length - validos.length};
  };
})();
