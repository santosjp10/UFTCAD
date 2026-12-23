# Changelog

## v8.36 — Modelos de carimbo e editor de células

- **▦ Modelos**, na barra do layout (comando `CARIMBOEDIT`): modelos ABNT padrão, Compacto, Acadêmico, Topográfico, Construção rural, Peças e máquinas e Em branco. Ao trocar de modelo, os textos dos campos em comum são mantidos.
- **Editor do carimbo:** quantidade de linhas e colunas; largura de cada coluna e altura de cada linha; inserir e excluir linhas, colunas e células; mesclar e dividir; redimensionar uma célula sozinha, por valor ou arrastando a borda; desfazer e refazer.
- **Textos:** rótulo, texto (várias linhas), altura e alinhamento de cada célula. Aviso quando o texto não cabe. Os textos continuam editáveis direto na folha, e duplo clique numa célula vazia abre o editor nela.
- **Campos automáticos:** `{escala}`, `{folha}`, `{formato}`, `{data}`, `{arquivo}` e `{unidade}`. Escala, folha e formato acompanham o layout; o que for escrito à mão no lugar é respeitado.
- **Largura** automática (178 mm ou a folha), toda a largura útil ou fixa, no canto direito ou esquerdo.
- **Meus modelos:** guardados no navegador, com exportação e importação em arquivo `.json`.
- A definição segue no desenho (salvar, desfazer, duplicar layout) e sai no PDF e no DXF como bloco e textos. O botão **Carimbo ABNT** e os desenhos antigos não mudam.
- Novos módulos `57-carimbo-modelos.js` e `58-carimbo-editor.js`. Testes: `tests/test_carimbo_modelos.py` (55). Total de **1923 testes**.

## v8.35 — Grade mais suave e ajustável; linhas do desenho nítidas

- **Linhas do desenho:** na tela, nenhuma linha tem menos de 1 px. Antes, uma linha de 0,35 mm era pintada com 0,35 px e aparecia com cerca de um terço da cor, quase igual à grade. As linhas mais grossas continuam mais grossas, e as cotas ficam mais finas que o contorno.
- **Grade:** mais suave por padrão, nos dois temas. Os eixos X e Y também foram suavizados.
- **Intensidade da grade:** controle de 0 a 100% (padrão 30%) no painel **Grade** e em **Aparência**. F7 continua ligando e desligando.
- **Linhas do desenho na tela** (Aparência): Finas (como antes), Normais ou Fortes (projetor).
- As opções ficam guardadas no navegador. Só a tela muda: DXF, PDF, SVG, PNG, a folha do layout e o ajuste de linhas sobre o mapa continuam iguais.
- Testes: `tests/test_aparencia.py` (43). Total de **1868 testes**.

## v8.34 — Aparência: letras maiores, tema claro e faixa compacta

- **Letras:** nenhum texto da interface tem menos de 11 px (antes, a faixa chegava a 7 px). Em **Aparência**, as letras podem ser Normal, Grande (120%) ou Muito grande (140%).
- **Contraste:** os textos secundários do tema escuro ficaram mais claros. Todos os textos medidos nas janelas têm contraste de 4,5:1 ou mais, nos dois temas.
- **Tema claro**, indicado para projetor: interface clara e área de desenho branca. As cores claras são escurecidas só na tela, como a cor 7 do AutoCAD; o desenho, o DXF, o SVG, o PNG e o PDF não mudam. Com o mapa base ligado e na folha do layout, as cores do desenho são as de sempre.
- **Faixa compacta** (automática em janelas com menos de 900 px de altura ou 1520 px de largura): abas na barra de título; Desenhar, Modificar, Cotar e Anotar com o nome; Arquivo, Editar, Navegar, Blocos e ABNT só com o ícone, e o nome na dica. As abas Model/Layout e a barra de status ficam na mesma linha. Em 1366 × 768, a área de desenho passa de 49% para 60% da tela.
- **Aparência:** botão ◐ na barra superior e comandos `APARENCIA` e `TEMA`. A escolha fica guardada no navegador.
- A área de desenho se ajusta sozinha quando a altura das barras muda.
- **Corrigido:** em Tipos de linha, as amostras apareciam no canto da tela, fora da janela.
- Para desenvolvimento: cores fixas do CSS viraram variáveis (`--c-…`), e os tamanhos usam `calc(…*var(--fs))`. Novo módulo `56-aparencia.js`.
- Testes: `tests/test_aparencia.py` (31). Total de **1856 testes**.

## v8.33 — Correções para uso em PC: vírgula, teclado, Aula guiada e normas

- **Círculo:** o raio digitado com vírgula (`12,5`) é lido como 12,5. Antes era lido como o ponto X=12, Y=5 e gerava outro raio, sem aviso. Para indicar um ponto da circunferência pelo teclado, use `@dx,dy`.
- **Linha e Polilinha:** `12,5` continua sendo um ponto, como no AutoCAD, mas aparece um aviso (um por comando) que mostra como digitar a distância: `12.5`.
- **Entrada dinâmica:** o campo de ângulo aceita vírgula (`22,5`).
- **F3, F7, F8 e F9** funcionam com o foco na linha de comando, e o navegador não recebe mais essas teclas.
- **Ctrl+Z e Ctrl+Y** funcionam com a linha de comando vazia. Com texto digitado, corrigem o texto. No meio da Linha ou da Polilinha, Ctrl+Z desfaz só o último trecho. Ctrl+Shift+Z também refaz.
- **Aula guiada:** os exercícios 1 a 3 ganharam o passo **Conferência final**, que aponta linhas, círculos e curvas sobrando ou repetidos. **Verificar** seleciona o objeto a corrigir. Não contam como sobra: textos, cotas, hachuras, linhas de centro, XLINE/RAY e a camada Construção.
- **Normas citadas:** NBR 8403 → 16861; 10067 → 17006; 10126 → 17068; 10582 e 10068 → 16752; 12298 → 17067. A NBR 8196 (escalas), cancelada, deu lugar à menção à ISO 5455. Só as citações mudaram; o conteúdo dos exercícios não foi revisto pelo texto das normas.
- Testes: `tests/test_v833.py` (46). Total de **1825 testes**.

## v8.32 — LAYMCH e COPYTOLAYER

- **LAYMCH** (também `MUDARCAMADA`) muda objetos de camada pela linha de comando, como no AutoCAD:
  1. selecione os objetos (ou use a pré-seleção);
  2. `Selecione um objeto na camada de destino ou [Nome]:`, onde **clicar um objeto** escolhe a camada dele e **N** pede o nome (maiúsculas e minúsculas tanto faz);
  3. a mensagem informa quantos objetos mudaram e para qual camada.
- **COPYTOLAYER** (também `COPIARCAMADA`) copia os objetos para outra camada. O original fica onde está:
  1. selecione os objetos;
  2. escolha o destino por um objeto ou pelo **[Nome]**;
  3. as cópias são criadas na camada de destino, no mesmo lugar, e ficam selecionadas;
  4. `Especifique o ponto base ou [Deslocamento/Sair] <Sair>:`. Com ponto base e segundo ponto, as cópias são deslocadas, com pré-visualização. **D** aceita um vetor, e Enter as deixa no lugar.
- Uma camada **bloqueada** pode ser escolhida como destino clicando um objeto dela, como no AutoCAD.
- Nome inexistente: o comando avisa, lista as camadas e pergunta de novo.
- Cada comando é um único passo de desfazer.
- **Botões no painel Camadas:** "⇢ Mudar" (LAYMCH) e "⧉ Copiar" (COPYTOLAYER).
- As opções `[Nome]`, `[Deslocamento/Sair]` podem ser clicadas na linha de comando. HELP (linha CONFIG) e o gravador de scripts conhecem os dois comandos.
- Testes: `tests/test_camadas_cmd.py` (28). Total de **1779 testes**, todos passando.

## v8.31 — Polígono na sequência do AutoCAD

- O comando **Polígono** (`POL`/`POLYGON` e o botão) deixou de abrir uma janela. Agora segue a mesma sequência do AutoCAD na linha de comando:
  1. `Insira o número de lados <4>:`
  2. `Especifique o centro do polígono ou [Aresta]:`
  3. `Insira uma opção [Inscrito no círculo/Circunscrito ao círculo] <I>:`
  4. `Especifique o raio do círculo:`
- **Raio pelo mouse:** define o tamanho **e a rotação**. No Inscrito, o cursor fica num vértice; no Circunscrito, no meio de um lado. A pré-visualização mostra o polígono, o círculo de referência e o raio.
- **Raio digitado:** o lado de baixo fica horizontal, como no AutoCAD. `12,5` é lido como decimal; `@` ou `<` indicam um ponto.
- **[Aresta]:** você dá o primeiro e o segundo ponto da aresta. O polígono fica à esquerda do sentido 1º → 2º ponto, com pré-visualização.
- O número de lados e a opção I/C ficam lembrados para o próximo uso. O comando termina após criar o polígono, e Enter repete.
- Valores inválidos (lados fora de 3–1024 ou não inteiros, opção diferente de I/C) mostram uma mensagem e o comando pergunta de novo.
- **Opções clicáveis:** as opções entre colchetes na linha de comando podem ser clicadas, como no AutoCAD. O recurso fica disponível para outros comandos.
- Corrigido: no Circunscrito pelo mouse, quem fica no cursor é o meio do lado, não um vértice.
- Scripts (`POLYGON`, `-POLYGON`) e a gravação de scripts usam a mesma sequência.
- Testes: `tests/test_poligono.py` (27). `test_scripts` foi atualizado. Total de **1751 testes**, todos passando.

## v8.30 — Contorno, Gradiente, Alongar e Alinhar (Lote 4)

### Contorno (`BO`/`BOUNDARY`, novo)
- Clique dentro de uma área fechada: o contorno vira uma **polilinha fechada**. Vale para áreas formadas por linhas, arcos, círculos e polilinhas que se cruzam.
- Os arcos do contorno saem como **arcos de verdade** (bulge), não como segmentos. As junções reta-arco e arco-arco ficam na interseção exata.
- Vértices colineares são fundidos.
- **Ilhas:** com `I` (Sim/Não), os contornos internos também viram polilinhas.
- Informa a **área líquida** e o **perímetro**. Útil para delimitar talhões e canteiros e para medir a área de uma região desenhada com linhas soltas.
- Cada área clicada é um passo de desfazer.

### Gradiente (`GD`/`GRADIENT`, novo)
- Preenchimento em **degradê** de duas cores. Tipos: Linear, Cilíndrico, Cilíndrico invertido, Esférico e Esférico invertido.
- Opções: ângulo e Centralizado.
- Janela com miniaturas. Depois do OK, você clica dentro das áreas como na hachura; as ilhas são respeitadas.
- Aparece na tela, no Layout, no PDF e no PNG. No SVG sai com `linearGradient`/`radialGradient`. No DXF 2000 sai como `HATCH` com gradiente nativo, na exportação e na importação.
- Girar e espelhar acompanham o ângulo.
- Nas propriedades: tipo, cores, ângulo, centralizado e área.

### Alongar (`LEN`/`LENGTHEN`, novo)
- Funciona em linhas, arcos e polilinhas abertas, na ponta mais próxima do clique.
- Um clique sem opção **mede** o objeto: comprimento e, no arco, o ângulo incluído.
- Modos:
  - **DElta:** soma ou tira um comprimento (`[Ângulo]` no arco);
  - **Percentual:** 150 = +50%;
  - **Total:** novo comprimento total (`[Ângulo]` no arco);
  - **DInâmico:** a ponta segue o cursor.
- Na polilinha, altera só o trecho da ponta, seja reto ou em arco.
- `U` desfaz dentro do comando. Se o resultado ficar nulo, negativo ou fechar um círculo, o comando recusa e nada é alterado.

### Alinhar (`AL`/`ALIGN`, novo)
- Pares de pontos origem → destino.
- **1 par:** move.
- **2 pares:** move e gira. O comando pergunta se deve **escalar** para que a distância de origem vire a de destino.
- O 3º par (3D) é ignorado.
- Pré-visualização do resultado durante os cliques.

### Botões com seta ▾
- **Hachura ▾:** Hachura, Gradiente e Contorno.
- **Mover ▾:** Mover e Alinhar.
- **Esticar ▾:** Esticar e Alongar.

### Outros
- HELP cita `GD`, `BO`, `LEN` e `AL`. O gravador de scripts conhece BOUNDARY, LENGTHEN e ALIGN.
- Testes: `tests/test_contorno_alongar.py` (64). Total de **1724 testes**, todos passando.

## v8.29 — Cotas e menus agrupados (Lote 3)

### Cotas ▾ (como no AutoCAD e no ZWCAD)
- O botão **Linear** virou **Cotas ▾**: Linear, Alinhada, Angular, Comprimento de arco, Raio, Diâmetro e Coordenada.
- O clique no botão repete o último tipo. O rótulo, o ícone, a dica e o comando do botão acompanham a escolha.
- **Cota em série** e **Cota de base** continuam como botões próprios.
- **Comprimento de arco** (`DAR`/`DIMARC`, nova):
  - clique um arco, ou um trecho em arco de uma polilinha, e a posição da linha de cota;
  - mede r·θ ao longo do arco;
  - o símbolo ⌒ é desenhado sobre o número, sem depender da fonte (tela, PDF, PNG e DXF);
  - acompanha o arco ao mover, girar, espelhar e escalar;
  - DXF 2000: cota angular com texto fixo `⌒valor`. DXF R12: linhas, arcos e texto.
- **Coordenada** (`DOR`/`DIMORDINATE`, nova entidade `dimo`):
  - clique o ponto do elemento e o fim da linha de chamada;
  - chamada vertical mostra o **X** e chamada horizontal mostra o **Y**. `X`/`Y` fixam o eixo;
  - **Origem** escolhe o ponto de referência (Enter volta a 0,0). Útil para cotar por coordenadas a partir de um marco;
  - a linha de chamada faz uma dobra quando o fim não está alinhado com o ponto;
  - texto alinhado à chamada, ou horizontal, conforme o estilo de cota;
  - mover, girar (90° troca o eixo), espelhar, escalar, grips, STRETCH, propriedades, salvar e abrir;
  - DXF 2000: `DIMENSION` de coordenada nativa (tipo 6; X com a marca 64).

### Outros botões com seta ▾
- **Trim ▾:** Trim (aparar) e Extend (estender).
- **Fillet ▾:** Fillet (concordância) e Chamfer (chanfro).
- **Texto M ▾:** Texto múltiplo e Texto de uma linha.
- **Array ▾:** Retangular, Polar e Caminho. Abre a janela do Array já com o tipo marcado (selecione os objetos antes).
- **Zoom ▾:** Extensão, Janela, Anterior, Tudo, Objeto, Centro e Escala. Novos atalhos `ZC` (Centro) e `ZS` (Escala).
- Os botões absorvidos (Alinhada, Raio, Diâmetro, Angular, Extend, Chamfer, Texto, Zoom janela e Zoom anterior) ficam ocultos. A faixa de opções ganha espaço e continua com no máximo duas linhas.

### Outros
- HELP cita `DAR`, `DOR`, `ZC` e `ZS`. O gravador de scripts conhece DIMARC e DIMORDINATE.
- Testes: `tests/test_cotas_menus.py` (80). `test_zoom` usa o menu do Zoom. Total de **1660 testes**, todos passando.

## v8.28 — Retângulo e Linhas de construção (Lote 2)

### Retângulo ▾ (como no AutoCAD e no ZWCAD)
- **2 Cantos:** o comando `REC` de sempre.
- **Dimensões:** 1º canto, comprimento e largura. Um clique escolhe o lado (quadrante) para onde o retângulo vai.
- **Área:** 1º canto, área e o comprimento ou a largura. A outra medida é calculada.
- **Rotacionado:** 1º canto, ângulo (digitado ou clicado) e canto oposto. O resultado é uma polilinha fechada.
- **Cantos chanfrados:** duas distâncias (Enter repete a primeira). Os cantos são cortados como no CHAMFER.
- **Cantos arredondados:** raio de concordância. Os cantos viram arcos (polilinha com bulge). Se o raio não couber, o app avisa e espera outro canto.
- As opções combinam dentro do comando. Exemplo: concordância + `R` (rotação), ou `A`/`D` depois do 1º canto.
- **`REC` digitado:**
  - antes do 1º retângulo: `CH` (chanfro) e `CO` (concordância);
  - depois do 1º canto: `A` (área), `D` (dimensões) e `R` (rotação);
  - como o REC clássico repete, depois de um retângulo pronto `C`, `CO` etc. voltam a ser os comandos CIRCLE, COPY…
- Retângulo simples continua sendo entidade retângulo. Girado ou com cantos tratados, vira polilinha fechada.

### Linha ▾
- **Linha:** o comando `L` de sempre.
- **Linha de construção** (`XLINE`/`XL`, nova): linha infinita por um ponto e pontos de passagem, várias por execução. Opções:
  - **Hor** e **Ver**;
  - **Ângulo**, com [Referência] a uma linha existente;
  - **Bissetriz**: vértice e um ponto em cada lado;
  - **Paralela**: distância, ou [Através] de um ponto.
- **Semirreta** (`RAY`, nova): infinita para um lado só.
- No menu, cada modo da linha de construção tem seu próprio item.
- **Entidades infinitas no app inteiro:**
  - desenhadas recortadas na tela;
  - selecionáveis em toda a extensão;
  - OSNAP: base como ponto médio (linha de construção) ou extremidade (semirreta), e interseções;
  - servem de limite no TRIM. Aparadas, viram semirretas ou linha, como no AutoCAD;
  - aceitam OFFSET, mover, girar, espelhar, escalar, grips e propriedades;
  - o ZOOM Extensão as ignora;
  - DXF 2000: `XLINE` e `RAY` nativos, na exportação e na importação. DXF R12, PDF e PNG: segmentos na extensão do desenho.
- Um único Ctrl+Z desfaz todas as linhas de construção de uma execução.

### Regra da vírgula
- Nos passos que pedem um **ângulo** (rotação do retângulo), "a,b" é ponto, como no ARC desde a v8.17.
- Nos que pedem **distância**, "12,5" é número decimal.

### Outros
- Testes: `tests/test_retangulo_linhas.py` (59). O teste de dicas reconhece o Retângulo como botão com seta. Total de **1580 testes**, todos passando.

## v8.27 — Elipse e Ponto com métodos (Lote 1)

### Elipse ▾ (como no AutoCAD e no ZWCAD)
- **Centro:** o comando `EL` de sempre.
- **Eixo, Fim:** as duas pontas de um eixo e a distância até o outro eixo.
- **Arco elíptico (novo):** a elipse pelas pontas de um eixo, ou por [Centro]. Depois, o ângulo inicial e o final, ou o ângulo [Incluído]. Os ângulos contam a partir da primeira ponta do eixo.
- **Isocírculo (novo):** círculo em perspectiva isométrica. Basta clicar o centro e o raio, ou dar o [Diâmetro]. [Plano] alterna Superior, Esquerdo e Direito. O resultado tem semieixos r·√1,5 e r·√0,5, eixo maior a 0°, 120° ou 60°, e passa pelos pontos a r sobre os eixos isométricos.
- `EL` digitado aceita `A` (arco), `E` (eixo, fim) e `I` (isocírculo). `ISOCIRCULO` também funciona direto.

### Arco elíptico em todo o aplicativo
- A elipse ganha parâmetros de início e fim (`sp`, `ep`), o mesmo modelo do DXF.
- **Funciona com o arco elíptico:**
  - desenho na tela, clique e seleção;
  - OSNAP, com as pontas e só os quadrantes dentro do arco;
  - espelhar, girar e escalar;
  - PDF, PNG, SVG e DXF R12, onde vira linha aberta;
  - DXF 2000, com `ELLIPSE` e os parâmetros 41/42, inclusive quando o eixo menor é maior e o app converte;
  - importação DXF, que traz o arco elíptico como elipse, e não mais como polilinha;
  - GeoJSON e KML;
  - miniaturas de blocos;
  - painel Propriedades, que mostra comprimento e parâmetros.

