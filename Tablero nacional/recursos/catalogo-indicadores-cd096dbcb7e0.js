// Catálogo común de las fichas de los tableros web SVIH.
"use strict";

window.SVIH_CATALOGO_INDICADORES = Object.freeze({
  Prop_coincidencia_residencia_dispensa: ["Coincidencia entre localidad de residencia y de dispensa (%)", "Por provincia de residencia, porcentaje de las personas en TARV al corte con localidad de residencia y de última dispensa identificadas que coinciden en ambas localidades. País incluye todas las residencias.", "Se identifica el domicilio compatible con la base final del corte y el establecimiento de última dispensa de TARV. CABA se considera una localidad. Los casos sin ambos datos se excluyen del denominador. Se excluyen las personas cuya última dispensa fue en otra provincia a más de 100 km de la residencia estimada. Se conservan las distancias dentro de la provincia y los casos sin información suficiente para aplicar el filtro."],
  Prop_distancia_tarv_10km: ["Distancia entre residencia y dispensa < 10km (%)", "Por provincia de residencia, porcentaje de las personas en TARV al corte con distancia geográfica estimable inferior a 10 km entre el punto territorial de residencia y el establecimiento de última dispensa.", "Distancia en línea recta Haversine. Se emplean puntos BAHRA y aproximaciones por comuna, localidad o departamento. Se excluyen los casos sin distancia. El IIG global incorpora la incertidumbre del domicilio y los faltantes; no es un intervalo de confianza estadístico. No mide recorrido efectivo. Se excluyen las personas cuya última dispensa fue en otra provincia a más de 100 km de la residencia estimada. Se conservan las distancias dentro de la provincia y los casos sin información suficiente para aplicar el filtro."],
  Prop_disponibilidad_tarv_local: ["Disponibilidad potencial de entrega de TARV en misma localidad de residencia (%)", "Por provincia de residencia, porcentaje de las personas en TARV con localidad identificada que tienen al menos un establecimiento activo en esa localidad.", "La red activa reúne establecimientos de última dispensa de al menos una persona en TARV del país al corte. CABA se considera una localidad. No se verifica capacidad ni acceso efectivo al establecimiento. Se excluyen las personas cuya última dispensa fue en otra provincia a más de 100 km de la residencia estimada. Se conservan las distancias dentro de la provincia y los casos sin información suficiente para aplicar el filtro."],
  "N_TARV": ["Personas en TARV", "Número de personas con VIH en TARV en el sistema público.", "Se calcula en base a las personas que al momento del análisis de la base disponen de medicación ARV para su tratamiento por VIH. Según la cantidad de tiempo por las que se les dispensó (1, 2 o 3 meses), se les adiciona otros 90 días. A partir de ese momento se dejan de contar."],
  "N_TARV_criterio_OMS": ["Personas en TARV · criterio OMS/ONUSIDA", "Personas con VIH en TARV en el subsector público al corte, con un margen de 28 días desde la fecha en que termina la medicación dispensada.", "Se suman 28 días a la fecha de fin de la medicación de la dispensa."],
  "N_prep": ["Personas en PrEP", "Personas con profilaxis preexposición al VIH vigente al corte según las dispensas registradas en el SVIH.", "Se usa el recuento del subsector público para el ámbito seleccionado."],
  "Porc_caducados": ["Personas en TARV con medicación agotada (%)", "Entre las personas en TARV al corte, porcentaje cuya medicación de la última dispensa ya se agotó.", "La cohorte TARV incluye el margen de hasta 90 días a partir del fin de la medicación. Una demora en registrar un retiro puede afectar el indicador."],
  "N_instituciones_disp_TARV": ["Instituciones de última dispensa de personas en TARV", "Cantidad de códigos institucionales distintos de la última dispensa de personas con En_TARV igual a Si al corte. Se territorializa con el catálogo de la institución dispensadora y se excluyen códigos faltantes.", "La institución se identifica mediante el último remito VIH y su código institucional. Se excluyen los códigos faltantes."],
  "Prop_notificados": ["% de personas casos abiertos en el SNVS", "Porcentaje de personas en TARV con un caso abierto en el SNVS, independientemente de la completitud de la notificación epidemiológica.", "El denominador es el total de personas en TARV al corte del agregado seleccionado."],
  "Prop_caso_confirmado": ["% de personas con casos confirmados en el SNVS", "Porcentaje de personas en TARV con un caso abierto en el SNVS que cuenta con fecha de diagnóstico registrada.", "El denominador es el total de personas en TARV al corte, incluido quien no tiene notificación."],
  "revincular": ["N° de personas a revincular", "Personas fuera de TARV con retiro en los últimos 12 meses y al menos 90 días desde el vencimiento de la última dispensa.", "Personas con estado VIH, sin fallecimiento ni cobertura social registrados y sin PUCO en el último remito VIH. Los días se cuentan desde el agotamiento de la medicación."],
  "Prop_a_revincular": ["% de personas a revincular", "Número de personas a revincular dividido por el número de personas en TARV hace 12 meses, por 100.", "Es una medida distinta de la proporción de pérdida de seguimiento, que usa personas en TARV al corte más personas a revincular."],
  "Prop_indetectables": ["Carga viral indetectable (<50 copias/mL)", "Porcentaje de personas en TARV con resultado de carga viral inferior a 50 copias/mL entre quienes tienen un resultado válido en los últimos 12 meses.", "Se toma el último resultado válido. Las tarjetas requieren cobertura de al menos 50 % para mostrar el porcentaje. El IC del 95 %, cuando se presenta, se refiere al agregado con datos."],
  "Prop_con_info_cv": ["Cobertura de datos de carga viral", "Porcentaje de personas en TARV al corte con información válida de carga viral en los últimos 12 meses.", "El denominador es el total de personas en TARV al corte. Las tarjetas de indetectabilidad requieren al menos 50 % de cobertura."],
  "Prop_DTG_tto": ["% de personas en TARV en tratamiento con Dolutegravir (DTG)", "Proporción de personas con VIH en TARV con esquemas conteniendo Dolutegravir.", "Se calcula en base al último tratamiento ARV en la solapa tratamiento."],
  "Prop_biterapia": ["% de personas en biterapia", "Personas en TARV al corte cuyo último remito VIH corresponde a una biterapia, como porcentaje del total en TARV.", "Se evalúa el último remito VIH. Se aceptan DTG/3TC, DRV800/3TC y DRV800/DTG, con o sin RTV adicional. Las drogas deben constar en el mismo remito."],
  "Porc_recomendado": ["Personas de 15 años o más en primera línea con esquema de primera elección (%)", "Porcentaje con esquema de primera elección entre las personas de 15 años o más en primera línea de TARV.", "Esquemas DTG/TDF/XTC, DTG/ABC/XTC, DTG/TAF/XTC o DTG/XTC. XTC agrupa 3TC y FTC."],
  "Variación_TARV": ["Variación interanual de las personas en TARV", "Cambio porcentual del número de personas en TARV al corte respecto del recuento de hace 12 meses.", "Se calcula 100 × (recuento actual − recuento previo) / recuento previo. Queda sin dato si falta un recuento o el anterior es cero."],
  "Porc_en_TARV": ["% de personas en TARV por provincia de atención", "Personas en TARV de la jurisdicción de atención, como porcentaje del total nacional en TARV al mismo corte.", "La clasificación usa la jurisdicción de atención."],
  "Prop_residentes": ["% de personas en TARV por provincia de residencia", "Personas en TARV residentes en la jurisdicción seleccionada, como porcentaje del total nacional en TARV al mismo corte.", "La clasificación usa la jurisdicción de residencia registrada."],
  "Porc_prep": ["Participación en el total de personas en PrEP", "Personas con PrEP vigente en la jurisdicción de retiro como porcentaje del total nacional en PrEP.", "El numerador usa la provincia asociada al retiro."],
  "Prop_TARV_1_mes": ["% de personas con dispensa de TARV por un mes", "Porcentaje de personas en TARV cuya última dispensa entregó medicación para un mes.", "Se usa la duración estimada de la medicación en la última dispensa de TARV."],
  "Prop_TARV_2_mes": ["% de personas con dispensa de TARV por 2 meses", "Porcentaje de personas en TARV cuya última dispensa entregó medicación para dos meses.", "Se usa la duración estimada de la medicación en la última dispensa de TARV."],
  "Prop_TARV_3_mas": ["% de personas con última dispensa por 3 meses o más", "Porcentaje de personas en TARV cuya última dispensa entregó medicación para tres meses o más.", "Se usa la duración estimada de la medicación en la última dispensa de TARV."],
  "Porc_tto_1": ["% de personas > 14 años con esquema de primera línea", "Porcentaje en primera línea entre todas las personas de 15 años o más en TARV, incluidas las que carecen de línea.", "La línea se deriva del tratamiento antirretroviral prescripto en el SVIH."],
  "Porc_tto_2": ["% de personas > 14 años con esquema de segunda línea", "Porcentaje en segunda línea entre todas las personas de 15 años o más en TARV, incluidas las que carecen de línea.", "La línea se deriva del tratamiento antirretroviral prescripto en el SVIH."],
  "Porc_tto_3": ["% de personas > 14 años con esquema de tercera línea", "Porcentaje en tercera línea entre todas las personas de 15 años o más en TARV, incluidas las que carecen de línea.", "La línea se deriva del tratamiento antirretroviral prescripto en el SVIH."],
  "Prop_DRV800_tto": ["% de personas en TARV en tratamiento con Darunavir 800 mg", "Porcentaje de personas en TARV al corte cuyo último tratamiento prescripto contiene DRV800.", "El denominador es el total de personas en TARV al corte. Las categorías por fármaco pueden superponerse."],
  "Prop_EFV_tto": ["% de personas en TARV en tratamiento con Efavirenz", "Porcentaje de personas en TARV al corte cuyo último tratamiento prescripto contiene EFV.", "El denominador es el total de personas en TARV al corte. Las categorías por fármaco pueden superponerse."],
  "Prop_AZT_tto": ["% de personas en TARV en tratamiento con AZT", "Porcentaje de personas en TARV al corte cuyo último tratamiento prescripto contiene AZT.", "El denominador es el total de personas en TARV al corte. Las categorías por fármaco pueden superponerse."],
  "Prop_RAL_tto": ["% de personas en TARV en tratamiento con Raltegravir", "Porcentaje de personas en TARV al corte cuyo último tratamiento prescripto contiene RAL.", "El denominador es el total de personas en TARV al corte. Las categorías por fármaco pueden superponerse."],
  "Prop_NVP_tto": ["% de personas en TARV en tratamiento con Nevirapina", "Porcentaje de personas en TARV al corte cuyo último tratamiento prescripto contiene NVP.", "El denominador es el total de personas en TARV al corte. Las categorías por fármaco pueden superponerse."],
  "Porc_alternativo": ["% de personas > 14 años con esquema alternativo", "Entre las personas de 15 años o más en primera línea de TARV, porcentaje con un esquema alternativo.", "Se usa la clasificación de esquemas prescriptos de la DRVIHyT."],
  "Porc_no_recomendado": ["% de personas > 14 años con esquema no recomendado", "Entre las personas de 15 años o más en primera línea de TARV, porcentaje con un esquema no recomendado.", "Se usa la clasificación de esquemas prescriptos de la DRVIHyT."],
  "Prop_CD4_menor_350": ["% de personas en TARV con menos de 350 CD4", "Entre quienes están en TARV y tienen un CD4 válido en los últimos 12 meses, porcentaje cuyo último resultado es menor que 350.", "Se toma el último resultado al corte. Sin estudios válidos, el porcentaje queda sin dato."],
  "Prop_CD4_menor_200": ["% de personas en TARV con menos de 200 CD4", "Entre quienes están en TARV y tienen un CD4 válido en los últimos 12 meses, porcentaje cuyo último resultado es menor que 200.", "Se toma el último resultado al corte. Sin estudios válidos, el porcentaje queda sin dato."],
  "Prop_con_info_cd4": ["Cobertura de datos de CD4 en personas en TARV", "Porcentaje de personas en TARV al corte con un resultado válido de CD4 en los últimos 12 meses.", "La ventana comprende los 12 meses anteriores al corte e incluye el día del corte."],
  "Mediana_edad_tarv": ["Mediana de edad actual por género en personas en TARV", "Mediana de edad al corte entre las personas en TARV con edad válida, calculada por grupo de género actual.", "La mediana usa edades válidas. Si el tablero incluye el diagrama de caja, también muestra cuartiles, bigotes y cantidad de edades válidas por género."],
  "Prop_TARV_hasta_24": ["% de personas en TARV de hasta 24 años", "Porcentaje de personas de 24 años o menos entre quienes están en TARV y tienen edad válida al corte.", "Se excluyen las edades faltantes del denominador."],
  "Prop_TARV_55_mas": ["% de personas en TARV de 55 años o más", "Porcentaje de personas de 55 años o más entre quienes están en TARV y tienen edad válida al corte.", "Se excluyen las edades faltantes del denominador."],
  "Prom_CV_2026": ["Promedio de cargas virales / persona 2026", "Promedio de estudios de carga viral por persona con al menos un estudio de carga viral en 2026, según la serie anual de Laboratorio.", "Corresponde a los datos disponibles al corte y al agregado de atención seleccionado. Un valor faltante se muestra sin dato."],
  "Prom_CD4_2026": ["Promedio de CD4 / persona 2026", "Promedio de estudios de CD4 por persona con al menos un estudio de CD4 en 2026, según la serie anual de Laboratorio.", "Corresponde a los datos disponibles al corte y al agregado de atención seleccionado. Un valor faltante se muestra sin dato."],
  "Prop_perdida_seguimiento": ["Pérdida de seguimiento último año", "Se suman los grupos de 90 a 179 y de 180 días o más desde el vencimiento de la última dispensa. Se divide por esa suma más las personas en TARV y se multiplica por 100.", "Personas con estado VIH, sin fallecimiento ni cobertura social registrados y sin PUCO en el último remito VIH. Los días se cuentan desde el agotamiento de la medicación."],
  "Porc_casos": ["Diagnósticos de VIH como porcentaje del total nacional", "Diagnósticos de VIH en la jurisdicción de residencia divididos por el total nacional del mismo año, por 100."],
  "Casos_2024": ["N° de nuevos diagnósticos de VIH", "Número de diagnósticos de VIH notificados al SNVS en el año de referencia.", "El contexto epidemiológico indica el año y el origen del dato. El territorio corresponde a la jurisdicción de residencia."],
  "Tasa_2024": ["Tasa de VIH por 100 mil habitantes", "Nuevos diagnósticos notificados por cada 100.000 habitantes en el año mostrado.", "La comparación se hace por jurisdicción de residencia."],
  "Dx_tardio_2023_2024": ["% de diagnóstico tardío de VIH", "Proporción de nuevos diagnósticos tardíos de VIH.", "Se muestra el período publicado en el último Boletín epidemiológico. Se define como el diagnóstico con un CD4 < 350 y/o la presencia de una enfermedad marcadora o no marcadora de sida."],
  "Enf_avanz_2023_2024": ["% de diagnósticos de VIH con enfermedad avanzada", "Proporción de nuevos diagnósticos de VIH en etapa avanzada de la infección.", "Se muestra el período publicado en el último Boletín epidemiológico. Se define como el diagnóstico con CD4 < 200 y/o eventos clínicos de estadio 3 o 4 de sida."],
  "Mortalidad_2023": ["Tasa de mortalidad por sida por 100 mil habitantes", "Defunciones por sida por cada 100.000 habitantes en el año mostrado.", "La fuente de defunciones es la Dirección de Estadística e Información de Salud."],
  "Sifilis_2024": ["Tasa de sífilis por 100 mil habitantes", "Casos de sífilis en población general por cada 100.000 habitantes en el año mostrado.", "Usar el período del contexto epidemiológico activo."],
  "N_TARV_hace_1_anio": ["Personas en TARV hace 12 meses", "Número de personas con VIH en TARV en el sistema público hace 12 meses.", "Se restan 365 días a la fecha del corte de la base de datos y se busca si las personas estaban en TARV en ese momento en el SVIH, con el mismo criterio que se define quién está en TARV en este momento: duración de la medicación del último remito + 90 días."],
  "perdidos_90_179": ["Personas sin retiro de TARV · 90 a 179 días", "Personas fuera de TARV con retiro en los últimos 12 meses y entre 90 y 179 días desde el vencimiento de la última dispensa.", "Personas con estado VIH, sin fallecimiento ni cobertura social registrados y sin PUCO en el último remito VIH. Los días se cuentan desde el agotamiento de la medicación."],
  "perdidos_180_mas": ["Personas sin retiro de TARV · 180 días o más", "Personas fuera de TARV con retiro en los últimos 12 meses y 180 días o más desde el vencimiento de la última dispensa.", "Personas con estado VIH, sin fallecimiento ni cobertura social registrados y sin PUCO en el último remito VIH. Los días se cuentan desde el agotamiento de la medicación."],
  "Dispensa_TARV": ["Personas con al menos una dispensa de TARV en el año", "Personas con al menos una dispensa de TARV registrada en el SVIH durante el año indicado.", "Cada persona se cuenta una sola vez por año, aunque tenga varias dispensas."],
  "Anio_1er_TARV": ["Personas con primera dispensa de TARV registrada en el año", "Personas con primera dispensa de TARV registrada en el SVIH durante el año indicado.", "Un primer registro en el SVIH puede corresponder a una persona previamente atendida fuera del sistema."],
  "cobertura_tarv": ["Cobertura individual de medicación TARV", "Porcentaje de días cubiertos por dispensas respecto de los días esperados de tratamiento en los últimos 12 meses.", "Se cuentan días únicos desde el inicio o última revinculación, hasta el corte, fallecimiento o inicio de cobertura social. Se excluye cualquier dispensa TARV por PUCO en la ventana. Revinculación operativa: nuevo retiro tras 90 días sin medicación. Las categorías se calculan sobre personas evaluadas."],
  "Personas_en_TARV": ["Personas en TARV al 30 de junio de cada año", "Personas que cumplen el criterio de TARV al 30 de junio de cada año.", "Si el corte disponible del año en curso es anterior al 30 de junio, el tablero presenta el último mes procesado."],
  "perfil_genero": ["Distribución de personas en TARV por género", "Número y porcentaje de personas en TARV por género actual registrado.", "El total incluye las categorías Otros y Sin información. El gráfico puede omitir categorías con 0 %."],
  "perfil_edad_genero": ["Distribución de personas en TARV por edad y género", "Distribución de las personas en TARV por grupo etario y género registrados.", "Se usan las categorías de género y grupos de edad de la vista."],
  "N_TARV_caducado": ["Personas en TARV con medicación agotada", "Personas que siguen en TARV al corte y cuya última medicación dispensada ya se agotó.", "La cohorte TARV incluye el margen de hasta 90 días a partir del fin de la medicación. Una demora en registrar un retiro puede afectar el indicador."],
  "N_DTG_tto": ["Personas en TARV con dolutegravir", "Número de personas con VIH en TARV con esquemas conteniendo Dolutegravir.", "Se calcula en base al último tratamiento ARV en la solapa tratamiento."],
  "Biterapia": ["Personas en TARV con biterapia", "Personas en TARV al corte cuyo último remito VIH corresponde a una biterapia según la regla del SVIH.", "Se evalúa el último remito VIH. Se aceptan DTG/3TC, DRV800/3TC y DRV800/DTG, con o sin RTV adicional. Las drogas deben constar en el mismo remito."],
  "N_recomendado": ["Personas de 15 años o más en primera línea con esquema de primera elección", "Personas de 15 años o más en primera línea de TARV con esquema de primera elección según la clasificación de la DRVIHyT.", "Esquemas DTG/TDF/XTC, DTG/ABC/XTC, DTG/TAF/XTC o DTG/XTC. XTC agrupa 3TC y FTC."],
  "meses_dispensa": ["Meses de medicación en la última dispensa", "Porcentaje de personas en tratamiento antirretroviral (TARV) según la cantidad de meses de medicación entregada en su última dispensa: 1 mes, 2 meses o tres meses o más.", "Se toma el último remito."],
  "farmacos": ["Personas en TARV por fármaco", "Recuento o porcentaje de personas en TARV cuyo último tratamiento prescripto incluye el fármaco indicado, según la unidad disponible en el tablero.", "Las categorías pueden superponerse. Se muestran XTC (lamivudina o emtricitabina), DTG, DRV800, RAL, EFV, AZT y NVP según el panel."],
  "lineas": ["Personas en TARV de 15 años o más por línea de tratamiento", "Personas de 15 años o más en TARV, por primera, segunda y tercera línea. El denominador incluye a las personas con línea sin información.", "Se calcula en base a los ttos prescriptos en el SVIH."],
  "flujo": ["Evolución de las personas en TARV durante el último año", "Comparación de las personas en TARV hace un año y ahora.", "Es un gráfico tipo sankey. Los nodos de la izquierda son las personas en TARV hace un año y las altas durante el último año. Los nodos de la derecha son las personas que estaban en TARV hace un año, las altas durante el último año, las fallecidas, pasadas a otro sistema (su última dispensa tenía PUCO o actualmente con obra social) o perdidos entre 3 y 6 meses y de entre 6 y 12 meses (no volvieron a buscar medicación)."],
  "cohorte": ["Situación actual de quienes estaban en TARV hace un año", "Distribución al corte de las personas que estaban en TARV hace un año, según su situación actual.", "El denominador es la cohorte de hace un año. Las altas posteriores se contabilizan por separado en el diagrama de flujo."],
  "estudios_cv": ["Estudios de carga viral por año", "Por año, número de estudios de carga viral, personas con al menos un estudio y promedio de estudios por persona estudiada.", "El promedio divide el número de estudios por el número de personas con al menos un estudio en ese año. Algunos registros pueden faltar por demoras o diferencias de carga."],
  "estudios_cd4": ["Estudios de CD4 por año", "Por año, número de estudios de CD4, personas con al menos un estudio y promedio de estudios por persona estudiada.", "El promedio divide el número de estudios por el número de personas con al menos un estudio en ese año. Algunos registros pueden faltar por demoras o diferencias de carga."],
  "PrEP_inicios": ["Personas con primer retiro de PrEP en el año", "Personas con un primer retiro de PrEP registrado durante el año.", "La primera dispensa se identifica en el historial disponible en el SVIH."],
  "PrEP_retiros": ["Personas con al menos un retiro de PrEP en el año", "Personas con al menos un retiro de PrEP registrado durante el año.", "Una persona se cuenta una sola vez por año."],
  "PrEP_genero": ["Distribución de personas en PrEP por género", "Recuento y porcentaje de personas en PrEP por género registrado.", "Se identifican las prep a partir de las dispensas de ARV."],
  "PrEP_genero_edad": ["Distribución de personas en PrEP por género y edad", "Distribución de personas en PrEP por grupo de edad para los grupos de género mostrados.", "Se identifican las prep a partir de las dispensas de ARV."],
  "residencia": ["Residencia de las personas en TARV", "Personas en TARV por localidad de residencia agrupada, con recuento y participación respecto del total en TARV de la selección.", "Cuando localidad y departamento coinciden en Capital o La Capital en las 13 provincias previstas, se estima la ciudad capital. El lugar de atención puede diferir."],
  "cruce_residencia": ["Jurisdicción de residencia y atención", "Cruce de la jurisdicción de residencia registrada y la jurisdicción de atención de las personas en TARV.", "Permite ver atenciones fuera de la jurisdicción de residencia."],
  "esquemas": ["Principales esquemas de personas en TARV", "Personas en TARV por esquema antirretroviral registrado, con recuento y porcentaje.", "Los esquemas se identifican por la combinación de fármacos. Consultar la ficha de biterapia para su regla específica, basada en el último remito VIH."],
  "tarv_institucion": ["Personas en TARV por institución", "Recuento de personas en TARV al corte por institución en la tabla correspondiente al territorio seleccionado.", "El porcentaje institucional usa el total de TARV del ámbito que sirve de referencia en ese cuadro."],
  "distribucion_cd4": ["Distribución de CD4 en personas en TARV", "Distribución por intervalos de CD4 del último resultado válido de las personas en TARV con un estudio en los últimos 12 meses.", "Se divide cada categoría por el total de personas en TARV con resultados válidos. Se muestra con al menos 50 % de cobertura de CD4. Intervalos: <200, 200–349, 350–499 y ≥500."],
  "prep_institucion": ["Personas en PrEP por institución", "Personas con PrEP vigente según la institución de dispensa.", "El cuadro muestra el recuento institucional. El denominador del porcentaje depende del ámbito y se explicita en la ficha territorial de PrEP."],
  "prep_mensual": ["Evolución mensual de personas en PrEP", "Personas con PrEP vigente en cada mes del período mostrado.", "Se compara la vigencia registrada en cada corte mensual. Este recuento difiere del número de primeros retiros o de personas con algún retiro durante el año."],
  "pep_institucion": ["Personas con PeP por institución en los últimos 12 meses", "Personas con un registro de PeP en los últimos 12 meses según la institución asignada por el SVIH.", "La fuente ampliada conserva un registro por persona, prioriza la fuente del evento y puede usar la institución de atención. El porcentaje usa el total de personas de la tabla."],
  "pep_genero": ["Distribución de las personas que recibieron PeP por género", "Recuento y proporción de personas con PeP por género en la ventana de los últimos 12 meses.", "Se usa el agregado de PeP de la jurisdicción seleccionada."],
  "pep_genero_edad": ["Distribución de las personas que recibieron PeP por género y edad", "Distribución por grupos de edad y género de las personas con PeP en la ventana de los últimos 12 meses.", "La vista por edad muestra los cuatro grupos de género que admite el gráfico."],
  "tarv_interanual": ["Variación interanual de las series anuales de TARV", "Cambio porcentual de cada una de las cuatro series de la solapa respecto del año calendario anterior.", "Se compara el mismo indicador entre años consecutivos. La vista puede mostrar el territorio y el país en paralelo."],
  "pep_personas": ["Personas con PeP por año", "Personas distintas con al menos un evento de PeP registrado en cada año.", "La fuente combina dispensas ARV de PeP y registros compatibles de estado con dispensa no ARV o sin entrega, según los criterios del SVIH."],
  "pep_episodios": ["Episodios de PeP por año", "Episodios de PeP registrados por año. Para cada persona, se cuenta un episodio en su primer mes registrado y otro si transcurre más de un mes entre registros.", "La fuente combina dispensas ARV de PeP y registros compatibles de estado con dispensa no ARV o sin entrega, según los criterios del SVIH."],
  "pep_mensual": ["Personas con PeP por mes", "Personas distintas con al menos un evento de PeP registrado en cada mes.", "La fuente combina dispensas ARV de PeP y registros compatibles de estado con dispensa no ARV o sin entrega, según los criterios del SVIH."],
  "N_TARV_vigente": ["Personas en TARV con medicación vigente", "Personas en TARV al corte menos las personas en TARV cuya última medicación ya se agotó.", "Queda sin dato cuando falta alguno de los recuentos."],
  "N_VIH_seguimiento": ["Personas con VIH con alguna prestación por año", "Personas con VIH con al menos una prestación registrada en servicios de salud durante cada año de la serie.", "El universo incluye registros de VIH y de profilaxis por transmisión vertical, según la regla de la serie anual."],
  "Porc_en_TARV_regional": ["Personas en TARV por región de atención (%)", "Personas en TARV en la región sanitaria divididas por el total de personas en TARV en la provincia de Buenos Aires, por 100.", "Si falta el total provincial o es cero, queda sin dato."],
  "mapa_tarv": ["Distribución de TARV por institución dispensadora", "Puntos de instituciones dispensadoras de TARV y recuentos asociados al corte.", "Se muestran instituciones con ubicación disponible y recuento positivo. La localización corresponde a la institución."]
});

