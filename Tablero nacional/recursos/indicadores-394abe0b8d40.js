// Autor: Ariel Adaszko
"use strict";

window.porcentajePerdidaSeguimientoSVIH = ({N_TARV, perdidos_90_179, perdidos_180_mas}) => {
  if (![N_TARV, perdidos_90_179, perdidos_180_mas].every(Number.isFinite)) return null;
  const perdidos = perdidos_90_179 + perdidos_180_mas;
  const total = N_TARV + perdidos;
  return total > 0 ? 100 * perdidos / total : null;
};

// Correspondencia literal del CASE de Looker Studio provisto por la persona usuaria.
window.SVIH_INDICADORES_PROXIMIDAD = Object.freeze({
  Prop_coincidencia_residencia_dispensa: "concordancia",
  Prop_distancia_tarv_10km: "km10",
  Prop_disponibilidad_tarv_local: "disponibilidad"
});
window.SVIH_ETIQUETAS_INDICADORES = Object.freeze({
  Prop_coincidencia_residencia_dispensa: "% de coincidencia entre localidad de residencia y de dispensa (por residencia)",
  Prop_distancia_tarv_10km: "% de personas a menos de 10 km entre residencia y dispensa (por residencia)",
  Prop_disponibilidad_tarv_local: "% de disponibilidad potencial de entrega de TARV en misma localidad de residencia",
  "Variación_TARV": "Variación interanual de las personas en TARV",
  N_TARV: "N° de personas en tratamiento antirretroviral (TARV)",
  N_TARV_criterio_OMS: "N° de personas en TARV (criterio OMS)",
  N_prep: "N° de personas en PrEP",
  Porc_caducados: "% de personas en TARV tratamientos que ya deberían haber retirado nuevamente",
  N_instituciones_disp_TARV: "N° de instituciones que dispensan TARV",
  Prop_TARV_1_mes: "% de personas con dispensa de TARV por un mes",
  Prop_TARV_2_mes: "% de personas con dispensa de TARV por 2 meses",
  Prop_TARV_3_mas: "% de personas con última dispensa por 3 meses o más",
  Prop_notificados: "% de personas casos abiertos en el SNVS",
  Prop_caso_confirmado: "% de personas con casos confirmados en el SNVS",
  revincular: "N° de personas a revincular",
  Prop_a_revincular: "% de personas a revincular",
  Prop_perdida_seguimiento: "% de pérdida de seguimiento último año",
  Prop_indetectables: "% de personas con carga viral indetectable (supresión viral)",
  Prop_con_info_cv: "% de personas con información de carga viral",
  Prop_CD4_menor_350: "% de personas en TARV con menos de 350 CD4",
  Prop_CD4_menor_200: "% de personas en TARV con menos de 200 CD4",
  Prop_con_info_cd4: "Cobertura de datos de CD4 en personas en TARV",
  Mediana_edad_tarv: "Mediana de edad actual por género en personas en TARV",
  Prop_genero_tarv: "% de personas en TARV por género",
  Prop_TARV_hasta_24: "% de personas en TARV de hasta 24 años",
  Prop_TARV_55_mas: "% de personas en TARV de 55 años o más",
  N_VIH_seguimiento_2026: "Personas con VIH con alguna prestación en 2026",
  Prom_CV_2026: "Promedio de cargas virales / persona 2026",
  Prom_CD4_2026: "Promedio de CD4 / persona 2026",
  Prop_DTG_tto: "% de personas en TARV en tratamiento con Dolutegravir (DTG)",
  Prop_DRV800_tto: "% de personas en TARV en tratamiento con Darunavir 800 mg",
  Prop_EFV_tto: "% de personas en TARV en tratamiento con Efavirenz",
  Prop_RAL_tto: "% de personas en TARV en tratamiento con Raltegravir",
  Prop_AZT_tto: "% de personas en TARV en tratamiento con AZT",
  Prop_NVP_tto: "% de personas en TARV en tratamiento con Nevirapina",
  Prop_biterapia: "% de personas en biterapia",
  Porc_tto_1: "% de personas > 14 años con esquema de primera línea",
  Porc_tto_2: "% de personas > 14 años con esquema de segunda línea",
  Porc_tto_3: "% de personas > 14 años con esquema de tercera línea",
  Porc_recomendado: "% de personas > 14 años con esquema de primera elección",
  Porc_alternativo: "% de personas > 14 años con esquema alternativo",
  Porc_no_recomendado: "% de personas > 14 años con esquema no recomendado"
});

