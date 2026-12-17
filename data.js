/* ============================================================
   CONTENIDO DEL SITIO — este es el único archivo que hay que
   editar para cambiar textos, piezas, tamaños y contacto.
   Las fotos son reales; los títulos son provisionales y faltan
   medidas y precios. Tamaños y ficha técnica: por confirmar.
   ============================================================ */

const SITIO = {
  nombre: "Kunst Art",
  instagram: "kunst_art.hn",
  whatsapp: "",            // solo números con código de país, ej. "504XXXXXXXX". Vacío = se usa Instagram
  ubicacion: "Honduras",
};

/* Portada: las imágenes se van transformando una en otra, solas y en bucle.
   Cada entrada puede ser:
   - { imagen: "img/obras/x.jpg" }                    → un cuadro tal cual.
   - { foto: "img/foto.jpg", pintura: "img/cuadro.jpg" } → foto real que se convierte en su cuadro
     (mismo encuadre). Con pintura vacía ("") se aplica un efecto de pintura automático.     */
const PORTADAS = [
  { imagen: "img/obras/noche-estrellada.jpg" },
  { imagen: "img/obras/castillo-de-noche.jpg" },
  { imagen: "img/obras/hakuna-matata.jpg" },
  { imagen: "img/obras/sesshomaru.jpg" },
  { imagen: "img/obras/fenix.jpg" },
];

/* Cada pieza:
   - tipo: "cuadro" | "funda" | "bolso" | "sombrero"
   - tema: la categoría del filtro de la galería (se crean solas a partir de lo que haya aquí).
   - titulo: provisional, cámbialo por el que quieras.
   - imagen / mini: foto grande y miniatura.   - prop: ancho ÷ alto de la foto.
   - pared: true → la foto está recortada al cuadro y se puede probar en la pared a escala.
   Opcionales: medidas ("40 × 50 cm"), tecnica, precio ("L 1,800"), estado ("Vendido"), descripcion. */
