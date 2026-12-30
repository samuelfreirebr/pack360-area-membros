/* ============================================================
   CENTRAL DE AJUSTES DA ÁREA: links, textos, preços e imagens.
   Só editar aqui para trocar conteúdo. Imagens em site/img/.
   ============================================================ */
const DRIVE = id => "https://drive.google.com/drive/folders/" + id;

const CONTEUDO = {
  // Suporte (WhatsApp): aparece no menu "Ayuda" e no rodapé de todas as telas.
  // Microsoft Clarity (grava as sessões dos clientes): ID do projeto em clarity.microsoft.com. "" = desligado.
  clarity: "zndy154ir7",

  suporte: { numero: "+55 83 99174-6079", link: "https://wa.me/5583991746079" },

  packCompleto: DRIVE("1FqkxexNiM7SRT57t-234XHqnLN2qe5iQ"),

  // Generador 360 (upsell). checkout = link da Cakto para quem ainda não comprou.
  generador: {
    selos: [["refazer", "Foto → grabado en 15 s"], ["arquivo", "PNG + SVG"]], cor: "#f2c94c",
    preco: "US$ 19,90", precoDe: "US$ 39,90",  // precoDe: valor anterior (riscado). CONFIRMAR
    checkout: "https://pay.cakto.com.br/3b8gsyq_1387472",  // Generador 360 do funil na Cakto (US$ 19,90)
  },

  // Combo "Todo desbloqueado" (Generador + ferramentas que faltam). checkout "" = produto ainda não criado na Cakto.
  combo: { preco: "US$ 24,90", checkout: "" },
  garantia: "Pago único · acceso inmediato · garantía de 7 días",

  // Temas com imagem: [nome, id da pasta no Drive, imagem]
  temas: [
    ["¡Los más pedidos!", "1PZ6Otb5CBTMW_0kBgJTXl89dkuZGzlWA", "cat-mas-pedidos"],
    ["Selección 360", "1PC4voiEr01GXotRnvlbLwY8SKfURLojb", "cat-seleccion"],
    ["Animales", "1Se10rXs2TBzPDaUPyiBawwlvUX0HDKPa", "cat-animales"],
    ["Equipos de fútbol", "1j8G6cmG9FhqaoenKO8wIVIdpIrsSAobd", "cat-futbol"],
    ["Religioso", "1p0hxWcKxNkBzbyOo_1a9QrT8EmD4NQLI", "cat-religion"],
    ["Signos del zodiaco", "1z2fjDR3LIhV76-pifcL8uoOFlJftPzLA", "cat-signos"],
    ["Cantantes", "1N5to-z_5cCW6As2zFGAscWjRxd7KXGpK", "cat-musica"],
    ["Vectores variados", "1kG2vQh7lBPFCVMbvGDYtsEM2XnDEzZMo", "cat-variados"],
  ],
  // Demais pastas: [nome, id]
  pastas: [
    ["Favoritos en SVG", "1CIM94fZF3-LMsYkmxldO4_w-nAEvvsf9"], ["Colección 360 · 1", "1o3dIEZPuBNGROMAHTsECsuUVd8uahtMz"],
    ["Colección 360 · 2", "12ro_oNyd6rvkf292-PHHu51LUEZ56GB1"], ["Colección 360 · 3", "1gVxys1LFyHPbRD2XbLhoOB03bqZ0RxLx"],
    ["Mundial 2026", "1WAe_nlwUpDWPElwqJqt0d1TVvP5SfzrF"], ["Infantil", "1foGhHTEVq4e-zYZE8tCmYCMKg8YzNMvc"],
    ["Harry Potter", "1euwxjCaB03IeZIUBk0O740AOKltwufzH"], ["Marvel (SVG simples)", "1NKIfg6ro-HNM3CvoPiU6VwAdKe5q1TOQ"],
    ["GTA VI", "1nFFESA0FjIZ3CpSWTyUvJRFE2tKxRq9L"], ["El Chavo del 8", "1vnHC0ujCvvuCXzYv9fN_siad1V9euopZ"],
    ["Autos antiguos", "1yfVYl_IjsQVldczOszh4CJIvnUBkqHUw"], ["Ayrton Senna", "1zxkQ7x0nTZW4gT9FkfgF-Rkf5rRghha3"],
    ["Masonería", "1D3NQwqRGUMn1lSjrMGdLQC9R_hqushdH"], ["Raul Seixas", "1I----J7BoNJGGe1YDxEGPnjw-fwIElDF"],
    ["Para crear tu vaso", "1vWy3ZKxmPtezS0BLXKpwhU7qrm_QL0JA"],
  ],

  // Bônus (copy da página de vendas). Incluídos para todo comprador.
  bonos: [
    { n: 1, titulo: "Pack Animales", texto: "Perros, gatos, caballos y fauna latina en vectores 360°.", valor: "US$ 5,90", img: "cat-animales", link: "https://bono-pack-animales.vercel.app" },
    { n: 2, titulo: "Pack Navidad", texto: "Diseños para regalos, empresas e intercambios.", valor: "US$ 6,90", img: "bono-navidad", link: "https://bono-pack-navidad.vercel.app" },
    { n: 3, titulo: "Tipografías y nombres para grabar", texto: "Fuentes con licencia comercial listas para personalizar vasos con nombres y fechas.", valor: "US$ 4,90", img: "bono-tipografias", link: "https://bono-tipografias.vercel.app" },
    { n: 4, titulo: "Catálogo para WhatsApp", texto: "Imágenes numeradas para que tu cliente elija fácil.", valor: "US$ 6,90", img: "bono-catalogo", link: "https://bono-catalogo-whatsapp.vercel.app" },
    { n: 5, titulo: "30 mensajes que venden", texto: "Cotiza, pide anticipo y recupera clientes indecisos.", valor: "US$ 3,90", img: "bono-mensajes", link: "https://bono-30-mensajes.vercel.app" },
    { n: 6, titulo: "Guía 360° y pruebas", texto: "Mide vasos rectos y cónicos y calibra antes de grabar.", valor: "US$ 4,90", img: "bono-guia", link: "https://bono-guia-360.vercel.app" },
  ],

  // Extras = order bumps: título, "¡SÍ! Quiero…" e descrição IGUAIS ao checkout (MDF com o número real: +10.000). Liberado só para quem comprou.
  // chave: palavra que aparece no nome do produto na Cakto · checkout: link de compra avulsa ("" = ainda não existe).
  extras: [
    { chave: "calculadora", titulo: "Calculadora de Precios para Vasos Láser", chamada: "¡SÍ! Quiero saber exactamente cuánto cobrar por cada vaso",
      texto: "Descubre en 1 minuto cuánto cobrar por cada vaso o termo grabado y cuánto vas a ganar al mes. Funciona en el celular y con la moneda de tu país.",
      preco: "US$ 3,90", precoDe: "US$ 9,90", beneficios: [["relogio", "Tu precio en 1 minuto"], ["moeda", "Con la moneda de tu país"], ["coracao", "Ganancia por vaso y por mes"]], selos: [["relogio", "Precio en 1 minuto"], ["moeda", "Con tu moneda"]], cor: "#4ade80", banner: "banner-calculadora", arte: "extra-calculadora", img: "bump-calculadora", link: "https://calculadora-precios-laser.vercel.app", checkout: "https://pay.cakto.com.br/37yaa2t" },
    { chave: "foto a grabado|mascota|^foto \\(", titulo: "De foto a grabado: la mascota de tu cliente en su vaso", chamada: "¡SÍ! Quiero grabar la mascota de mis clientes en sus vasos",
      texto: "Tu cliente te manda la foto de su perro o su gato y tú la conviertes en un grabado que lo va a emocionar. Paso a paso, aunque no sepas diseñar.",
      preco: "US$ 3,90", precoDe: "US$ 9,90", beneficios: [["pata", "Perros y gatos, paso a paso"], ["gerador", "Prompts de IA listos para copiar"], ["arquivo", "12 plantillas y 30 frases"]], selos: [["pata", "Perros y gatos"], ["passos", "Paso a paso"]], cor: "#fb923c", banner: "banner-mascota", arte: "extra-mascota", img: "bump-foto-a-grabado", link: "https://de-foto-a-grabado.vercel.app", checkout: "https://pay.cakto.com.br/z7toqzs" },
    { chave: "fechas", titulo: "Pack Fechas Especiales", chamada: "¡SÍ! Quiero diseños listos para cada fecha que vende",
      texto: "Diseños 360° para Día de la Madre, Día del Padre, Día de la Mujer, San Valentín y graduaciones. Llega a cada fecha con el vaso listo para ofrecer.",
      preco: "US$ 3,90", precoDe: "US$ 9,90", beneficios: [["calendario", "Madre, Padre, Mujer, San Valentín y graduación"], ["coracao", "30 diseños 360° listos"], ["arquivo", "SVG y PNG para tu láser"]], selos: [["calendario", "5 fechas que venden"], ["coracao", "30 diseños"]], cor: "#f472b6", banner: "banner-fechas", arte: "extra-fechas", img: "bump-fechas", link: "https://pack-fechas-especiales.vercel.app", checkout: "https://pay.cakto.com.br/36aipro" },
    { chave: "mdf|madera", titulo: "+10.000 archivos para corte y grabado láser en MDF y madera", chamada: "¡SÍ! Quiero sacarle más provecho a mi láser con MDF y madera",
      texto: "Más de 10.000 archivos listos para cortar y grabar en MDF y madera: cajas, mandalas, letreros y recuerdos. Compatibles con LightBurn y GRBL.",
      preco: "US$ 3,90", precoDe: "US$ 19,90", beneficios: [["arquivo", "+10.000 archivos SVG y DXF"], ["corte", "Cajas, mandalas, letreros y recuerdos"], ["ok", "Compatibles con LightBurn y GRBL"]], selos: [["arquivo", "+10.000 archivos"], ["corte", "SVG + DXF para corte"]], cor: "#e0a860", banner: "banner-mdf", arte: "extra-mdf", img: "bump-mdf", link: "https://pack-mdf-10000.vercel.app", checkout: "https://pay.cakto.com.br/whuiv3e" },
    { chave: "actualiza", titulo: "Actualizaciones exclusivas", chamada: "¡SÍ! Quiero recibir los diseños nuevos cada mes",
      texto: "Recibe los diseños nuevos que agregamos al pack cada mes y ten siempre temas frescos para ofrecer a tus clientes.",
      preco: "US$ 2,90", precoDe: "US$ 7,90", beneficios: [["calendario", "Diseños nuevos cada mes"], ["mail", "Te avisamos por correo"], ["coracao", "Temas frescos para vender"]], selos: [["calendario", "Nuevos cada mes"], ["mail", "Directo a tu correo"]], cor: "#a78bfa", banner: "banner-actualizaciones", arte: "extra-actualizaciones", img: "bump-actualizaciones", link: "", checkout: "https://pay.cakto.com.br/3g35hon" },
  ],
};