window.SVIH_ALIAS_INDICADORES = Object.freeze({
  "PreP": "N_prep",
  "Casos_VIH_2025": "Casos_2024",
  "Proporcion_diagnosticos_2025": "Porc_casos",
  "Tasa_VIH_2025": "Tasa_2024",
  "Dx_tardio_2024_2025": "Dx_tardio_2023_2024",
  "Enf_avanzada_2024_2025": "Enf_avanz_2023_2024",
  "Mortalidad_sida_2024": "Mortalidad_2023",
  "Sifilis_2025": "Sifilis_2024",
  "dispensa_TARV_2026": "Dispensa_TARV",
  "Anio_1er_TARV_2026": "Anio_1er_TARV",
  "N_VIH_seguimiento_2026": "N_VIH_seguimiento",
  "Prop_genero_tarv": "perfil_genero"
});

const variantesPrEPSVIH = {
  provincial: [
    "Personas en PrEP como porcentaje del total provincial",
    "Personas con PrEP vigente en la institución seleccionada, divididas por el total con PrEP vigente en su provincia, por 100.",
    "En la fila provincial, el numerador y el denominador son el total de la misma provincia. La construcción provincial reemplaza por cero los porcentajes faltantes al unir el agregado."
  ],
  regional: [
    "Personas en PrEP como porcentaje del total de la provincia de Buenos Aires",
    "Personas con PrEP vigente en la región o institución de retiro, divididas por el total con PrEP vigente en la provincia de Buenos Aires, por 100.",
    "Si el total provincial falta o es cero, el porcentaje queda sin dato."
  ]
};

