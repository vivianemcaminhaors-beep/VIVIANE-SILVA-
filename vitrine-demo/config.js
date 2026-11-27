// TROCAR AQUI para cada cliente: marca, textos, cores, produtos e WhatsApp.
// FOTO REAL: coloque a imagem na pasta fotos/ e adicione  img: "fotos/nome.jpg"  no produto (substitui o desenho).
// Produtos e preços fictícios. Formas disponíveis: serum, jar, tube, lipstick, perfume, ring, necklace, earring, dress, bag
window.VITRINE = {
  whatsapp: "5511999999999", // número da loja, só dígitos com 55 + DDD
  niches: {
    beleza: {
      label: "Beleza",
      brand: "Aurora", eyebrow: "Coleção ritual", headline: "Um pouco mais de brilho.",
      sub: "Cuidados de pele e maquiagem para o seu dia.",
      ritualTitle: "Monte o seu ritual", ritualSub: "Escolha seus favoritos e feche o pedido pelo WhatsApp.",
      palette: { bg: "#f6efe9", accent: "#a8456a", ink: "#2a1f22" },
      variantLabel: "Tamanho",
      products: [
        { id: "b1", img: "fotos/b1.webp", name: "Sérum Luz", price: 129, shape: "serum", color: "#e7a0b8", variants: ["15 ml", "30 ml"], desc: "Sérum leve de brilho suave para o dia a dia." },
        { id: "b2", img: "fotos/b2.webp", name: "Bálsamo Macio", price: 79, shape: "tube", color: "#9cc4a6", variants: ["50 ml"], desc: "Bálsamo que derrete na pele e hidrata sem pesar." },
        { id: "b3", img: "fotos/b3.webp", name: "Creme Nuvem", price: 149, shape: "jar", color: "#d9d2cb", variants: ["50 g"], desc: "Creme de textura aveludada para rosto e pescoço." },
        { id: "b4", img: "fotos/b4.webp", name: "Batom Cereja", price: 69, shape: "lipstick", color: "#9b2335", variants: ["Cereja", "Rosé", "Nude"], desc: "Cor intensa com acabamento acetinado." },
        { id: "b5", img: "fotos/b5.webp", name: "Tônico Âmbar", price: 99, shape: "serum", color: "#c98a3c", variants: ["100 ml"], desc: "Tônico suave para preparar a pele." }
      ]
    },
    perfume: {
      label: "Perfume",
      brand: "Noir & Co", eyebrow: "Assinatura olfativa", headline: "A sua marca no ar.",
      sub: "Fragrâncias que ficam na memória.",
      ritualTitle: "Escolha a sua assinatura", ritualSub: "Separe suas fragrâncias e feche pelo WhatsApp.",
      palette: { bg: "#efe9e1", accent: "#6b4a2b", ink: "#1f1a16" },
      variantLabel: "Volume",
      products: [
        { id: "p1", img: "fotos/p1.webp", name: "Âmbar Noturno", price: 289, shape: "perfume", color: "#b9772e", variants: ["50 ml", "100 ml"], desc: "Notas quentes de âmbar e baunilha." },
        { id: "p2", img: "fotos/p2.webp", name: "Cedro Claro", price: 259, shape: "perfume", color: "#7d9a86", variants: ["50 ml", "100 ml"], desc: "Amadeirado fresco, bom para o dia." },
        { id: "p3", img: "fotos/p3.webp", name: "Flor de Sal", price: 239, shape: "perfume", color: "#8fb3c9", variants: ["50 ml"], desc: "Floral marinho e leve." },
        { id: "p4", img: "fotos/p4.webp", name: "Rosa Escura", price: 319, shape: "perfume", color: "#7a1f3d", variants: ["50 ml", "100 ml"], desc: "Rosa profunda com toque de especiarias." }
      ]
    },
    joias: {
      label: "Joias",
      brand: "Lumi", eyebrow: "Joias de uso diário", headline: "Brilho que acompanha você.",
      sub: "Peças delicadas para presentear ou se presentear.",
      ritualTitle: "Monte a sua seleção", ritualSub: "Separe as peças e feche pelo WhatsApp.",
      palette: { bg: "#f4efe6", accent: "#9a7a2e", ink: "#26211a" },
      variantLabel: "Tamanho",
      products: [
        { id: "j1", img: "fotos/j1.webp", name: "Anel Aurora", price: 189, shape: "ring", color: "#d8b45a", variants: ["14", "16", "18", "20"], desc: "Anel fino com pedra central." },
        { id: "j2", img: "fotos/j2.webp", name: "Colar Gota", price: 219, shape: "necklace", color: "#d8b45a", variants: ["40 cm", "45 cm"], desc: "Colar com pingente em gota." },
        { id: "j3", img: "fotos/j3.webp", name: "Brinco Lua", price: 159, shape: "earring", color: "#cfd3d8", variants: ["Único"], desc: "Brinco leve em formato de lua." },
        { id: "j4", img: "fotos/j4.webp", name: "Anel Trama", price: 169, shape: "ring", color: "#cfd3d8", variants: ["14", "16", "18"], desc: "Anel trançado de acabamento polido." }
      ]
    },
    roupas: {
      label: "Roupas",
      brand: "Linha", eyebrow: "Nova coleção", headline: "Peças para repetir sempre.",
      sub: "Cortes simples, tecido bom, caimento certo.",
      ritualTitle: "Monte o seu look", ritualSub: "Separe as peças e feche pelo WhatsApp.",
      palette: { bg: "#eeeae4", accent: "#3f5d52", ink: "#1d2420" },
      variantLabel: "Tamanho",
      products: [
        { id: "r1", img: "fotos/r1.webp", name: "Vestido Brisa", price: 249, shape: "dress", color: "#3f5d52", variants: ["P", "M", "G"], desc: "Vestido midi leve, com caimento fluido." },
        { id: "r2", img: "fotos/r2.webp", name: "Vestido Areia", price: 229, shape: "dress", color: "#c9b79c", variants: ["P", "M", "G"], desc: "Modelo reto, versátil para o trabalho." },
        { id: "r3", img: "fotos/r3.webp", name: "Bolsa Duna", price: 199, shape: "bag", color: "#8a5a3c", variants: ["Único"], desc: "Bolsa estruturada com alça curta." },
        { id: "r4", img: "fotos/r4.webp", name: "Vestido Noite", price: 289, shape: "dress", color: "#2b2d42", variants: ["P", "M", "G"], desc: "Corte elegante para ocasiões especiais." }
      ]
    }
  },
  reviews: [
    { n: "Cliente A.", s: 5, t: "Chegou rápido e é como nas fotos." },
    { n: "Cliente B.", s: 5, t: "Atendimento ótimo pelo WhatsApp." },
    { n: "Cliente C.", s: 4, t: "Gostei bastante, voltarei a comprar." }
  ]
};
