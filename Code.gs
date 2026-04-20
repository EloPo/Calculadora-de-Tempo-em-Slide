// ============================================================
// Calculadora de Tempo de Apresentação — Google Slides Add-on
// ============================================================

/**
 * Cria o menu do add-on quando o arquivo é aberto.
 */
function onOpen(e) {
  SlidesApp.getUi()
    .createAddonMenu()
    .addItem('⏱️ Calcular Tempo', 'showSidebar')
    .addToUi();
}

/**
 * Executado ao instalar o add-on.
 */
function onInstall(e) {
  onOpen(e);
}

/**
 * Abre a sidebar lateral.
 */
function showSidebar() {
  var html = HtmlService.createHtmlOutputFromFile('Sidebar')
    .setTitle('⏱️ Calculadora de Tempo')
    .setWidth(320);
  SlidesApp.getUi().showSidebar(html);
}

// ============================================================
// ANÁLISE DA APRESENTAÇÃO
// ============================================================

/**
 * Analisa todos os slides da apresentação atual.
 * Retorna dados de cada slide: título, palavras, elementos, imagens, etc.
 */
function analisarApresentacao() {
  try {
    var presentation = SlidesApp.getActivePresentation();
    var slides = presentation.getSlides();
    var resultado = {
      titulo: presentation.getName(),
      totalSlides: slides.length,
      slides: []
    };

    slides.forEach(function(slide, index) {
      var dadosSlide = analisarSlide(slide, index + 1);
      resultado.slides.push(dadosSlide);
    });

    return { sucesso: true, dados: resultado };
  } catch (e) {
    return { sucesso: false, erro: e.message };
  }
}

/**
 * Analisa um slide individual e extrai métricas de conteúdo.
 */
function analisarSlide(slide, numero) {
  var shapes = slide.getShapes();
  var images = slide.getImages();
  var tables = slide.getTables();
  var videos = slide.getVideos();

  var todoTexto = '';
  var totalPalavras = 0;
  var totalCaracteres = 0;
  var temTitulo = false;
  var titulo = '';
  var elementos = [];

  // Processar formas de texto
  shapes.forEach(function(shape) {
    try {
      var text = shape.getText();
      var conteudo = text.asString().trim();

      if (conteudo.length > 0) {
        // Detectar se é título (placeholder tipo título)
        try {
          var tipo = shape.getPlaceholderType();
          if (tipo === SlidesApp.PlaceholderType.TITLE ||
              tipo === SlidesApp.PlaceholderType.CENTERED_TITLE) {
            temTitulo = true;
            titulo = conteudo.substring(0, 80);
          }
        } catch (ex) {
          // Shape sem placeholder — ignora
        }

        todoTexto += ' ' + conteudo;
        totalCaracteres += conteudo.length;

        // Contar palavras
        var palavras = conteudo.split(/\s+/).filter(function(p) {
          return p.length > 0;
        });
        totalPalavras += palavras.length;

        // Categorizar elemento
        elementos.push({
          tipo: 'texto',
          palavras: palavras.length,
          caracteres: conteudo.length
        });
      }
    } catch (ex) {
      // Shape sem texto — ignora
    }
  });

  // Processar tabelas
  tables.forEach(function(table) {
    var numRows = table.getNumRows();
    var numCols = table.getNumColumns();
    var celulas = numRows * numCols;
    var palavrasTabela = 0;

    for (var r = 0; r < numRows; r++) {
      for (var c = 0; c < numCols; c++) {
        try {
          var cellText = table.getCell(r, c).getText().asString().trim();
          var palavrasCelula = cellText.split(/\s+/).filter(function(p) {
            return p.length > 0;
          }).length;
          palavrasTabela += palavrasCelula;
          totalPalavras += palavrasCelula;
          totalCaracteres += cellText.length;
        } catch (ex) {}
      }
    }

    elementos.push({
      tipo: 'tabela',
      celulas: celulas,
      linhas: numRows,
      colunas: numCols,
      palavras: palavrasTabela
    });
  });

  // Imagens
  var numImagens = images.length;

  // Vídeos
  var numVideos = videos.length;

  return {
    numero: numero,
    titulo: titulo || ('Slide ' + numero),
    temTitulo: temTitulo,
    totalPalavras: totalPalavras,
    totalCaracteres: totalCaracteres,
    numImagens: numImagens,
    numVideos: numVideos,
    numTabelas: tables.length,
    numElementosTexto: shapes.length,
    elementos: elementos
  };
}

