// Catálogo curado: lugares icónicos por país (títulos de Wikipedia en español) y ciudades principales.
// Ciudad: "Nombre|título Wikipedia|lugar icónico para la portada|transporte público (;)|aeropuertos (;)|dato curioso"
// Campos vacíos: se usa el nombre como título, la foto de la ciudad, y datos automáticos de Wikipedia/Wikidata.
window.CATALOGO = {
  continentes: {
    "América del Sur": "América del Sur",
    "Centroamérica y el Caribe": "Centroamérica y el Caribe",
    "América del Norte": "Norteamérica",
    "Europa": "Europa", "Asia": "Asia", "África": "África", "Oceanía": "Oceanía"
  },
  temas: {
    "Colombia": ["Valle de Cocora","Paisaje Cultural Cafetero","Cartagena de Indias","Parque nacional natural Tayrona","Medellín"],
    "Perú": ["Machu Picchu","Vinicunca","Lago Titicaca","Cuzco"],
    "Argentina": ["Glaciar Perito Moreno","Cataratas del Iguazú","Buenos Aires"],
    "Bolivia": ["Salar de Uyuni","La Paz","Lago Titicaca"],
    "Chile": ["Parque nacional Torres del Paine","Desierto de Atacama","Valparaíso"],
    "Ecuador": ["Islas Galápagos","Volcán Cotopaxi","Quito"],
    "Brasil": ["Cristo Redentor","Cataratas del Iguazú","Río de Janeiro"],
    "Uruguay": ["Colonia del Sacramento","Punta del Este","Montevideo"],
    "Paraguay": ["Asunción","Represa de Itaipú"],
    "Venezuela": ["Salto Ángel","Parque nacional Canaima","Archipiélago Los Roques"],
    "Surinam": ["Paramaribo"],
    "Guyana": ["Cataratas Kaieteur","Georgetown (Guyana)"],
    "Guayana Francesa": ["Centro Espacial Guayanés","Cayena"],
    "México": ["Chichén Itzá","Teotihuacán","Tulum"],
    "Estados Unidos": ["Gran Cañón del Colorado","Nueva York","Puente Golden Gate"],
    "Canadá": ["Cataratas del Niágara","Parque nacional Banff"],
    "Cuba": ["La Habana Vieja","Varadero"],
    "Costa Rica": ["Volcán Arenal","Parque nacional Manuel Antonio"],
    "Panamá": ["Canal de Panamá","Bocas del Toro (ciudad)"],
    "República Dominicana": ["Punta Cana","Santo Domingo"],
    "Guatemala": ["Tikal","Antigua Guatemala"],
    "Puerto Rico": ["Viejo San Juan"],
    "España": ["Sagrada Familia","Alhambra","Plaza de España (Sevilla)"],
    "Francia": ["Torre Eiffel","Mont-Saint-Michel"],
    "Italia": ["Coliseo","Venecia","Costa Amalfitana"],
    "Portugal": ["Torre de Belém","Oporto"],
    "Reino Unido": ["Big Ben","Stonehenge"],
    "Alemania": ["Puerta de Brandeburgo","Castillo de Neuschwanstein"],
    "Países Bajos": ["Ámsterdam","Molinos de viento de Kinderdijk"],
    "Grecia": ["Acrópolis de Atenas","Santorini"],
    "Suiza": ["Cervino"],
    "Turquía": ["Capadocia","Santa Sofía"],
    "Japón": ["Monte Fuji","Kinkaku-ji"],
    "China": ["Gran Muralla China"],
    "India": ["Taj Mahal"],
    "Tailandia": ["Gran Palacio de Bangkok"],
    "Egipto": ["Pirámides de Guiza"],
    "Marruecos": ["Marrakech"],
    "Australia": ["Ópera de Sídney"],
    "Nueva Zelanda": ["Milford Sound"]
  },
  ciudades: {
    "Colombia": `Bogotá|Bogotá|Monserrate|TransMilenio (buses BRT); SITP (buses urbanos); TransMiCable (cable aéreo)|Aeropuerto Internacional El Dorado (BOG)|Está a unos 2.640 m sobre el nivel del mar, una de las capitales más altas del mundo.
Medellín|Medellín||Metro de Medellín; Metrocable; Tranvía de Ayacucho; Metroplús (buses BRT)|Aeropuerto Internacional José María Córdova (MDE, en Rionegro); Aeropuerto Olaya Herrera (EOH, vuelos regionales)|Su metro, inaugurado en 1995, fue el primer metro de Colombia.
Cali|Santiago de Cali||MIO (buses BRT); MIO Cable|Aeropuerto Internacional Alfonso Bonilla Aragón (CLO, en Palmira)|Es conocida como la capital mundial de la salsa.
Barranquilla|Barranquilla|Carnaval de Barranquilla|Transmetro (buses BRT); buses urbanos|Aeropuerto Internacional Ernesto Cortissoz (BAQ, en Soledad)|Su Carnaval es Patrimonio Oral e Inmaterial de la Humanidad desde 2003.
Cartagena|Cartagena de Indias||Transcaribe (buses BRT); lanchas a las islas del Rosario|Aeropuerto Internacional Rafael Núñez (CTG)|Su centro histórico amurallado es Patrimonio de la Humanidad desde 1984.
Santa Marta|Santa Marta (Colombia)|Parque nacional natural Tayrona|Buses urbanos; taxis; lanchas a las playas del Tayrona|Aeropuerto Internacional Simón Bolívar (SMR)|Fundada en 1525, es la ciudad más antigua de Colombia que sigue en pie.
Bucaramanga|Bucaramanga|Cañón del Chicamocha|Metrolínea (buses BRT); buses urbanos|Aeropuerto Internacional Palonegro (BGA, en Lebrija)|Se le conoce como la Ciudad de los Parques.
Pereira|Pereira|Paisaje Cultural Cafetero|Megabús (buses BRT); Megacable|Aeropuerto Internacional Matecaña (PEI)|Hace parte del Paisaje Cultural Cafetero, Patrimonio de la Humanidad.
Manizales|Manizales|Nevado del Ruiz|Cable aéreo de Manizales; buses urbanos|Aeropuerto La Nubia (MZL)|En días despejados se ve el Nevado del Ruiz desde la ciudad.
Armenia|Armenia (Colombia)|Parque del Café|Buses urbanos; buses intermunicipales a Salento y Filandia|Aeropuerto Internacional El Edén (AXM)|Es la capital del Quindío, en el corazón de la zona cafetera.
Salento|Salento (Quindío)|Valle de Cocora|Jeeps "Willys" al Valle de Cocora; buses desde Armenia y Pereira|Aeropuerto El Edén (AXM, Armenia); Aeropuerto Matecaña (PEI, Pereira)|En el Valle de Cocora crece la palma de cera, árbol nacional de Colombia y una de las palmas más altas del mundo.
Guatapé|Guatapé|Piedra del Peñol|Buses desde la Terminal Norte de Medellín; mototaxis|Aeropuerto José María Córdova (MDE)|Sus casas tienen zócalos de colores con relieves que cuentan historias del pueblo.
San Andrés|Isla de San Andrés (Colombia)||Buses locales; alquiler de motos y carritos de golf ("mulitas"); lanchas a los cayos|Aeropuerto Internacional Gustavo Rojas Pinilla (ADZ)|Su mar es famoso por los "siete colores" que dan las distintas profundidades.
Leticia|Leticia (Colombia)|Río Amazonas|Mototaxis; lanchas por el río Amazonas|Aeropuerto Internacional Alfredo Vásquez Cobo (LET)|Está en la triple frontera entre Colombia, Brasil y Perú.
Villa de Leyva|Villa de Leyva||Buses desde Tunja y Bogotá|Aeropuerto El Dorado (BOG, a unas 3 o 4 horas)|Su plaza principal empedrada es una de las más grandes del país.
Popayán|Popayán||Buses urbanos; taxis|Aeropuerto Guillermo León Valencia (PPN)|Le dicen la Ciudad Blanca; sus procesiones de Semana Santa son patrimonio inmaterial de la UNESCO.`,
    "Perú": `Lima|Lima||Metro de Lima; Metropolitano (buses BRT); corredores complementarios|Aeropuerto Internacional Jorge Chávez (LIM)|Es una de las capitales más secas del mundo: casi nunca llueve.
Cusco|Cuzco|Machu Picchu|Buses y colectivos; trenes a Machu Picchu (PeruRail e Inca Rail)|Aeropuerto Internacional Alejandro Velasco Astete (CUZ)|Fue la capital del Imperio inca.
Machu Picchu Pueblo|Machu Picchu Pueblo|Machu Picchu|Tren desde Cusco u Ollantaytambo; buses hasta la ciudadela|Sin aeropuerto propio; el más cercano es el de Cusco (CUZ)|No hay carretera hasta el pueblo: se llega en tren o caminando.
Arequipa|Arequipa|Misti|Sistema Integrado de Transporte; buses y combis|Aeropuerto Internacional Rodríguez Ballón (AQP)|Le dicen la Ciudad Blanca por el sillar, piedra volcánica con la que se construyó.
Puno|Puno|Lago Titicaca|Buses y mototaxis; lanchas a las islas de los Uros|Aeropuerto Internacional Inca Manco Cápac (JUL, en Juliaca)|El Titicaca es considerado el lago navegable más alto del mundo.
Iquitos|Iquitos|Río Amazonas|Mototaxis; lanchas y barcos fluviales|Aeropuerto Internacional Coronel FAP Francisco Secada Vignetta (IQT)|Es la ciudad más grande del mundo a la que no se llega por carretera.
Trujillo|Trujillo (Perú)|Chan Chan|Buses y combis|Aeropuerto Internacional Capitán FAP Carlos Martínez de Pinillos (TRU)|Cerca está Chan Chan, la ciudad de barro más grande de la América precolombina.
Huacachina|Huacachina||Buses de Lima a Ica; mototaxis|Aeropuerto de Pisco (PIO)|Es un oasis natural rodeado de dunas.`,
    "Ecuador": `Quito|Quito||Metro de Quito; Trolebús; Ecovía; TelefériQo|Aeropuerto Internacional Mariscal Sucre (UIO)|Su centro histórico fue de los primeros Patrimonios de la Humanidad, en 1978.
Guayaquil|Guayaquil|Malecón 2000|Metrovía (buses BRT); Aerovía (teleférico)|Aeropuerto Internacional José Joaquín de Olmedo (GYE)|Es la ciudad más poblada de Ecuador.
Cuenca|Cuenca (Ecuador)||Tranvía de Cuenca; buses urbanos|Aeropuerto Mariscal Lamar (CUE)|Allí se tejen los sombreros de paja toquilla, mal llamados "Panama hats".
Baños|Baños de Agua Santa|Volcán Tungurahua|Buses desde Quito y Ambato; chivas turísticas|Aeropuerto Mariscal Sucre (UIO, a unas 3 o 4 horas)|Está al pie del volcán Tungurahua.
Galápagos|Islas Galápagos||Lanchas entre islas; camionetas taxi en Santa Cruz|Aeropuerto Seymour (GPS, isla Baltra); Aeropuerto San Cristóbal (SCY)|Allí Charles Darwin observó especies que inspiraron su teoría de la evolución.
Montañita|Montañita||Buses por la Ruta del Spondylus|Aeropuerto José Joaquín de Olmedo (GYE)|Es uno de los destinos de surf más conocidos de Ecuador.`,
    "Bolivia": `La Paz|La Paz|Mi Teleférico|Mi Teleférico (red de teleféricos); PumaKatari (buses); minibuses|Aeropuerto Internacional El Alto (LPB)|Mi Teleférico es la red de teleféricos urbanos más grande del mundo.
Sucre|Sucre||Micros y taxis|Aeropuerto Internacional Alcantarí (SRE)|Es la capital constitucional de Bolivia.
Uyuni|Uyuni|Salar de Uyuni|Tours en 4x4; tren desde Oruro|Aeropuerto Joya Andina (UYU)|El Salar de Uyuni es el desierto de sal más grande del mundo.
Santa Cruz de la Sierra|Santa Cruz de la Sierra||Micros (buses urbanos); taxis|Aeropuerto Internacional Viru Viru (VVI)|Es la ciudad más poblada de Bolivia.
Copacabana|Copacabana (Bolivia)|Isla del Sol|Buses desde La Paz; lanchas a la Isla del Sol|Aeropuerto El Alto (LPB)|Según la tradición inca, el Sol nació en la Isla del Sol.
Potosí|Potosí|Cerro Rico|Micros y taxis|Aeropuerto Capitán Nicolás Rojas (POI)|La plata de su Cerro Rico financió buena parte del imperio español.`,
    "Chile": `Santiago|Santiago de Chile||Metro de Santiago; Red (buses); Tren Nos|Aeropuerto Internacional Arturo Merino Benítez (SCL)|Desde la ciudad se ve la cordillera de los Andes.
Valparaíso|Valparaíso||Metro Valparaíso (Merval); trolebuses; ascensores (funiculares)|Aeropuerto de Santiago (SCL, a 1,5 horas)|Su casco histórico de cerros y ascensores es Patrimonio de la Humanidad.
San Pedro de Atacama|San Pedro de Atacama|Desierto de Atacama|Tours en furgoneta; bicicletas|Aeropuerto El Loa (CJC, en Calama)|El desierto de Atacama es el desierto no polar más árido del mundo.
Puerto Natales|Puerto Natales|Parque nacional Torres del Paine|Buses al parque Torres del Paine|Aeropuerto Teniente Julio Gallardo (PNT); Aeropuerto de Punta Arenas (PUQ)|Es la puerta de entrada a Torres del Paine.
Puerto Varas|Puerto Varas|Volcán Osorno|Buses y minibuses|Aeropuerto El Tepual (PMC, Puerto Montt)|Está a orillas del lago Llanquihue, frente al volcán Osorno.
Isla de Pascua|Isla de Pascua|Moái|Alquiler de autos y bicicletas; taxis|Aeropuerto Internacional Mataveri (IPC)|Tiene cerca de 900 estatuas moái.`,
    "Argentina": `Buenos Aires|Buenos Aires|Obelisco de Buenos Aires|Subte (metro); colectivos (buses); Metrobús; trenes metropolitanos|Aeroparque Jorge Newbery (AEP); Aeropuerto Internacional de Ezeiza (EZE)|Su Subte, de 1913, fue el primer metro de América Latina.
Mendoza|Mendoza (Argentina)||Metrotranvía de Mendoza; buses|Aeropuerto Internacional El Plumerillo (MDZ)|Es la principal región productora de vino de Argentina.
Bariloche|San Carlos de Bariloche|Lago Nahuel Huapi|Buses urbanos|Aeropuerto Internacional Teniente Luis Candelaria (BRC)|Es famosa por su chocolate artesanal.
Ushuaia|Ushuaia|Canal Beagle|Buses y taxis; Tren del Fin del Mundo (turístico)|Aeropuerto Internacional Malvinas Argentinas (USH)|Se la conoce como la ciudad más austral del mundo.
Puerto Iguazú|Puerto Iguazú|Cataratas del Iguazú|Buses al Parque Nacional Iguazú|Aeropuerto Internacional Cataratas del Iguazú (IGR)|Las cataratas tienen unos 275 saltos.
Salta|Salta|Tren a las Nubes|Buses urbanos (SAETA); teleférico al cerro San Bernardo|Aeropuerto Internacional Martín Miguel de Güemes (SLA)|Le dicen "Salta la Linda".
Córdoba|Córdoba (Argentina)||Buses urbanos; trolebuses|Aeropuerto Internacional Ingeniero Taravella (COR)|Su Manzana Jesuítica es Patrimonio de la Humanidad.
El Calafate|El Calafate|Glaciar Perito Moreno|Buses al glaciar Perito Moreno|Aeropuerto Internacional Comandante Armando Tola (FTE)|Desde allí se visita el glaciar Perito Moreno, en el Parque Nacional Los Glaciares.`,
    "Paraguay": `Asunción|Asunción||Buses urbanos ("colectivos")|Aeropuerto Internacional Silvio Pettirossi (ASU)|Fundada en 1537, es una de las ciudades más antiguas de Sudamérica.
Encarnación|Encarnación (Paraguay)||Buses; tren internacional a Posadas (Argentina)|Aeropuerto Teniente Amín Ayub González (ENO)|Por sus playas sobre el río Paraná la llaman la "Perla del Sur".
Ciudad del Este|Ciudad del Este|Represa de Itaipú|Buses; mototaxis|Aeropuerto Internacional Guaraní (AGT)|Cerca está la represa de Itaipú, una de las mayores hidroeléctricas del mundo.`,
    "Uruguay": `Montevideo|Montevideo|Rambla de Montevideo|Buses urbanos (STM)|Aeropuerto Internacional de Carrasco (MVD)|Su rambla costera supera los 20 km.
Colonia del Sacramento|Colonia del Sacramento||Buses; ferris a Buenos Aires|Aeropuerto de Carrasco (MVD)|Su barrio histórico es Patrimonio de la Humanidad desde 1995.
Punta del Este|Punta del Este||Buses|Aeropuerto Internacional de Laguna del Sauce (PDP)|En la playa Brava está la escultura "La Mano", que sale de la arena.`,
    "Brasil": `Río de Janeiro|Río de Janeiro|Cristo Redentor|Metro de Río; BRT; VLT (tranvía); teleférico del Pan de Azúcar|Aeropuerto Internacional del Galeão (GIG); Aeropuerto Santos Dumont (SDU)|El Cristo Redentor es una de las Nuevas Siete Maravillas del Mundo.
São Paulo|São Paulo||Metro de São Paulo; CPTM (trenes); buses|Aeropuerto Internacional de Guarulhos (GRU); Aeropuerto de Congonhas (CGH)|Es la ciudad más poblada de Sudamérica.
Salvador|Salvador de Bahía|Pelourinho|Metro de Salvador; Elevador Lacerda; buses|Aeropuerto Internacional de Salvador (SSA)|Fue la primera capital de Brasil.
Florianópolis|Florianópolis||Buses urbanos|Aeropuerto Internacional Hercílio Luz (FLN)|Está casi toda en una isla con decenas de playas.
Foz do Iguaçu|Foz do Iguaçu|Cataratas del Iguazú|Buses al parque nacional|Aeropuerto Internacional de Foz do Iguaçu (IGU)|Allí se juntan las fronteras de Brasil, Argentina y Paraguay.
Manaos|Manaos|Teatro Amazonas|Buses; barcos fluviales|Aeropuerto Internacional Eduardo Gomes (MAO)|Cerca está el "Encuentro de las aguas" de los ríos Negro y Solimões.`,
    "Venezuela": `Caracas|Caracas||Metro de Caracas; Metrocable; teleférico Warairarepano|Aeropuerto Internacional Simón Bolívar (CCS, en Maiquetía)|Su Ciudad Universitaria es Patrimonio de la Humanidad.
Mérida|Mérida (Venezuela)|Teleférico de Mérida|Trolebús de Mérida; teleférico Mukumbarí|Aeropuerto Alberto Carnevalli (MRD)|Su teleférico Mukumbarí es uno de los más altos y largos del mundo.
Isla de Margarita|Isla de Margarita||Buses y taxis; ferris desde Puerto La Cruz|Aeropuerto Internacional Santiago Mariño (PMV)|La llaman la Perla del Caribe.
Canaima|Parque nacional Canaima|Salto Ángel|Avionetas; curiaras (canoas) por los ríos|Aeropuerto de Canaima (CAJ)|El Salto Ángel es la cascada más alta del mundo, con 979 m.`,
    "Guyana": `Georgetown|Georgetown (Guyana)||Minibuses; taxis|Aeropuerto Internacional Cheddi Jagan (GEO); Aeropuerto Eugene F. Correia (OGL)|Su catedral de San Jorge es una de las iglesias de madera más altas del mundo.
Kaieteur|Parque nacional Kaieteur|Cataratas Kaieteur|Avionetas desde Georgetown|Aeródromo de Kaieteur (KAI)|La catarata Kaieteur tiene una caída libre de 226 m.`,
    "Surinam": `Paramaribo|Paramaribo||Minibuses privados; taxis|Aeropuerto Internacional Johan Adolf Pengel (PBM)|Su centro histórico de madera es Patrimonio de la Humanidad.`,
    "Guayana Francesa": `Cayena|Cayena||Buses urbanos; taxis|Aeropuerto Internacional Félix Eboué (CAY)|Usa el euro porque es parte de Francia.
Kourou|Kourou|Centro Espacial Guayanés|Buses y taxis colectivos|Aeropuerto Félix Eboué (CAY)|Desde su centro espacial despegan cohetes europeos.`,
    "México": `Ciudad de México|Ciudad de México|Palacio de Bellas Artes (México)|Metro; Metrobús; Cablebús; Tren Ligero|Aeropuerto Internacional Benito Juárez (MEX); Aeropuerto Internacional Felipe Ángeles (NLU)|Se construyó sobre el antiguo lago de Texcoco y se hunde algunos centímetros cada año.
Cancún|Cancún||Buses urbanos; autobuses ADO; Tren Maya|Aeropuerto Internacional de Cancún (CUN)|A finales de los años 60 era un pequeño pueblo de pescadores.
Tulum|Tulum||Colectivos; autobuses ADO; Tren Maya|Aeropuerto Internacional de Tulum (TQO)|Su zona arqueológica maya está sobre un acantilado frente al Caribe.
Oaxaca|Oaxaca de Juárez|Monte Albán|Buses urbanos; colectivos|Aeropuerto Internacional de Oaxaca (OAX)|Es una de las capitales gastronómicas de México, famosa por sus moles.
Guadalajara|Guadalajara (México)||Tren Ligero; Mi Macro (buses BRT)|Aeropuerto Internacional de Guadalajara (GDL)|Es la cuna del mariachi y del tequila.
Mérida|Mérida (México)|Chichén Itzá|Buses; Tren Maya|Aeropuerto Internacional Manuel Crescencio Rejón (MID)|Desde Mérida se visitan Chichén Itzá y los cenotes de Yucatán.`,
    "Estados Unidos": `Nueva York|Nueva York||Metro de Nueva York; buses MTA; ferri de Staten Island|Aeropuerto JFK (JFK); LaGuardia (LGA); Newark (EWR)|Su metro funciona las 24 horas.
Miami|Miami||Metrorail; Metromover (gratis); buses|Aeropuerto Internacional de Miami (MIA)|La mayoría de sus habitantes habla español.
Los Ángeles|Los Ángeles|Letrero de Hollywood|Metro de Los Ángeles; buses|Aeropuerto Internacional de Los Ángeles (LAX)|El letrero de Hollywood decía originalmente "Hollywoodland".
San Francisco|San Francisco (California)|Puente Golden Gate|BART; Muni; tranvías de cable|Aeropuerto Internacional de San Francisco (SFO)|Sus tranvías de cable son de los últimos operados a mano en el mundo.
Las Vegas|Las Vegas||Buses RTC; monorriel|Aeropuerto Internacional Harry Reid (LAS)|Gran parte del famoso Strip no está en la ciudad de Las Vegas, sino en Paradise.
Orlando|Orlando (Florida)||Buses Lynx; SunRail|Aeropuerto Internacional de Orlando (MCO)|Recibe millones de visitantes al año por sus parques temáticos.`,
    "Canadá": `Toronto|Toronto|Torre CN|TTC (metro, tranvías y buses); GO Transit|Aeropuerto Internacional Toronto Pearson (YYZ)|Las cataratas del Niágara quedan a unas dos horas.
Vancouver|Vancouver||SkyTrain; SeaBus; buses|Aeropuerto Internacional de Vancouver (YVR)|Tiene mar y montañas a pocos minutos del centro.
Montreal|Montreal||Metro de Montreal; REM; buses|Aeropuerto Internacional Pierre Elliott Trudeau (YUL)|Su idioma principal es el francés.`,
    "Panamá": `Ciudad de Panamá|Ciudad de Panamá|Canal de Panamá|Metro de Panamá; MetroBus|Aeropuerto Internacional de Tocumen (PTY)|Desde las esclusas de Miraflores se ven los barcos cruzar el Canal.
Bocas del Toro|Bocas del Toro (ciudad)||Taxis acuáticos|Aeropuerto Internacional Isla Colón (BOC)|Casi todo se mueve en lancha entre islas.`,
    "Costa Rica": `San José|San José (Costa Rica)||Buses; tren interurbano|Aeropuerto Internacional Juan Santamaría (SJO)|Costa Rica abolió su ejército en 1948.
La Fortuna|La Fortuna de San Carlos|Volcán Arenal|Buses desde San José|Aeropuerto Juan Santamaría (SJO)|Está al pie del volcán Arenal.`,
    "Cuba": `La Habana|La Habana|La Habana Vieja|Guaguas (buses); taxis colectivos ("almendrones")|Aeropuerto Internacional José Martí (HAV)|Por sus calles circulan autos clásicos de los años 50.
Varadero|Varadero||Bus turístico; taxis|Aeropuerto Internacional Juan Gualberto Gómez (VRA)|Su playa mide unos 20 km.
Trinidad|Trinidad (Cuba)||Taxis; coches de caballos|Aeropuerto Alberto Delgado (TND)|Su centro colonial y el Valle de los Ingenios son Patrimonio de la Humanidad.`,
    "República Dominicana": `Santo Domingo|Santo Domingo||Metro de Santo Domingo; Teleférico de Santo Domingo; guaguas|Aeropuerto Internacional de Las Américas (SDQ)|Fue la primera ciudad europea permanente de América.
Punta Cana|Punta Cana||Guaguas; taxis|Aeropuerto Internacional de Punta Cana (PUJ)|Su aeropuerto tiene techos de palma al estilo caribeño.`,
    "Puerto Rico": `San Juan|San Juan (Puerto Rico)|Viejo San Juan|Tren Urbano; buses AMA|Aeropuerto Internacional Luis Muñoz Marín (SJU)|El castillo San Felipe del Morro tiene casi 500 años.`,
    "Guatemala": `Antigua Guatemala|Antigua Guatemala||Camionetas (chicken buses); tuk-tuks|Aeropuerto Internacional La Aurora (GUA)|Está rodeada por tres volcanes: Agua, Fuego y Acatenango.
Flores|Flores (Guatemala)|Tikal|Tuk-tuks; buses a Tikal|Aeropuerto Internacional Mundo Maya (FRS)|Es la puerta de entrada a Tikal, una de las mayores ciudades mayas.`,
    "España": `Madrid|Madrid||Metro de Madrid; Cercanías; buses EMT|Aeropuerto Adolfo Suárez Madrid-Barajas (MAD)|Su metro es uno de los más extensos de Europa.
Barcelona|Barcelona|Sagrada Familia|Metro de Barcelona; TRAM; Rodalies; buses TMB|Aeropuerto Josep Tarradellas Barcelona-El Prat (BCN)|La Sagrada Familia está en construcción desde 1882.
Sevilla|Sevilla|Plaza de España (Sevilla)|Metro de Sevilla; Metrocentro (tranvía); buses Tussam|Aeropuerto de Sevilla (SVQ)|Su catedral es una de las catedrales góticas más grandes del mundo.
Granada|Granada|Alhambra|Metro de Granada; buses|Aeropuerto Federico García Lorca Granada-Jaén (GRX)|En muchos bares sirven una tapa gratis con cada bebida.
Valencia|Valencia|Ciudad de las Artes y las Ciencias|Metrovalencia; buses EMT|Aeropuerto de Valencia (VLC)|Es la cuna de la paella.`,
    "Francia": `París|París|Torre Eiffel|Metro de París; RER; buses|Aeropuerto Charles de Gaulle (CDG); Aeropuerto de Orly (ORY)|La Torre Eiffel iba a ser temporal: se pensó desmontarla en 1909.
Niza|Niza||Tranvía de Niza; buses Lignes d'Azur|Aeropuerto Niza-Costa Azul (NCE)|Su Paseo de los Ingleses bordea el Mediterráneo.`,
    "Italia": `Roma|Roma|Coliseo|Metro de Roma; tranvías; buses ATAC|Aeropuerto de Roma-Fiumicino (FCO); Aeropuerto de Ciampino (CIA)|Dentro de Roma está el Vaticano, el país más pequeño del mundo.
Florencia|Florencia|Catedral de Santa María del Fiore|Tranvía de Florencia; buses|Aeropuerto de Florencia-Peretola (FLR)|Es la cuna del Renacimiento.
Venecia|Venecia||Vaporettos (barcos-bus); góndolas; traghetti|Aeropuerto Marco Polo (VCE)|No hay autos: todo se mueve por canales o a pie.
Milán|Milán|Catedral de Milán|Metro de Milán; tranvías ATM|Aeropuerto de Milán-Malpensa (MXP); Aeropuerto de Linate (LIN)|Allí está La última cena de Leonardo da Vinci.`,
    "Portugal": `Lisboa|Lisboa|Torre de Belém|Metro de Lisboa; tranvías (el famoso 28); elevadores|Aeropuerto Humberto Delgado (LIS)|Su tranvía 28 recorre los barrios más antiguos.
Oporto|Oporto||Metro do Porto; tranvías históricos|Aeropuerto Francisco Sá Carneiro (OPO)|El vino de Oporto se añeja en bodegas de Vila Nova de Gaia, al otro lado del río.`,
    "Reino Unido": `Londres|Londres|Big Ben|Metro de Londres (Underground); buses de dos pisos; Overground; DLR|Aeropuerto de Heathrow (LHR); Gatwick (LGW); Stansted (STN)|El metro de Londres, de 1863, es el más antiguo del mundo.
Edimburgo|Edimburgo|Castillo de Edimburgo|Tranvía de Edimburgo; buses Lothian|Aeropuerto de Edimburgo (EDI)|Su castillo está sobre un volcán extinto.`,
    "Alemania": `Berlín|Berlín|Puerta de Brandeburgo|U-Bahn; S-Bahn; tranvías; buses BVG|Aeropuerto de Berlín-Brandeburgo (BER)|Aún se ven tramos del Muro, como la East Side Gallery.
Múnich|Múnich|Castillo de Neuschwanstein|U-Bahn; S-Bahn; tranvías MVG|Aeropuerto de Múnich (MUC)|Allí se celebra el Oktoberfest.`,
    "Países Bajos": `Ámsterdam|Ámsterdam||Metro; tranvías GVB; ferris gratis por el IJ; bicicletas|Aeropuerto de Ámsterdam-Schiphol (AMS)|Hay más bicicletas que habitantes.`,
    "Grecia": `Atenas|Atenas|Acrópolis de Atenas|Metro de Atenas; tranvía; buses|Aeropuerto Internacional Eleftherios Venizelos (ATH)|Al construir el metro se hallaron miles de objetos antiguos, expuestos en algunas estaciones.
Santorini|Santorini||Buses KTEL; ferris|Aeropuerto de Santorini (JTR)|La isla tiene forma de media luna por una gran erupción volcánica.`,
    "Turquía": `Estambul|Estambul|Santa Sofía|Metro de Estambul; tranvía; ferris por el Bósforo; Marmaray|Aeropuerto de Estambul (IST); Aeropuerto Sabiha Gökçen (SAW)|Está en dos continentes, Europa y Asia.`,
    "Japón": `Tokio|Tokio||Metro de Tokio; trenes JR (línea Yamanote); shinkansen|Aeropuerto de Haneda (HND); Aeropuerto de Narita (NRT)|Su estación de Shinjuku es la más transitada del mundo.
Kioto|Kioto|Kinkaku-ji|Metro de Kioto; buses; trenes JR|Aeropuerto de Kansai (KIX, en Osaka)|Tiene más de mil templos budistas.`,
    "Tailandia": `Bangkok|Bangkok|Gran Palacio de Bangkok|BTS Skytrain; MRT; barcos por el río Chao Phraya; tuk-tuks|Aeropuerto Suvarnabhumi (BKK); Aeropuerto Don Mueang (DMK)|Su nombre ceremonial completo es uno de los más largos del mundo.`,
    "China": `Pekín|Pekín|Gran Muralla China|Metro de Pekín; buses|Aeropuerto Internacional de Pekín-Capital (PEK); Aeropuerto de Daxing (PKX)|La Ciudad Prohibida fue el palacio imperial durante casi 500 años.`,
    "India": `Nueva Delhi|Nueva Delhi||Metro de Delhi; autorickshaws|Aeropuerto Internacional Indira Gandhi (DEL)|El metro de Delhi es uno de los más grandes del mundo.
Agra|Agra|Taj Mahal|Autorickshaws; buses|Aeropuerto de Agra (AGR)|El mármol del Taj Mahal cambia de tono según la luz del día.`,
    "Egipto": `El Cairo|El Cairo|Pirámides de Guiza|Metro de El Cairo; buses; microbuses|Aeropuerto Internacional de El Cairo (CAI)|La Gran Pirámide es la única de las Siete Maravillas antiguas que sigue en pie.`,
    "Marruecos": `Marrakech|Marrakech||Buses urbanos; petits taxis|Aeropuerto Marrakech-Menara (RAK)|Su plaza Jemaa el-Fna es Patrimonio Oral de la Humanidad.`,
    "Australia": `Sídney|Sídney|Ópera de Sídney|Sydney Trains; metro; ferris; tranvía|Aeropuerto Kingsford Smith (SYD)|Su Ópera es Patrimonio de la Humanidad desde 2007.`
  },
  // Capital sugerida para los demás países (sus datos llegan de Wikipedia y Wikidata).
  capitales: "Bahamas:Nasáu;Barbados:Bridgetown;Belice:Ciudad de Belice;El Salvador:San Salvador;Haití:Puerto Príncipe;Honduras:Tegucigalpa;Jamaica:Kingston;Nicaragua:Managua;Trinidad y Tobago:Puerto España;Albania:Tirana;Andorra:Andorra la Vieja;Austria:Viena;Bélgica:Bruselas;Bosnia y Herzegovina:Sarajevo;Bulgaria:Sofía;Chipre:Nicosia;Croacia:Zagreb;Dinamarca:Copenhague;Eslovaquia:Bratislava;Eslovenia:Liubliana;Estonia:Tallin;Finlandia:Helsinki;Hungría:Budapest;Irlanda:Dublín;Islandia:Reikiavik;Letonia:Riga;Lituania:Vilna;Luxemburgo:Luxemburgo;Macedonia del Norte:Skopie;Malta:La Valeta;Moldavia:Chisináu;Mónaco:Mónaco;Montenegro:Podgorica;Noruega:Oslo;Polonia:Varsovia;República Checa:Praga;Rumania:Bucarest;Serbia:Belgrado;Suecia:Estocolmo;Suiza:Berna;Ucrania:Kiev;Arabia Saudita:Riad;Armenia:Ereván;Bangladés:Daca;Bután:Timbu;Camboya:Nom Pen;Corea del Sur:Seúl;Emiratos Árabes Unidos:Dubái;Filipinas:Manila;Georgia:Tiflis;Indonesia:Yakarta;Irán:Teherán;Israel:Jerusalén;Jordania:Amán;Kazajistán:Astaná;Laos:Vientián;Líbano:Beirut;Malasia:Kuala Lumpur;Maldivas:Malé;Mongolia:Ulán Bator;Myanmar:Rangún;Nepal:Katmandú;Omán:Mascate;Pakistán:Islamabad;Qatar:Doha;Singapur:Singapur;Sri Lanka:Colombo;Taiwán:Taipéi;Uzbekistán:Taskent;Vietnam:Hanói;Angola:Luanda;Argelia:Argel;Botsuana:Gaborone;Cabo Verde:Praia;Camerún:Yaundé;Costa de Marfil:Abiyán;Etiopía:Adís Abeba;Ghana:Acra;Kenia:Nairobi;Madagascar:Antananarivo;Mali:Bamako;Mauricio:Port Louis;Mozambique:Maputo;Namibia:Windhoek;Nigeria:Lagos;Ruanda:Kigali;Senegal:Dakar;Seychelles:Victoria (Seychelles);Sudáfrica:Ciudad del Cabo;Tanzania:Zanzíbar;Túnez:Túnez;Uganda:Kampala;Zambia:Lusaka;Zimbabue:Harare;Fiyi:Suva;Islas Salomón:Honiara;Kiribati:Tarawa Sur;Nueva Zelanda:Auckland;Palaos:Ngerulmud;Papúa Nueva Guinea:Port Moresby;Polinesia Francesa:Papeete;Samoa:Apia;Tonga:Nukualofa;Vanuatu:Port Vila"
};