### Ponto ▾
- **Múltiplos pontos:** o comando `PO` de sempre.
- **Dividir** (`DIVIDE`/`DIV`, novo): divide um objeto em N partes iguais e marca pontos ou insere um [Bloco], alinhado ou não. Objetos fechados recebem N marcas a partir do início; abertos, N−1.
- **Medir** (`MEASURE`/`ME`, novo): marca a cada intervalo a partir da ponta clicada, como estacas a cada 20 m. O intervalo pode ser digitado ou clicado por dois pontos. A opção [Bloco] também vale.
- **Objetos aceitos:** linhas, arcos, círculos, elipses e arcos elípticos, polilinhas (inclusive com arcos), retângulos e splines.
- Os pontos e blocos colocados se desfazem com um único Ctrl+Z.
- Pré-visualização das marcas enquanto se digita o valor.
- **Trava:** um intervalo que geraria mais de 500 marcas é recusado, com aviso. Por exemplo, "0,10" digitado numa linha de 100 vale 0,1.

### Organização
- Peça genérica de botão com seta e menu, que os próximos comandos vão usar. Abrir qualquer menu fecha os demais (Arco, Círculo, Elipse, Ponto).
- O teste de dicas localiza pelo id os botões com seta, que não têm `onclick`.
- Testes: `tests/test_elipse_ponto.py` (49). Total de **1521 testes**, todos passando.

## v8.26 — Métodos de construção do Círculo

### Botão Círculo com seta ▾ (como no AutoCAD e no ZWCAD)
- **Os 6 métodos de construção**, com ícone e dica em cada item:
  - **Centro, Raio:** o comando clássico `C`, inalterado;
  - **Centro, Diâmetro:** digite o diâmetro (12,5 e 12.5 valem) ou clique a distância;
  - **2 Pontos:** as pontas de um diâmetro;
  - **3 Pontos:** círculo que passa pelos três pontos. Se estiverem alinhados, o app avisa e não cria;
  - **Tangente, Tangente, Raio (TTR):** clique dois objetos perto de onde o círculo deve tocá-los e digite o raio (Enter repete o último). Também aceita clicar dois pontos para medir o raio. Se o raio for impossível, o app avisa e pede outro;
  - **Tangente, Tangente, Tangente (TTT):** clique três objetos. Resolve o problema de Apolônio para retas, círculos e arcos.
- **Tangência (TTR e TTT):** aceita linhas, tratadas como retas, como no AutoCAD; círculos; arcos, tratados como círculos; e lados de polilinhas e retângulos. Entre as soluções possíveis, vale a de pontos de tangência mais próximos dos cliques. Exemplos: o círculo inscrito ou um exinscrito de um triângulo, conforme onde se clica. Entre duas retas paralelas, a posição sai dos cliques.
- **O botão** repete o último método, lembrado entre sessões. O menu marca o atual com ✓. Ele abre também com o botão direito e responde ao teclado (↑/↓, Enter, Esc). Abrir o menu do Círculo fecha o do Arco e vice-versa.
- **`C` digitado** aceita as opções do AutoCAD: `3P`, `2P` e `TTR` (ou `T`) no lugar do centro; depois do centro, `D` passa ao diâmetro.

### Correção
- O clique sobre o **lado de fechamento** de uma polilinha fechada de segmentos retos passa a ser reconhecido, na seleção e nos comandos que pedem um objeto.

### Outros
- Testes: `tests/test_circulo_menu.py` (38). Total de **1472 testes**, todos passando.

## v8.25 — Menu de métodos do Arco

### Botão Arco com seta ▾ (como no AutoCAD e no ZWCAD)
- **Abrir o menu:** a seta do botão Arco (ou o botão direito sobre ele) abre os **11 métodos de construção**, em grupos:
  - 3 Pontos;
  - Início, Centro, Fim · Início, Centro, Ângulo · Início, Centro, Comprimento;
  - Início, Fim, Ângulo · Início, Fim, Direção · Início, Fim, Raio;
  - Centro, Início, Fim · Centro, Início, Ângulo · Centro, Início, Comprimento;
  - Continuar (tangente à última linha ou arco).
- **Cada item** tem um ícone com os dados de entrada marcados (pontos, centro, ângulo, corda, direção, raio) e uma dica do que clicar.
- **Escolher um método** inicia o ARC já no caminho certo, sem digitar opções. O prompt mostra o método, por exemplo "ARC (Centro, Início, Ângulo)", e o log explica a sequência.
- **O botão** passa a repetir o último método usado, como no AutoCAD. Ícone e dica do botão mudam conforme o método. O último método fica guardado entre sessões, e o menu o marca com ✓.
- **Teclado:** ↑/↓ e Enter navegam pelo menu, Esc fecha. Clicar fora também fecha. Em telas de toque, os itens são maiores.
- **ARC (ou A) digitado** continua como antes: 3 pontos com as opções [Centro/Fim/Ângulo/comprimento da Corda/Direção/Raio].
- Valores negativos seguem a convenção do AutoCAD: ângulo negativo = sentido horário; raio ou corda negativos = arco maior.

### Outros
- O teste da altura da faixa de opções (`test_botoes`) espera a faixa se acomodar antes de medir. Isso elimina a falha intermitente vista no GitHub na v8.24.
- Testes: `tests/test_arco_menu.py` (33). Total de **1434 testes**, todos passando.

## v8.24 — Ícone novo aparece também em quem já tinha o app

- **Problema:** depois da v8.23, o app reinstalado ainda mostrava o ícone antigo. Os ícones novos tinham o mesmo nome de arquivo dos antigos, e o navegador reaproveitava a cópia guardada. O GitHub Pages manda guardar cada arquivo por 10 minutos, e o Chrome tem um cache próprio de ícones de apps instalados.
- **Endereços versionados:** o manifesto, os ícones do manifesto, o favicon e o ícone da Apple passam a ser pedidos com `?v=8.24`. Cada nova versão gera um endereço novo, que o navegador não tem como confundir com o antigo.
- **Service worker:**
  - revalida cada arquivo no servidor (`cache: 'no-cache'`) em vez de aceitar a cópia de 10 minutos do navegador;
  - baixa o pacote offline ignorando o cache HTTP (`cache: 'reload'`);
  - sem internet, encontra os ícones mesmo com o `?v=` no endereço.
- Conferido com o app servido por HTTP: o service worker fica ativo, o manifesto aponta para os ícones versionados e, offline, os ícones, o favicon e o manifesto continuam respondendo (200).
- Testes: `tests/test_icone.py` agora tem 20 testes. Total de **1401 testes**, todos passando.

## v8.23 — Novo ícone: "Talhão georreferenciado"

- **O novo ícone** é um talhão desenhado como polígono, com os vértices marcados em laranja, as cruzetas da quadrícula UTM e um broto no centro. Ele reúne as três frentes do EduCAD:
  - desenho técnico assistido por computador;
  - topografia e georreferenciamento;
  - Agronomia.
- Ele substitui o ícone anterior, uma peça mecânica genérica. Foi escolhido entre três alternativas por continuar reconhecível a 16 px.
- **Arquivos** em `icons/`:
  - `icon.svg` (vetorial);
  - `icon-192.png` e `icon-512.png`, com cantos transparentes;
  - `icon-maskable.svg` e `icon-maskable-512.png`: fundo cheio e conteúdo na área segura, para Android;
  - `apple-touch-icon.png`, 180 px, para iPhone e iPad;
  - `favicon.svg` e `favicon-32.png`: versão simplificada, sem cruzetas e com traço mais grosso, para a aba do navegador.
- **Onde aparece:**
  - na aba do navegador (favicon SVG e PNG 32);
  - no atalho de instalação;
  - ao lado do nome "EduCAD 2D" no topo da tela;
  - na tela de abertura;
  - na janela "Sobre".
- Os ícones novos entram no cache offline do aplicativo instalado.
- Testes: `tests/test_icone.py` (18). Total de **1399 testes**, todos passando.

## v8.22 — TRIM em círculos e arcos com interseções reais

### Diagnóstico
- Círculos e arcos **já eram entidades geométricas verdadeiras**: `circ` guarda centro e raio; `arc` guarda centro, raio e ângulos inicial e final. Não são polilinhas segmentadas.
- O problema estava no cálculo das interseções usado pelo TRIM e pelo EXTEND:
  - com o círculo ou arco como objeto a aparar e uma reta como limite, a reta era tratada como **infinita**. Surgiam cortes falsos nos prolongamentos das linhas, e o trecho desejado saía em vários pedaços;
  - polilinhas (inclusive retângulos), elipses e splines eram **ignoradas** como limite de círculos e arcos;
  - um arco com **um único corte** não podia ser aparado entre a ponta e o corte. No modo Rápido, o arco inteiro era apagado.

### Correção (comportamento do AutoCAD/ZWCAD)
- O objeto de corte vale só onde existe. Só o objeto que está sendo aparado ou estendido é prolongado.
- Limites aceitos para círculos e arcos: retas, arcos, círculos, polilinhas abertas e fechadas (com arcos de bulge), retângulos, elipses e splines.
- Arcos são aparados entre cortes consecutivos ou entre a ponta e o corte. Basta um corte.
- Um clique remove o trecho inteiro entre os limites, com pré-visualização e um único Ctrl+Z.
- O OSNAP de interseção passa a considerar o lado de fechamento das polilinhas fechadas.

### Outros
- Testes: `tests/test_trim_circulo.py` (19). Inclui a cena relatada: arco com retângulo-polilinha, retângulo interno e linha central. Total de **1381 testes**, todos passando.

## v8.21 — Licença GPLv3, marcas de autoria e verificação de integridade

### Licença
- O EduCAD 2D passa da Licença MIT para a **GNU GPL versão 3 ou posterior** (GPL-3.0-or-later). O arquivo `LICENSE` traz o texto integral da GPLv3.
- **Termos adicionais da seção 7 da GPLv3**, em `AUTORIA.md`:
  - **alínea b:** preservar os créditos ao autor original nos arquivos-fonte, no `AUTORIA.md` e na janela "Sobre";
  - **alínea c:** proibir a deturpação da origem; versões modificadas devem se identificar como diferentes da original;
  - **alínea e:** não autorizar o uso do nome "EduCAD 2D", do autor ou da UFT para divulgar versões modificadas.
- As versões até a 8.20 continuam regidas pela Licença MIT.

### Janela "Sobre" (comandos `SOBRE`, `CREDITOS`, `AUTORIA`, `LICENCA`)
- **Novos quadros:**
  - Autoria, com instituição, repositório e site oficiais;
  - Licença GPLv3 explicada em português, com o aviso de ausência de garantia;
  - Termos adicionais;
  - Como citar (ABNT).
- **Uso e distribuição** compatível com a GPL. A linha "não deve ser comercializado" saiu: a GPL permite redistribuição, mas exige código aberto, mesma licença e créditos.
- **Impressão digital do build:** o `build.py` grava no app o SHA-256 do código. A janela "Sobre" recalcula o hash do código em execução e mostra "✔ Código idêntico ao build publicado" ou "⚠ O código em execução foi modificado".

### Marcas de autoria
- **Fontes:** aviso de copyright e licença no início de cada módulo (`src/js/*.js`) e do CSS.
- **Página:** comentário no topo; metas `author`, `copyright`, `description` e `generator`; `link rel=license`; dados estruturados schema.org `SoftwareApplication`.
- **Interface:** barra de status (© J. P. Santos (UFT) · GPLv3), mensagem inicial e assinatura no console do navegador.
- **Arquivos exportados:**
  - **PDF:** Author, Subject (crédito, licença, build) e Keywords;
  - **DXF** (2000 e R12): comentários `999` no início. Conferido com ezdxf (auditoria sem erros), dxf-parser e dxf;
  - **SVG** e **KML:** comentário de autoria;
  - **PNG:** campos `tEXt` Software, Author, Copyright e Comment, com CRC válido;
  - **GeoJSON** e **.json** do desenho: objeto `generator`/`gerador`;
  - **RTF** do memorial: propriedades do documento;
  - CSV e TXT não são alterados.

### Outros
- Testes: `tests/test_autoria.py` (33). Total de **1362 testes**, todos passando.

## v8.20 — Memorial descritivo do perímetro

### Comando `MEMORIAL` (aba Educacional → Topografia → Memorial, ou botão **📝 Memorial** na janela PLANTA)
- Gera o memorial descritivo com os mesmos vértices, sistema e cálculos da planta topográfica.
  - Funciona com a tabela colada na janela PLANTA ou com a planta já gravada no desenho.
- **Texto no modelo usual de georreferenciamento:**
  - identificação: imóvel, proprietário, município/UF, matrícula/cartório e finalidade;
  - área (m² e ha), perímetro e sistema (UTM, fuso, MC, SIRGAS 2000);
  - descrição vértice a vértice: "Inicia-se a descrição deste perímetro no vértice P1, de coordenadas N … m e E … m; deste, segue confrontando com …, com azimute de …°…'…" e distância de … m, até o vértice P30 …", até "ponto inicial da descrição deste perímetro";
  - fecho com o Sistema Geodésico Brasileiro, o plano de cálculo (UTM), o método GNSS e a precisão média;
  - local, data e assinatura com o registro profissional.
- **Opções:**
  - sentido **horário** (padrão) ou o do levantamento;
  - vértice inicial à escolha;
  - altitudes no texto (quando a tabela tem altitude);
  - **confrontante por lado**. Lados seguidos com o mesmo confrontante são agrupados ("segue confrontando com o mesmo confrontante").
- O texto pode ser ajustado na janela antes de sair.
- **Saída:**
  - 📋 copiar;
  - **Word (.rtf)**, que abre no Word e no LibreOffice: Arial 11, título em negrito, parágrafos justificados;
  - **.txt** (UTF-8);
  - **folhas A4 no layout**, numeradas, que entram no PDF da janela PLANTA.
- Os alertas da planta (vértice duplicado, lados cruzados, precisão) aparecem no topo da janela.
- Os campos, os confrontantes e as folhas do memorial ficam gravados no desenho. Gerar a planta de novo não apaga o memorial.

### Outros
- Testes: `tests/test_memorial.py` (35). Total de **1329 testes**, todos passando.

## v8.19 — Planta topográfica automática no layout (levantamento GNSS)

### Comando `PLANTA` (aba Educacional → Topografia → Planta)
- **Entrada:** tabela de vértices colada do Excel ou CSV, na ordem do levantamento, ou uma polilinha do desenho (a selecionada ou a maior fechada).
  - Colunas: ID, E/N **ou** latitude/longitude (decimal ou GMS), altitude, código e precisão horizontal. As três últimas são opcionais. O cabeçalho é reconhecido; sem cabeçalho, as colunas são deduzidas.
  - Metadados: método (RTK, PPP, estático), equipamento, data, responsável e precisão limite.
  - Opcionais: escala, folha, orientação e os campos do carimbo.
- **Sistema:** UTM / SIRGAS 2000.
  - Latitude/longitude: fuso e hemisfério pela longitude e latitude médias. Pontos em dois fusos → fuso do centroide e nota.
  - E/N: o fuso do desenho ou o informado na janela.
- **Escala e folha automáticas** (série 1:250 a 1:25.000; A4 a A0, retrato ou paisagem, NBR 10068), sempre em **escala exata**:
  - folha fixa → maior escala que cabe;
  - escala fixa → menor folha que cabe;
  - nada fixo → menor folha com escala ≥ 1:5.000 em que o quadro de coordenadas também cabe;
  - nada cabe → várias folhas + folha de **articulação**.
  - A área útil desconta margens, carimbo, quadro e notas, e a extensão recebe 10 % de folga.
- **Desenho no papel (mm):**
  - moldura com a **quadrícula UTM**: intervalo de 10 a 5.000 m que resulte em 30 a 60 mm no papel, cruzetas internas e coordenadas nas quatro bordas;
  - polígono com preenchimento claro e limite contínuo; vértices com círculo de 1,5 mm;
  - **rótulos fora do polígono, sem sobreposição**, com chamada quando ficam afastados. Se a planta estiver densa, só os vértices notáveis recebem rótulo e uma nota remete ao quadro;
  - cotas dos lados com 15 mm ou mais no papel;
  - seta **NQ** no canto livre; escala gráfica (cerca de 1/5 da largura, valores redondos) e escala numérica.
- **Quadro** de coordenadas, distâncias e azimutes: Vértice, E, N, (altitude), Lado, Dist. (m) e Azimute em GMS, com vírgula decimal (coordenadas com 3 casas, distâncias com 2). Se não couber, continua em folha anexa e a planta avisa.
- **Totais:** área em m² e ha, perímetro e nº de vértices. Para áreas de 10 ha ou mais, também a área no plano topográfico local (NBR 14166).
- **Convenções, notas e carimbo:**
  - notas com sistema, fuso, MC, datum, unidade, referência dos azimutes, método, equipamento, data e precisão média;
  - carimbo **NBR 10582** no canto inferior direito: Instituição, Curso/Projeto, Disciplina, Título, Responsáveis, Unidade, Data, Escala, Formato, Sistema/Datum e Folha (nº/total).
- **Alertas** (na janela, no log e nas notas):
  - vértices a menos de 1 m, ex.: "P30–P1 = 0,90 m: verificar possível vértice duplicado";
  - precisão pior que o limite;
  - lados que se cruzam;
  - polígono não fechado;
  - mais de 30 folhas.
- **Saída:** botões **📄 PDF** (vetorial, todas as folhas da planta) e **🖼 PNG 200 dpi** (um arquivo por folha). A janela mostra o relatório com a escala, a folha, o intervalo da quadrícula e os alertas.

### Integração com o desenho
- A planta usa uma viewport em escala exata e **travada**. As camadas de pontos e textos do Model (`Pontos`, `TOP-PONTOS`, `TOP-TEXTO`…) ficam congeladas nessa viewport.
- O Model recebe:
  - o preenchimento (camada `PLANTA-AREA`);
  - quando a origem é a tabela, o limite (camada `PLANTA-LIMITE`).
- Os textos do carimbo podem ser editados no papel. Ao reabrir a janela, eles voltam para os campos.
- **Gerar de novo** substitui a planta anterior. Os layouts da planta e os dados da janela ficam gravados no desenho.
- Teste com a planta de referência (30 vértices): **1:2.500, A3 paisagem, quadrícula de 100 m**, área 57.650,42 m², perímetro 1.290,07 m e o alerta P30–P1 = 0,90 m. Esses dados estão no menu **Exemplos** da janela.

### Outros
- Testes: `tests/test_planta.py` (51). Total de **1294 testes**, todos passando.

## v8.18 — Linhas visíveis sobre o mapa e cursor sem saltos

### Linhas legíveis sobre a imagem de satélite
- **Causa:** no Model, a espessura da linha ia para a tela em pixels. Uma linha de 0,50 mm virava meio pixel: visível no fundo escuro do CAD, mas quase invisível sobre a imagem. Por isso aumentar a espessura mal mudava algo.
- **Correção:** com o mapa base visível, o EduCAD aplica três reforços.
  - **Espessura mínima na tela:** 2 px por padrão. As linhas mais grossas continuam proporcionalmente mais grossas (1,0 mm = 4 px).
  - **Contorno de contraste** em linhas e textos: escuro sob cores claras, claro sob cores escuras.
  - **Linhas de construção** (o elástico do comando, guias, pré-visualizações e cursor) com no mínimo 1,6 px e contorno.
- **No painel Mapa:**
  - **Contorno nas linhas** (liga ou desliga);
  - **Espessura na tela**: real, 1, 2, 3 ou 4 px.
- **Onde vale:** só na tela e no PNG georreferenciado. A folha, o PDF e o DXF não mudam.

### Cursor sem saltos sobre o mapa
- **Causa:** o SNAP de grade (F9) continuava ligado com o mapa. No modelo topográfico o passo é de 1 m, e a grade fica escondida sob a imagem. Com zoom alto, o cursor saltava para o nó mais próximo, longe de onde o mouse apontava.
- **Correção:** enquanto o mapa está visível, o **SNAP de grade fica suspenso**. O OSNAP (extremidade, ponto médio, interseção…), o ORTHO e o POLAR continuam funcionando.
  - A opção **Suspender o SNAP de grade**, no painel Mapa, permite manter o salto se o usuário quiser.
  - Sem o mapa, o SNAP volta a funcionar normalmente. O botão F9 não é alterado.