const OBRAS = [
  { id: "inosuke", tipo: "cuadro", tema: "Anime", titulo: "Inosuke", imagen: "img/obras/inosuke.jpg", mini: "img/obras/mini/inosuke.jpg", prop: 0.931, pared: true },
  { id: "homero", tipo: "cuadro", tema: "Películas y series", titulo: "Homero con dedicatoria", imagen: "img/obras/homero.jpg", mini: "img/obras/mini/homero.jpg", prop: 0.8 },
  { id: "mago-oscuro", tipo: "cuadro", tema: "Anime", titulo: "Mago Oscuro", imagen: "img/obras/mago-oscuro.jpg", mini: "img/obras/mini/mago-oscuro.jpg", prop: 0.8, pared: true },
  { id: "rey-leon", tipo: "cuadro", tema: "Películas y series", titulo: "El Rey León", imagen: "img/obras/rey-leon.jpg", mini: "img/obras/mini/rey-leon.jpg", prop: 0.75 },
  { id: "hawks", tipo: "cuadro", tema: "Anime", titulo: "Hawks", imagen: "img/obras/hawks.jpg", mini: "img/obras/mini/hawks.jpg", prop: 0.879 },
  { id: "simba", tipo: "cuadro", tema: "Películas y series", titulo: "Simba con nombre", imagen: "img/obras/simba.jpg", mini: "img/obras/mini/simba.jpg", prop: 0.75 },
  { id: "zoro", tipo: "cuadro", tema: "Anime", titulo: "Zoro: Nothing Happened", imagen: "img/obras/zoro.jpg", mini: "img/obras/mini/zoro.jpg", prop: 0.8, pared: true },
  { id: "twenty-one-pilots", tipo: "cuadro", tema: "Deportes y música", titulo: "Twenty One Pilots", imagen: "img/obras/twenty-one-pilots.jpg", mini: "img/obras/mini/twenty-one-pilots.jpg", prop: 0.75 },
  { id: "skye", tipo: "cuadro", tema: "Películas y series", titulo: "Skye sonriente", imagen: "img/obras/skye.jpg", mini: "img/obras/mini/skye.jpg", prop: 1.502 },
  { id: "escudo-barca", tipo: "cuadro", tema: "Deportes y música", titulo: "Escudo del Barça", imagen: "img/obras/escudo-barca.jpg", mini: "img/obras/mini/escudo-barca.jpg", prop: 0.75 },
  { id: "messi", tipo: "cuadro", tema: "Deportes y música", titulo: "Messi campeón", imagen: "img/obras/messi.jpg", mini: "img/obras/mini/messi.jpg", prop: 0.75 },
  { id: "luffy-gear-5", tipo: "cuadro", tema: "Anime", titulo: "Luffy Gear 5", imagen: "img/obras/luffy-gear-5.jpg", mini: "img/obras/mini/luffy-gear-5.jpg", prop: 0.75 },
  { id: "exodia", tipo: "cuadro", tema: "Anime", titulo: "Exodia", imagen: "img/obras/exodia.jpg", mini: "img/obras/mini/exodia.jpg", prop: 0.8 },
  { id: "chopper", tipo: "cuadro", tema: "Anime", titulo: "Chopper", imagen: "img/obras/chopper.jpg", mini: "img/obras/mini/chopper.jpg", prop: 1.0, pared: true },
  { id: "retrato-pareja", tipo: "cuadro", tema: "Personalizados", titulo: "Retrato de pareja", imagen: "img/obras/retrato-pareja.jpg", mini: "img/obras/mini/retrato-pareja.jpg", prop: 0.726 },
  { id: "itachi", tipo: "cuadro", tema: "Anime", titulo: "Itachi", imagen: "img/obras/itachi.jpg", mini: "img/obras/mini/itachi.jpg", prop: 1.0, pared: true },
  { id: "funda-goku", tipo: "funda", tema: "Fundas", titulo: "Funda: Goku y el sol rojo", imagen: "img/obras/funda-goku.jpg", mini: "img/obras/mini/funda-goku.jpg", prop: 0.8 },
  { id: "sagrada-familia", tipo: "cuadro", tema: "Religioso", titulo: "Sagrada Familia", imagen: "img/obras/sagrada-familia.jpg", mini: "img/obras/mini/sagrada-familia.jpg", prop: 0.8 },
  { id: "stitch-tropical", tipo: "cuadro", tema: "Películas y series", titulo: "Stitch tropical", imagen: "img/obras/stitch-tropical.jpg", mini: "img/obras/mini/stitch-tropical.jpg", prop: 0.562 },
  { id: "dino-arcoiris", tipo: "cuadro", tema: "Personalizados", titulo: "Dino en el arcoíris", imagen: "img/obras/dino-arcoiris.jpg", mini: "img/obras/mini/dino-arcoiris.jpg", prop: 0.999, pared: true },
  { id: "fenix", tipo: "cuadro", tema: "Otros", titulo: "Fénix", imagen: "img/obras/fenix.jpg", mini: "img/obras/mini/fenix.jpg", prop: 0.8, pared: true },
  { id: "castillo-de-noche", tipo: "cuadro", tema: "Películas y series", titulo: "Castillo de noche", imagen: "img/obras/castillo-de-noche.jpg", mini: "img/obras/mini/castillo-de-noche.jpg", prop: 1.243, pared: true },
  { id: "noche-estrellada", tipo: "cuadro", tema: "Otros", titulo: "La noche estrellada (versión)", imagen: "img/obras/noche-estrellada.jpg", mini: "img/obras/mini/noche-estrellada.jpg", prop: 1.317, pared: true },
  { id: "naruto", tipo: "cuadro", tema: "Anime", titulo: "Naruto", imagen: "img/obras/naruto.jpg", mini: "img/obras/mini/naruto.jpg", prop: 0.8, pared: true },
  { id: "killua-y-gon", tipo: "cuadro", tema: "Anime", titulo: "Killua y Gon", imagen: "img/obras/killua-y-gon.jpg", mini: "img/obras/mini/killua-y-gon.jpg", prop: 0.75 },
  { id: "rengoku", tipo: "cuadro", tema: "Anime", titulo: "Rengoku", imagen: "img/obras/rengoku.jpg", mini: "img/obras/mini/rengoku.jpg", prop: 0.75 },
  { id: "familia", tipo: "cuadro", tema: "Otros", titulo: "Familia", imagen: "img/obras/familia.jpg", mini: "img/obras/mini/familia.jpg", prop: 0.736, pared: true },
  { id: "hakuna-matata", tipo: "cuadro", tema: "Películas y series", titulo: "Hakuna Matata", imagen: "img/obras/hakuna-matata.jpg", mini: "img/obras/mini/hakuna-matata.jpg", prop: 0.855, pared: true },
  { id: "obi-wan-y-anakin", tipo: "cuadro", tema: "Películas y series", titulo: "Obi-Wan y Anakin", imagen: "img/obras/obi-wan-y-anakin.jpg", mini: "img/obras/mini/obi-wan-y-anakin.jpg", prop: 0.562 },
  { id: "escandalosos", tipo: "cuadro", tema: "Películas y series", titulo: "Escandalosos", imagen: "img/obras/escandalosos.jpg", mini: "img/obras/mini/escandalosos.jpg", prop: 0.661, pared: true },
  { id: "stitch-mariposa", tipo: "cuadro", tema: "Películas y series", titulo: "Stitch y la mariposa", imagen: "img/obras/stitch-mariposa.jpg", mini: "img/obras/mini/stitch-mariposa.jpg", prop: 0.788 },
  { id: "retrato-mascota", tipo: "cuadro", tema: "Personalizados", titulo: "Retrato de mascota", imagen: "img/obras/retrato-mascota.jpg", mini: "img/obras/mini/retrato-mascota.jpg", prop: 0.8, pared: true },
  { id: "zenitsu", tipo: "cuadro", tema: "Anime", titulo: "Zenitsu", imagen: "img/obras/zenitsu.jpg", mini: "img/obras/mini/zenitsu.jpg", prop: 0.75 },
  { id: "caliz-y-pan", tipo: "cuadro", tema: "Religioso", titulo: "Cáliz y pan", imagen: "img/obras/caliz-y-pan.jpg", mini: "img/obras/mini/caliz-y-pan.jpg", prop: 0.835, pared: true },
  { id: "virgen-de-suyapa", tipo: "cuadro", tema: "Religioso", titulo: "Virgen de Suyapa", imagen: "img/obras/virgen-de-suyapa.jpg", mini: "img/obras/mini/virgen-de-suyapa.jpg", prop: 1.0, pared: true },
  { id: "spider-man", tipo: "cuadro", tema: "Películas y series", titulo: "Spider-Man", imagen: "img/obras/spider-man.jpg", mini: "img/obras/mini/spider-man.jpg", prop: 0.75 },
  { id: "stitch-mago", tipo: "cuadro", tema: "Películas y series", titulo: "Stitch mago", imagen: "img/obras/stitch-mago.jpg", mini: "img/obras/mini/stitch-mago.jpg", prop: 0.75 },
  { id: "grinch", tipo: "cuadro", tema: "Películas y series", titulo: "El Grinch", imagen: "img/obras/grinch.jpg", mini: "img/obras/mini/grinch.jpg", prop: 1.0, pared: true },
  { id: "one-piece", tipo: "cuadro", tema: "Anime", titulo: "Tripulación de One Piece", imagen: "img/obras/one-piece.jpg", mini: "img/obras/mini/one-piece.jpg", prop: 0.568, pared: true },
  { id: "sesshomaru", tipo: "cuadro", tema: "Anime", titulo: "Sesshomaru", imagen: "img/obras/sesshomaru.jpg", mini: "img/obras/mini/sesshomaru.jpg", prop: 1.031, pared: true },
  { id: "virgen-de-guadalupe", tipo: "cuadro", tema: "Religioso", titulo: "Virgen de Guadalupe", imagen: "img/obras/virgen-de-guadalupe.jpg", mini: "img/obras/mini/virgen-de-guadalupe.jpg", prop: 0.562 },
  { id: "stitch-con-lentes", tipo: "cuadro", tema: "Películas y series", titulo: "Stitch con lentes", imagen: "img/obras/stitch-con-lentes.jpg", mini: "img/obras/mini/stitch-con-lentes.jpg", prop: 0.75 },
];

