/* ==========================================================================
   Tivama Cosmetic's · CATÁLOGO (aquí se agregan y se quitan productos)
   --------------------------------------------------------------------------
   Este es el ÚNICO archivo que se toca para alimentar la tienda. No hay base
   de datos: la página lee este archivo y arma todo sola (marcas, categorías,
   buscador, carrito y mensaje de WhatsApp).

   CÓMO AGREGAR UN PRODUCTO
   1. Guarda la foto en  assets/productos/  (JPG o WebP, cuadrada, ~800×800).
   2. Copia un bloque de «productos» y cambia los datos:
        id        texto único, sin espacios ni acentos   → "espinela-shampoo-1l"
        marca     el id de la marca (ver «marcas»)        → "espinela"
        cat       rostro | labios | ojos | cabello
        nombre    cómo se ve en la tienda                 → "Shampoo 1 L"
        img       ruta de la foto                         → "assets/productos/espinela-shampoo-1l.jpg"
        precio    precio de público en pesos, o null      → 120   (null = «Consultar precio»)
        mayoreo   null, o { min: piezas mínimas, precio: precio c/u }  → { min: 6, precio: 95 }
        etiqueta  null, o un texto corto sobre la foto    → "Nuevo"
        destacado true para que salga en «Productos destacados»
        tipo      dibujo que se muestra SOLO mientras no hay foto
                  (labial, paleta, base, delineador, rubor, rimel, shampoo, mascarilla, aceite)
   3. Para QUITAR un producto, borra su bloque (o ponle  oculto: true  si solo
      está agotado y volverá).

   CÓMO AGREGAR UNA MARCA
   Agrega un bloque en «marcas» con su id y nombre. Si tiene logo, ponlo en
   assets/marcas/ y escribe su ruta en  logo. La marca aparece sola en el menú,
   en «Marcas» y en la portada en cuanto tenga al menos un producto.

   AVISO DE EJEMPLO
   Mientras  demo: true  la página avisa que los productos son de muestra. Al
   cargar el catálogo real, cámbialo a  demo: false  y quita los ejemplos.
   ========================================================================== */