- As três opções ficam gravadas no desenho.

### Outros
- Testes: `tests/test_mapa3.py` (20). Total de **1243 testes**, todos passando.

## v8.17 — Comando Arco como no AutoCAD; modo Didático desligado ao abrir

### Arco (`A`, `ARC`)
- A sequência e as opções agora são as do AutoCAD, em português ou em inglês:

| Primeira pergunta | Depois | Combinação |
| --- | --- | --- |
| ponto inicial | segundo ponto → ponto final | 3 pontos (início, passagem, fim) |
| ponto inicial | **Centro** → centro → ponto final, **Ângulo** ou comprimento da **Corda** | Início-Centro-Fim / Ângulo / Corda |
| ponto inicial | **Fim** → ponto final → centro, **Ângulo**, **Direção** ou **Raio** | Início-Fim-Centro / Ângulo / Direção / Raio |
| **Centro** | centro → ponto inicial → ponto final, **Ângulo** ou **Corda** | Centro-Início-Fim / Ângulo / Corda |
| **Enter** | ponto final | Continua tangente à última linha ou ao último arco |

- **Atalhos das opções:**
  - Centro: `C`/`CE`;
  - Fim: `F`/`E`/`EN`;
  - Ângulo: `A`;
  - Corda: `L`/`C`;
  - Direção: `D`;
  - Raio: `R`.
- **Convenções do AutoCAD:**
  - o arco é traçado no sentido anti-horário a partir do ponto inicial;
  - ângulo incluído negativo traça no sentido horário;
  - corda ou raio negativos geram o arco maior.
- **Entrada de valores:**
  - ângulos em graus decimais ou em graus, minutos e segundos (`45d30'`);
  - a direção da tangente pode ser um ângulo ou um ponto.
- **Pré-visualização** do arco em todas as etapas, com o raio junto ao cursor.
- **Ao terminar,** a linha de comando informa o raio, o ângulo e o comprimento do arco.
- **Erros explicados**, como pontos alinhados, raio menor que a metade da corda ou corda maior que o diâmetro. O comando continua esperando um valor válido.
- **Mudança de ordem:** antes, o arco de 3 pontos pedia início, **fim** e passagem. Agora segue o AutoCAD: início, **segundo ponto (passagem)** e fim.
- O arco também funciona em scripts (`.scr`) e sai normalmente no DXF.

### Modo Didático
- O EduCAD agora **abre com o modo Didático desligado**, sem rótulos de medidas sobre os objetos.
- O botão **Didático** (aba Educacional) liga e desliga o modo e fica aceso quando ele está ativo. O mesmo vale para **Coords** e **Ângulos**.

### Outros
- Testes: `tests/test_arco.py` (41). Total de **1223 testes**, todos passando.

## v8.16 — Mais detalhe nas imagens e serviços de terceiros

### Zoom profundo na Esri
- A Esri World Imagery passa a ir até o **nível 22** (antes, 19).
  - O EduCAD consulta o **mapa de disponibilidade** da Esri (`tilemap`) e usa, em cada lugar, o nível mais detalhado que realmente existe ali.
  - Onde um nível não existe, usa o anterior ampliado, sem as telas "Map data not yet available".
  - Sem acesso ao mapa de disponibilidade, mantém o comportamento da v8.15 (até o nível 19).
- **Nova fonte: Esri World Imagery (Clarity).** É o arquivo de imagens nítidas e ortogonais da Esri, nem sempre as mais recentes. É útil quando a imagem atual tem nuvens ou foi tomada muito inclinada.

### Data, resolução e precisão da imagem
- O painel Mapa mostra a imagem do centro da vista, por exemplo: `Imagem no centro: Maxar Vivid · 14/05/2023 · resolução 0,5 m · precisão de posição ±5 m`.
- Os dados vêm dos metadados da Esri: da versão Wayback mais recente para a World Imagery e do serviço próprio para a Clarity.
- O valor didático: mostra ao aluno que **mais zoom não é mais precisão**.

### Serviços de terceiros (como no QuickMapServices do QGIS)
- **Google — Satélite**, **Google — Híbrido** e **Google — Terreno**, acessados diretamente, como no plugin QuickMapServices.
- Ficam numa seção própria do painel, com o aviso permanente: **respeitar os direitos autorais e os termos de uso de cada provedor é responsabilidade do usuário**.
- **Na primeira escolha**, uma janela explica:
  - os termos do Google não autorizam esse acesso fora do Google Maps Platform nem o uso do conteúdo para criar dados de mapeamento;
  - o acesso pode ser bloqueado;
  - mais zoom não é mais precisão.
  - O usuário marca **"Li o aviso e assumo a responsabilidade"** para liberar. O aceite fica guardado no navegador.
- **Enquanto em uso:**
  - a atribuição "© Google — serviço de terceiro usado por conta e responsabilidade do usuário" fica na tela;
  - o painel mantém o aviso em destaque;
  - o **PNG exportado não grava** esse fundo.
- Um desenho salvo com fonte de terceiro, aberto num navegador sem o aceite, não carrega essa fonte até o aceite.
- As fontes licenciadas (Esri, Sentinel-2, OpenStreetMap…) continuam sendo o padrão.

### Outros
- Testes: `tests/test_mapa2.py` (28), com servidores simulados de ladrilhos, disponibilidade, metadados e Google. Total de **1182 testes**, todos passando.

## v8.15 — Mapa base e georreferenciamento

### Arquitetura
- **Não é um programa à parte.** O desenho ganha um **sistema de referência (SRC)** e o Model passa a trabalhar em coordenadas reais E/N (UTM).
- O **mapa base** é pintado no fundo do Model, por baixo dos objetos, na mesma camada de tela da grade:
  - todas as ferramentas do EduCAD desenham sobre a imagem;
  - o que se desenha já é CAD editável, em coordenadas UTM;
  - desligado, o mapa não pesa em nada.
- Os ladrilhos da web (Web Mercator) são **reprojetados para UTM na hora**, por quadros afins subdivididos nos zooms baixos (convergência meridiana correta).
  - Há um cache em memória e cada ladrilho usa o "pai" já carregado enquanto o seu chega.
  - Nada é baixado em lote.

### Sistema de referência
- **SIRGAS 2000 / UTM:**
  - zonas 18S–25S: EPSG 31978–31985;
  - zonas do norte, até 22N: EPSG 31976.
- **WGS 84 / UTM:** qualquer zona.
- **Origem local:** E0/N0, para desenhos com coordenadas reduzidas.
- Os desenhos em mm ou cm são convertidos automaticamente.
- **Projeção** pela série de Krüger: conferida com o PROJ (pyproj), com diferença menor que 1 µm.
- **Ir para:**
  - aceita latitude/longitude decimal (`-11.7286, -49.0681`), em GMS (`11°43'43"S 49°04'05"W`) ou E N em UTM;
  - define o SRC sozinho (SIRGAS 2000 no Brasil, WGS 84 fora) e ajusta o desenho vazio para metros.
- **Minha localização:** usa o GPS do tablet ou celular.
- **Coordenadas do cursor:** E/N e latitude/longitude em GMS, abaixo de X/Y.

### Mapas base
- **Satélite — Esri World Imagery:** imagens de até cerca de 30 cm. A Esri **permite traçar feições** sobre ela em uso não comercial, com atribuição.
- **Satélite — Sentinel-2 sem nuvens 2024 (EOX):** 10 m, bom para áreas rurais grandes.
- **Ruas:** OpenStreetMap.
- **Topográficos:** OpenTopoMap (curvas SRTM) e Esri World Topo.
- **Vias e rótulos** sobre a imagem.
- **Fontes do usuário:**
  - **XYZ**, por exemplo um ortomosaico de drone;
  - **WMS**: INDE, IBGE, órgãos estaduais, GeoServer. O pedido é feito em EPSG:3857, por ladrilho.
- Opacidade, tons de cinza e **atribuição** sempre visível, como exigem as licenças.
- **Google Maps/Earth não foi incluído:**
  - os termos do Google não permitem usar o conteúdo para criar ou ampliar dados de mapeamento;
  - a API de ladrilhos exige chave paga e proíbe extrair dados;
  - para ver o desenho sobre as imagens do Google, use a exportação **KML** e abra no Google Earth.

### Exportar e importar
- **GeoJSON** (RFC 7946, lon/lat):
  - linhas, polilinhas, polígonos (com furos de hachura), círculos, elipses, pontos, blocos e textos;
  - propriedades: camada, cor, tipo, **área (m² e ha)**, perímetro e comprimento.
  - Exporta a seleção ou, sem seleção, o Model inteiro. Cotas não vão.
- **KML** para o Google Earth, com a cor de cada camada.
- **PNG georreferenciado + world file (.pgw):** abre no QGIS já posicionado (defina o SRC pelo EPSG mostrado).
- **Importar GeoJSON e KML** (limites do CAR/SIGEF, talhões, pontos de GPS):
  - pontos (com o nome como rótulo), linhas e polígonos viram entidades editáveis em UTM;
  - camadas pelo arquivo, pela propriedade `camada`/`layer` ou pela pasta do KML;
  - é desfeito com um Ctrl+Z.
- **DXF:** as coordenadas já saem em UTM. No QGIS ou no Civil 3D, basta atribuir o SRC.

### Interface
- Botão **Mapa** (grupo Navegar) ou comandos `MAPA`, `GEOMAP` e `GEOGRAPHICLOCATION`: painel flutuante com Ir para, SRC, mapa base e exportações.
- O SRC e o mapa base ficam gravados no arquivo e são de cada aba.

### Limites
- O mapa base aparece no **Model**. No layout e no PDF, ainda não.
- É preciso estar conectado à internet. Sem conexão, o desenho e o SRC continuam funcionando, sem a imagem.
- SIRGAS 2000 e WGS 84 são tratados como coincidentes para o mapa base (diferença de centímetros).
- Testes: `tests/test_mapa.py` (52), com servidor de ladrilhos simulado. Total de **1154 testes**, todos passando.

## v8.14 — Vários desenhos abertos em abas

### Abas de desenhos (como no AutoCAD)
- A **barra de abas** fica entre a faixa de opções e a área de desenho: uma aba por desenho aberto.
- Cada aba mostra:
  - o **nome** do arquivo (`levantamento-fazenda`) ou `Sem título 2 · Topográfico` nos desenhos novos;
  - um **●** laranja quando há alterações não salvas;
  - o **×** para fechar.
- **Novo** (botão, `+` da barra, `Ctrl+N`) e **Abrir** (JSON ou DXF) abrem o desenho numa **aba nova**.
  - O desenho vazio do início é reaproveitado.
  - Um arquivo inválido não cria aba.
  - "Anexar DXF" continua no desenho atual.
- **Alternar:**
  - clique na aba;
  - **Alt+PageDown** / **Alt+PageUp** (o Ctrl+Tab é reservado pelo navegador).
  - Um comando em andamento é encerrado ao trocar de aba.
- **Cada desenho é independente:**
  - objetos, camadas e camada atual, estilos de cota, blocos e layouts;
  - espaço ativo (Model ou Layout), **desfazer/refazer**, vista e histórico de zoom;
  - unidades, escala de anotação, grade/snap e altura de texto;
  - modelo de origem, **arquivo associado ao Ctrl+S** e a **cópia de segurança** automática (uma por aba, todas recuperáveis).
- **Fechar:**
  - pelo ×, pelo **botão do meio** do mouse, pelo menu da aba (botão direito) ou pelo comando `CLOSE`/`FECHAR`;
  - se houver alterações, pergunta **Salvar / Não salvar / Cancelar**. Salvar grava (no mesmo arquivo ou pela janela Salvar) e só então fecha;
  - menu da aba: Fechar, **Fechar os outros**, Fechar todos, Salvar e Novo desenho;
  - `CLOSEALL`/`FECHARTODOS` fecha todos, perguntando apenas nos que têm alterações;
  - ao fechar o último, fica um desenho novo.
- Sair do EduCAD com alterações não salvas em **qualquer** aba pede confirmação.

### Copiar e colar entre desenhos
- **Ctrl+C** (`COPYCLIP`): copia os objetos selecionados. Sem seleção, o comando pede para selecionar.
- **Ctrl+Shift+C** (`COPYBASE`): copia escolhendo o ponto base.
- **Ctrl+V** (`PASTECLIP`): cola no desenho ativo, com pré-visualização, no ponto indicado.
- O que acompanha a colagem:
  - as **camadas** usadas são criadas no destino quando faltam, com cor, tipo e espessura, ou reaproveitadas pelo nome;
  - os **blocos** e os **estilos de cota** usados também vão junto;
  - a **unidade é convertida**: de um desenho em metros para um em milímetros o fator é 1000, e da folha (mm) para o Model também.
- Colar texto vindo de outro programa (coordenadas do Excel, lista de comandos) continua funcionando como antes.

### Outros
- Testes: `tests/test_abas.py` (48). Total de **1102 testes**, todos passando.

## v8.13 — Biblioteca de blocos

### Paleta visual (como as Tool Palettes do AutoCAD)
- Botão **Biblioteca** (grupo Blocos), **Ctrl+3** ou o comando `BIBLIOTECA` (também `BIB`, `TOOLPALETTES`, `BLOCKSPALETTE`, `ADCENTER`).
- É uma janela flutuante: fica aberta enquanto você desenha e pode ser arrastada pela barra de título.
- **Abas:**
  - **Arquitetura**, **Topografia** e **Mecânico**: a aba inicial acompanha o modelo do desenho;
  - **Do desenho**: os blocos deste desenho, inclusive os criados com `B`;
  - **Meus blocos**: os blocos guardados no navegador.
