// Plantillas de álbumes. Formato: "Nombre|c1|c2|c3|motivo" (colores de bandera aproximados, editables en la página).
// Motivos: sol, montanas, estrella, volcan, terrazas, selva, olas.
window.PLANTILLAS = {
  continentes: {
    "América del Sur": `Argentina|74acdf|ffffff|f6b40e|sol
Bolivia|d52b1e|007934|f9e300|montanas
Brasil|009c3b|002776|ffdf00|selva
Chile|0039a6|d52b1e|ffffff|estrella
Colombia|003893|ce1126|fcd116|montanas
Ecuador|034ea2|ef3340|ffd100|volcan
Guyana|009e49|ce1126|fcd116|selva
Guayana Francesa|0055a4|ef4135|ffffff|selva
Paraguay|0038a8|d52b1e|ffffff|olas
Perú|d91023|a0794c|ffffff|terrazas
Surinam|377e3f|b40a2d|ecc81d|selva
Uruguay|0038a8|ffffff|fcd116|sol
Venezuela|00247d|cf142b|fcd116|estrella`,
    "Centroamérica y el Caribe": `Bahamas|00778b|000000|ffc72c|olas
Barbados|00267f|000000|ffc726|olas
Belice|003f87|ce1126|ffffff|selva
Costa Rica|002b7f|ce1126|ffffff|volcan
Cuba|002a8f|cf142b|ffffff|olas
El Salvador|0047ab|ffffff|ffd700|volcan
Guatemala|4997d0|ffffff|2a8a3c|volcan
Haití|00209f|d21034|ffffff|montanas
Honduras|0073cf|ffffff|0073cf|selva
Jamaica|009b3a|000000|fed100|olas
Nicaragua|0067c6|ffffff|c8a400|volcan
Panamá|072357|da121a|ffffff|olas
Puerto Rico|0050f0|ed0000|ffffff|olas
República Dominicana|002d62|ce1126|ffffff|olas
Trinidad y Tobago|ce1126|000000|ffffff|olas`,
    "Norteamérica": `Canadá|d52b1e|ffffff|d52b1e|montanas
Estados Unidos|3c3b6e|b22234|ffffff|estrella
México|006847|ce1126|ffffff|terrazas`,
    "Europa": `Albania|e41e20|000000|e41e20|montanas
Alemania|000000|dd0000|ffce00|montanas
Andorra|10069f|d50032|fedf00|montanas
Austria|ed2939|ffffff|ed2939|montanas
Bélgica|000000|ed2939|fae042|sol
Bosnia y Herzegovina|002395|ffffff|fecb00|estrella
Bulgaria|00966e|d62612|ffffff|montanas
Chipre|d57800|4e5b31|ffffff|olas
Croacia|171796|ff0000|ffffff|olas
Dinamarca|c8102e|ffffff|c8102e|olas
Eslovaquia|0b4ea2|ee1c25|ffffff|montanas
Eslovenia|005ce5|ed1c24|ffffff|montanas
España|aa151b|f1bf00|aa151b|sol
Estonia|0072ce|000000|ffffff|olas
Finlandia|002f6c|ffffff|002f6c|olas
Francia|0055a4|ef4135|ffffff|estrella
Grecia|0d5eaf|ffffff|0d5eaf|olas
Hungría|477050|ce2939|ffffff|terrazas
Irlanda|169b62|ff883e|ffffff|selva
Islandia|02529c|dc1e35|ffffff|volcan
Italia|009246|ce2b37|ffffff|terrazas
Letonia|9e3039|ffffff|9e3039|olas
Lituania|006a44|c1272d|fdb913|sol
Luxemburgo|00a1de|ed2939|ffffff|montanas
Macedonia del Norte|d20000|ffe600|d20000|sol
Malta|cf142b|ffffff|cf142b|olas
Moldavia|0046ae|cc092f|ffd200|terrazas
Mónaco|ce1126|ffffff|ce1126|olas
Montenegro|c40308|d4af3a|c40308|montanas
Noruega|ba0c2f|00205b|ffffff|montanas
Países Bajos|21468b|ae1c28|ffffff|olas
Polonia|dc143c|ffffff|dc143c|montanas
Portugal|006600|ff0000|ffcc00|olas
Reino Unido|012169|c8102e|ffffff|olas
República Checa|11457e|d7141a|ffffff|montanas
Rumania|002b7f|ce1126|fcd116|montanas
Serbia|0c4076|c6363c|ffffff|montanas
Suecia|006aa7|fecc00|006aa7|olas
Suiza|da291c|ffffff|da291c|montanas
Turquía|e30a17|ffffff|e30a17|estrella
Ucrania|0057b7|ffd700|0057b7|sol`,
    "Asia": `Arabia Saudita|006c35|ffffff|006c35|sol
Armenia|d90012|0033a0|f2a800|montanas
Bangladés|006a4e|f42a41|006a4e|selva
Bután|ff4e12|ffd520|ffffff|montanas
Camboya|032ea1|e00025|ffffff|terrazas
China|de2910|ffde00|de2910|terrazas
Corea del Sur|0047a0|cd2e3a|ffffff|montanas
Emiratos Árabes Unidos|00732f|ff0000|ffffff|sol
Filipinas|0038a8|ce1126|fcd116|olas
Georgia|ff0000|ffffff|ff0000|montanas
India|ff9933|138808|ffffff|terrazas
Indonesia|ff0000|ffffff|ff0000|volcan
Irán|239f40|da0000|ffffff|montanas
Israel|0038b8|ffffff|0038b8|estrella
Japón|bc002d|ffffff|bc002d|volcan
Jordania|007a3d|ce1126|000000|terrazas
Kazajistán|00afca|fec50c|00afca|sol
Laos|002868|ce1126|ffffff|selva
Líbano|ed1c24|00a651|ffffff|montanas
Malasia|010066|cc0001|ffcc00|selva
Maldivas|d21034|007e3a|ffffff|olas
Mongolia|015197|c4272f|f9cf02|montanas
Myanmar|34b233|ea2839|fecb00|terrazas
Nepal|003893|dc143c|ffffff|montanas
Omán|db161b|008000|ffffff|sol
Pakistán|01411c|ffffff|01411c|montanas
Qatar|8a1538|ffffff|8a1538|sol
Singapur|ef3340|ffffff|ef3340|estrella
Sri Lanka|8d153a|005f56|ffb700|selva
Tailandia|2d2a4a|a51931|f4f5f8|terrazas
Taiwán|000095|fe0000|ffffff|montanas
Uzbekistán|0099b5|1eb53a|ce1126|terrazas
Vietnam|da251d|ffff00|da251d|terrazas`,
    "África": `Angola|cc092f|000000|ffcb00|sol
Argelia|006633|d21034|ffffff|sol
Botsuana|75aadb|000000|ffffff|sol
Cabo Verde|003893|cf2027|ffffff|olas
Camerún|007a5e|ce1126|fcd116|selva
Costa de Marfil|f77f00|009e60|ffffff|selva
Egipto|ce1126|000000|ffffff|terrazas
Etiopía|078930|da121a|fcdd09|montanas
Ghana|006b3f|ce1126|fcd116|estrella
Kenia|006600|bb0000|000000|sol
Madagascar|007e3a|fc3d32|ffffff|selva
Mali|14b53a|ce1126|fcd116|sol
Marruecos|c1272d|006233|c1272d|estrella
Mauricio|1a206d|ea2839|ffd500|olas
Mozambique|007168|d21034|fce100|olas
Namibia|003580|d21034|009543|sol
Nigeria|008751|ffffff|008751|selva
Ruanda|00a1de|20603d|fad201|montanas
Senegal|00853f|e31b23|fdef42|estrella
Seychelles|003f87|d62828|fcd856|olas
Sudáfrica|007a4d|de3831|ffb612|montanas
Tanzania|1eb53a|00a3dd|fcd116|volcan
Túnez|e70013|ffffff|e70013|estrella
Uganda|000000|d90000|fcdc04|selva
Zambia|198a00|de2010|ef7d00|olas
Zimbabue|006400|d40000|ffd200|sol`,
    "Oceanía": `Australia|012169|e4002b|ffffff|estrella
Fiyi|68bfe5|cf142b|ffffff|olas
Islas Salomón|0051ba|215b33|fcd116|olas
Kiribati|003f87|ce1126|fcd116|sol
Nueva Zelanda|012169|c8102e|ffffff|montanas
Palaos|0099ff|ffde00|0099ff|olas
Papúa Nueva Guinea|000000|ce1126|fcd116|selva
Polinesia Francesa|ce1126|ffffff|fcd116|olas
Samoa|002b7f|ce1126|ffffff|olas
Tonga|c10000|ffffff|c10000|olas
Vanuatu|009543|d21034|fdce12|volcan`
  },
  paises: {
    "Colombia": { sub: "Por departamentos", colores: ["fcd116","003893","ce1126"], motivo: "montanas", lista: `Amazonas|138d3c|f6d10b|ffffff|selva
Antioquia|009a3d|ffffff|009a3d|montanas
Arauca|d52b1e|138d3c|ffffff|sol
Atlántico|d52b1e|138d3c|fcd116|olas
Bolívar|fcd116|138d3c|d52b1e|olas
Boyacá|138d3c|c8102e|ffffff|montanas
Caldas|138d3c|fcd116|ffffff|montanas
Caquetá|138d3c|0a3d91|ffffff|selva
Casanare|d52b1e|138d3c|fcd116|sol
Cauca|0a3d91|ffffff|ffd100|volcan
Cesar|138d3c|ffffff|fcd116|sol
Chocó|138d3c|0a3d91|fcd116|selva
Córdoba|0a3d91|138d3c|ffffff|olas
Cundinamarca|0a3d91|d52b1e|fcd116|montanas
Guainía|138d3c|d52b1e|ffffff|selva
Guaviare|138d3c|0a3d91|ffffff|selva
Huila|138d3c|ffffff|fcd116|volcan
La Guajira|138d3c|d52b1e|ffffff|estrella
Magdalena|0a3d91|d52b1e|ffffff|montanas
Meta|138d3c|0a3d91|ffffff|sol
Nariño|138d3c|fcd116|ffffff|volcan
Norte de Santander|d52b1e|000000|ffffff|montanas
Putumayo|138d3c|ffffff|fcd116|selva
Quindío|138d3c|fcd116|ffffff|montanas
Risaralda|138d3c|fcd116|ffffff|montanas
San Andrés y Providencia|00a3dd|138d3c|fcd116|olas
Santander|d52b1e|138d3c|fcd116|terrazas
Sucre|138d3c|ffffff|138d3c|olas
Tolima|d52b1e|fcd116|ffffff|volcan
Valle del Cauca|d52b1e|138d3c|ffffff|montanas
Vaupés|138d3c|fcd116|ffffff|selva
Vichada|0a3d91|138d3c|ffffff|sol
Bogotá D. C.|fcd116|d52b1e|fcd116|montanas` }
  }
};