function claveFichaSVIH(id) {
  const genero = ["Mediana_edad_tarv", "Prop_genero_tarv"].find(campo => id.startsWith(campo + "_"));
  const campo = genero || id;
  return Object.hasOwn(window.SVIH_ALIAS_INDICADORES, campo) ? window.SVIH_ALIAS_INDICADORES[campo] : campo;
}

window.fichaIndicadorSVIH = (id, ambito) => {
  const clave = claveFichaSVIH(id);
  if (clave === "Porc_prep" && Object.hasOwn(variantesPrEPSVIH, ambito)) return variantesPrEPSVIH[ambito];
  if (Object.hasOwn(window.SVIH_CATALOGO_INDICADORES, clave)) return window.SVIH_CATALOGO_INDICADORES[clave];
};

window.listadoDefinicionesSVIH = (ambito, solapas) => {
  const agrupadas = new Map();
  for (const [solapa, indicadores] of solapas) {
    for (const indicador of indicadores) {
      const clave = claveFichaSVIH(indicador);
      if (!agrupadas.has(clave)) agrupadas.set(clave, new Set());
      agrupadas.get(clave).add(solapa);
    }
  }
  return Array.from(agrupadas, ([id, paginas]) => {
    const ficha = window.fichaIndicadorSVIH(id, ambito);
    if (!ficha) throw new Error("Falta la definición del indicador SVIH: " + id);
    const [indicador, descripcion, observaciones = ""] = ficha;
    return {
      "PÁGINA DEL TABLERO": [...paginas].join(" · "),
      "INDICADOR": indicador,
      "DESCRIPCIÓN": descripcion,
      "OBSERVACIONES": observaciones
    };
  });
};
// Ayudas contextuales de los tableros.
(() => {
  const ayudas = {
    N_TARV: ['Personas en TARV', 'Número de personas con VIH en tratamiento antirretroviral en el subsector público de salud a la fecha de corte. Para determinar si una persona continúa en TARV, se considera la duración de la medicación de su última dispensa más un período de 90 días.'],
    N_TARV_criterio_OMS: ['TARV · criterio ONUSIDA', 'Personas en tratamiento antirretroviral según el criterio de ONUSIDA, que considera la duración de la última medicación dispensada más un margen de 28 días.'],
    N_VIH_seguimiento: ['Personas con VIH con alguna prestación', 'Número de personas con al menos una prestación registrada en el SVIH durante el año indicado. Incluye dispensas de medicación, estudios de carga viral, CD4 y prestaciones de profilaxis por transmisión vertical.'],
    Prop_notificados: ['Notificados en el SNVS', 'Personas en TARV con un caso abierto en el SNVS, independientemente de la completitud de la notificación epidemiológica.'],
    Prop_caso_confirmado: ['Correctamente notificados en el SNVS', 'Personas en TARV con un caso abierto en el SNVS que cuenta con fecha de diagnóstico registrada.'],
    meses_dispensa: ['Meses de medicación en última entrega', 'Distribución porcentual de las personas en TARV según la cantidad de meses de medicación recibida en su última dispensa (1 mes, 2 meses o 3 meses o más).\n\nEl denominador es el total de personas en TARV a la fecha de corte.'],
    biterapia: ['Biterapia', 'Personas en TARV cuyo último remito de VIH corresponde a alguno de estos esquemas:\n\n• DTG / 3TC\n• DRV800 / 3TC\n• DTG / DRV800\n\nSe admite RTV adicional. Las drogas deben constar en el mismo remito. El porcentaje se calcula sobre el total de personas en TARV.'],
    primera_eleccion: ['Primera línea de primera elección', 'Personas de 15 años o más en primera línea de TARV con alguno de estos esquemas:\n\n• DTG / TDF / XTC\n• DTG / ABC / XTC\n• DTG / TAF / XTC\n• DTG / XTC\n\nXTC representa lamivudina (3TC) o emtricitabina (FTC). El porcentaje se calcula sobre las personas de 15 años o más en primera línea de TARV.'],
    cobertura_tarv: ['Cobertura de medicación TARV', 'Porcentaje de días cubiertos por la medicación dispensada respecto de los días esperados de tratamiento durante los últimos 12 meses.\n\nSe contemplan las fechas de inicio o revinculación al tratamiento, fallecimiento y adquisición de cobertura social. Se excluyen las personas con dispensas por PUCO en esa ventana.\n\nEl gráfico agrupa a las personas según su cobertura individual. Las dispensas permiten estimar la disponibilidad de medicación.'],
    flujo: ['Evolución de las personas en TARV durante el último año', 'El diagrama de flujo muestra a las personas en TARV hace un año y las altas posteriores. Las cintas conectan esos grupos con su situación actual y su grosor representa la cantidad de personas. Los destinos incluyen continuidad de tratamiento, interrupciones en el retiro, posible cambio de subsistema de salud y fallecimiento.'],
    informacion_cv: ['Información sobre carga viral', 'Porcentaje de personas en TARV a la fecha de corte cuya última carga viral tiene un resultado válido (detectable o indetectable) en los últimos 12 meses. El denominador es el total de personas en TARV.\n\nLa disponibilidad incluye los estudios cercanos al diagnóstico. Para mostrar el indicador de indetectabilidad se requiere al menos un 50% de cobertura.'],
    informacion_cd4: ['Información sobre CD4', 'Porcentaje de personas en TARV a la fecha de corte cuya última determinación de CD4 tiene un resultado numérico válido y una fecha registrada dentro de los últimos 12 meses, incluido el día del corte. El denominador es el total de personas en TARV.\n\nSe requiere al menos un 50% de cobertura para mostrar la distribución de CD4.'],
    medicacion_agotada: ['Ya deberían haber retirado nuevamente medicación', 'Personas en TARV cuya última medicación dispensada se agotó, pero que todavía se encuentran dentro del margen de 90 días. El porcentaje se calcula sobre el total de personas en TARV.\n\nEl indicador puede verse afectado por demoras en el registro de las dispensas.'],
    recuento_tarv: ['Personas en TARV', 'El total de personas en TARV se compone de dos grupos.\n\nEn TARV normal: personas cuya última medicación dispensada todavía está vigente.\n\nYa deberían haber vuelto: personas cuya medicación se agotó, pero que todavía se encuentran dentro del margen de 90 días.'],
    recuento_perdida: ['Pérdida de seguimiento', 'Personas fuera de TARV que retiraron medicación durante los últimos 12 meses, agrupadas según el tiempo transcurrido desde su agotamiento (90 a 179 días o 180 días o más).\n\nEl porcentaje de pérdida de seguimiento se calcula dividiendo la suma de ambos grupos por el total de personas en TARV más las personas de esos dos grupos.']
  };
  let abierta = null;
  function cerrar() {
    if (!abierta) return;
    abierta.boton.setAttribute('aria-expanded', 'false');
    abierta.ventana.remove();
    abierta = null;
  }
  window.botonPerdidaSVIH = ({perdidos_90_179: a, perdidos_180_mas: b}) => {
    const [titulo, formula, criterios] = window.SVIH_CATALOGO_INDICADORES.Prop_perdida_seguimiento;
    const numero = n => Number.isFinite(n) ? n.toLocaleString('es-AR') : '—';
    const total = [a, b].every(Number.isFinite) ? a + b : null;
    const texto = document.createElement('span');
    texto.append('Personas que retiraron TARV en los últimos 12 meses y ya no están en TARV al corte. ', criterios, '\n');
    for (const [etiqueta, valor, clase] of [
      ['90 a 179 días', a, 'tramo-90'],
      ['180 días o más', b, 'tramo-180'],
      ['Total a revincular', total, 'total-revincular']
    ]) {
      const cantidad = document.createElement('strong');
      cantidad.className = clase;
      cantidad.textContent = numero(valor);
      texto.append('\n', etiqueta, ': ', cantidad);
    }
    texto.append('\n\n', formula);
    return crearBotonAyuda(titulo, texto);
  };
  window.botonAyudaSVIH = (id, clase = '') => {
    const [titulo, texto] = ayudas[id];
    return crearBotonAyuda(titulo, texto, clase);
  };
  function crearBotonAyuda(titulo, texto, clase = '') {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = `ayuda-indicador ${clase}`;
    boton.textContent = 'i';
    boton.setAttribute('aria-label', `Información sobre ${titulo}`);
    boton.setAttribute('aria-expanded', 'false');
    boton.addEventListener('click', event => {
      event.stopPropagation();
      if (abierta?.boton === boton) { cerrar(); return; }
      cerrar();
      const ventana = document.createElement('div');
      ventana.className = 'ayuda-indicador-ventana';
      ventana.setAttribute('role', 'region');
      ventana.setAttribute('aria-label', titulo);
      const encabezado = document.createElement('strong');
      encabezado.textContent = titulo;
      const cuerpo = document.createElement('p');
      cuerpo.append(texto);
      ventana.append(encabezado, cuerpo);
      document.body.append(ventana);
      const r = boton.getBoundingClientRect(), ancho = ventana.offsetWidth, alto = ventana.offsetHeight;
      ventana.style.left = `${Math.max(8, Math.min(r.left, innerWidth - ancho - 8))}px`;
      ventana.style.top = `${r.bottom + alto + 8 <= innerHeight ? r.bottom + 6 : Math.max(8, r.top - alto - 6)}px`;
      boton.setAttribute('aria-expanded', 'true');
      abierta = {boton, ventana};
    });
    return boton;
  }
  document.addEventListener('click', event => { if (abierta && !abierta.ventana.contains(event.target)) cerrar(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && abierta) { abierta.boton.focus(); cerrar(); } });
  window.addEventListener('resize', cerrar);
  document.addEventListener('territorio-tablero', cerrar);
})();