- Miniatura de cada item, agrupada por categoria, e **busca** sem acento (ex.: "agua" acha a caixa d'água).
- Ao escolher um item, o rodapé mostra:
  - descrição, tamanho real e fator de escala;
  - parâmetro (largura, degraus…), rotação, escala, espelhar e camada automática.

### Inserção
- Clique no bloco e clique no desenho, com pré-visualização.
- Para itens orientáveis (portas, janelas, móveis), **arraste para girar**, digite o ângulo ou tecle Enter para manter o último.
- A inserção **repete** até Enter ou Esc. Árvores, pontos e postes entram com um clique só.
- Opções na linha de comando:
  - `R`: rotação;
  - `E`: escala;
  - `M`: espelhar, por exemplo para a porta abrir para o outro lado.
- **Escala automática:**
  - objetos reais (portas, móveis, louças) são desenhados em metros e convertidos para a unidade do desenho. Em metro o fator é 1; em milímetro, 1000;
  - símbolos (norte, marcos, postes, RN) têm tamanho fixo **impresso**, em mm, e seguem a escala de anotação. Exemplos: 3 mm impressos = 3 m em 1:1000; no layout, fator 1.
- **Camada automática:** cada item vai para a sua camada (ARQ-PORTA, ARQ-LOUCAS, TOP-PONTOS, TOP-HIDROGRAFIA…) quando ela existe; senão, para a camada atual.
- **Itens paramétricos:** a largura da porta ou da janela, o número de degraus e outros valores geram um bloco por valor (`PORTA_ABRIR_80`, `PORTA_ABRIR_90`, `ESCADA_RETA_16`…). É uma alternativa simples aos blocos dinâmicos do AutoCAD, que abre em qualquer CAD.

### Conteúdo (78 itens)
- **Arquitetura** (tamanho real, em metros):
  - portas de abrir, dupla, de correr e portão;
  - janelas de correr, basculante e de abrir;
  - vaso sanitário, lavatório, box, banheira, bancada com cuba, tanque e máquina de lavar;
  - fogão, geladeira e mesas;
  - sofá, poltrona, cadeira, mesa de centro, rack e escrivaninha;
  - camas (solteiro, casal, queen e king), berço, guarda-roupa e criado-mudo;
  - escadas reta e em L;
  - árvore, arbusto, palmeira e vaso;
  - automóvel.
- **Símbolos de projeto**, em mm impressos: norte (rosa e seta), nível em planta, indicação de corte, bolha de eixo e indicação de vista.
- **Topografia** (símbolos em mm impressos):
  - **Marcos e pontos:** marco geodésico, marco de concreto, vértice do imóvel, ponto levantado, ponto cotado, RN, estaca e estação.
  - **Infraestrutura:** poste de energia, poste de iluminação, torre, boca de lobo, poço de visita, caixa de passagem, bueiro, hidrante, poço e reservatório.
  - **Hidrografia:** sentido do escoamento, nascente e área alagadiça.
  - **Vegetação:** árvore isolada, copa, frutífera, palmeira e cultura/pomar.
  - **Edificações e cercas:** casa, templo, escola, porteira e mata-burro.
- **Mecânico:** rugosidade, seta de corte, marca de centro e solda de filete.

### Blocos de verdade
- Cada item vira um **bloco** (BLOCK/INSERT), o mesmo do comando `I`:
  - é definido no desenho só quando é usado;
  - pode ser selecionado, movido, explodido e editado nas propriedades;
  - sai no DXF 2000 como BLOCK + INSERT, com hachuras cheias, elipses e textos. A auditoria do ezdxf não encontrou erros.

### Meus blocos
- Na aba **Do desenho**, escolha um bloco e use **Guardar em Meus blocos**.
  - O bloco fica neste navegador, com a unidade de origem.
  - Em outro desenho, ele entra já convertido: um bloco feito em mm entra com fator 0,001 num desenho em metros.

### Outros
- Os modelos de desenho (v8.12) agora tiram os seus blocos da biblioteca:
  - os blocos fixos `PORTA_80`, `PORTA_70`, `JANELA_120`, `MARCO`, `RN` e `ARVORE` foram substituídos pelos itens da biblioteca;
  - desenhos antigos continuam abrindo, porque os blocos ficam gravados no arquivo.
- Testes: `tests/test_biblioteca.py` (52). Total de **1054 testes**, todos passando.

## v8.12 — Modelos de desenho (templates)

### Novo desenho com modelo
- **Novo** (botão, `Ctrl+N` ou comando `NEW`) abre a biblioteca de modelos. Também pelos comandos `MODELOS` ou `TEMPLATES`.
- Quatro modelos: **Padrão** (o desenho inicial de sempre), **Desenho Mecânico**, **Desenho Arquitetônico** e **Desenho Topográfico**.
- O desenho abre configurado, com o carimbo preenchido. Tudo pode ser mudado depois (camadas, estilos, unidades, layout).

| | Mecânico | Arquitetônico | Topográfico |
|---|---|---|---|
| Unidade do desenho | milímetro (2 casas) | metro (2 casas) | metro (3 casas), ângulos em GMS |
| Folha | A4 paisagem | A3 paisagem | A3 paisagem |
| Escala da viewport e de anotação | 1:1 | 1:50 | 1:1000 |
| Camadas | 11 (NBR 8403) | 15 (prefixo ARQ-) | 20 (prefixo TOP-) |
| Estilo de cota | MECÂNICO ABNT: setas cheias, 3,5 mm | ARQ 1:50: traço oblíquo, metros (3,50), anotativo | TOPO 1:1000: metros, anotativo |
| Fonte | ISOCPEUR | Arial | Arial |
| Texto padrão (no papel) | 3,5 mm | 2,5 mm (0,125 m) | 2 mm (2 m) |
| Grade / snap | 10 / 1 mm | 1 / 0,05 m | 10 / 1 m |
| Blocos | CORTE_SETA, RUGOSIDADE | PORTA_80, PORTA_70, JANELA_120, NORTE | MARCO, RN, ARVORE, NORTE |
| Outros | hachura ANSI31 | OFFSET de parede 0,15 m; norte no layout | tabela de PONTOS em metros; norte no layout |

- **Camadas com cor, tipo e espessura de linha:**
  - Mecânico: CONTORNO 0,50; OCULTA tracejada 0,35; CENTRO traço-ponto 0,18; CORTE-PLANO; HACHURA; COTAS; TEXTO; RUPTURA; FANTASMA; AUXILIAR (não imprime).
  - Arquitetônico: paredes, hachura de parede, portas, janelas, mobiliário, louças, piso, cotas, eixos, textos, níveis, projeção, corte e auxiliar.
  - Topográfico: pontos e seus textos, cotas altimétricas, curvas de nível mestras (0,35) e intermediárias (0,13) e seus textos, limite (linha fantasma 0,50), confrontantes, edificações, vias, hidrografia, vegetação, cercas, poligonal, malha e textos de coordenadas, cotas e textos.
- **Viewport do Layout1 na escala do modelo:** a origem (0,0) do Model fica no canto inferior esquerdo da área útil da folha. O Model abre enquadrado nessa área.

### Meus modelos
- **Guardar o desenho atual como modelo** neste navegador, com ou sem os objetos do Model. Ele aparece em Novo → Meus modelos e pode ser excluído.
- **Usar um arquivo .json como modelo:** o desenho novo nasce dele, sem nome, sem sobrescrever o arquivo.

### Unidades no arquivo e no DXF
- O arquivo `.json` passa a guardar unidades, escala de tipos de linha, grade/snap e o modelo de origem.
- O DXF leva `$INSUNITS` (6 = metro), `$LTSCALE` do modelo e `$PSLTSCALE`. As cotas em desenhos em metro saem em metros.
- Cotas: a conversão de unidade (mm, cm, m) parte da unidade do desenho. Desenhos em milímetro não mudam.
- Um **Novo** comum, ou o modelo Padrão, volta para milímetro e 1:1. A Aula guiada continua em milímetro.

### Outros
- O antigo botão **Template** da faixa ABNT, que desenha a moldura no Model, passou a se chamar **Moldura** (comando `MOLDURA`).
- Testes: `tests/test_templates.py` (41). Total de **1002 testes**, todos passando.

## v8.11 — Carimbo ajustado à largura útil da folha

### Correção
- **A4 retrato:**
  - **Problema:** a legenda tinha largura fixa de 178 mm e ficava encostada à direita. Com as margens da NBR 16752 (v8.8), a largura útil passou a 180 mm (210 − 20 − 10), e sobrava uma faixa de 2 mm à esquerda.
  - **Correção:** a legenda passou a ocupar **toda a largura útil (180 mm), de margem a margem**.
- **Regra da largura:**
  - folhas com até 200 mm de largura útil (A4 retrato): a legenda ocupa toda a base entre as margens;
  - folhas largas (A4 paisagem, A3, A2, A1, A0): 178 mm no **canto inferior direito**, como na norma, com altura de 40 mm.
  - Os campos internos (instituição, curso, disciplina, título, desenhista, data, escala e folha) mantêm as proporções.

### Ajuste automático
- Ao mudar **margens, formato ou orientação** (painel do layout ou botão NBR), a moldura e a legenda se ajustam sozinhas.
- **Inserir o carimbo de novo** substitui o anterior, sem duplicar, e mantém o que foi escrito nos campos.
- **Desenhos salvos nas versões anteriores:** ao abrir o layout, um carimbo fora das margens atuais (por exemplo, o A4 retrato com legenda de 178 mm deslocada) é corrigido automaticamente.
  - Os textos dos campos são mantidos; os textos fora da legenda, não são tocados.
  - A linha de comando avisa o ajuste, e Ctrl+Z desfaz.
- No DXF, a legenda sai como bloco `CARIMBO_ABNT_180` no A4 retrato, alinhada à margem esquerda.

### Outros
- Testes: `tests/test_carimbo.py` (19). Total de **961 testes**, todos passando.

## v8.10 — Fontes dos textos e espessuras de linha compatíveis com o AutoCAD

### Diagnóstico (DXF da v8.9 lido com o ezdxf)
- O estilo de texto `Standard` ia com a fonte **`txt`**, e por isso o AutoCAD mostrava **txt.shx** em todos os textos e cotas.
- O cabeçalho trazia **`$LWDISPLAY = 1`**, que liga o botão LWT do AutoCAD ao abrir, com as espessuras visíveis na tela.
- As camadas padrão tinham espessuras altas: **0 com 0,70 mm**, **Dimensão com 0,50 mm**, Construção e Hachura com 0,35 mm.

### Fontes
- **Catálogo:** Arial, Arial Narrow, Calibri, Verdana, Times New Roman, Courier New e Consolas (TrueType do Windows); ISOCPEUR (letra técnica ISO/ABNT, instalada com o AutoCAD), romans.shx, simplex.shx e txt.shx (fontes SHX do AutoCAD).
- **Onde se escolhe:**
  - no **editor de texto** (Texto, Texto M, Editar texto), que já mostra o texto na fonte;
  - no **painel de propriedades**;
  - pelo comando **`ST` / `STYLE` / `ESTILO` / `FONTE`**, que define a fonte padrão do desenho (estilo Standard) e aplica a fonte aos textos selecionados ou a todos.
- **Como no AutoCAD,** o texto só guarda uma fonte própria quando ela é diferente da padrão. Os demais acompanham o estilo Standard.
- **DXF 2000:**
  - o estilo **Standard** usa a fonte padrão (Arial, se nada for escolhido);
  - cada outra fonte usada vira um estilo de texto com o arquivo da fonte (`arial.ttf`, `times.ttf`, `isocpeur.ttf`, `romans.shx`…) e, nas TrueType, o nome da família (como o AutoCAD grava);
  - cada TEXT e MTEXT aponta para o estilo da sua fonte;
  - as cotas usam o estilo da fonte do seu estilo de cota (DIMTXSTY), também no texto do bloco da cota.
  - No **DXF R12**, o estilo STANDARD usa a fonte padrão.
- **Importação de DXF:** a fonte do estilo de cada texto é reconhecida.
- **PDF:** Helvetica, Times-Roman ou Courier, conforme a fonte (antes, sempre Courier). **SVG:** a família da fonte vai em cada texto.
- **Estilos de cota:** a lista de fontes é a mesma do catálogo. O padrão é Arial, e os estilos antigos em Consolas passam para Arial.
- **Texto com vários tamanhos numa linha:** os trechos são encadeados pela largura real da fonte na tela. Antes, com fontes proporcionais, podiam se sobrepor.
- Fontes de CAD que não estiverem instaladas no computador aparecem na tela com uma fonte parecida; no AutoCAD, aparecem certas.

### Espessuras de linha
- **Camadas padrão:** 0 = **0,35 mm** (contorno); Construção, Dimensão e Hachura = **0,18 mm** (linhas finas, NBR 8403). Objeto sem espessura definida usa 0,25 mm, o padrão do AutoCAD.
- **DXF:** `$LWDISPLAY = 0`, ou seja, o botão LWT começa desligado, como nos desenhos novos do AutoCAD, e `$LWDEFAULT = 25`. As espessuras continuam gravadas por camada e por objeto e valem na impressão. A opção **"Mostrar as espessuras de linha ao abrir no AutoCAD"** na exportação liga o LWT.
- **Listas de espessura** (propriedades, tipos de linha e estilos de cota) com os valores-padrão do AutoCAD: 0,05 a 2,11 mm.
- **Desenhos antigos** com as quatro camadas padrão nas espessuras antigas (0,70/0,35/0,50/0,35) passam para as novas ao abrir, com aviso. Camadas alteradas ou criadas pelo usuário mantêm a espessura.

### Kit de validação
- **2 conferências novas** (36 no total): a fonte do estilo Standard (Arial) e o LWT desligado ao abrir.

### Outros
- HELP atualizado.
- Testes: `tests/test_fontes.py` (42). `test_edicao` e `test_texto` foram ajustados à nova lista de espessuras e às larguras da Arial. Total de **942 testes**, todos passando.

## v8.9 — Janela Salvar/Exportar e cota com distância digitada

### Salvar e Exportar
- **Salvar** (botão, `SAVE`, `SAVEAS`, Ctrl+Shift+S) e **Exportar** (botão, `EXPORT`) abrem a mesma janela:
  - **nome do arquivo**, sem extensão (a extensão aparece ao lado e segue o formato; caracteres proibidos são trocados por "_");
  - **formato**: Desenho EduCAD (.json), DXF 2000, DXF R12, DXF para DWG, PDF do layout atual, PDF de todos os layouts, SVG e PNG, com as opções de cada um (cotas, hachuras e blocos no DXF);
  - **local**: no Chrome e no Edge do computador, **Salvar…/Exportar…** abre a janela do sistema para **escolher a pasta e confirmar**. Ela também pede confirmação antes de substituir um arquivo que já existe.
- **Nome sugerido:** vem do desenho, com `_R12` e `_para_DWG` quando for o caso, e com o nome do layout no PDF. Um nome digitado é mantido ao trocar de formato.
- **Outros navegadores** (Firefox, Safari, celular): o arquivo é baixado com o nome escolhido, e a janela explica onde ele vai parar.
- **Ctrl+S / `QSAVE`:**
  - depois de salvar numa pasta escolhida (ou de abrir um arquivo pela janela do sistema), grava **no mesmo arquivo, sem perguntar**, como nos CADs;
  - se ainda não houver arquivo, abre a janela.
  - A janela Salvar mostra o arquivo atual, com o botão **Substituir este arquivo**.
- **Avisos:** cancelar na janela do sistema não grava nada e é informado. Salvar em DXF, SVG ou PNG avisa que só o .json guarda tudo para continuar editando.
- **Abrir:** no Chrome e no Edge, usa a janela do sistema e guarda o arquivo aberto para o Ctrl+S. O botão Abrir continua aceitando .json e .dxf. **Novo** esquece o arquivo anterior.

### Cota com distância digitada (DLI e DAL)
- Depois de escolher os dois pontos da medida, **digite a distância entre a linha de cota e o 2º ponto** (ex.: `10`, ponto decimal), em vez de clicar a posição.
  - A cota vai para o lado indicado pelo cursor; um número negativo inverte o lado.
  - No DLI, `H` ou `V` fixam a cota horizontal ou vertical antes da distância.
  - Sem cursor (scripts, toque), a cota horizontal vai para baixo e a vertical para a esquerda.
- O valor medido não muda; só a posição da linha de cota.
- Uma coordenada continua aceita para a posição (ex.: `50,-25`). A distância zero é recusada com mensagem.
- Scripts: `DLI 0,0 100,0 10` cria a cota a 10 mm do 2º ponto.
- O prompt da linha de comando explica a nova opção.

### Outros
- HELP atualizado.
- Testes: `tests/test_arquivos.py` (44). A janela do sistema é simulada nos testes, porque num teste automático ninguém pode clicar nela. O teste de exportação de `test_dxf` passou a usar o download direto. Total de **900 testes**, todos passando.

## v8.8 — Margens da folha conforme a ABNT NBR 16752:2020

- **Margens padrão do layout:** esquerda **20 mm** (encadernação); superior, direita e inferior **10 mm**, em todos os formatos (A0 a A4). Substituem as da NBR 10068 (esquerda 25 mm; demais 7 mm, ou 10 mm em A0 e A1).
- **Onde valem automaticamente:**
  - ao abrir o **Layout 1**;
  - ao criar um layout novo (+);
  - ao trocar o formato da folha.
  Não é preciso ajustar nada à mão.
- **O que segue as margens:** a moldura e o carimbo ABNT, a viewport automática e a plotagem/PDF da "área imprimível".
- **Painel do layout:**
  - os campos de margem ficaram mais largos (mostram "10" e "20" inteiros);
  - o botão **NBR** volta às margens da norma depois de um ajuste manual;
  - a dica do rótulo informa os valores da norma.
- **Desenhos antigos:** layouts salvos com as margens padrão antigas (25/7 ou 25/10 mm) passam para a NBR 16752 ao abrir, e a viewport automática acompanha. Margens personalizadas são mantidas. A moldura e o carimbo já inseridos não se movem: para atualizá-los, insira o carimbo de novo. A linha de comando avisa quando isso acontece.
- **Template** (no Model) usa as mesmas margens e cita a NBR 16752. O exercício 3 da Aula guiada também cita a NBR 16752.
- Testes: `tests/test_margens.py` (20); `test_layout.py` atualizado para as novas margens. Total de **856 testes**, todos passando.

## v8.7 — Textos com várias linhas e tamanhos; cotas verticais padronizadas

### Ferramenta de texto
- A ferramenta **Texto** (botão Texto, `DT`) passou a abrir o editor de várias linhas, o mesmo do **Texto M** (`T`/`MT`) e do **Editar texto** (`ED`).
  - Enter quebra a linha; Ctrl+Enter confirma.
  - A primeira linha fica no ponto clicado, como antes.
- **Vários tamanhos na mesma caixa de texto.** A barra do editor tem **Título ×2**, **Subtítulo ×1,5**, **Normal ×1**, **Nota ×0,75** e um campo para a altura em mm.
  - Com um trecho selecionado, o tamanho vale para o trecho; sem seleção, para a linha do cursor.
  - O editor mostra os tamanhos como vão ficar, e o rodapé lista as alturas usadas.
  - O espaçamento de cada linha segue o maior texto da linha.
- **Texto de uma linha e um tamanho** continua sendo um TEXT comum. Com várias linhas ou tamanhos, vira uma caixa de texto (MTEXT). Ao editar um TEXT e acrescentar linhas ou tamanhos, ele vira MTEXT na mesma posição.
- **Formato:** os tamanhos são guardados com os códigos do MTEXT do AutoCAD (`{\H2x;Título}`, relativo à altura base). Por isso:
  - aparecem iguais no AutoCAD e no ZWCAD pelo DXF 2000;
  - voltam ao importar o DXF. Alturas absolutas do AutoCAD (`\H5;`) são convertidas; fonte, cor e outros códigos são ignorados com segurança;
  - no DXF R12, no PDF, no SVG e ao explodir, cada trecho vira um texto com a sua altura;
  - mudar a altura base ou a escala de anotação mantém as proporções.
- Colar no editor cola apenas o texto, sem formatação de outros programas. Chaves e barras digitadas aparecem como digitadas.

### Cotas verticais
- **O texto da cota vertical fica sempre à esquerda da linha de cota, lido de baixo para cima**, como pede a ABNT, qualquer que seja o sentido em que a cota foi feita. Antes, uma cota feita de cima para baixo ficava com o texto à direita e de cabeça para baixo.
- A correção vale para cotas lineares, alinhadas na vertical, de raio e de diâmetro. Também vale na tela, no PDF, no SVG e no DXF.
- **Ponto digitado:** na cota linear (DLI), um terceiro ponto digitado na linha de comando decide se a cota é horizontal ou vertical pela posição digitada. Antes, a última posição do mouse podia virar a cota para horizontal, com valor 0.

### Outros
- Testes: `tests/test_texto.py` (33). O teste do texto em `test_navegador` usa o editor novo. Total de **836 testes**, todos passando.
- Kit de validação gerado de novo para a v8.7.

## v8.6 — ZOOM com opções (R5) e kit de validação externa (R9)

### ZOOM como no AutoCAD (R5)
- `Z` / `ZOOM` agora pergunta: `Canto da janela, fator (nX, nXP) ou [Tudo/Centro/Extensão/Anterior/Escala/Janela/Objeto] <Extensão>`.
  - **Tudo:** objetos e origem.
  - **Centro:** ponto e altura (ou nX).
  - **Extensão:** desenho inteiro; é também a resposta do Enter.
  - **Anterior:** volta à vista anterior.
  - **Escala:** `2X` é relativo à vista; `2` é relativo à extensão; `1/50XP` vale dentro de uma viewport.
  - **Janela:** dois cantos. Um ponto digitado ou clicado na pergunta já inicia a janela.
  - **Objeto:** seleciona os objetos e enquadra.
- **No MSPACE** (dentro de uma viewport do layout), ZOOM E, nX, Anterior e `1/50XP` agem sobre a vista da viewport. `1/50XP` deixa a viewport em 1:50; uma viewport travada não muda.
- **Histórico de vistas:** as 10 últimas de cada espaço (Model, cada layout, cada viewport). Giros seguidos da roda ou um arraste contam como uma única mudança. O histórico é limpo em Novo e Abrir.
- **Atalhos** `ZE`, `ZJ`, `ZP`, `ZA` e `ZO`, e botões **Janela** e **Anterior** no grupo Navegar.
- **Duplo clique no botão do meio** = Extensão.
- Antes, `Z` ia direto para a extensão. A dica do exercício 3 da Aula guiada agora sugere `ZE`.

### Kit de validação externa (R9) — pasta `validacao/`
- **5 desenhos de teste**, gerados pelo próprio EduCAD, em DXF 2000 e R12:
  1. geometria (linhas, círculo, arco, elipse, polilinha com arco, spline, pontos);
  2. texto e cotas (acentos, °, ±, ⌀, MTEXT, 6 tipos de cota, estilos Standard e ABNT, linha de chamada);
  3. hachuras (6 padrões, escala, ângulo, ilha);
  4. camadas e blocos (cores ACI e RGB, tipos de linha, espessuras, camada que não imprime, travada e desligada, bloco com escala, rotação e espelho);
  5. layout A3 em 1:100 com carimbo.
- **Folha de calibração em PDF** (A4): linhas de 100 mm, quadrado de 50 mm, círculo de Ø50 e uma linha de 100 mm numa viewport 1:50.
- **`ROTEIRO.md`:** 34 conferências com o comando a usar no AutoCAD/ZWCAD (LIST, AUDIT, Propriedades, DIST) e o valor esperado. Inclui a medição da impressão e o teste num tablet Android. Cada valor esperado é conferido no próprio arquivo pelo gerador antes de entrar no roteiro.
- **`RESULTADOS.md`** (planilha para preencher) e o modelo de *issue* **Resultado de validação**.
- **`PRE-VALIDACAO.md`:** auditoria pelo ezdxf e leitura por três leitores independentes (dxfgrabber, dxf-parser e dxf). Os 10 arquivos foram lidos sem erro, e as 34 conferências batem.
- **`previas/`:** imagens dos DXF desenhadas pelo pacote independente `dxf`, para comparar com o AutoCAD.
- **`gerar_kit.py`** gera o kit de novo a qualquer momento; `tests/test_validacao.py` roda o gerador no CI.

### Correções encontradas pela pré-validação
- **Blocos no DXF 2000:** os blocos saíam **explodidos**, como linhas e círculos soltos. Agora saem como definição de bloco e inserções (INSERT), com escala, rotação e espelho, também no papel (carimbo) e em blocos aninhados.
  - Uma cota dentro de um bloco vai como geometria.
  - A opção "Blocos como BLOCK e INSERT" pode ser desmarcada na exportação.
  - O DXF R12 continua com os blocos explodidos.
- **Cotas de raio e diâmetro sem valor gravado** (por exemplo, criadas por script ou importadas) saíam no DXF com raio 0, e o AutoCAD mostraria R0. Agora o raio vem da geometria.

### Outros
- HELP atualizado.
- Testes: `tests/test_zoom.py` (39) e `tests/test_validacao.py` (6); `test_pacote3` e `test_layout_l3` passaram a esperar blocos como INSERT. Total de **803 testes**, todos passando.

## v8.5 — Topografia, variáveis nos scripts e exercício de poligonal

### POLIGONAL (aba Educacional → grupo Topografia)
- **Caderneta de campo:** uma estação por linha, digitada ou colada do Excel. O formato brasileiro é aceito (vírgula decimal, tabulação ou ponto e vírgula).
- **Poligonal fechada ou aberta**, com dois tipos de medida:
  - ângulos horários da ré para a vante (ou anti-horários) e o azimute de partida;
  - azimutes ou rumos.
- **Ângulos:**
  - formatos `114°06'00"`, `114 06 00`, `114d06'`, `114:06:00` ou decimal;
  - rumos em `83°03'30" SE`, `N45d30'E`, `S12 30 O`, com L/E e O/W.
- **Erro angular:** Σ − (n ∓ 2)·180°, com reconhecimento automático de ângulos internos ou externos, e tolerância k"·√n (60"·√n por padrão).
- **Erro linear:** eE, eN e e, com precisão 1:P/e e mínimo configurável (1:1000 por padrão).
- **Compensação:** o erro angular é distribuído em partes iguais e as coordenadas são corrigidas proporcionalmente às distâncias. Também é possível desenhar sem compensação, para ver o erro de fechamento.
- **Planilha de cálculo:** ângulo medido e corrigido, azimute, rumo, distância, ΔE, ΔN, correções e coordenadas E e N. Pode ser copiada para o Excel ou salva em CSV no formato brasileiro. O resumo mostra os itens dentro da tolerância em verde e os de fora em vermelho.
- **Desenho**, num único Ctrl+Z:
  - polilinha fechada, ou aberta;
  - marcos e nomes na camada Pontos;
  - quadro de coordenadas com área (m² e ha), perímetro e precisão, na camada Quadro, onde o modo Didático não escreve medidas;
  - opção de deslocar para perto da origem, para coordenadas UTM.