window.TIVAMA = {
  demo: true,

  /* Sucursales: a cuál WhatsApp se manda el pedido. horario: día (0 = domingo … 6 = sábado) → [abre, cierra] en horas. */
  sucursales: [
    {
      id: 'oriente',
      nombre: 'Emiliano Zapata Oriente',
      dir: 'C. 38 #344 x 37 y 39, Emiliano Zapata Oriente, Mérida, Yucatán',
      tel: '999 738 3133',
      wa: '529997383133',
      horarioTxt: [['Lunes a sábado', '10:00 a 20:00']],
      horario: { 1: [10, 20], 2: [10, 20], 3: [10, 20], 4: [10, 20], 5: [10, 20], 6: [10, 20] }
    },
    {
      id: 'juanpablo',
      nombre: 'Juan Pablo II',
      dir: 'C. 22 (Av. Juan Pablo) x 45 y 47A, Fracc. Juan Pablo II, Mérida, Yucatán',
      tel: '999 152 0193',
      wa: '529991520193',
      horarioTxt: [['Lunes a viernes', '10:00 a 20:00'], ['Sábado', '10:00 a 19:00']],
      horario: { 1: [10, 20], 2: [10, 20], 3: [10, 20], 4: [10, 20], 5: [10, 20], 6: [10, 19] }
    }
  ],

  redes: {
    instagram: 'https://www.instagram.com/tivamacosmetics/',
    tiktok: 'https://www.tiktok.com/@tivamacosmetics'
  },

  /* Categorías. «grupo» agrupa en el menú (Maquillaje = rostro + labios + ojos). */
  categorias: [
    { id: 'rostro', nombre: 'Rostro', grupo: 'maquillaje', tipo: 'rubor', tono: '#E8A08C' },
    { id: 'labios', nombre: 'Labios', grupo: 'maquillaje', tipo: 'labial', tono: '#C9317F' },
    { id: 'ojos', nombre: 'Ojos', grupo: 'maquillaje', tipo: 'paleta', tono: '#B08A5A' },
    { id: 'cabello', nombre: 'Cuidado capilar', grupo: null, tipo: 'shampoo', tono: '#6FB3A5' }
  ],

  /* Marcas. «color» es solo el tono del dibujo de ejemplo y de su letrero. */
  marcas: [
    { id: 'espinela', nombre: 'Espinela', color: '#2F8576', logo: null },
    { id: 'la-colors', nombre: 'L.A. Colors', color: '#D63A8F', logo: null },
    { id: 'saniiye', nombre: 'Saniiye', color: '#B07F26', logo: null }
  ],

  /* PRODUCTOS DE EJEMPLO: nombres genéricos y sin precio, solo para ver cómo se verá la tienda.
     Reemplázalos por los reales (con foto y precio) y pon demo: false arriba. */
  productos: [
    { id: 'espinela-shampoo', marca: 'espinela', cat: 'cabello', nombre: 'Shampoo', tipo: 'shampoo', precio: null, mayoreo: null, img: null, etiqueta: null, destacado: true },
    { id: 'espinela-acondicionador', marca: 'espinela', cat: 'cabello', nombre: 'Acondicionador', tipo: 'shampoo', tono: '#E3A6C0', precio: null, mayoreo: null, img: null, etiqueta: null },
    { id: 'espinela-mascarilla', marca: 'espinela', cat: 'cabello', nombre: 'Mascarilla capilar', tipo: 'mascarilla', precio: null, mayoreo: null, img: null, etiqueta: null, destacado: true },
    { id: 'espinela-tratamiento', marca: 'espinela', cat: 'cabello', nombre: 'Tratamiento capilar', tipo: 'mascarilla', tono: '#C9A24B', precio: null, mayoreo: null, img: null, etiqueta: null },
    { id: 'espinela-aceite', marca: 'espinela', cat: 'cabello', nombre: 'Aceite capilar', tipo: 'aceite', precio: null, mayoreo: null, img: null, etiqueta: null },

    { id: 'la-colors-base', marca: 'la-colors', cat: 'rostro', nombre: 'Base de maquillaje', tipo: 'base', tono: '#D9A27E', precio: null, mayoreo: null, img: null, etiqueta: null, destacado: true },
    { id: 'la-colors-rubor', marca: 'la-colors', cat: 'rostro', nombre: 'Rubor', tipo: 'rubor', precio: null, mayoreo: null, img: null, etiqueta: null },
    { id: 'la-colors-labial', marca: 'la-colors', cat: 'labios', nombre: 'Labial', tipo: 'labial', precio: null, mayoreo: null, img: null, etiqueta: null, destacado: true },
    { id: 'la-colors-paleta', marca: 'la-colors', cat: 'ojos', nombre: 'Paleta de sombras', tipo: 'paleta', precio: null, mayoreo: null, img: null, etiqueta: null, destacado: true },
    { id: 'la-colors-delineador', marca: 'la-colors', cat: 'ojos', nombre: 'Delineador de ojos', tipo: 'delineador', tono: '#4A3A33', precio: null, mayoreo: null, img: null, etiqueta: null },
    { id: 'la-colors-rimel', marca: 'la-colors', cat: 'ojos', nombre: 'Rímel', tipo: 'rimel', precio: null, mayoreo: null, img: null, etiqueta: null },

    { id: 'saniiye-labial', marca: 'saniiye', cat: 'labios', nombre: 'Labial', tipo: 'labial', tono: '#B5463C', precio: null, mayoreo: null, img: null, etiqueta: null },
    { id: 'saniiye-rubor', marca: 'saniiye', cat: 'rostro', nombre: 'Rubor', tipo: 'rubor', tono: '#E58C8A', precio: null, mayoreo: null, img: null, etiqueta: null, destacado: true },
    { id: 'saniiye-paleta', marca: 'saniiye', cat: 'ojos', nombre: 'Paleta de sombras', tipo: 'paleta', tono: '#8E6BA8', precio: null, mayoreo: null, img: null, etiqueta: null },
    { id: 'saniiye-base', marca: 'saniiye', cat: 'rostro', nombre: 'Base de maquillaje', tipo: 'base', tono: '#C98F6B', precio: null, mayoreo: null, img: null, etiqueta: null }
  ]
};