window.SVIH_INDICADORES_TARV = Object.freeze([
  "Prop_CD4_menor_350","Prop_CD4_menor_200","Prop_con_info_cd4","Mediana_edad_tarv",
  "Prop_genero_tarv","Prop_TARV_hasta_24","Prop_TARV_55_mas",
  "N_VIH_seguimiento_2026","Prom_CV_2026","Prom_CD4_2026"
]);
window.SVIH_GENEROS_TARV = Object.freeze([
  ["varones","Varones","♂"],["mujeres","Mujeres","♀"],
  ["mujeres_trans","Mujeres trans","♀ᵀ"],["varones_trans","Varones trans","♂ᵀ"]
]);
window.esIndicadorGeneroSVIH = id => id === "Prop_genero_tarv" || id === "Mediana_edad_tarv";
window.opcionesMapaGeneroSVIH = id => window.SVIH_GENEROS_TARV.map(([clave,genero])=>({
  id:id+"_"+clave, etiqueta:window.SVIH_ETIQUETAS_INDICADORES[id]+" · "+genero
}));
window.valoresGeneroSVIH = (fila, id) => window.SVIH_GENEROS_TARV.map(([clave,genero,icono]) => ({
  genero,icono,valor:fila?.[id+"_"+clave]??null
}));
window.esPorcentajeIndicadorSVIH = (id,etiqueta) => ["Prop_con_info_cd4","Variación_TARV"].includes(id) || String(etiqueta).startsWith("%");
window.esPromedioLaboratorioSVIH = id => id === "Prom_CV_2026" || id === "Prom_CD4_2026";

window.mostrarDefinicionIndicadorSVIH = (host, id, ambito = "nacional") => {
  const [, definicion, observaciones] = window.fichaIndicadorSVIH(id, ambito) || [];
  const agregar = (rotulo, texto) => {
    const parrafo = document.createElement("p"), destacado = document.createElement("strong");
    destacado.textContent = rotulo;
    if (rotulo === "Observaciones:") parrafo.className = "observaciones-indicador";
    parrafo.append(destacado, " ", texto);
    host.append(parrafo);
  };
  host.replaceChildren();
  agregar("DEFINICIÓN:", definicion || "Sin definición disponible en el catálogo.");
  if (observaciones?.trim()) agregar("Observaciones:", observaciones.trim());
  host.scrollTop = 0;
};

// Mismo criterio visual en Principal y Laboratorio: celeste desde 70%,
// transición continua y naranja intenso en 40% o menos, sin cambiar el valor.
window.SVIH_DATOS_INSUFICIENTES = "Sin datos suficiente";
window.campoCoberturaSVIH = indicador => ({
  Prop_indetectables: "Prop_con_info_cv",
  Prop_CD4_menor_200: "Prop_con_info_cd4",
  Prop_CD4_menor_350: "Prop_con_info_cd4"
})[indicador];
window.coberturaInsuficienteSVIH = (fila, indicador) => {
  const campo = window.campoCoberturaSVIH(indicador);
  return Boolean(campo && Number.isFinite(fila?.[campo]) && fila[campo] < 50);
};
window.colorInformacionCargaViralSVIH = valor => {
  const avance = Number.isFinite(valor) ? Math.max(0, Math.min(1, (70 - valor) / 30)) : 0;
  const inicio = [158, 217, 250], fin = [255, 140, 0];
  return `rgb(${inicio.map((canal, i) => Math.round(canal + avance * (fin[i] - canal))).join(', ')})`;
};


const indicadoresSinBrechaSVIH = new Set([
  "N_TARV", "N_TARV_criterio_OMS", "Porc_en_TARV", "Prop_residentes",
  "N_instituciones_disp_TARV", "revincular", "PreP", "N_prep", "N_VIH_seguimiento_2026"
]);
window.admiteBrechaSVIH = id => !indicadoresSinBrechaSVIH.has(id);