- 3 exemplos: o talhão do exercício 4, uma divisa por rumos e um caminhamento aberto por azimutes.
- O cálculo é conferido nos testes por uma implementação independente.

### Coordenada polar topográfica
- `@85.24<AZ96d56'30"` (azimute), `@48.12<N45d30'E` ou `@48.12<S12d30'W` (rumo) e `@50<45d30'` (ângulo em GMS a partir do eixo X). Funcionam em qualquer comando e em scripts.

### Variáveis e repetição nos scripts
- **Diretivas:**
  - `#SET` (ou `#DEFINIR`) para variáveis;
  - `#FOR i = a TO b [STEP s]` (ou `#PARA … ATE … PASSO`) para repetição com contador;
  - `#REPEAT n` (ou `#REPETIR`) para repetição simples;
  - `#IF … #ELSE … #END` (ou `#SE`, `#SENAO`, `#FIM`) para condições.
  Os blocos podem ser aninhados.
- **Expressões entre chaves** (`{i*3000}`):
  - operadores `+ - * / % ^`, comparações e `e/ou/não`;
  - funções `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `atan2` (em graus), `sqrt`, `abs`, `round`, `floor`, `ceil`, `min`, `max`, `mod`, `hypot` e a constante `pi`;
  - `{{` e `}}` produzem chaves literais.
- **Segurança:** não há `eval`. O interpretador é próprio, e nomes desconhecidos são erro. Limites impedem repetições excessivas.
- **Erros** de sintaxe ou de execução apontam a **linha do arquivo original**.
- **Salvar expandido:** gera um `.scr` comum, sem diretivas, que roda no AutoCAD e no ZWCAD.
- 3 exemplos novos: covas de plantio 3 × 2 m (`#FOR`), plantio em quincôncio (`#IF`) e divisa por azimutes e rumos (`PLINE`).

### Aula guiada — exercício 4: poligonal fechada de um talhão
- A caderneta tem 5 estações, com ângulos internos medidos e erro angular de 39". O exercício tem 5 passos:
  1. camada Poligonal;
  2. poligonal calculada, compensada e desenhada;
  3. marcos e nomes;
  4. área no desenho;
  5. quadro de coordenadas.
- A verificação confere as coordenadas compensadas com tolerância de 1 cm. Se a poligonal for desenhada sem compensação, a verificação informa a coordenada esperada.

### Outros
- HELP atualizado.
- Testes: `tests/test_poligonal.py` (54 testes); `test_aula.py` passou a esperar 4 exercícios. Total de **757 testes**, todos passando.

## v8.4 — Scripts (.scr), como no AutoCAD

### Comando SCRIPT (botão Script, grupo Arquivo)
- **Editor de scripts:** permite escrever, colar, **abrir e salvar `.scr`**. Os arquivos são lidos em UTF-8 ou Windows-1252 e salvos em ANSI com CRLF, que abrem também no AutoCAD e no ZWCAD.
- **3 exemplos:**
  - placa com furo;
  - canteiros de horta com hachura de cultivo, rótulos e cotas;
  - divisa de terreno por coordenadas com marcos e polígono.
- **Regras de leitura do AutoCAD:**
  - cada espaço ou quebra de linha vale como Enter, e dois espaços seguidos valem dois Enter;
  - linha em branco conclui o comando;
  - `;` no início da linha é comentário;
  - os prefixos `_` e `.` são aceitos;
  - no TEXT, o resto da linha é o texto, com espaços e acentos.
- `DELAY ms` pausa o script; `RSCRIPT` repete o script, com limite de 50 vezes.
- **Velocidade:** instantânea, "ver desenhando" ou passo a passo. **Esc** interrompe.
- **Um Ctrl+Z desfaz o script inteiro.** Essa opção pode ser desligada para desfazer comando por comando.
- **Erros:** o script para e informa a linha e a entrada responsáveis. Ao reabrir o editor, a linha com erro aparece selecionada.
  - Um comando que abre janela (DDIM, ARRAY…) também interrompe o script, e a mensagem indica a alternativa de linha de comando.
  - Uma distância solta, que dependeria da posição do cursor, gera a dica de usar coordenadas.

### Versões de linha de comando (sem janela)
- `-LAYER`: Criar (M), Definir (S), Novo (N), Cor (C; ACI 1–255, nome em português ou inglês, ou `#rrggbb`), Ligar/Desligar e Travar/Destravar. Em scripts, `LAYER` e `LA` usam esta versão.
- `TEXT` / `DT` em scripts e `-TEXT` digitado: ponto, altura, ângulo e texto. As linhas seguintes viram novas linhas de texto, e uma linha vazia conclui.
- `POLYGON` em scripts e `-POLYGON` digitado: lados, centro ou Aresta, Inscrito ou Circunscrito, e raio. Com o raio digitado, o lado de baixo fica horizontal, como no AutoCAD.
- `ZOOM` com opções Extensão, Tudo, Janela, +, − e fator `2X`.
- **Variáveis de sistema:**
  - `OSMODE`, `ORTHOMODE`, `GRIDMODE` e `SNAPMODE`;
  - `CLAYER` (camada atual) e `TEXTSIZE` (altura padrão do texto);
  - `HPNAME`, `HPSCALE` e `HPANG` (padrão, escala e ângulo da hachura). `HPNAME` aceita os nomes do AutoCAD e os do EduCAD, com ou sem `EDU_`.
  - `SETVAR nome valor` também funciona.
- O alias `PLINE` foi acrescentado; o EduCAD aceitava só `PL` e `POLYLINE`.

### Objetos e seleção pelo teclado (também fora dos scripts)
- **Ponto digitado onde o comando pede um objeto vale como clique nesse ponto:** seleção do MOVE, COPY, ERASE, ROTATE e demais comandos, objeto e lado do OFFSET, TRIM, EXTEND, FILLET e ponto interno do HATCH.
- **Seleção:** `L` (último objeto), `P` (seleção anterior), `J`/`W` (janela) e `C` (cruzando), com os cantos digitados.
- ELLIPSE aceita a distância digitada para o outro semieixo.

### GRAVARSCRIPT (ou ACTRECORD)
- Grava o que se faz na linha de comando e com o mouse (comandos, pontos clicados, opções). Durante a gravação, um indicador vermelho aparece na barra de status.
- Ao concluir, o script gravado abre no editor para revisar, salvar e executar de novo.
- O texto feito pela janela é gravado como `TEXT` de linha de comando, e o polígono feito pela janela como `POLYGON`. A seleção feita antes do comando é gravada como pontos sobre os objetos.

### Correções
- **MOVE, COPY e demais comandos do motor:** um ponto digitado como `10,10` era lido como a distância 10,1 (vírgula decimal), e não como a coordenada X=10, Y=10. Com vírgula, agora vale a coordenada, como no AutoCAD.
- **ZOOM digitado sozinho e seguido de `E` em outra entrada:** o `E` iniciava o ERASE. Agora o ZOOM pergunta a opção.

### Outros
- HELP atualizado.
- Testes: `tests/test_scripts.py` (58 testes). Total de **703 testes**, todos passando.

## v8.3 — Entrada de muitos pontos (coordenadas de planilha)

### Colar coordenadas na linha de comando
- **Durante qualquer comando que pede pontos** (PL, L, SPL, PO…), colar várias linhas na linha de comando, ou com o foco no desenho, equivale a digitar cada linha e teclar Enter, como no AutoCAD.
- Aceita colunas copiadas do Excel, do LibreOffice e do Google Planilhas em português: tabulação ou ponto e vírgula como separador, vírgula decimal e ponto de milhar (`8.701.250,000`). O formato do AutoCAD (`x,y`, `@dx,dy`, `d<ângulo`) também é aceito.
- O cabeçalho é ignorado.
- Linhas que não são coordenadas, como `F` (fechar) ou `U` (desfazer), passam como opções do comando.
- **Sem comando ativo:**
  - uma lista de coordenadas abre o importador (PONTOS) já preenchido;
  - uma lista de comandos é executada linha a linha (por exemplo `REC` / `0,0` / `@40,20`).
- **Coordenada digitada no formato brasileiro:** `10,5;20,25` e `@4,5;0`.

### Comando PONTOS (botão Pontos XY)
- Uma janela para colar a tabela ou abrir um arquivo CSV/TXT, em UTF-8 ou Windows-1252.
- **Reconhecimento automático:**
  - separador (tabulação, ponto e vírgula, vírgula ou espaço), decimal e cabeçalho;
  - colunas pelo nome (X/E/Este/Easting, Y/N/Norte/Northing, Ponto/Estação/Vértice/Marco; a coluna de cota é ignorada);
  - sem cabeçalho: nome, X e Y pela ordem das colunas;
  - tabelas UTM sem cabeçalho na ordem Norte, Este: as colunas são trocadas, e a janela avisa.
- **Opções:**
  - escolha manual das colunas;
  - unidade da tabela (mm, cm, m, km), convertida para a unidade do desenho;
  - polilinha aberta ou polígono fechado;
  - marcadores (entidade PONTO) e rótulos com o nome, na camada **Pontos**;
  - **deslocamento para perto da origem**: sugerido sozinho para coordenadas grandes como UTM; o valor subtraído é informado.
- **Pré-visualização:** desenho, linhas inválidas apontadas pelo número da linha, **perímetro e área em m² e ha** no formato brasileiro.
- A inserção vira **um único passo de desfazer**. O relatório de perímetro e área também sai na linha de comando.

### Entidade PONTO (`PO`, `POINT`, `PONTO`)
- Marcada com um "×".
- Seleção, grips, MOVE/COPY/ROTATE/MIRROR/SCALE/STRETCH, OSNAP (ponto final) e propriedades X e Y.
- DXF: exportada como POINT (R12 e 2000). A **importação de POINT**, que antes era ignorada, passou a funcionar.
- Também sai no PDF, no SVG e na impressão.

### Outros
- Botões **Ponto** e **Pontos XY** no grupo Desenhar, com dicas que correspondem ao comando digitável. A altura da faixa continua dentro do limite.
- HELP atualizado.
- Testes: `tests/test_pontos.py` (37 testes). Total de **645 testes**, todos passando.

## v8.2 — Catálogo de padrões de hachura

### 29 padrões novos, com galeria de miniaturas
- O diálogo da hachura (botão Hachura ou `H` → Configurações) virou uma **galeria com miniaturas**, organizada por grupo. Clique escolhe; **duplo clique escolhe e já inicia o HATCH**. Os 11 padrões anteriores continuam no grupo "Básicos".

| Grupo | Padrões |
|---|---|
| Gerais | Linhas 45° (ANSI31), Malha quadrada (NET), Malha 45° (ANSI37), Quadrados tracejados (SQUARE), Cruzes (CROSS), Colmeia (HONEY), **Sólido** (preenchimento), Linhas horizontais (LINE) e Pontos (DOTS); estes dois só no painel de propriedades e na importação, porque já existem nos básicos |
| Materiais (ANSI) | Aço (ANSI32), Bronze/latão/cobre (ANSI33), Plástico/borracha (ANSI34), Tijolo refratário (ANSI35), Mármore/ardósia/vidro (ANSI36), Alumínio (ANSI38) |
| Construção | Concreto, Concreto pontos e linhas (SACNCR), Tijolo/alvenaria (BRICK), Madeira (corte longitudinal), Vidro/translúcido |
| Solos e terreno | Terra/solo natural (EARTH), Solo compactado/aterro, Areia, Brita/cascalho, Rocha, Água/líquido |
| Vegetação e cultivo | Grama/pastagem (GRASS), Solo vegetal, **Lavoura em linhas (plantio)**, Mata/vegetação densa |

- Os padrões com nome do AutoCAD usam a mesma definição do `acad.pat`, e o tamanho padrão equivale à escala 1 do `acadiso.pat` (em mm). Os demais são do EduCAD, desenhados sobre uma rede regular: brita, lavoura e mata se repetem sem acumular deslocamento.

### Motor de padrões
- Todos os padrões novos usam um único motor, no formato das famílias de linhas do AutoCAD: ângulo, origem, deslocamento entre linhas e sequência de traços, espaços e pontos.
- Os segmentos são **recortados pelo contorno e pelas ilhas** (regra par/ímpar) e servem igualmente para a tela, o Layout, a impressão, o PDF vetorial, o SVG e o DXF.
- Na tela, um padrão miúdo demais para o zoom atual é desenhado mais espaçado, para não virar uma mancha nem travar. A impressão e o PDF usam sempre o tamanho real.
- Na impressão e no PDF, as linhas de hachura saem com 0,18 mm.

### Propriedades e edição
- O painel de seleção de uma hachura ganhou o campo **Padrão** (troca o padrão mantendo a escala relativa), além de **Rotação do padrão** e **Tamanho do padrão (mm)**.
- ROTATE gira o padrão junto, MIRROR o espelha e SCALE multiplica o tamanho.

### DXF
- **Exportação:** HATCH nativo com as linhas do padrão gravadas. Os padrões do AutoCAD saem com o próprio nome, como predefinidos; os do EduCAD saem como personalizados, com o prefixo `EDU_`. O sólido sai como preenchimento sólido. A auditoria do ezdxf não aponta erros.
- **Importação:**
  - padrões do catálogo são reconhecidos pelo nome, com tamanho e rotação calculados das linhas do arquivo;
  - **qualquer outro padrão** (por exemplo AR-PARQ1 ou GRAVEL) é desenhado a partir das linhas gravadas no próprio DXF, como no AutoCAD;
  - antes, todos viravam linhas a 45°.

### Correções
- **"Linhas Horizontais" saía a 45°**: o ângulo 0 digitado era trocado por 45.
- O campo de espaçamento aceita valores grandes (por exemplo, 150 para hachurar canteiros desenhados em verdadeira grandeza) e decimais.

### Testes
- `tests/test_hachuras.py`: 29 testes novos. Cobrem a galeria (todas as miniaturas desenham), o HATCH com ilha (nenhum traço fora da área nem dentro da ilha), cada padrão numa área típica, o fechamento da rede da brita, rotação e escala, o painel, o sólido, o SVG, o PDF e o DXF (exportar, auditar, reabrir com nome, rotação e tamanho iguais, BRICK do ezdxf, padrão fora do catálogo).
- Os 579 testes anteriores continuam passando (608 no total).

## v8.1 — Aula guiada com verificação automática (R8 do parecer técnico)

### Aula guiada (aba Educacional → 🎓 Aula guiada, ou comando `AULA`)
- Painel com **exercícios passo a passo**: objetivo, normas envolvidas, instrução de cada passo, **💡 Dica** com os comandos e **Verificar**.
- A **verificação é automática**: o painel confere o desenho a cada alteração, marca o passo com ✓ e passa ao seguinte. O botão Verificar mostra exatamente **o que falta ou está errado**, por exemplo:
  - "Contorno 120 × 80: falta o lado de 120,0 a 120,80";
  - "Não encontrei um retângulo de 60 × 30 abaixo da vista frontal com x de 0 a 60. Confira o alinhamento com a frontal";
  - "A linha em y = 20 existe, mas está contínua. Aresta oculta usa linha tracejada (NBR 8403)";
  - "A cota de 120 existe, mas não usa o estilo ABNT".
- As medidas são conferidas no desenho (tolerância de 0,05 mm), **qualquer que seja o método**: retângulo, polilinha ou linhas soltas, inteiras ou em partes. Nas vistas, o que se confere é o **alinhamento entre as vistas**, não uma posição fixa.
- Barra de progresso, tempo de conclusão e registro dos exercícios concluídos neste navegador (✓ na lista, com o melhor tempo).
- "Começar" abre um desenho novo e enquadra a área do exercício ao lado do painel. O desenho anterior continua disponível em RECUPERAR.

### Exercícios incluídos
1. **Placa de identificação de parcela** (iniciante, 5 passos): coordenadas, furos Ø8, estilo ABNT, cotas linear e de diâmetro.
2. **Vistas ortográficas — bloco com degrau** (5 passos): vista frontal, superior e lateral esquerda no 1º diedro (NBR 10067), alinhamento das vistas, aresta oculta tracejada e cotagem.
3. **Planta de canteiros de uma horta** (7 passos): camada Terreno, terreno de 8 × 6 m em verdadeira grandeza, quatro canteiros com COPY Matriz, hachura (sem hachurar os corredores), cotas em série e prancha 1:50 com carimbo preenchido.

### Exercícios do professor
- Os exercícios ficam na lista `EX_LIST`, em `src/js/28-aula-guiada.js`. Cada passo tem título, instrução, dica e uma função de verificação curta, que usa funções prontas: `exPoly` (polígono desenhado), `exCircle`, `exHasDim` (cota com medida e estilo), `exHatchAt`, `exCovered` (trecho desenhado, com filtro por camada ou tipo de linha) e `exLayouts`. O README traz um modelo.

### Correções encontradas pelos testes
- **CIRCLE:** um número digitado depois do centro agora é o **raio**, como no AutoCAD. Antes, dependia da posição do cursor e não fazia nada se o mouse estivesse fora da área de desenho.
- **DLI com pontos digitados:** o terceiro ponto digitado (posição da cota) definia a direção errada. Uma cota entre 0,0 e 120,0 posicionada em 60,-12 saía **vertical, medindo 0**, porque a direção era calculada pelo segundo ponto. Agora a direção vem do ponto digitado; com o mouse, continua valendo a pré-visualização.

### Testes
- `tests/test_aula.py`: 39 testes novos. Os três exercícios são resolvidos com comandos reais, incluindo erros de propósito (altura errada, vista desalinhada, aresta contínua, cota em outro estilo, camada errada, canteiro sem hachura) para conferir as mensagens.
- Os 540 testes anteriores continuam passando (579 no total).

## v8.0 — Cotas em série e de base (R6 do parecer técnico)

### DIMCONTINUE — cotas em série (DCO)
- Botão **Contínua** (grupo Cotar) ou `DCO` / `DIMCONTINUE`.
- Parte da **última cota linear ou alinhada** do desenho. Cada clique cria uma cota que começa na 2ª linha de extensão da anterior, **na mesma linha de cota**: é a cotagem em cadeia, como a distância entre os furos de uma peça ou entre os canteiros de uma área.
- Mantém a direção (horizontal ou vertical), a camada e o estilo da cota de partida; em cotas alinhadas, mantém o afastamento.
- Pré-visualização da próxima cota antes do clique.

### DIMBASELINE — cotas de base (DBA)
- Botão **De base** ou `DBA` / `DIMBASELINE`.
- Todas as cotas partem da **1ª linha de extensão** da cota de base, e cada nova linha de cota fica mais afastada, pelo valor do novo campo **"Espaçamento da linha de base"** do estilo (DIMDLI). Padrão: 3,75 no Standard e 7 no ABNT.

### Opções (as mesmas do AutoCAD)
- **[Selecionar]** (S, ou Enter antes da primeira cota) escolhe outra cota de partida; a linha de extensão mais próxima do clique vira a origem.
- **[Desfazer]** (U) remove só a última cota do comando.
- **Enter** ou **Esc** encerram. Cada cota é desfeita com um Ctrl+Z.
- Sem nenhuma cota no desenho, o comando pede para selecionar uma.