// ============================================================
// CÁLCULO DE TEMPO
// ============================================================

/**
 * Calcula o tempo estimado de apresentação com base nos parâmetros fornecidos.
 * @param {Object} config - Configurações da velocidade de fala e pausas
 */
function calcularTempo(config) {
  try {
    var analise = analisarApresentacao();
    if (!analise.sucesso) {
      return { sucesso: false, erro: analise.erro };
    }

    var dados = analise.dados;

    // Parâmetros padrão se não fornecidos
    var palavrasPorMinuto = config.palavrasPorMinuto || 130;
    var segundosPorImagem = config.segundosPorImagem || 15;
    var segundosPorTabela = config.segundosPorTabela || 30;
    var segundosPorVideo = config.segundosPorVideo || 60;
    var pausaEntreSlides = config.pausaEntreSlides || 5;
    var estiloApresentacao = config.estilo || 'normal'; // lento, normal, rapido

    // Ajustar velocidade por estilo
    var multiplicador = 1.0;
    if (estiloApresentacao === 'lento') multiplicador = 0.75;
    if (estiloApresentacao === 'rapido') multiplicador = 1.4;

    var wpmAjustado = palavrasPorMinuto * multiplicador;

    var slidesCalculados = dados.slides.map(function(slide) {
      // Tempo de fala baseado em palavras
      var tempoFala = (slide.totalPalavras / wpmAjustado) * 60; // em segundos

      // Tempo para imagens
      var tempoImagens = slide.numImagens * segundosPorImagem;

      // Tempo para tabelas
      var tempoTabelas = slide.numTabelas * segundosPorTabela;

      // Tempo para vídeos
      var tempoVideos = slide.numVideos * segundosPorVideo;

      // Pausa de transição
      var tempoTransicao = pausaEntreSlides;

      // Total por slide (mínimo 10 segundos por slide mesmo que vazio)
      var totalSlide = Math.max(10, tempoFala + tempoImagens + tempoTabelas + tempoVideos) + tempoTransicao;

      return {
        numero: slide.numero,
        titulo: slide.titulo,
        totalPalavras: slide.totalPalavras,
        numImagens: slide.numImagens,
        numTabelas: slide.numTabelas,
        numVideos: slide.numVideos,
        tempoFala: Math.round(tempoFala),
        tempoImagens: Math.round(tempoImagens),
        tempoTabelas: Math.round(tempoTabelas),
        tempoVideos: Math.round(tempoVideos),
        tempoTransicao: tempoTransicao,
        totalSegundos: Math.round(totalSlide),
        totalFormatado: formatarTempo(Math.round(totalSlide))
      };
    });

    // Total geral
    var totalSegundos = slidesCalculados.reduce(function(acc, s) {
      return acc + s.totalSegundos;
    }, 0);

    return {
      sucesso: true,
      titulo: dados.titulo,
      totalSlides: dados.totalSlides,
      totalSegundos: totalSegundos,
      totalFormatado: formatarTempo(totalSegundos),
      wpmUsado: Math.round(wpmAjustado),
      slides: slidesCalculados,
      config: config
    };

  } catch (e) {
    return { sucesso: false, erro: e.message };
  }
}

/**
 * Formata segundos em hh:mm:ss ou mm:ss
 */
function formatarTempo(segundos) {
  var h = Math.floor(segundos / 3600);
  var m = Math.floor((segundos % 3600) / 60);
  var s = segundos % 60;

  var str = '';
  if (h > 0) {
    str += h + 'h ';
  }
  if (m > 0 || h > 0) {
    str += m + 'min ';
  }
  str += s + 's';
  return str.trim();
}
