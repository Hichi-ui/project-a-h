/* ============================================================================
   ALÉM DO HORIZONTE — DADOS NARRATIVOS E PERSONALIZAÇÃO
   ============================================================================
   GUIA RÁPIDO PARA MUDANÇAS MANUAIS:
   1. Edite `meta` para colocar o nome dela, seu nome e a distância exata (454 km).
   2. Edite `mapStops` para personalizar as cartas que abrem no mapa do Rio.
   3. Edite `diaryEntries` para escrever os 5 capítulos do Diário de Bordo.
   4. Edite `conclusion` para ajustar a mensagem final ligada à garrafa física.
   ============================================================================ */

window.STORY_DATA = {
  meta: {
    distanceKm: 454, // Distância entre vocês no momento
    originCity: "Rio de Janeiro",
    herName: "Khaos", // <- PERSONALIZE: Coloque o nome ou apelido dela aqui
    myName: "Khaotic", // <- PERSONALIZE: Coloque seu nome aqui
    signatureText: "Com todo o meu carinho, atravessando qualquer mar."
  },

  splash: {
    quote:
      '"Toda viagem começa com um destino. Algumas, porém, começam com alguém que faz o caminho valer a pena."'
  },

  /* --------------------------------------------------------------------------
     ETAPAS DO MAPA INTERATIVO (RIO DE JANEIRO -> HORIZONTE -> DESTINO)
     As coordenadas (x, y) correspondem ao SVG 900x540 e a `routeProgress` (0 a 1)
     move o navio exatamente sobre a linha curva da carta náutica.
     -------------------------------------------------------------------------- */
  mapStops: [
    {
      id: "porto",
      order: 1,
      label: "Porto de Partida",
      subtitle: "Baía de Guanabara • O início da travessia",
      kmAtStop: 0,
      x: 238,
      y: 285,
      routeProgress: 0.0,
      unlocksDiaryId: "reg-001",
      paragraphs: [
        "Toda grande travessia principia em algum lugar — e a nossa encontra seu primeiro marco nas terras cariocas.",
        "Houve em mim o desejo de transpor a distância que nos separa de maneira singular: oferecendo-te um pequeno fragmento da minha origem, uma parcela da terra que me viu crescer e que, de alguma forma, também constitui parte daquilo que sou.",
        "Esta embarcação carrega mais do que simples lembranças. Em seu percurso, encontrarás vestígios de uma terra que ainda não conheças, mas que desejo, um dia, apresentar-te pessoalmente."
      ]
    },
    {
      id: "pao-de-acucar",
      order: 2,
      label: "Pão de Açúcar",
      subtitle: "Memórias à beira-mar • Rio de Janeiro",
      kmAtStop: 151,
      x: 322,
      y: 355,
      routeProgress: 0.28,
      unlocksDiaryId: "reg-002",
      paragraphs: [
        "Ao adentrar as águas da Baía de Guanabara, sob a imponência do Pão de Açúcar e o olhar sereno do Cristo Redentor, contemplo cenários cuja presença se confunde, há muito, com a própria narrativa da minha existência.",
        "Não obstante a familiaridade dessas paisagens, há nelas algo que, hoje, lhes confere um encanto distinto: a expectativa de que, em algum momento, teus olhos também possam repousar sobre tamanha beleza.",
        "Talvez resida precisamente nisso uma das mais sublimes particularidades do amor: a capacidade de ressignificar aquilo que nos é habitual, conferindo novos matizes até mesmo às paisagens mais conhecidas, quando passamos a contemplá-las sob a perspectiva de alguém cuja presença desejamos, acima de tudo, compartilhar."
      ]
    },
    {
      id: "horizonte",
      order: 3,
      label: "Além do Horizonte",
      subtitle: "454 km em mar aberto • Sonhos e constelações",
      kmAtStop: 318,
      x: 548,
      y: 285,
      routeProgress: 0.66,
      unlocksDiaryId: "reg-003",
      alsoUnlocksDiaryId: "reg-004",
      paragraphs: [
        "Quando a embarcação finalmente se afasta da costa e, ao horizonte, já não se distinguem senão a vastidão do oceano e a abóbada celeste adornada de estrelas, dou por mim a refletir sobre os 454 quilômetros que separam nossos lares. Uma distância que, embora expressiva na cartografia, parece perder toda a sua magnitude diante da constância com que tua presença se faz sentir em meus pensamentos.",
        "Por vezes, permito-me imaginar que, ainda que nossos olhares repousem sobre horizontes distintos, compartilhamos a mesma contemplação dos astros que cintilam sobre nós. Talvez resida aí uma das mais belas sutilezas do afeto: descobrir que a proximidade não se restringe à presença física, mas também se manifesta na lembrança, na saudade e na esperança de um encontro vindouro.",
        "Nota do navegador: antes de prosseguir rumo ao destino derradeiro, recomendo-te explorar a garrafa que reluz sobre as águas, nas proximidades assinaladas no mapa. Há mensagens que merecem ser encontradas em meio à imensidão do mar."
      ]
    },
    {
      id: "destino",
      order: 4,
      label: "Destino Final",
      subtitle: "454 km vencidos • A última surpresa",
      kmAtStop: 454,
      x: 765,
      y: 228,
      routeProgress: 1.0,
      unlocksDiaryId: "reg-005",
      isFinal: true,
      paragraphs: [
        "Cada capítulo deste Diário de Bordo foi concebido com um propósito singular: conduzir até ti uma pequena parcela da minha origem, resgatar fragmentos das minhas reminiscências e, sobretudo, traduzir o desejo de compartilhar contigo tudo aquilo que, aos meus olhos, possui especial significado.",
        "Todavia, nem tudo quanto merece ser descoberto encontra morada nas páginas de um diário ou nas coordenadas traçadas sobre um mapa. Resta ainda uma derradeira surpresa, cujo paradeiro se encontra muito mais próximo de ti do que poderias supor.",
        "Talvez, ao deparares com ela, compreendas que o verdadeiro desígnio desta travessia jamais consistiu meramente em percorrer lugares ou desbravar horizontes, mas em encontrar formas de fazer-me presente em tua vida, mesmo quando a distância insiste em interpor-se entre nossos caminhos."
      ]
    }
  ],

  /* --------------------------------------------------------------------------
     MINIGAME — A GARRAFA PERDIDA
     -------------------------------------------------------------------------- */
  minigame: {
    // Frases curtas exibidas conforme ela coleta os 3 fragmentos no oceano
    fragmentsNotes: [
      "Fragmento 1/3: 'Mesmo a 454 km de distância, você continua sendo o meu lugar favorito.'",
      "Fragmento 2/3: 'Daqui até onde você estiver, a distancia não é nada por você.'",
      "Fragmento 3/3: 'Falta pouco! A garrafa perdida está brilhando logo adiante.'"
    ],
    unlockedLetterTitle: "Carta Encontrada na Garrafa",
    unlockedLetterSubtitle: "Mensagem secreta resgatada das ondas",
    unlockedLetterParagraphs: [
      "Você conseguiu atravessar as correntes e resgatar a garrafa à deriva!",
      "Dentro dela, repousava uma mensagem destinada exclusivamente a ti: um pequeno fragmento daquilo que, por vezes, as palavras não conseguem expressar por inteiro. Que este bilhete te recorde que, apesar dos caminhos que nos separam, há sentimentos que permanecem próximos, independentemente da distância.",
      "Uma última mensagem, escrita especialmente para ti: que nunca nos faltem motivos para continuar escrevendo novos capítulos desta história."
    ]
  },

  /* --------------------------------------------------------------------------
     DIÁRIO DE BORDO — 5 CAPÍTULOS DESBLOQUEADOS PROGRESSIVAMENTE
     Para mudar textos no futuro, basta alterar o array `paragraphs` de cada registro.
     -------------------------------------------------------------------------- */
  diaryEntries: [
    {
      id: "reg-001",
      code: "REGISTRO 001",
      title: "Partida",
      subtitle: "Como a nossa história começou",
      coords: "22°54'S • 43°10'O • Rio de Janeiro",
      unlockHint: "Porto de Partida",
      paragraphs: [
        "Hoje levantei âncora e, ao olhar para o horizonte, percebi que cada quilômetro a percorrer me aproxima ainda mais de ti. Minha saudade é uma bússola que aponta sempre para você.",
        "Toda história tem um primeiro instante — e o que principiou como uma companhia despretensiosa converteu-se em algo extraordinário. Sem que eu ao menos pudesse perceber, deixaste de ser apenas uma presença entre tantas e te tornaste alguém cuja ausência eu já não saberia considerar indiferente.",
        "Com o passar das marés, as partidas deram lugar a longas madrugadas, entre jogos e histórias contempladas pela tela. Tua risada, tão espontânea e contagiante, tornou-se um bálsamo para os dias comuns, e as horas ao teu lado adquiriam uma leveza singular."
      ]
    },
    {
      id: "reg-002",
      code: "REGISTRO 002",
      title: "Marés",
      subtitle: "Lembranças e momentos que ficaram",
      coords: "22°57'S • 43°09'O • Pão de Açúcar",
      unlockHint: "Pão de Açúcar",
      paragraphs: [
        "Todo navegante sabe que uma travessia não se compõe apenas de grandes acontecimentos. Há calmarias que merecem ser recordadas, instantes singelos que se tornam preciosos e pequenas alegrias que permanecem mesmo após a partida.",
        "Entre conversas despretensiosas, madrugadas que pareciam não conhecer o fim e risos que dissipavam qualquer melancolia, fui reunindo lembranças que o tempo não logrou apagar. São fragmentos de uma felicidade discreta, mas cuja importância jamais se mede pela grandiosidade dos acontecimentos.",
        "Hoje, compreendo que não são os destinos alcançados que tornam uma jornada memorável, mas as experiências que nela compartilhamos. E, dentre todas as constelações que poderiam orientar minha travessia, há um brilho singular que encontro em teus olhos, capaz de fazer qualquer horizonte parecer menos distante."
      ]
    },
    {
      id: "reg-003",
      code: "REGISTRO 003",
      title: "Constelações",
      subtitle: "Sobre quem você é para mim",
      coords: "23°08'S • 41°45'O • Mar Aberto",
      unlockHint: "Além do Horizonte",
      paragraphs: [
        "Antes da existência dos mapas modernos, os navegadores recorriam às estrelas para reconhecer o próprio rumo. Contigo, ocorre algo semelhante. Cada gesto, cada palavra e cada lembrança que compartilho contigo funcionam como constelações que me orientam, mesmo quando a distância insiste em se interpor entre nós.",
        "Embora 454 quilômetros nos separem, há uma proximidade que não se deixa medir por distâncias. Nos dias mais ordinários, tua presença permanece nas pequenas coisas: nas conversas que aliviam o cansaço, nas lembranças que me acompanham e na expectativa serena de cada novo instante que podemos compartilhar. Você me ensinou que nem toda presença exige proximidade física; algumas encontram morada em nós e ali permanecem, independentemente de quão distantes estejam.",
        "Admiro em ti essa rara harmonia entre ternura e firmeza, a capacidade de tornar mais leve o que parece difícil e de despertar, em mim, o desejo de evoluir e seguir. Se os antigos navegadores encontravam no céu sinais para prosseguir, eu encontro em ti razões para ir adiante com mais esperança. E, por mais vasto que seja o caminho, é reconfortante saber que nossos horizontes apontam para a mesma direção."
      ]
    },
    {
      id: "reg-004",
      code: "REGISTRO 004",
      title: "Horizonte",
      subtitle: "Planos, sonhos e tudo o que ainda vem",
      coords: "23°21'S • 40°12'O • Rumo Leste",
      unlockHint: "Além do Horizonte",
      paragraphs: [
        "Contemplar a linha do horizonte é, por si só, um convite àquilo que ainda está por vir. E, entre os caminhos que desejo percorrer, há um anseio que se sobrepõe aos demais: contemplar os próximos capítulos da vida tendo teu lindo sorriso como parte indispensável da paisagem.",
        "Almejo compartilhar contigo inúmeras travessias, conhecer terras ainda desconhecidas e descobrir a beleza dos dias despretensiosos, nos quais a maior ventura seja simplesmente desfrutar da tua companhia. Que não nos faltem destinos a explorar, histórias a escrever e oportunidades de transformar a saudade em encontros. Afinal, há viagens cujo verdadeiro propósito não reside no lugar a que nos conduzem, mas na pessoa com quem escolhemos percorrê-las, certo?",
        "Quero conhecer contigo incontáveis primaveras, atravessar as inevitáveis tempestades da existência e, quando os anos tiverem transformado nossos passos e nossas feições, ainda encontrar em tua companhia o meu lugar de repouso. Que possamos envelhecer lado a lado, contemplando tudo aquilo que construímos e reconhecendo, em cada lembrança, a felicidade de termos escolhido seguir a mesma rota."
      ]
    },
    {
      id: "reg-005",
      code: "REGISTRO 005",
      title: "Destino",
      subtitle: "O verdadeiro sentido desta garrafa",
      coords: "454 km concluídos • Porto Seguro",
      unlockHint: "Destino Final",
      paragraphs: [
        "Se chegaste até esta última página do diário, quero que saibas que cada detalhe deste pequeno site foi concebido para acompanhar um presente que agora repousa contigo.",
        "este site pode ate guardar palavras, músicas e mapas, mas nunca seria capaz de ocupar espaço na sua estante ou refletir a luz do seu quarto. Foi por isso que quis presentear-te com algo que pudesse atravessar a distância e chegar a ti de forma tangível: uma garrafa de vidro, contendo um pequeno navio que simboliza a travessia que realizaremos em breve, mesmo ainda separados por 454 quilômetros.",
        "Que este navio faça-te recordar que há um horizonte que ainda desejo contemplar: o da tua chegada. E que, quando finalmente vieres conhecer esta terra, possamos transformar em lembranças tudo aquilo que, por enquanto, só podemos imaginar."
      ]
    }
  ],

  /* --------------------------------------------------------------------------
     TELA DE CONCLUSÃO FINAL (CONEXÃO COM A GARRAFA FÍSICA)
     -------------------------------------------------------------------------- */
  conclusion: {
    title: "O Navio Dentro da Garrafa",
    highlight:
      '"Você alcançou o destino desta travessia. Contudo, há algo que não poderia ser transmitido por estas páginas, mas apenas vivenciado além da tela."',
    paragraphs: [
      "Olhe agora para a garrafa de vidro que veio dentro da sua caixa. Aquele pequeno navio aí dentro atravessou os 454 quilômetros que nos separam — partindo do Rio de Janeiro até chegar às suas mãos.",
      "Assim como as cartas antigas lançadas ao mar, essa garrafa carrega um pedido: que você se lembre, todos os dias, do quanto é especial, amada e esperada.",
      "A ti, minha estimada capitã, agradeço por teres aceitado navegar comigo por estas águas. Eu te amo, bons ventos! ❤"
    ]
  }
};