### Estilos e exportação
- DDIM → Modificar → Linhas: novo campo **Espaçamento da linha de base** (DIMDLI).
- O DXF 2000 exporta o DIMDLI de cada estilo, no lugar do valor fixo de 3,75 de antes. As cotas em série e de base saem como DIMENSION nativas, editáveis no AutoCAD/ZWCAD.

### Faixa de opções
- Com os dois botões novos, o modo compacto passou a valer até 1519 px de largura, e há um modo mais compacto abaixo de 1180 px. A faixa continua com no máximo duas linhas de botões de 1024 a 1920 px.
- O teste de altura da faixa passou a conferir seis larguras de tela, não só 1366 px. Foi ele que detectou a terceira linha que os dois botões novos criariam.

### Testes
- `tests/test_cotas_serie.py`: 29 testes novos, com mouse e teclado reais. Cobrem série horizontal, vertical e alinhada, cotas de base nos estilos Standard e ABNT, Selecionar, Desfazer, botões, DDIM e DXF.
- As baterias que posicionam a vista na metade da tela passaram a arredondar essa posição. Com outra altura de faixa, a metade caía em meio pixel e os cliques do teste ficavam 0,125 mm fora do lugar. Era imprecisão do teste, não do aplicativo.
- Os 511 testes anteriores continuam passando (540 no total).

## v7.9 — Botões para os comandos da v7 (R3 do parecer técnico)

### Novos botões na faixa de opções (aba Início)
- **Modificar** ganhou: **Esticar** (S), **Interromper** (BR), **Unir** (J), **Editar PL** (PE) e **Explodir** (X).
- Novo grupo **Anotar**: **Texto M** (texto múltiplo, T/MT), **Chamada** (linha de chamada, LE) e **Editar texto** (ED).
- Novo grupo **Blocos**: **Criar bloco** (B) e **Inserir** (I).
- **Arquivo** ganhou **Recuperar** (RECUPERAR), que lista as cópias de segurança deste navegador.
- A barra do **Layout** ganhou **▣ Viewports** (MV / MVIEW, com Ajustar/Travar/Objeto/Poligonal/2/3/4).
- A organização segue a aba Início do AutoCAD: Anotação e Bloco ficam na mesma aba que Desenhar e Modificar.
- Cada botão mostra na dica o comando digitável equivalente e foi incluído no teste de dicas da v7.8. Clicar e digitar dão o mesmo resultado.

### EXPLODE como comando
- **Explodir** (botão ou X) agora segue o AutoCAD: sem seleção, pede "Selecione objetos"; com seleção, explode na hora. Antes, sem seleção, só avisava.

### Faixa de opções compacta
- Com os novos botões, abaixo de 1366 px de largura os botões ficam um pouco menores para a faixa **não ganhar uma linha extra**. Altura medida da faixa:

| Largura da tela | v7.8 | v7.9 |
|---|---|---|
| 1920 e 1366 px | 154 px | 154 px |
| 1280 px | 154 px | 139 px |
| 1024 px | 216 px | 129 px |

### Testes
- `tests/test_botoes.py`: 30 testes novos. Cada botão novo é usado com mouse real no fluxo completo do comando: criar e editar texto, chamada, criar e inserir bloco, explodir com e sem seleção, editar polilinha, unir, interromper, esticar, recuperar e viewports.
- `tests/test_dicas.py` passou a aceitar sinônimos do mesmo comando nas dicas (MV e MVIEW, T e MT).
- Os 481 testes anteriores continuam passando (511 no total).

## v7.8 — Dicas da faixa de opções corrigidas, com teste automático (R2 do parecer técnico)

### Dicas corrigidas
- As dicas que apareciam ao passar o mouse sobre os botões ainda mostravam letras de antes da v7.0, que hoje executam outros comandos:

| Botão | Dica antiga | O que a letra antiga faz hoje | Dica nova |
|---|---|---|---|
| Retângulo | R | redesenha a tela | **REC** |
| Elipse | E | **apaga** a seleção | **EL** |
| Texto | T | abre o texto de várias linhas | **DT** (texto de uma linha; T ou MT = várias linhas) |
| Select | S | inicia o STRETCH | **SELECT** (Esc encerra o comando) |

- Todos os botões passaram a mostrar a dica no formato **"Nome — COMANDO"**, inclusive os que não tinham comando na dica: cotas de raio (DRA), diâmetro (DDI) e angular (DAN), Desfazer (U), Refazer (REDO), Novo/Abrir/Salvar (NEW/OPEN/SAVE), Exportar (EXPORT), Tela limpa (LIMPA), Novo layout (LAYOUT), Carimbo, Página e PDF.
- O botão **Apagar** passou a funcionar como o `E` do AutoCAD: com objetos selecionados, apaga na hora; sem seleção, pede "Selecione objetos".
- O **HELP** foi reescrito com os comandos atuais, agrupados (Desenho, Texto, Cotas, Modificar, Blocos, Medir, Layout, Arquivo, Config, Precisão). A versão anterior ainda listava `R` para retângulo, `E` para elipse e `D` para cota linear.

### Correção encontrada pelo teste
- **Hachura → OK sem escolher padrão** gerava erro de JavaScript e não iniciava o comando, porque a lista de padrões abria sem nenhum item marcado. Agora o primeiro padrão já vem selecionado.

### Teste automático das dicas
- Cada botão declara o seu comando (`data-cmd`). O novo `tests/test_dicas.py` confere, para os 48 botões com comando:
  1. a dica mostra o comando declarado e não cita nenhum outro comando;
  2. o comando existe na linha de comando;
  3. todo botão de ferramenta que tem comando digitável mostra esse comando;
  4. **clicar no botão e digitar o comando produzem o mesmo resultado** (ferramenta ativa, janelas abertas, vista, objetos, seleção, layouts e funções chamadas);
  5. o HELP só cita comandos que existem, e com o significado atual.
- Assim, uma mudança futura num atalho que não acompanhe a dica faz o teste falhar no GitHub.

### Testes
- `tests/test_dicas.py`: 24 testes novos.
- Os 457 testes anteriores continuam passando (481 no total).

## v7.7 — Salvamento automático e recuperação (R1 do parecer técnico)

### Cópia de segurança automática
- O EduCAD guarda uma cópia do desenho **no próprio navegador**: o modelo, todos os layouts, os blocos, os estilos de cota e as configurações.
- Quando a cópia é gravada:
  - **8 segundos depois de cada alteração**;
  - a cada **SAVETIME** minutos, se houver alterações (padrão: 1 minuto);
  - ao trocar de aba ou janela, ao fechar ou ao recarregar a página.
- Usa o IndexedDB e, se o navegador não permitir (como alguns navegadores abrindo o arquivo pelo disco), o localStorage. Nos dois casos, funciona sem internet.
- São guardadas as **5 sessões mais recentes**.
- A **barra de status** mostra a situação: "● Cópia de segurança 10:42" (verde), "Guardando…" (laranja) ou "desligado/indisponível". Clicar nela abre a lista de cópias.

### Recuperação ao abrir
- Se o EduCAD foi fechado com alterações não salvas em arquivo (navegador fechado, travado, aba fechada, PC reiniciado sem perfil congelado), aparece **"Recuperar desenhos"**. Para cada cópia, mostra nome, data e hora, número de objetos e três opções:
  - **Recuperar**: abre o desenho, com o título marcado "(recuperado)", para salvar com Ctrl+S;
  - **Baixar .json**: guarda a cópia como arquivo sem substituir o desenho atual;
  - **Descartar**.
- Desenhos já salvos em arquivo (Ctrl+S, Salvar ou Exportar JSON) **não** são oferecidos de novo.

### Comandos
- `RECUPERAR` (`RECOVER`): lista todas as cópias de segurança deste navegador.
- `SAVETIME`: intervalo em minutos (0 desliga). A escolha é lembrada.
- `LIMPARRECUPERACAO`: apaga todas as cópias. Recomendado ao terminar a aula em **computadores compartilhados**, porque as cópias ficam no perfil do navegador daquele PC.

### Código
- Salvar e abrir passaram a usar duas funções reaproveitáveis, `buildDoc()` e `applyDoc()`, compartilhadas com a recuperação.
- Novo módulo `src/js/26-salvamento-automatico.js`.

### Testes
- `tests/test_autosave.py`: 25 testes novos, com o mesmo navegador fechado e reaberto, como faz o aluno.
- Os 432 testes anteriores continuam passando (457 no total).

### Limitações
- A cópia fica **só naquele navegador, naquele computador**. Ela não substitui o arquivo salvo nem acompanha o aluno para outro PC.
- Em laboratórios com **perfil de navegador congelado** (restaurado a cada reinício), a cópia sobrevive ao fechamento do navegador, mas não ao reinício do PC.

## v7.6 — PDF vetorial, configuração de página, anotação escalável e layouts no DXF (Layout, pacote L3)

### PDF vetorial em escala exata
- Botão **📄 PDF** na barra do layout, comando `PDF` ou Exportar → "PDF vetorial". Shift+clique no botão (ou "todos os layouts" no Exportar) gera **uma página por layout**, cada uma no seu tamanho de folha.
- O PDF é **gerado pelo próprio EduCAD**, sem rasterizar:
  - linhas, arcos e círculos como curvas;
  - textos como texto real (pesquisável e copiável);
  - hachuras e recortes das viewports.
- **1 mm no PDF = 1 mm na folha.** Para imprimir em escala, use "Tamanho real / 100%".
- Respeita o estilo de plotagem (monocromático, colorido ou tons de cinza), as espessuras em mm, as camadas que não imprimem e as camadas congeladas por viewport.
- Na impressão e no PDF, os textos saem no tamanho real; antes, um tamanho mínimo pensado para a tela podia aumentá-los.

### Configurar página (PAGESETUP)
- Botão **⚙ Página** ou comandos `PAGESETUP` / `PLOT`. Opções:
  - **folha de saída**: a mesma do layout, ou outra entre A4 e A0;
  - **área de plotagem**: folha inteira, área imprimível (margens) ou **janela** escolhida por dois cantos;
  - **escala de plotagem**: 1:1 (tamanho real) ou **ajustar à folha de saída**, por exemplo para imprimir uma prancha A3 numa impressora A4;
  - **centralizar** ou deslocar X/Y em mm;
  - estilo de plotagem.
- Um resumo mostra o tamanho de saída, a área e a escala resultante. A área de plotagem aparece tracejada em vermelho na folha.
- A configuração é salva com cada layout e vale para o PDF e para a impressão.

### Anotação escalável (como ANNOTATIVE / DIMSCALE 0 do AutoCAD)
- **Estilos de cota anotativos**: DDIM → aba Ajuste → "Anotativo (tamanho no papel)". Setas e textos ficam com o tamanho do estilo (por exemplo, 2,5 mm) **no papel, em qualquer viewport**, seja 1:50, 1:25 ou 1:100. As linhas de chamada (LEADER) seguem o estilo de cota.
- **Textos anotativos**: caixa "Anotativo" no editor de MTEXT e no painel de seleção. A altura digitada vale no papel.
- **Escala de anotação do modelo** na barra de status: define o tamanho com que as cotas e textos anotativos aparecem no Model e no DXF. Ela é salva no arquivo.
- No DXF, estilos anotativos saem com DIMSCALE 0, que no AutoCAD significa "escalar pelo layout".

### Layouts e viewports no DXF/DWG
- O DXF 2000 agora leva **todos os layouts**, com os nomes do EduCAD e o tamanho da folha. Também leva:
  - os objetos desenhados no papel (carimbo, notas, tabelas, cotas);
  - as **viewports** como entidades VIEWPORT: centro e altura da vista na escala certa, **escala travada**, **camadas congeladas** e **recorte poligonal** (com o contorno no papel).
- Abrindo no AutoCAD ou no ZWCAD (ou convertendo para DWG), a prancha chega montada.

### Testes
- `tests/test_layout_l3.py`: 30 testes novos. O PDF é conferido com o pypdf (tamanho da página, texto real, escala exata de 120,000 mm) e o DXF com o ezdxf (layouts, viewports, trava, congelamento, recorte, DIMSCALE 0).
- Os 402 testes anteriores continuam passando (432 no total).
- O GitHub Actions passou a instalar também o pypdf.

### Limitações
- O PDF usa a fonte Courier (padrão do PDF, monoespaçada como a do EduCAD). Caracteres fora do português/Latin-1 viram "?".
- Gerado no navegador, o PDF não foi testado em todas as impressoras. Confira a primeira impressão com uma régua.

## v7.5 — Viewports como no AutoCAD/ZWCAD (Layout, pacote L2)

### MVIEW completo
- `MV` (MVIEW) agora oferece **[Ajustar/Travar/Objeto/Poligonal/2/3/4]**, como no AutoCAD:
  - **canto e canto oposto**: viewport retangular;
  - **Ajustar** (Enter): viewport ocupando a área imprimível;
  - **2 / 3 / 4**: divide uma área (dois cantos, ou Enter para a área imprimível) em duas viewports lado a lado, em três (duas à esquerda e uma grande à direita) ou em quatro (2×2);
  - **Poligonal**: clique os vértices e Enter fecha; útil para recortar só a parte que interessa da planta;
  - **Objeto**: transforma uma polilinha fechada, círculo, elipse ou retângulo desenhado no papel no recorte da viewport, por exemplo um **detalhe circular ampliado**;
  - **Travar**: trava ou destrava a escala das viewports selecionadas.
- Cada nova viewport já vem centrada no desenho e na escala da NBR 8196 que cabe nela.
- Viewports poligonais têm grips nos vértices, e mudar a forma não desloca o desenho no papel. Recortes curvos, com muitos vértices, mostram só o grip de mover.

### Escala travada (🔒)
- Uma viewport travada não muda de escala nem de enquadramento: no MSPACE, o zoom e o pan ficam bloqueados (com aviso), e a barra de escala e o campo de escala também.
- Trava e destrava pelo **MVIEW > Travar** ou pela caixa **"Escala travada"** no painel de seleção.
- A borda da viewport mostra **🔒**.

### Camadas congeladas por viewport (como o VP Freeze do AutoCAD)
- Num layout, cada camada ganha o botão **❄**: congela aquela camada **só na viewport atual** (a selecionada, a que está em MSPACE ou a primeira).
- Exemplo: a planta geral mostra tudo e o detalhe esconde as linhas de construção.
- A borda da viewport mostra **❄** com o número de camadas congeladas, e o painel de seleção lista quais são.

### Camadas que não imprimem e camada VIEWPORTS
- Toda camada ganha o botão **🖨**: a camada continua visível na tela, mas **não sai na impressão**. Serve para linhas de construção, anotações de aula etc.
- As viewports passam a ficar na camada **VIEWPORTS**, criada automaticamente como "não imprime", como se faz no AutoCAD. Para imprimir as bordas, basta ligar o 🖨 dessa camada.
- Viewports de arquivos da v7.4 são movidas para essa camada automaticamente.
- O DXF 2000 exporta o indicador de plotagem da camada (grupo 290).

### Ajustes de interface
- A barra da página do layout não cobre mais o painel lateral.

### Testes
- `tests/test_layout_l2.py`: 22 testes novos.
- Os 380 testes anteriores continuam passando (402 no total).

## v7.4 — Espaço do papel no estilo AutoCAD/ZWCAD (Layout, pacote L1)

### A folha passa a ser um espaço de desenho
- O layout agora é desenhado na própria área de desenho, como no AutoCAD: folha branca sobre fundo cinza e a área imprimível tracejada.
- **Tudo o que se desenha num layout fica no papel, em mm e em escala 1:1**: linhas, polilinhas, textos, MTEXT, cotas, linhas de chamada, blocos e hachuras, com todos os comandos, OSNAPs, grips e desfazer.
- Cada espaço tem o seu **desfazer** e a sua **vista**: o Ctrl+Z no modelo não afeta o papel, e vice-versa.

### Viewports
- A viewport é um **objeto do papel**: mostra o modelo numa escala 1:n e pode ser selecionada, movida e redimensionada por grips.
- Ao redimensionar, o desenho fica parado no papel, como no AutoCAD.
- O layout novo já vem com uma viewport na área imprimível, centrada no desenho e na **escala da NBR 8196** mais próxima que caiba: 1:1, 1:2, 1:5, 1:10, 1:20, 1:25, 1:50, 1:75, 1:100, 1:200, 1:250, 1:500, 1:1000, 1:2000, 1:2500, 1:5000, 1:10000 ou ampliações 2:1, 5:1 e 10:1.
- A escala pode ser escolhida na barra da página, com "Outra…" para personalizar e "Ajustar ao desenho". Também pode ser editada no painel Seleção.
- **MSPACE**: um duplo clique na viewport entra na vista do modelo, onde a roda do mouse faz zoom e arrastar move a vista. Esc, duplo clique fora ou `PS` voltam ao papel. Também há os comandos `MS` e `PS`.
- **MVIEW** (`MV`): cria outras viewports por dois cantos, ou ajustada à área imprimível com Enter.
- A escala considera a unidade do desenho: com o desenho em metros, 1:1000 significa 1 m = 1 mm no papel.

### Vários layouts em abas
- Botão **＋** e comando `LAYOUT` criam layouts; **duplo clique** na aba renomeia.
- **Botão direito** na aba abre um menu: Novo, Renomear, Duplicar (com o conteúdo) e Excluir.
- Os **layouts são salvos no arquivo** (folha, margens, estilo de plotagem e tudo o que estiver no papel) e restaurados ao abrir.

### Página
- Folhas **A4 a A0** da NBR 10068, com orientação e margens da norma (25 mm à esquerda; 7 mm nas demais em A2 a A4, 10 mm em A0 e A1), editáveis.
- Toda a configuração da página fica na barra inferior do layout.

### Estilos de plotagem e espessuras
- Três estilos: **Monocromático** (padrão, como o monochrome.ctb), **Colorido** (branco e tons muito claros viram preto) e **Tons de cinza**.
- Valem na tela, na impressão e também para as cotas.
- As **espessuras de linha** são mostradas e impressas **em mm reais** (NBR 8403), dentro e fora das viewports.

### Carimbo ABNT
- O botão **🗂 Carimbo ABNT** (ou o comando `CARIMBO`) insere no papel:
  - a margem;
  - a legenda (NBR 10582), como bloco, com campos editáveis por duplo clique: instituição, curso, disciplina, título, desenhista, data, escala e folha.
- O campo **Escala** já vem preenchido com a escala da viewport, e a data com o dia atual.
- Uma viewport ainda não ajustada pelo usuário é reposicionada acima do carimbo.
- O antigo botão Legenda virou **📋 Tabela**: uma tabela de legenda desenhada no papel, com células editáveis.

### Impressão
- A folha é impressa em **alta resolução** (300 dpi, ou o máximo seguro em A1/A0), em escala real, com o estilo de plotagem e as espessuras em mm. As bordas das viewports e a grade não saem na impressão.

### Outros
- A exportação DXF/SVG, mesmo feita a partir de um layout, continua levando o desenho do modelo (o layout no DXF faz parte do pacote L3).
- `IMPORTDXF` e a abertura de arquivos voltam automaticamente para o modelo.

### Testes
- `tests/test_layout.py`: 37 testes novos.
- Os 343 testes anteriores continuam passando (380 no total). O teste de gravação do FILLET passou a conferir o arquivo salvo.

## v7.3 — Arquitetura modular, testes no GitHub, alta resolução e toque (pacote 4 da v7)

### Código dividido em módulos
- O código-fonte agora fica em `src/`: 24 módulos JavaScript numerados (`src/js/01-…` a `24-…`), os estilos em `src/css/app.css` e a estrutura da página em `src/app.html`.
- `python build.py` monta o **`index.html` de arquivo único** (o mesmo de sempre: funciona offline, por duplo clique e no GitHub Pages). Também gera `src/dev.html`, que carrega os módulos separados para desenvolvimento.
- `python build.py --check` confere se o `index.html` publicado corresponde aos módulos.
- A divisão foi feita sem alterar o comportamento: o arquivo único montado a partir dos módulos é idêntico ao anterior, byte a byte, antes das novidades desta versão.
- Removida uma declaração duplicada de função (`dimStyleOf`) que existia desde a v6.1.