/* Tamaños de lienzo que se ofrecen (en centímetros, ancho × alto) */
const TAMANOS = [
  { ancho: 20, alto: 25,  nombre: "Mini",       nota: "Para escritorios, repisas o como detalle de regalo." },
  { ancho: 30, alto: 40,  nombre: "Pequeño",    nota: "Funciona en pasillos, baños o en composición con otros cuadros." },
  { ancho: 40, alto: 50,  nombre: "Mediano",    nota: "El más versátil: recámaras, estudios y entradas." },
  { ancho: 50, alto: 70,  nombre: "Grande",     nota: "Se sostiene solo sobre una cómoda o un sillón pequeño." },
  { ancho: 60, alto: 90,  nombre: "Extra",      nota: "Protagonista de sala o comedor." },
  { ancho: 80, alto: 100, nombre: "Gran formato", nota: "Para paredes amplias; llena el espacio sobre un sofá de tres puestos." },
  { ancho: 100, alto: 120, nombre: "Mural",     nota: "Pieza central de un espacio grande o un local." },
];

/* Ficha técnica: cómo están hechos los cuadros. "confirmar: true" muestra la etiqueta «por confirmar». */
const FICHA = [
  { titulo: "Lienzo",   texto: "Tela de algodón imprimada, tensada sobre bastidor de madera.", confirmar: true },
  { titulo: "Pintura",  texto: "Acrílicos de alta pigmentación, aplicados a mano en capas.", confirmar: true },
  { titulo: "Acabado",  texto: "Barniz protector y bordes pintados: se puede colgar sin marco.", confirmar: true },
  { titulo: "Entrega",  texto: "Listo para colgar. Tiempo de un encargo: 1 a 3 semanas según el tamaño.", confirmar: true },
];