### Testes automáticos no GitHub (GitHub Actions)
- `.github/workflows/testes.yml` roda a cada envio (push) e a cada pull request:
  1. confere se o `index.html` está atualizado em relação a `src/`;
  2. roda todas as baterias de testes no arquivo único;
  3. roda um teste rápido na versão modular (`src/dev.html`).
- O resultado aparece na aba **Actions** do repositório, e um selo verde ou vermelho aparece ao lado de cada envio.
- Novo `tests/run_all.py`: roda todas as baterias e mostra um resumo (`--alvo` e `--somente` permitem escolher o arquivo e as baterias).

### Alta resolução
- O desenho usa a resolução física da tela (`devicePixelRatio`): linhas e textos nítidos em telas Retina, 4K e celulares, sem alterar coordenadas, snaps ou seleção.
- A resolução se ajusta ao mover a janela para outro monitor ou ao mudar o zoom do navegador.

### Toque (tablets e celulares)
- **Toque** = clique (seleção, pontos, grips, opções); **arrastar com um dedo** move a vista; **pinça** com dois dedos dá zoom em torno do ponto entre os dedos.
- **Toque duplo** = duplo clique (edição de texto); **toque longo** = Enter (conclui polilinha, seleção, comandos), com vibração quando disponível.
- **Barra de toque**, que aparece no primeiro toque ou em telas sensíveis ao toque: ⏎ Enter, Esc, ↶ Desfazer, ⇧ Shift para o próximo toque, ⤢ Zoom extensão e ⌨ teclado da linha de comando.
- Botões da faixa de opções maiores no modo toque.

### Telas estreitas
- Abaixo de 900 px de largura, o painel lateral fica recolhido e o botão **☰ Painéis** o mostra sobre o desenho. A faixa de opções passa a rolar na horizontal.

### Testes
- `tests/test_plataforma.py`: 23 testes novos, cobrindo:
  - montagem modular;
  - tela 2× (resolução física, seleção e posição do desenho);
  - toque simulado (toque, dois toques, arrastar, pinça, toque longo, toque duplo e barra de toque);
  - tela estreita;
  - versão modular.
- Os 320 testes anteriores continuam passando (343 no total). Três baterias também foram conferidas na versão modular.

## v7.2 — Hachura por contorno, blocos, MTEXT, LEADER e importação de DXF (pacote 3 da v7)

### HATCH por ponto interno (como no AutoCAD)
- `H` (ou `BH`) pede **"Selecione um ponto interno"**: o EduCAD encontra o contorno fechado em volta do clique, mesmo formado por linhas, arcos e polilinhas separados que se cruzam.
- **Ilhas**: objetos fechados dentro da área (um círculo, por exemplo) ficam sem hachura.
- Opções:
  - **Selecionar objetos**: usa círculos, polilinhas fechadas, retângulos e elipses como contorno;
  - **Configurações**: abre o diálogo de padrões ABNT sem perder as áreas já escolhidas;
  - **Desfazer**: remove a última área.
- Pré-visualização em verde de cada área escolhida.
- Contorno aberto é avisado ("verifique se as linhas se encontram").
- A hachura acompanha MOVE, ROTATE, SCALE e MIRROR, mostra a área (descontando as ilhas) e é exportada como HATCH nativo com contorno e ilhas no DXF 2000.

### MTEXT (texto de várias linhas)
- `T` agora é **MTEXT**, como no AutoCAD; o texto de uma linha passou a ser `DT`.
- Dois cantos definem o quadro, e o texto quebra pela largura dele.
- Editor com várias linhas (Enter quebra a linha, Ctrl+Enter confirma), altura e **9 justificações**.
- Opções na linha de comando: [Altura/Justificar/Rotação/Largura].
- **Duplo clique** em qualquer texto, MTEXT ou linha de chamada abre o editor. Também há o comando `ED` (TEXTEDIT).
- Exportado como MTEXT nativo no DXF 2000.

### LEADER (linhas de chamada)
- `LE` (também `MLD`, `QLEADER`): ponta da seta → pontos seguintes → Enter → texto.
- Seta e cores seguem o estilo de cota atual (DDIM), com patamar horizontal e texto à direita ou à esquerda conforme a direção.
- Ideal para identificar elementos em plantas: "Poço de visita", "Dreno", "Canteiro 1".

### BLOCK e INSERT
- **BLOCK** (`B`): nome → ponto base → seleção → **[Manter/Converter em bloco/Apagar] <Converter>**.
- **INSERT** (`I`): nome (`?` lista os blocos) → ponto de inserção, com pré-visualização → escala → rotação.
- As referências de bloco funcionam com MOVE, COPY, ROTATE, SCALE, MIRROR, grips e seleção, e são salvas no JSON.
- **EXPLODE** de uma referência devolve os objetos do bloco.
- Nos arquivos DXF, SVG e na impressão, os blocos saem como a geometria correspondente.

### Importação de DXF
- **Abrir** aceita arquivos `.dxf` (R12 a 2018+, ASCII). Também há os comandos `DXFIN` (abre) e `IMPORTDXF` (anexa ao desenho atual).
- Importa:
  - LINE, CIRCLE, ARC, LWPOLYLINE e POLYLINE (com arcos), TEXT, MTEXT, ELLIPSE e SPLINE;
  - SOLID e LEADER;
  - INSERT, com os blocos, e HATCH, com contornos e ilhas;
  - DIMENSION, como geometria.
- Preserva camadas (cor, tipo e espessura de linha, ligada/desligada, bloqueada), cores por objeto (ACI e RGB), acentos (UTF-8 ou Windows-1252) e símbolos (`%%d`, `%%c`, `%%p`, `\U+`).
- **Unidades** convertidas para mm (polegada, pé, cm, m).
- Os tipos não suportados são listados ao final da importação.

### Seleção
- A janela **cruzando** agora usa a geometria real dos objetos. Uma linha diagonal que só passa perto da janela (dentro do retângulo envolvente) não é mais selecionada.

### Testes
- `tests/test_pacote3.py`: 40 testes novos, com mouse e teclado reais. Inclui arquivos DXF gerados pelo ezdxf e um teste de ida e volta (exportar e reabrir).
- Os 280 testes anteriores continuam passando (320 no total).

### Limitações conhecidas
- No DXF exportado, as referências de bloco saem explodidas (geometria correta, mas sem a definição BLOCK/INSERT).
- MLEADER, atributos de bloco (ATTDEF), imagens e objetos 3D não são importados; o aplicativo informa quantos foram ignorados.
- A detecção de contorno da hachura aproxima arcos e círculos por segmentos curtos.

## v7.1 — Polilinhas com arcos, PEDIT, JOIN, BREAK e STRETCH (pacote 2 da v7)

### Polilinhas com segmentos em arco
- A polilinha passou a ter **segmentos curvos**, com a mesma convenção do AutoCAD e do DXF (bulge por vértice).
- **PLINE** ganhou as opções **[Arco/Linha/Fechar/Desfazer]**. No modo Arco, cada novo ponto cria um arco tangente ao segmento anterior, com pré-visualização.
- Polilinhas com arcos funcionam em todo o aplicativo:
  - desenho, Layout, seleção e janela;
  - OSNAP: extremidade, meio do arco, centro, interseção, perpendicular e mais próximo;
  - grips: o grip do meio de um arco muda a curvatura, mantendo as pontas;
  - MOVE, COPY, ROTATE, SCALE e MIRROR (o espelho inverte o sentido do arco);
  - comprimento e área no painel de seleção;
  - exportação: LWPOLYLINE com bulge no DXF 2000, POLYLINE com bulge no R12 e arcos reais no SVG.

### FILLET e CHAMFER mantêm a peça inteira
- Concordar ou chanfrar dois lados vizinhos de uma polilinha ou retângulo **não explode mais o objeto**: ele continua uma única polilinha, com o arco ou chanfro incorporado, como no AutoCAD.
- A opção **Polilinha** de FILLET e CHAMFER trata todos os cantos de uma vez e mantém um único objeto. Cantos com segmentos curtos demais são informados e ignorados.

### OFFSET, TRIM, EXTEND e EXPLODE
- **OFFSET** de polilinhas com arcos: arcos concêntricos com raio ajustado e cantos reconectados. Funciona com polilinhas abertas e fechadas, como o contorno de um retângulo concordado.
- **TRIM** de polilinhas com arcos: remove o trecho entre os cortes, inclusive dentro de um arco, e mantém o restante como polilinha.
- **EXTEND**: estende polilinhas cuja ponta é reta. Ponta em arco é informada como ainda não suportada.
- **EXPLODE** (X) separa a polilinha em linhas e arcos.

### Novos comandos
- **PEDIT (PE)**:
  - **Fechar/Abrir**, **Unir (J)** (acrescenta linhas, arcos e polilinhas conectados), **Decurvar**, **Inverter** e **Desfazer**;
  - em linha ou arco, pergunta "Deseja transformá-lo em uma polilinha? <S>";
  - retângulos são tratados como polilinhas.
- **JOIN (J)**:
  - linhas colineares viram uma linha;
  - arcos de mesmo centro e raio viram um arco, ou um círculo se fecharem a volta;
  - peças encadeadas (linhas, arcos e polilinhas com pontas coincidentes) viram uma polilinha, fechada se as pontas se encontrarem.
- **BREAK (BR)**:
  - interrompe linhas, arcos, círculos (viram arco), polilinhas e retângulos;
  - o ponto de seleção é o 1º ponto de interrupção, e a opção **[Primeiro ponto]** permite outro;
  - **@** interrompe em um único ponto.
- **STRETCH (S)**:
  - estica pela **janela cruzando**: só os vértices dentro dela se movem;
  - objetos inteiramente dentro são movidos; retângulos parcialmente dentro viram polilinha;
  - cotas acompanham, com opção Deslocamento e pré-visualização.

### Testes
- `tests/test_polilinhas.py`: 34 testes novos, com mouse e teclado reais. Inclui validação do DXF com bulge pelo ezdxf.
- Os 246 testes anteriores continuam passando (280 no total). Três testes foram atualizados para o novo comportamento:
  - FILLET/CHAMFER de polilinha mantêm um único objeto;
  - `S` agora inicia o STRETCH.

## v7.0 — Motor de comandos no estilo AutoCAD (pacote 1 da v7)

### Linha de comando como no AutoCAD
- **Toda digitação sobre o desenho vai para a linha de comando**, e o comando só executa com **Enter ou Espaço**, como no AutoCAD. Os atalhos de tecla única, que disparavam ferramentas na hora e conflitavam com os aliases, foram removidos.
- **Espaço = Enter também dentro da linha de comando** (para comandos, opções e valores).
- **Aliases no padrão do AutoCAD**:
  - `E` = ERASE (antes era Elipse), `EL` = ELLIPSE e `REC` = RECTANG;
  - `R`/`RE` = REDRAW, `S` = STRETCH (previsto para o pacote 2) e `CP` = COPY;
  - `D` = DIMSTYLE, além de `DLI`, `DAL`, `DRA`, `DDI` e `DAN` para as cotas.

### Seleção dentro do comando (verbo → objeto) ou antes dele (objeto → verbo)
- Sem pré-seleção, o comando pede **"Selecione objetos"**. Valem clique, **janela** (arrastar da esquerda para a direita), **cruzando** (da direita para a esquerda), Shift+clique para remover e `Todos`. Enter conclui.
- Com pré-seleção, o comando vai direto ao primeiro ponto.

### Comandos reescritos (prompts com [opções], valores padrão e pré-visualização)
- **ERASE**: apaga a seleção.
- **MOVE**: ponto base → segundo ponto. Também aceita a opção **Deslocamento** (Enter no ponto base e digite `dx,dy`).
- **COPY**: cópias múltiplas, com **Desfazer** e **Matriz** (n itens por espaçamento ou **Ajustar** até um ponto).
- **ROTATE**: ângulo digitado ou pelo cursor, **Cópia** e **Referência** (ângulo de referência por valor ou dois pontos → novo ângulo ou Pontos). Antes usava a caixa do navegador.
- **SCALE**: fator digitado ou pelo cursor, **Cópia** e **Referência** (comprimento de referência → novo comprimento). Antes usava a caixa do navegador.
- **MIRROR**: dois pontos da linha de espelhamento e **"Apagar os objetos de origem? [Sim/Não] <Não>"**.
- **OFFSET**:
  - distância por valor ou dois pontos, ou **Através** (ponto de passagem);
  - **apaGar** origem, **Camada** (Atual/Origem), **Múltiplo** e **Desfazer**;
  - pré-visualização tracejada antes do clique.
- **CHAMFER**: agora na mesma sequência do FILLET:
  - **Distância** (d1, d2) e **Ângulo** (comprimento + ângulo), **Aparar**, **mÉtodo**, **Múltiplo**, **Polilinha** e **Desfazer**;
  - **Shift+clique** para canto vivo e pré-visualização.
  - Funciona com linhas e lados de polilinhas e retângulos.

### Em todos os comandos novos
- Pontos com OSNAP, ORTHO, POLAR, coordenadas (`x,y`, `@dx,dy`, `@d<a`) e distância direta na direção do cursor.
- **Esc** cancela sem alterar nada; cada operação é desfeita com um único Ctrl+Z.
- Raio, distâncias, modo de aparar e opções do OFFSET e do CHAMFER são lembrados e salvos no desenho.

### Testes
- `tests/test_comandos.py`: 47 testes novos, com mouse e teclado reais.
- Os 199 testes anteriores continuam passando (246 no total). O teste do `U` dentro do LINE foi ajustado: agora `U` + Enter, como no AutoCAD.

### Compatibilidade de hábitos
- Quem usava as teclas únicas antigas (`L`, `C`, `M`... sem Enter) precisa agora confirmar com **Enter ou Espaço**.
- `E` passou a apagar; a elipse é `EL`.
- `R` não abre mais o retângulo; use `REC`.

## v6.8 — TRIM e EXTEND no estilo do AutoCAD 2021+

### Modo Rápido (padrão, como no AutoCAD atual)
- `TR` e `EX` começam direto em **"Selecione o objeto a aparar/estender"**. Não é preciso escolher arestas antes: **todos os objetos funcionam como arestas**.
- **TRIM**: clique no trecho a remover; sai só a parte entre as interseções mais próximas.
- **EXTEND**: clique perto da ponta a prolongar; o objeto vai até a aresta mais próxima naquela direção. Um novo clique estende até a aresta seguinte.
- **Shift+clique inverte a operação**: estende dentro do TRIM e apara dentro do EXTEND.
- **Arrastar** desenha uma **cerca à mão livre**: todos os objetos que ela cruzar são aparados ou estendidos de uma vez.
- **Clique em área vazia** abre uma **janela Cruzando**: os objetos que ela cruza são processados.
- **TRIM rápido apaga** o objeto quando não há trecho delimitado a remover, como no AutoCAD.
- **Pré-visualização** ao passar o cursor: o que sai fica **vermelho** e o que fica, **verde**, com a indicação "aparar", "apagar objeto" ou "estender".
- O comando continua ativo após cada operação; **Enter/Espaço** encerra e **Esc** cancela.
- Cada clique, cerca ou janela é desfeito em **um único Ctrl+Z**.

### Opções (digitadas direto sobre o desenho)
- **T** (aresTas): passa ao modo Padrão e pede as arestas de corte ou de contorno; Enter sem escolher usa todas.
- **C** (Cruzando): janela por dois cantos.
- **O** (mOdo): Rápido ou Padrão. A escolha é lembrada e salva no desenho.
- **R** (apagaR, só no TRIM): apaga objetos sem sair do comando.
- **U** (Desfazer): desfaz a última operação sem sair do comando.

### Outros
- Objetos em camadas bloqueadas ou ocultas não são alterados.
- A seleção de objetos usa o ponto real do cursor; o OSNAP não desvia o clique.

### Testes
- `tests/test_trim_extend.py`: 26 testes novos, com mouse e teclado reais.
- Os 173 testes anteriores continuam passando (199 no total).

## v6.7 — FILLET no estilo AutoCAD

### Sequência igual à do AutoCAD
- `F` ou `FILLET` mostra as configurações atuais (`Modo = APARAR, Raio = 5`) e o prompt **"Selecione o primeiro objeto ou [Desfazer/Polilinha/Raio/Aparar/Múltiplo]"**.
- Depois vem **"Selecione o segundo objeto, ou Shift+clique para canto vivo, ou [Raio]"**.
- Não há mais caixa de diálogo: o raio e as opções vão pela linha de comando. As letras digitadas sobre o desenho vão direto para ela.
- **Pré-visualização**: o 1º objeto fica destacado. Ao passar sobre o 2º, o resultado aparece em verde antes do clique; se não for possível, aparece a mensagem de erro.
- A concordância mantém os **lados clicados** de cada objeto, como no AutoCAD.
- Opções:
  - **R** (Raio): valor digitado ou dois pontos clicados.
  - **T** (Aparar): Aparar ou Não aparar.
  - **M** (Múltiplo): várias concordâncias seguidas; Enter encerra.
  - **U** (Desfazer): desfaz a última concordância sem sair do comando.
  - **P** (Polilinha): concorda todos os vértices de uma polilinha ou retângulo de uma vez.
- **Shift+clique** no 2º objeto cria canto vivo (raio 0) sem mudar o raio configurado.
- Raio e modo de aparar são lembrados entre execuções e salvos no arquivo do desenho.
- Enter/Espaço aceita o padrão; Esc cancela; Enter após o comando repete o FILLET.

### Objetos suportados
- Linha + linha, linha + arco, linha + círculo, arco + arco, arco + círculo e círculo + círculo.
- Lados de **polilinhas e retângulos**, inclusive dois lados do mesmo objeto.
- Arcos são aparados ou estendidos; **círculos não são aparados**, como no AutoCAD.
- **Linhas paralelas** são unidas por um semicírculo, e o raio é ignorado, como no AutoCAD.
- **Raio 0** estende ou apara até o canto vivo, mantendo os lados clicados.
- Mensagens claras para raio muito grande, objeto concordado consigo mesmo e objetos sem ponto comum.
- O arco criado fica na camada e com as propriedades dos objetos, quando estão na mesma camada; caso contrário, na camada atual.

### Novo comando
- **X / EXPLODE**: converte polilinhas e retângulos selecionados em linhas.

### Limitação
- Polilinhas e retângulos concordados são convertidos em linhas e arcos independentes. No AutoCAD, continuam sendo uma única polilinha, com segmentos em arco. Polilinhas com arcos estão previstas para a v7.

### Testes
- `tests/test_fillet.py`: 31 testes novos, com mouse e teclado reais.
- Os 142 testes anteriores continuam passando (173 no total).

## v6.6 — Identificação do desenvolvedor

- **Sobre → Desenvolvedor**: novo cartão de identificação com nome, função, curso, universidade e campus. O visual segue a identidade do aplicativo.
- **Correção**: o e-mail de contato aparecia como "[email protected]", com link quebrado. Era um resíduo da proteção de e-mails do Cloudflare, e o script dela foi removido na v6.1. Agora o endereço aparece por extenso, com link `mailto:` funcional.
- Cache do aplicativo instalado atualizado para `educad-v6.6`: quem instalou o app recebe a nova versão automaticamente.
- Os 142 testes continuam passando.

## v6.5 — Tela cheia e aplicativo instalável

### Abertura em tela cheia
- O EduCAD abre com uma **tela inicial** com o botão **"Abrir aplicativo CAD em tela cheia"**. O clique leva o aplicativo a ocupar o monitor inteiro, sem abas, barra de endereços ou barras do navegador.
- Por segurança, nenhum navegador permite que uma página entre em tela cheia sozinha: é obrigatório um clique ou uma tecla do usuário. Por isso existe o botão.
- "Continuar na janela do navegador" abre normalmente. A opção "Não mostrar esta tela novamente" é lembrada. Um link com `?telacheia=1` sempre mostra a tela inicial.
- **Botão ⛶** na barra superior e comando `TELACHEIA` (também `FULLSCREEN` ou `FS`) alternam a tela cheia a qualquer momento.
- **Tecla Esc preservada para o CAD.** No Chrome e no Edge, durante a tela cheia, o Esc continua cancelando comandos; para sair, mantém-se o Esc pressionado. No Firefox e no Safari o navegador reserva o Esc para sair da tela cheia, e o aplicativo avisa isso.

### Tela limpa
- **Ctrl+0**, o botão **▭ Tela limpa** ou o comando `LIMPA` ocultam a faixa de opções e o painel direito, como o CLEANSCREEN do AutoCAD. Ficam só a área de desenho, a linha de comando e a barra de status.

### Aplicativo instalável (PWA)
- No Chrome e no Edge, a partir do GitHub Pages, aparece o botão **⬇ Instalar** (ou o comando `INSTALAR`).
- Instalado, o EduCAD ganha ícone na área de trabalho e no menu Iniciar e abre em **janela própria**, sem abas nem barra de endereços, como um programa do computador.
- Funciona **sem internet** depois da primeira visita. Novas versões publicadas são baixadas automaticamente quando há conexão.
- Novos arquivos: `manifest.webmanifest`, `sw.js` e `icons/`.

### Atalhos para laboratório (`atalhos/`)
- Arquivos `.bat` (Windows) e `.desktop` (Linux) abrem o EduCAD no Edge ou no Chrome em modo aplicativo e tela cheia.
- Há também uma versão em **modo quiosque**, travada em tela cheia, para avaliações. Instruções em `atalhos/LEIA-ME.md`.

### Testes
- `tests/test_tela.py` (18 testes):
  - tela inicial, entrada e saída da tela cheia, comando, botão e tecla Enter;
  - preferência lembrada e tela limpa, com a área de desenho crescendo;
  - manifesto e ícones;
  - service worker ativo;
  - **instalabilidade conferida pelo próprio Chrome**;
  - abertura sem internet.
- Os 124 testes anteriores continuam passando (142 no total).

## v6.4 — Edição e precisão

### Grips (alças de edição)
- Ao selecionar objetos aparecem alças azuis, como no AutoCAD. Elas ficam rosa sob o cursor (e o atraem) e vermelhas quando ativas.
- Clique numa alça (ou arraste-a) para editar. **Espaço/Enter** alterna entre os modos **STRETCH → MOVE → ROTATE → SCALE → MIRROR**.
- O prompt segue o formato do AutoCAD: `** STRETCH ** Especifique o ponto de estiramento ou [Base/Copiar/Desfazer/Sair]`.
  - `C` faz cópias múltiplas; `B` define outro ponto base; `X` sai.
  - Aceita coordenadas (`@10,0`, `@25<45`), distância na direção do cursor, ângulo (ROTATE) e fator (SCALE, inclusive com vírgula decimal).
- Alças por tipo de objeto:
  - linha: extremidades e meio;
  - círculo: centro e quadrantes (raio);
  - arco: centro, extremidades e raio;
  - retângulo e hachura: cantos e lados;
  - polilinha: vértices e meios de segmento;
  - elipse: centro e eixos;
  - texto: ponto de inserção;
  - cotas: pontos de origem e posição da linha de cota.
- Alças coincidentes de objetos diferentes (duas linhas que se tocam) são estiradas juntas.
- **Esc** cancela a edição pela alça; um segundo **Esc** limpa a seleção.
- Botão **GRIPS** liga/desliga as alças. Acima de 100 objetos selecionados elas não aparecem, por desempenho (como GRIPOBJLIMIT).
- Cada edição por grip é desfeita em um único Ctrl+Z.

### OSNAP
- Novos modos:
  - **QUADRANT**: círculos, arcos e elipses. Antes, os quadrantes apareciam como "endpoint".
  - **PERPENDICULAR**: linhas, polilinhas, retângulos, círculos e arcos.
  - **TANGENT**: círculos e arcos, a partir do último ponto.
  - **NEAREST**: projeção exata sobre o objeto, com prioridade menor que os demais.
- **F3** liga/desliga todos os snaps de objeto. **F9** passa a controlar só o snap de grade.
- Substituição pela linha de comando, como no AutoCAD: durante um comando, digite `END`, `MID`, `CEN`, `INT`, `QUA`, `PER`, `TAN`, `NEA` ou `NON` para forçar o modo no próximo ponto.
- Novos marcadores visuais (⊥ perpendicular, ◇ quadrante, tangente, ampulheta para o mais próximo) e rótulos com o nome do AutoCAD.

### Propriedades
- **ByLayer** em cor, espessura e tipo de linha, e passa a ser o **padrão dos novos objetos**. O objeto herda a aparência da camada, e mudar a camada atualiza todos os objetos ByLayer.
- Clique na bolinha colorida de uma camada para mudar a sua cor.
- **Painel contextual**: sem seleção, define as propriedades dos novos objetos. Com seleção, edita os objetos selecionados (camada, cor, espessura e linha), com desfazer. Valores diferentes entre os objetos aparecem como **\*VARIA\***.
- **Geometria editável** no painel SELEÇÃO, para um objeto selecionado:
  - linha: coordenadas, comprimento e ângulo;
  - círculo: centro, raio e diâmetro, mais perímetro e área;
  - arco: centro, raio e ângulos, mais comprimento;
  - retângulo: posição, largura e altura;
  - elipse: centro, semieixos e rotação;
  - texto: conteúdo, altura, rotação e posição;
  - polilinha: vértices, comprimento, área e a opção Fechada;
  - hachura: ângulo e espaçamento;
  - cota: medida e estilo.
- Valores inválidos são destacados e recusados. Cada alteração pode ser desfeita.

### Outros
- **DXF 2000**: objetos ByLayer são exportados como ByLayer; cores, espessuras e tipos explícitos continuam explícitos.
- O painel direito agora rola, em vez de espremer a lista de camadas.

### Testes
- `tests/test_edicao.py`: 39 testes novos, com mouse e teclado reais no Chromium.
- Os 85 testes anteriores continuam passando (124 no total).

### Compatibilidade
- Desenhos antigos abrem normalmente. Seus objetos mantêm as cores explícitas que já tinham; só os objetos novos nascem ByLayer.

## v6.3 — Exportação DXF 2000 e caminho para DWG

### Novo: DXF 2000 (AC1015), o formato padrão de exportação
Disponível em **Exportar** (ou pelos comandos `EXPORT`/`EXP`) e diretamente pelo comando `DXFOUT`. Abre no AutoCAD 2000 ou superior, no ZWCAD, no BricsCAD, no DraftSight, no LibreCAD e no QGIS. Em relação ao DXF R12 da v6.2, o arquivo agora preserva:

- **Entidades nativas**: polilinhas e retângulos como LWPOLYLINE (polígonos sem vértice duplicado), ELLIPSE com rotação, SPLINE (a curva do EduCAD convertida exatamente em B-spline cúbica), HATCH, TEXT com rotação, LINE, CIRCLE e ARC.
- **Cotas editáveis** (entidades DIMENSION): linear horizontal e vertical, alinhada, raio, diâmetro e angular por 3 pontos. Cada cota leva a geometria exata exibida no EduCAD (bloco `*D`), e o CAD de destino continua tratando-a como cota (medida, estilo, edição).
- **Estilos do DDIM como DIMSTYLE**: tamanho de texto e de setas, afastamentos, escala global, precisão, separador decimal, supressão de zeros, prefixo e sufixo, fator de escala, tolerâncias, unidades alternativas, cores e espessuras. O estilo atual vira `$DIMSTYLE`.
- **Aparência**: cor RGB verdadeira (além da cor ACI mais próxima), espessura de linha (lineweight) e tipo de linha (CENTER, HIDDEN, DASHED, PHANTOM, DOT, DASHDOT, DIVIDE) por objeto e por camada.
- **Camadas** com cor, tipo, espessura e estados ligada/desligada e bloqueada.
- **Hachuras** com padrões predefinidos do AutoCAD/ZWCAD (ANSI31, NET, DOTS, DASH), escalados para o espaçamento usado no EduCAD.
- **Unidades** em milímetros (`$INSUNITS`) e vista inicial ajustada ao desenho.
- **Textos com acentos** gravados em Windows-1252 (página de código declarada no arquivo). Caracteres fora dela usam a notação `\U+XXXX` do AutoCAD; °, Ø e ± usam `%%d`, `%%c` e `%%p`.
- **Opções no diálogo**: exportar cotas e hachuras como entidades nativas (padrão) ou explodidas em linhas, sólidos e textos, para programas que não as suportam.
- O nome do arquivo segue o nome do desenho aberto.

### DWG
O DWG é um formato binário fechado. Gravá-lo no navegador exigiria a biblioteca comercial da ODA ou a LibreDWG (GPL, gravação experimental e incompatível com a licença MIT). Por isso, a opção **DWG** (ou o comando `DWGOUT`) gera um DXF 2000 completo e abre um guia de conversão:

- **AutoCAD ou ZWCAD**: Abrir o DXF → Salvar como DWG.
- **ODA File Converter** (gratuito): conversão em lote de DXF para DWG, com escolha da versão.
- **BricsCAD, DraftSight ou QCAD Pro**: também abrem o DXF e salvam em DWG.

### Outros
- O DXF R12 continua disponível ("compatibilidade máxima"), útil para máquinas CNC e programas antigos.
- **Correção**: a hachura de linhas era desenhada na tela com o ângulo espelhado em relação ao DXF e ao SVG. Agora 45° é "/" em todos, como no AutoCAD.

### Testes
- `tests/test_dxf.py` (23 testes): usa o diálogo real de exportação e valida o arquivo com ezdxf em leitura estrita e auditoria. Verifica entidades, camadas, cores RGB, espessuras, tipos de linha, estilos de cota, medidas das cotas (iguais às do EduCAD), acentos, hachuras, as opções explodidas, o fluxo DWG, o R12, o comando DXFOUT e o desenho vazio.
- O arquivo também foi aberto e renderizado no LibreCAD 2.2 durante o desenvolvimento.
- Os 62 testes das versões anteriores continuam passando.

### Limitações conhecidas
- O fundo sob o texto da cota (opção do DDIM) não é exportado. Setas do tipo "ponto" e "aberta" aparecem corretas, mas o AutoCAD as substitui por setas preenchidas se a cota for regenerada (traço oblíquo e preenchida são preservados).
- Exporta apenas o espaço modelo. O Layout (folha e viewport) não é exportado.
- O LibreCAD redesenha as cotas por conta própria e ignora o separador decimal e a cota angular. Também não exibe os padrões NET e DOTS. AutoCAD e ZWCAD usam a geometria gravada no arquivo.
- Não foi possível testar no AutoCAD e no ZWCAD neste ambiente. Os arquivos seguem a estrutura de referência do DXF 2000 e passam na auditoria do ezdxf.

## v6.2 — Estilos de cota (DDIM) e início em branco

### Novo: gerenciador de estilos de cota (DDIM)
Pode ser aberto pelos comandos `DDIM`, `DIMSTYLE` ou `DST`, pelo botão **DimStyle** da faixa de opções ou pelo ⚙ ao lado de "Est. cota" no painel de propriedades.

- **Gerenciador**: lista de estilos (★ = atual, com contagem de cotas em uso) e filtro "Todos / Em uso". Mostra uma pré-visualização com peça de exemplo cotada (linear, alinhada, diâmetro, raio e angular) e um resumo do estilo. Botões: Definir atual, Novo, Modificar, Renomear, Excluir e Aplicar à seleção.
- **Novo estilo**: nome, "Começar com" (estilo-base) e opção de já defini-lo como atual.
- **Editor em 7 abas**, como no AutoCAD, com pré-visualização ao vivo:
  - *Linhas*: cor e espessura da linha de cota e das extensões, supressões, prolongamento, afastamento da origem e comprimento fixo.
  - *Símbolos e setas*: seta preenchida, aberta, aberta 90°, traço oblíquo, ponto ou nenhuma; tamanho; marca de centro (marca ou linha de centro).
  - *Texto*: fonte, cor, altura, fundo sob o texto, posição vertical e horizontal, afastamento e alinhamento (horizontal, alinhado ou ISO).
  - *Ajuste*: melhor ajuste (setas e/ou texto vão para fora quando não cabem) ou manter dentro; linha entre extensões; **escala global**.
  - *Unidades primárias*: formato, unidade exibida (mm, cm, m, pol.), precisão, **separador decimal** (ponto, vírgula ou espaço), arredondamento, prefixo e sufixo, fator de escala da medida e supressão de zeros. Para ângulos: graus decimais, graus/min/seg, grados ou radianos, com precisão própria.
  - *Unidades alternativas*: multiplicador, precisão, prefixo, sufixo e posição.
  - *Tolerâncias*: simétrica (±), desvio (+/−, empilhado), limites (máx./mín.) e básica (em caixa).
- Cada campo mostra a **variável equivalente do AutoCAD** (DIMASZ, DIMTXT, DIMDSEP etc.), como apoio didático.
- Cancelar descarta as alterações. Valores inválidos são destacados e impedem salvar.
- Estilos de fábrica: **Standard** e **ABNT** (vírgula decimal e zeros finais suprimidos).

### Motor de cotas reescrito
- Um único gerador de geometria desenha as cotas na tela, na pré-visualização durante a criação, no Layout, na seleção e na exportação DXF/SVG. O que se vê é o que se exporta.
- **Tamanhos reais**: setas, textos e afastamentos em mm do desenho × escala global, como no AutoCAD. Na v6.1, um fator interno de 0,1 deixava as cotas com tamanho dependente do zoom. Na tela há uma altura mínima de leitura; a exportação e a impressão usam o tamanho real.
- **Cotas associativas ao estilo**: modificar um estilo redesenha todas as cotas que o usam.
- **Valor medido a partir da geometria** (linear, alinhada e angular): escalar ou girar a cota atualiza o valor.
- Cota angular: o lado do cursor define o setor medido (por exemplo, 90° ou 270°) e a posição do arco. Linhas de extensão são desenhadas quando o arco passa além das pernas.
- Raio e diâmetro: texto dentro ou fora do círculo, linha de chamada horizontal ou alinhada e marca de centro.
- Seleção por clique em qualquer parte da cota, inclusive no texto.

### Integração
- Os estilos de cota são **salvos no arquivo JSON** e restaurados ao abrir. Arquivos antigos abrem com os estilos padrão. Novo documento redefine os estilos.
- Painel de propriedades: seletor "Est. cota". Com cotas selecionadas, aplica o estilo a elas (com desfazer).

### Início em branco
- O aplicativo abre com a área de desenho **vazia**. O desenho de exemplo continua disponível pelo comando `DEMO`.

### Testes
- `tests/test_cotas.py`: 30 testes do DDIM e do motor de cotas, incluindo DXF validado com ezdxf.
- `tests/test_navegador.py`: os 32 testes de regressão da v6.1 continuam passando.

### Observação de compatibilidade
- Em desenhos da v6.1, as cotas passam a ser exibidas em tamanho real (setas e textos de 2,5 mm). Se ficarem pequenas ou grandes demais para a escala do desenho, ajuste a **Escala global** na aba Ajuste do DDIM.

## v6.1 — Estabilização

Versão de correção da v6.0. Sem novos comandos, exceto Espaço = Enter. Todas as correções foram verificadas no Chromium por `tests/test_navegador.py` (32 testes).

### Críticas
- **Undo/Redo**: Ctrl+Z desfazia duas operações e o Ctrl+Y restaurava só uma, com perda de trabalho. Agora há um único modelo: o estado anterior é salvo antes de cada mutação. FILLET e CHAMFER passam a ser desfeitos num único passo. O limite subiu de 60 para 100 passos.
- **Atalhos dentro de diálogos**: digitar no diálogo de TEXTO (ou de camadas, cotas etc.) trocava de ferramenta e o texto não era inserido. O Backspace apagava os objetos selecionados. Os atalhos agora ficam inativos em campos de formulário e com diálogos abertos. Enter confirma o texto e Esc fecha o diálogo.
- **Exportação DXF**: só eram gravados LINE, CIRCLE, ARC e TEXT. Agora o DXF R12 (AC1009) inclui retângulos, polilinhas, polígonos, elipses e splines (como POLYLINE), hachuras (contorno + linhas/pontos) e cotas (linhas, setas SOLID e textos). Também inclui tipos de linha (DASHED, CENTER, HIDDEN...), cores ACI mais próximas, camadas desligadas e bloqueadas, acentos (`\U+XXXX`) e símbolos (`%%c`, `%%d`). As opções "DXF 2007+" e "DWG" foram removidas, porque geravam arquivos inválidos ou enganosos.

### Altas
- ROTATE e MIRROR agora tratam corretamente arcos (ângulos), retângulos (convertidos em polilinha fechada), elipses (rotação), splines, textos (rotação) e cotas. Antes, splines e cotas eram ignoradas.
- ARC por 3 pontos em sentido horário gerava o arco complementar.
- ELLIPSE ignorava a inclinação do eixo maior. Agora tem rotação no desenho, no snap, na seleção, no Layout e na exportação.
- IDs repetidos após abrir um arquivo JSON.
- XSS: nomes de camada vindos de um JSON eram inseridos como HTML. O arquivo agora também é validado antes de carregar.
- ORTHO e POLAR anulavam o OSNAP. Agora o OSNAP tem prioridade, como no AutoCAD.
- O snap de interseção era O(n²) a cada movimento do mouse (cerca de 100 ms com 2.000 linhas). Agora só considera objetos próximos ao cursor (cerca de 2 ms).

### Médias
- OFFSET em polilinha criava uma cópia sobreposta. Agora funciona em polilinhas abertas e fechadas. Spline é recusada com aviso, e distâncias que inverteriam o objeto são bloqueadas.
- COPY com `@dx,dy` ou com distância digitada usava o cursor como base, e não o ponto base.
- FILLET e CHAMFER alteravam a extremidade errada quando o clique era longe do canto. FILLET com raio 0 cria canto vivo.
- FILLET aceitava clicar em arco ou círculo e depois recusava. Agora só aceita linhas, com mensagem explicativa.
- A seleção por janela não incluía textos e cotas, e o Zoom Fit os ignorava.
- O clique de seleção usava o ponto com snap e às vezes "escorregava" do objeto.
- O clique para selecionar texto ficava abaixo do texto. Texto selecionado agora é destacado.
- Excluir uma camada apagava seus objetos sem confirmação nem undo. Agora pede confirmação e move os objetos para a camada 0.
- Aviso ao fechar a aba com alterações não salvas.
- O `U` dentro do LINE podia retomar de uma linha que não era da cadeia atual.
- SVG: `viewBox` ajustado ao desenho (antes fixo em ±500), unidades em mm, arcos, splines, hachuras e cotas, e texto escapado.
- PNG: fundo preservado, sem pré-visualização nem anotações do modo didático.
- Layout: splines não eram impressas, e elipses e textos perdiam a rotação.

### Baixas
- Removido o script `/cdn-cgi/...email-decode.min.js`, resíduo do Cloudflare que gerava erro 404.
- Corrigido o seletor CSS inválido `.#cw.pan-active`.
- Removido o listener de Enter sem efeito.

### Novo
- **Espaço = Enter** fora de campos de texto: finaliza o comando ou repete o último, como no AutoCAD.

### Limitações conhecidas (previstas para a v7)
- ROTATE e SCALE ainda usam caixa de diálogo do navegador, sem pré-visualização nem opção Reference.
- Atalhos de tecla única no desenho divergem do AutoCAD (`E` = Elipse, `S` = Select, `R` = Retângulo). Prompts sem opções `[ ]`.
- Sem grips editáveis, BLOCK/INSERT, EXPLODE, STRETCH, líderes, ByLayer real nem edição de propriedades da seleção.
- Hachura somente retangular. Ao girar, preserva a orientação do contorno e gira o padrão.
- FILLET e CHAMFER apenas entre linhas. Cotas não associativas.
- Seleção por janela/crossing baseada em retângulo envolvente.
- Sem suporte a toque e sem nitidez em telas HiDPI.
