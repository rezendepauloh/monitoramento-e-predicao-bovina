/**
 * Glossário Técnico completo do ecossistema Monitoramento e Predição Bovina.
 * Organizado por categorias lógicas com explicações acessíveis em Português (PT-BR).
 */

export const GLOSSARY_SECTIONS = [
  {
    id: 'ai-algorithms',
    icon: '🤖',
    title: 'Algoritmos de Inteligência Artificial (Classificação)',
    description:
      'Modelos supervisionados de Aprendizado de Máquina (scikit-learn) que aprendem a reconhecer o comportamento do bovino a partir dos sinais do colar.',
    items: [
      {
        term: 'Random Forest',
        code: 'random_forest',
        tag: 'Baseline Dissertação · Ensemble',
        summary: 'Floresta aleatória de múltiplas árvores de decisão independentes que votam juntas.',
        details:
          'Cria 150 árvores de decisão treinadas em recortes diferentes dos dados e escolhe o comportamento mais votado entre elas. É muito resistente a ruídos dos sensores, lida bem com relações não-lineares e foi um dos algoritmos de maior destaque no benchmark.'
      },
      {
        term: 'Extra Trees',
        code: 'extra_trees',
        tag: 'Moderno · Ensemble',
        summary: 'Semelhante ao Random Forest, mas sorteia os pontos de corte de forma ainda mais aleatória.',
        details:
          'Sigla para Extremely Randomized Trees. Ao escolher divisões aleatórias em vez de buscar sempre o corte ótimo em cada nó, reduz ainda mais o risco de memorizar ruído (overfitting), treina rápido e costuma empatar ou superar o Random Forest em sensores IMU.'
      },
      {
        term: 'HistGradientBoosting',
        code: 'hist_gb',
        tag: 'Moderno · Boosting (estilo LightGBM)',
        summary: 'Constrói árvores em sequência, onde cada nova árvore tenta corrigir os erros das anteriores.',
        details:
          'Versão baseada em histogramas do Gradient Boosting no scikit-learn. Agrupa valores contínuos em faixas para ficar dezenas de vezes mais rápido em centenas de milhares de linhas, aceita valores ausentes nativamente e usa parada antecipada (early stopping) para evitar superajuste.'
      },
      {
        term: 'Decision Tree (Árvore de Decisão)',
        code: 'decision_tree',
        tag: 'Baseline Dissertação',
        summary: 'Fluxograma automático de perguntas "se... então..." sobre os valores dos sensores.',
        details:
          'Exemplo intuitivo: "Se a velocidade for menor que 0,1 m/s e o pitch do pescoço estiver baixo, então o boi está comendo ou deitado". É muito rápida e fácil de interpretar, mas isoladamente erra mais do que conjuntos de árvores (ensembles).'
      },
      {
        term: 'Logistic Regression (Regressão Logística)',
        code: 'logistic_regression',
        tag: 'Baseline Dissertação · Linear',
        summary: 'Modelo linear que calcula a probabilidade de cada comportamento usando uma soma ponderada dos atributos.',
        details:
          'Apesar do nome "regressão", é um classificador. Atribui um peso para cada sensor e separa as classes por fronteiras retas (hiperplanos). Serve como referência simples: quando modelos de árvore vão muito melhor que ela, confirma que os padrões do comportamento são complexos e não-lineares.'
      },
      {
        term: 'K-Nearest Neighbors (KNN)',
        code: 'knn',
        tag: 'Baseline Dissertação · Distância',
        summary: 'Classifica uma leitura olhando os 15 exemplos mais parecidos (vizinhos mais próximos) do treino.',
        details:
          'Compara a distância matemática entre o instante atual e todos os registros guardados no treinamento (usando peso inverso à distância). Em bases com 250 mil+ linhas torna-se bem mais lento na hora da predição, por isso é opcional no benchmark rápido.'
      },
      {
        term: 'Pipeline, SimpleImputer e StandardScaler',
        code: 'sklearn.pipeline.Pipeline',
        tag: 'Pré-processamento no Treino',
        summary: 'Esteira fechada que preenche falhas e padroniza escalas estritamente dentro de cada fold.',
        details:
          'O SimpleImputer substitui leituras faltantes (NaN) pela mediana calculada apenas nos dados de treino; o StandardScaler coloca sensores de escalas diferentes (ex.: GPS e giroscópio) na mesma régua (média 0, desvio 1). Tudo roda dentro do Pipeline para impedir qualquer vazamento de informação do teste.'
      },
      {
        term: 'Balanceamento de Classes',
        code: 'class_weight="balanced"',
        tag: 'Equilíbrio de Comportamentos',
        summary: 'Dá mais peso aos comportamentos raros para o modelo não ignorá-los.',
        details:
          'No pasto, o animal passa muito mais tempo "Comendo/Procurando" do que "Andando" ou "Ruminando (Em pé)". Sem balanceamento, um modelo poderia chutar sempre a classe majoritária e parecer bom na acurácia. O peso balanceado penaliza mais os erros nas classes minoritárias.'
      }
    ]
  },
  {
    id: 'metrics-validation',
    icon: '📊',
    title: 'Métricas de Avaliação e Validação Científica',
    description:
      'Indicadores usados no Dashboard e no Raio-X para medir se o modelo realmente aprendeu a reconhecer comportamentos em bovinos nunca vistos.',
    items: [
      {
        term: 'Acurácia (Accuracy)',
        code: 'accuracy',
        tag: 'Métrica Global',
        summary: 'Percentual total de leituras classificadas corretamente sobre todas as amostras.',
        details:
          'Fácil de entender, mas pode enganar quando uma classe domina o dataset (por exemplo, se 60% das linhas forem "Comendo", um modelo preguiçoso que só responde "Comendo" já faria 60%). Por isso sempre olhamos junto a Acurácia Balanceada e o Macro F1.'
      },
      {
        term: 'Acurácia Balanceada',
        code: 'balanced_accuracy',
        tag: 'Métrica Justa p/ Desbalanceamento',
        summary: 'Média do índice de acerto (Recall) de cada comportamento, dando o mesmo peso a todos.',
        details:
          'Independentemente de "Comendo" ter 160 mil amostras e "Andando" ter 5 mil, cada comportamento vale exatamente 1/6 da nota final. Mostra se o modelo consegue acertar tanto comportamentos frequentes quanto os raros.'
      },
      {
        term: 'Precision (Precisão)',
        code: 'precision',
        tag: 'Métrica por Classe',
        summary: 'Quando o modelo afirma que o boi está em um comportamento, qual a porcentagem de vezes em que acertou?',
        details:
          'Mede a confiabilidade do alerta: Precisão alta em "Andando" significa poucos alarmes falsos (raramente diz que o animal está andando quando ele na verdade está parado).'
      },
      {
        term: 'Recall (Revocação / Sensibilidade)',
        code: 'recall',
        tag: 'Métrica por Classe',
        summary: 'De todas as vezes em que o comportamento realmente aconteceu no pasto, quantos % o modelo detectou?',
        details:
          'Mede a cobertura: Recall alto em "Ruminando (Deitado)" significa que o modelo conseguiu capturar quase todos os momentos reais de ruminação, deixando poucos escaparem.'
      },
      {
        term: 'F1-Score',
        code: 'f1_score',
        tag: 'Métrica por Classe',
        summary: 'Média harmônica entre Precision e Recall — só fica alta se ambas forem boas ao mesmo tempo.',
        details:
          'Se um modelo tiver 95% de Precisão mas só 10% de Recall, a média aritmética enganaria (52,5%), mas o F1-Score cai para ~18%, expondo o desequilíbrio. É o principal termômetro de qualidade por comportamento.'
      },
      {
        term: 'Macro F1',
        code: 'macro_f1',
        tag: 'Métrica Principal do Ranking',
        summary: 'Média simples do F1-Score de todas as 6 classes, sem favorecer classes gigantes.',
        details:
          'É a métrica mais rigorosa do projeto: trata "Andando" e "Ruminando (Em pé)" com a mesma importância de "Comendo/Procurando". Por padrão, a tabela de Benchmark ordena os modelos pelo maior Macro F1.'
      },
      {
        term: 'Weighted F1',
        code: 'weighted_f1',
        tag: 'Métrica Ponderada',
        summary: 'Média do F1-Score ponderada pela quantidade de amostras (Suporte) de cada comportamento.',
        details:
          'Reflete o desempenho típico no tempo real do pasto (onde comportamentos mais frequentes pesam mais na média), mas penaliza menos erros em classes raras do que o Macro F1.'
      },
      {
        term: 'Suporte (Support)',
        code: 'support',
        tag: 'Contagem Real',
        summary: 'Número exato de registros reais de cada comportamento presentes na avaliação daquele cenário.',
        details:
          'Ajuda a interpretar o F1-Score: um erro em uma classe com suporte de 5.000 amostras afeta a taxa percentual muito mais rápido do que em uma classe com 160.000 amostras.'
      },
      {
        term: 'Matriz de Confusão',
        code: 'confusion_matrix',
        tag: 'Diagnóstico Visual',
        summary: 'Tabela que cruza o comportamento real (linhas) com o que a IA previu (colunas).',
        details:
          'A diagonal principal em verde mostra os acertos perfeitos. Células vermelhas fora da diagonal revelam quais comportamentos o modelo mais confunde entre si — por exemplo, "Em pé (parado)" confundido com "Comendo/Procurando".'
      },
      {
        term: 'StratifiedGroupKFold (5-fold CV)',
        code: 'StratifiedGroupKFold',
        tag: 'Rigor Científico',
        summary: 'Validação cruzada em 5 rodadas mantendo cada animal/experimento inteiro ou no treino ou no teste.',
        details:
          'Divide os grupos (group_id) em 5 fatias preservando a proporção dos comportamentos (estratificado). Em cada rodada, o modelo treina em 4 fatias e é testado em animais completamente inéditos da 5ª fatia — provando que ele generaliza para bois que nunca viu.'
      },
      {
        term: 'Data Leakage (Vazamento de Dados)',
        code: 'data_leakage',
        tag: 'Erro Evitado',
        summary: 'Quando informações do teste "vazam" para o treino e inflam artificialmente a nota do modelo.',
        details:
          'Se usássemos um sorteio aleatório (KFold comum) em dados de sensores coletados segundo a segundo, o segundo 10:00:01 cairia no treino e o 10:00:02 no teste — quase idênticos! O modelo tiraria 99% decorando o animal, mas falharia no pasto real. O StratifiedGroupKFold elimina isso.'
      },
      {
        term: 'Importância de Atributos & Tempo CV',
        code: 'feature_importances_ · elapsed_seconds',
        tag: 'Interpretabilidade & Custo',
        summary: 'Mostra quais sensores mais ajudaram a decidir e quanto tempo durou a validação completa.',
        details:
          'A Importância de Atributos (no gráfico do modelo campeão) indica o peso de cada coluna (ex.: acc_mag, pitch_deg, lat) nas decisões da árvore. Já o Tempo CV (elapsed_seconds) mede quantos segundos o computador levou para rodar todos os 5 folds de treino + teste.'
      }
    ]
  },
  {
    id: 'imu-features',
    icon: '🧠',
    title: 'Sensores IMU, Física do Movimento & Janelas Deslizantes',
    description:
      'Atributos extraídos da Unidade de Medição Inercial presa ao pescoço do animal — capturam postura da cabeça, vibração de mastigação e esforço físico.',
    items: [
      {
        term: 'IMU (9-DOF)',
        code: 'IMU · 9 Degrees of Freedom',
        tag: 'Sensor do Colar',
        summary: 'Módulo inercial com 3 sensores de 3 eixos cada (total = 9 graus de liberdade).',
        details:
          'Reúne Acelerômetro (força/gravidade), Giroscópio (velocidade de rotação) e Magnetômetro (bússola 3D) em um único chip preso ao pescoço do bovino.'
      },
      {
        term: 'Acelerômetro (3 eixos)',
        code: 'ax, ay, az',
        tag: 'IMU Bruto (Lomba)',
        summary: 'Medem a aceleração (movimento + gravidade) nos eixos X (frente/trás), Y (lados) e Z (cima/baixo).',
        details:
          'Mesmo com o boi completamente parado, a gravidade puxa para baixo e muda a projeção nos eixos conforme o animal abaixa a cabeça para pastar ou deita no chão.'
      },
      {
        term: 'Giroscópio (3 eixos)',
        code: 'gx, gy, gz',
        tag: 'IMU Bruto (Lomba)',
        summary: 'Medem a velocidade angular (quão rápido o colar está girando ou inclinando) nos eixos X, Y e Z.',
        details:
          'É altamente sensível aos pequenos movimentos repetitivos da cabeça e mandíbula durante a ruminação e ao balanço lateral do pescoço durante a caminhada.'
      },
      {
        term: 'Magnetômetro (3 eixos)',
        code: 'mx, my, mz',
        tag: 'IMU Bruto (Lomba)',
        summary: 'Funcionam como uma bússola tridimensional medindo o campo magnético da Terra nos eixos X, Y e Z.',
        details:
          'Ajudam a perceber para qual direção geográfica o pescoço está apontando e quando o animal gira o corpo sem necessariamente sair do lugar.'
      },
      {
        term: 'Magnitude da Aceleração',
        code: 'acc_mag',
        tag: 'IMU Físico Moderno',
        summary: 'Intensidade total da aceleração combinando os 3 eixos: √(ax² + ay² + az²).',
        details:
          'É um valor único independente da rotação em que o colar girou no pescoço do boi. Fica estável quando o animal repousa e apresenta picos bem visíveis quando anda ou arranca capim.'
      },
      {
        term: 'Magnitude do Giroscópio & Magnetômetro',
        code: 'gyro_mag · mag_mag',
        tag: 'IMU Físico Moderno',
        summary: 'Intensidade total de rotação √(gx² + gy² + gz²) e do campo magnético √(mx² + my² + mz²).',
        details:
          'Assim como acc_mag, condensam os três eixos em uma grandeza física invariante à montagem do colar: gyro_mag mede "o quanto a cabeça está girando agora", independente do lado.'
      },
      {
        term: 'ODBA (Overall Dynamic Body Acceleration)',
        code: 'odba',
        tag: 'Biologging · Esforço Físico',
        summary: 'Índice clássico de ecologia animal que mede apenas a energia de movimento dinâmico, removendo a gravidade.',
        details:
          'Calculado subtraindo a média móvel recente (componente estático da gravidade) de cada eixo ax, ay e az e somando os valores absolutos: |ax − āx| + |ay − āy| + |az − āz|. É um dos melhores indicadores do gasto energético real do bovino.'
      },
      {
        term: 'Pitch (Inclinação Vertical do Pescoço)',
        code: 'pitch_deg',
        tag: 'Postura em Graus',
        summary: 'Ângulo em graus que indica se a cabeça do bovino está erguida, nivelada ou abaixada até o chão.',
        details:
          'Calculado por trigonometria (arctan2) a partir do vetor da gravidade no acelerômetro. Fundamental para diferenciar "Comendo/Procurando" e "Bebendo água" (pescoço inclinado para baixo) de "Em pé (parado)" ou "Ruminando" (cabeça erguida).'
      },
      {
        term: 'Roll (Inclinação Lateral do Colar)',
        code: 'roll_deg',
        tag: 'Postura em Graus',
        summary: 'Ângulo em graus de rolagem lateral (tombo para esquerda ou direita) do pescoço/colar.',
        details:
          'Calculado via arctan2(ay, az). Muda claramente quando o animal deita de lado no pasto ou inclina o pescoço para se coçar ou ruminar.'
      },
      {
        term: 'Desvio Padrão da Aceleração (Janela 10)',
        code: 'acc_mag_std_10',
        tag: 'Janela Deslizante (10 amostras)',
        summary: 'Mede o quanto a força de aceleração variou nas últimas 10 leituras consecutivas do mesmo colar.',
        details:
          'Um único instante pode enganar (um boi andando pode estar no meio do passo). Olhar o desvio padrão em uma janela deslizante de 10 amostras revela a textura do movimento: quase zero quando parado/deitado, alto quando caminhando ou pastando ativamente.'
      },
      {
        term: 'Média do Giroscópio (Janela 10)',
        code: 'gyro_mag_mean_10',
        tag: 'Janela Deslizante (10 amostras)',
        summary: 'Média móvel da intensidade de giro da cabeça (gyro_mag) ao longo das últimas 10 amostras.',
        details:
          'Suaviza picos isolados e captura o ritmo contínuo de rotação da cabeça/pescoço. Ajuda muito a identificar comportamentos rítmicos sustentados como ruminação e pastejo, sem vazar dados entre grupos diferentes.'
      },
      {
        term: 'Velocidade Média (Janela 10)',
        code: 'speed_mps_mean_10',
        tag: 'Janela Deslizante (10 amostras)',
        summary: 'Média móvel da velocidade de deslocamento GPS (em metros por segundo) nas últimas 10 leituras.',
        details:
          'Filtra o "ziguezague" natural de imprecisão do sinal GPS (que pode acusar 0,5 m/s mesmo com o boi parado) e destaca quando há deslocamento real contínuo pelo piquete.'
      }
    ]
  },
  {
    id: 'gps-kinematics',
    icon: '🛰️',
    title: 'Atributos de GPS & Cinemática no Pasto',
    description:
      'Medidas geográficas e físicas de deslocamento herdadas da Metodologia Jesus (Tabelas 7–9 da dissertação) e calculadas de forma vetorizada.',
    items: [
      {
        term: 'Coordenadas Geográficas e Altitude',
        code: 'lat, lon, alt_m',
        tag: 'GPS Bruto',
        summary: 'Latitude, Longitude (em graus decimais) e Altitude acima do nível do mar (em metros).',
        details:
          'Localizam exatamente onde o bovino está no piquete da Embrapa em Campo Grande (MS). Na predição existe inclusive a opção de remover lat/lon para testar se o modelo reconhece o comportamento sem depender de conhecer o mapa do pasto (ex.: onde fica o bebedouro).'
      },
      {
        term: 'Velocidade e Rumo Nativos do GPS',
        code: 'gps_speed_kmh · gps_course_deg',
        tag: 'GPS Bruto (NMEA)',
        summary: 'Velocidade instantânea (km/h) e direção da bússola (0° a 360°) calculadas pelo próprio chip GPS.',
        details:
          'Vêm diretamente das sentenças NMEA ($GPRMC / $GPVTG) do módulo receptor no colar, antes mesmo de qualquer cálculo adicional no pipeline.'
      },
      {
        term: 'Intervalo de Tempo entre Leituras',
        code: 'dt_s',
        tag: 'Cinemática (Jesus)',
        summary: 'Tempo decorrido, em segundos, entre a leitura anterior e a leitura atual do mesmo animal.',
        details:
          'Base para calcular velocidade e aceleração corretamente mesmo quando o colar atrasa alguns décimos de segundo ou perde um pacote no cartão SD.'
      },
      {
        term: 'Distância Haversine & Distância Acumulada',
        code: 'distance_m · cum_distance_m',
        tag: 'Cinemática (Jesus)',
        summary: 'Distância em metros entre dois pontos GPS consecutivos (na curvatura da Terra) e total já caminhado.',
        details:
          'Usa a fórmula geodésica de Haversine (com raio terrestre de 6.371 km) e descarta automaticamente saltos absurdos de GPS (> 500 m em um único passo).'
      },
      {
        term: 'Velocidades Cinemáticas',
        code: 'speed_mps · max/min/mean_speed_mps',
        tag: 'Cinemática (Jesus)',
        summary: 'Velocidade calculada (distance_m / dt_s) em m/s, além do máximo, mínimo e média acumulados no experimento.',
        details:
          'Limitada fisicamente a 15 m/s (54 km/h) para neutralizar ruídos de satélite. Bovinos pastando deslocam-se tipicamente abaixo de 0,3 m/s, enquanto andando passam de 0,6–1,5 m/s.'
      },
      {
        term: 'Aceleração Linear Cinemática',
        code: 'accel_mps2 · max/mean_accel_mps2',
        tag: 'Cinemática (Jesus)',
        summary: 'Taxa de variação da velocidade GPS (m/s²), mais o pico máximo e a média absoluta acumulada.',
        details:
          'Indica arrancadas, freadas ou caminhada constante a partir da trajetória GPS, independentemente do acelerômetro interno do colar.'
      },
      {
        term: 'Rumo e Ângulo de Curva',
        code: 'heading_deg · turn_angle_deg',
        tag: 'Cinemática (Jesus)',
        summary: 'Azimute geográfico do passo (0°–360°) e quanto o animal virou em relação ao passo anterior (−180° a +180°).',
        details:
          'Enquanto "Andando" costuma gerar passos retos (turn_angle_deg perto de 0°), "Comendo/Procurando" gera trajetórias tortuosas com muitas curvas fechadas procurando brotos melhores.'
      },
      {
        term: 'Código de Movimento & Proporções Direcionais',
        code: 'movement_type_code · pct_sem_movimento · pct_para_frente · pct_direita · pct_esquerda · pct_para_tras',
        tag: 'Cinemática (Jesus)',
        summary: 'Classifica cada passo em 5 categorias direcionais (0 a 4) e calcula a porcentagem acumulada de cada uma.',
        details:
          '0 = Sem movimento (< 15 cm), 1 = Para frente (|curva| ≤ 45°), 2 = Direita (+45° a +135°), 3 = Esquerda (−45° a −135°), 4 = Para trás (> 135°). As colunas pct_* acompanham a fração acumulada de cada tipo ao longo do experimento.'
      }
    ]
  },
  {
    id: 'scenarios-methodologies',
    icon: '🧪',
    title: 'Cenários & Metodologias Científicas (6 × 4)',
    description:
      'As 24 combinações experimentais que permitem comparar diretamente os métodos da literatura (Jesus, Lomba, Rezende) e o pipeline moderno sob diferentes filtros temporais.',
    items: [
      {
        term: 'Metodologia Jesus',
        code: 'jesus',
        tag: '22 atributos · Somente GPS',
        summary: 'Usa exclusivamente GPS e atributos cinemáticos derivados da trajetória (velocidade, curvas, distâncias).',
        details:
          'Baseada no trabalho de referência de Jesus et al. Funciona inclusive em colares antigos de 2013 que não tinham acelerômetro/giroscópio, mas tem mais dificuldade para distinguir comportamentos parados (ex.: deitado vs. em pé).'
      },
      {
        term: 'Metodologia Lomba',
        code: 'lomba',
        tag: '13 atributos · GPS + IMU Bruto',
        summary: 'Combina coordenadas/velocidade GPS com os 9 eixos brutos do IMU (ax..az, mx..mz, gx..gz).',
        details:
          'Baseada no trabalho de Lomba et al. Traz a postura do pescoço e vibrações brutas para o classificador, mas sem os cálculos cinemáticos acumulados nem janelas deslizantes.'
      },
      {
        term: 'Metodologia Rezende',
        code: 'rezende',
        tag: '31 atributos · Dissertação 2019',
        summary: 'União proposta na dissertação: junta todos os atributos cinemáticos de Jesus com os sensores IMU de Lomba.',
        details:
          'Permite avaliar o ganho exato da fusão de sensores (trajetória espacial + postura inercial do pescoço) dentro do conjunto original da dissertação.'
      },
      {
        term: 'Metodologia Full (Moderna)',
        code: 'full',
        tag: '40 atributos · Estado da Arte do Projeto',
        summary: 'Soma Rezende + os 9 atributos físicos modernos de IMU (ODBA, pitch, roll, magnitudes e janelas de 10 amostras).',
        details:
          'É a metodologia mais completa e normalmente a campeã do benchmark, pois entrega ao modelo variáveis invariantes à rotação do colar e contexto temporal imediato.'
      },
      {
        term: 'Cenário Original',
        code: 'original',
        tag: 'Cenário 1 de 6',
        summary: 'Mantém apenas leituras reais completas (sem falhas de GPS/IMU), sem interpolação nem corte de bordas.',
        details:
          'É a fotografia mais crua dos dados válidos coletados no pasto, incluindo os instantes exatos em que o boi muda de um comportamento para outro.'
      },
      {
        term: 'Cenário Expanded (Expandido)',
        code: 'expanded',
        tag: 'Cenário 2 de 6',
        summary: 'Preenche lacunas curtas de sinal GPS/IMU usando interpolação linear dentro de cada animal.',
        details:
          'Recupera registros que seriam descartados por breves falhas de leitura de sensor, gerando a maior base de dados (similar ao cenário de referência da dissertação de 2019).'
      },
      {
        term: 'Cenários Reduzidos (5s, 10s, 20s e 30s)',
        code: 'reduced_5s · reduced_10s · reduced_20s · reduced_30s',
        tag: 'Cenários 3 a 6',
        summary: 'Descartam os k segundos antes e depois de cada mudança de comportamento anotada no Apis.',
        details:
          'Na prática de campo, quando um boi começa a deitar, o observador humano leva alguns segundos para perceber e apertar o botão no celular. Cortar essas bordas incertas limpa rótulos ambíguos de transição — por isso reduced_30s costuma alcançar as maiores acurácias.'
      },
      {
        term: '6 Classes Principais vs. Bebendo água & Calibração',
        code: 'CORE_BEHAVIORS',
        tag: 'Alvo de Classificação',
        summary: 'Treina nos 6 comportamentos principais; "Calibração" é removida e "Bebendo água" tem suporte muito raro.',
        details:
          'As 6 classes principais são: Andando, Comendo/Procurando, Deitado (parado), Em pé (parado), Ruminando (Deitado) e Ruminando (Em pé). "Calibração" é apenas o teste inicial do colar antes de soltar o animal; "Bebendo água" aparece em pouquíssimos instantes e por padrão é filtrada no benchmark principal.'
      }
    ]
  },
  {
    id: 'time-alignment',
    icon: '⏱️',
    title: 'Tempo, Alinhamento e Organização dos Dados',
    description:
      'Como sincronizamos os relógios diferentes dos colares (GPS/UTC) e dos smartphones dos observadores (horário local de Campo Grande/MS).',
    items: [
      {
        term: 'Timestamp, UTC e Horário Local (Wall)',
        code: 'timestamp · timestamp_utc · timestamp_wall',
        tag: 'Relógio & Fuso Horário',
        summary: 'Data e hora exatas da leitura: UTC é o horário universal dos satélites GPS; Wall é o relógio local do celular.',
        details:
          'Campo Grande (MS) fica em UTC-4 (ou UTC-3 em horário de verão histórico). Alguns colares gravavam em UTC puro e outros em hora local. O pré-processamento testa automaticamente qual coluna (timestamp_wall ou timestamp_utc) gera maior sobreposição com o colar e registra o resultado em time_mode.'
      },
      {
        term: 'Alinhamento Temporal (join_asof backward)',
        code: 'join_asof(strategy="backward")',
        tag: 'Fusão Colar + Apis',
        summary: 'Associa cada segundo do colar à última anotação de comportamento registrada pelo observador no Apis.',
        details:
          'O observador só clica no Apis quando o boi muda de atividade (ex.: às 08:10:00 clicou "Comendo"). O join_asof propaga esse rótulo para todas as leituras seguintes do colar (08:10:01, 08:10:02...) até a próxima mudança.'
      },
      {
        term: 'Identificadores de Grupo e Experimento',
        code: 'experiment_id · collar_id · group_id',
        tag: 'Chave de Isolamento',
        summary: 'Identificam o experimento (exp_01..exp_21), o colar (Colar01..Colar07) e o par único (exp_04_Colar04).',
        details:
          'O group_id é a fronteira sagrada de todo o projeto: janelas deslizantes, interpolações, cálculos de distância e a validação StratifiedGroupKFold jamais misturam dados de um group_id com outro.'
      },
      {
        term: 'Distância até Transições',
        code: 'seconds_since_transition · seconds_to_next_transition',
        tag: 'Filtro de Bordas',
        summary: 'Quantos segundos se passaram desde a última mudança de comportamento e quantos faltam até a próxima.',
        details:
          'São as duas colunas calculadas no alinhamento que permitem gerar instantaneamente os cenários reduced_5s, reduced_10s, reduced_20s e reduced_30s.'
      },
      {
        term: 'Formatos de Origem dos Colares',
        code: 'source_format: nmea_2013 · lagm_nmea · v10_2018 · bov2',
        tag: '4 Gerações de Logs',
        summary: 'Identifica de qual geração de firmware/hardware veio cada arquivo bruto dos 21 experimentos.',
        details:
          'nmea_2013: somente GPS NMEA (2013); lagm_nmea: colares 2015–2017 com pacotes $LAGM + NMEA; v10_2018: colares 2018 Pololu/ZigBee ($GPS/$Acel/$Magn/$Giro); bov2: novo protocolo atômico $BOV2 refatorado.'
      },
      {
        term: 'Camadas de Dados & Formatos Parquet / Joblib',
        code: 'raw → interim → processed → models (.parquet · .joblib)',
        tag: 'Arquitetura de Dados',
        summary: 'Fluxo unidirecional dos logs brutos até os modelos treinados, usando formatos colunares de alta velocidade.',
        details:
          'raw/: arquivos originais imutáveis da Embrapa; interim/: logs já higienizados e alinhados; processed/: os 24 datasets finais em Apache Parquet (compacto e ~10× mais rápido que CSV); sample/: amostra leve versionada no Git; models/: benchmark_results.json e classificadores salvos em .joblib para inferência instantânea.'
      }
    ]
  },
  {
    id: 'hardware-stack',
    icon: '🔌',
    title: 'Hardware do Colar, Protocolos & Stack de Software',
    description:
      'Componentes eletrônicos embarcados no pescoço dos animais e as tecnologias que dão vida ao ecossistema ponta a ponta.',
    items: [
      {
        term: 'Arduino Fio & Pololu LSM303 + L3G',
        code: 'firmware/collar/ · C++11 · PlatformIO',
        tag: 'Hardware Embarcado',
        summary: 'Microcontrolador de baixo consumo alimentado a bateria LiPo acoplado aos sensores inerciais 9-DOF.',
        details:
          'O LSM303 fornece acelerômetro + magnetômetro e o L3G fornece o giroscópio via barramento I2C. O firmware refatorado elimina Strings dinâmicas (evitando travamentos por falta de RAM) e grava em cartão microSD.'
      },
      {
        term: 'Sensor LDR',
        code: 'ldr',
        tag: 'Luminosidade Ambiente',
        summary: 'Resistor dependente de luz (Light Dependent Resistor) que mede a claridade do ambiente.',
        details:
          'Permite diferenciar períodos de sol pleno, sombra de árvores (onde o gado costuma descansar/ruminar) e anoitecer.'
      },
      {
        term: 'Protocolo $BOV2 & Checksum XOR',
        code: 'firmware/collar/include/protocol.h',
        tag: 'Integridade de Dados',
        summary: 'Formato de linha única atômica terminado por *XX, um código verificador que detecta qualquer caractere corrompido.',
        details:
          'Nos firmwares antigos, cada sensor escrevia em uma linha separada e falhas de energia geravam lixo binário no SD. O $BOV2 reúne timestamp, GPS, 9 eixos IMU e LDR em uma só linha com checksum XOR: se 1 bit corromper, o parser detecta e descarta com segurança.'
      },
      {
        term: 'Watchdog Timer (WDT) & Timeout I2C',
        code: 'WDT · I2C Timeout',
        tag: 'Resiliência em Campo',
        summary: 'Mecanismos de segurança que destravam o colar automaticamente caso algum sensor congele no pasto.',
        details:
          'Se um impacto físico ou umidade travar a comunicação I2C com o acelerômetro, o Timeout evita loop infinito e o Watchdog reinicia o Arduino Fio sozinho em poucos segundos, salvando o experimento.'
      },
      {
        term: 'PWA Offline-First (Apis Coletor) & Modo Eco',
        code: 'apps/collector/ · Service Worker · AMOLED #000000',
        tag: 'Coleta em Campo',
        summary: 'Aplicativo web instalável no celular que funciona 100% sem sinal de internet no pasto e economiza bateria.',
        details:
          'Usa fundo preto puro (#000000) que desliga pixels em telas AMOLED, zero loops contínuos de CPU e GPS desligado por padrão (captura sob demanda), mantendo compatibilidade total de exportação com o Apis.csv legado.'
      },
      {
        term: 'Polars, FastAPI, Leaflet, WebGL2, uv & Docker',
        code: 'Stack do Monorepo',
        tag: 'Engenharia Moderna',
        summary: 'Ferramentas modernas que reduziram o processamento de 17 dias (2019) para segundos.',
        details:
          'Polars (motor tabular em Rust, multithread), FastAPI (API Python assíncrona do Dashboard), Leaflet + OpenStreetMap (mapa interativo com a vaquinha animada), WebGL2 (simulador 3D da vaca Nelore sem bibliotecas pesadas), uv (gerenciador Python ultrarrápido em Rust) e Docker Compose (ambiente reproduzível com 1 comando).'
      }
    ]
  }
];

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function initGlossary() {
  const container = document.getElementById('glossaryContent');
  const pillsWrap = document.getElementById('glossaryCategoryPills');
  const searchInput = document.getElementById('glossarySearch');
  const countEl = document.getElementById('glossaryCount');
  if (!container || !pillsWrap) return;

  let activeCategory = 'all';
  let searchQuery = '';

  const totalTerms = GLOSSARY_SECTIONS.reduce((acc, s) => acc + s.items.length, 0);

  function renderPills() {
    pillsWrap.textContent = '';

    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = `glossary-pill${activeCategory === 'all' ? ' active' : ''}`;
    allBtn.textContent = `📚 Todas (${totalTerms})`;
    allBtn.addEventListener('click', () => {
      activeCategory = 'all';
      renderPills();
      renderSections();
    });
    pillsWrap.append(allBtn);

    for (const sec of GLOSSARY_SECTIONS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `glossary-pill${activeCategory === sec.id ? ' active' : ''}`;
      btn.textContent = `${sec.icon} ${sec.title.split(' (')[0]} (${sec.items.length})`;
      btn.addEventListener('click', () => {
        activeCategory = sec.id;
        renderPills();
        renderSections();
      });
      pillsWrap.append(btn);
    }
  }

  function renderSections() {
    container.textContent = '';
    const q = normalizeText(searchQuery.trim());
    let visibleCount = 0;

    for (const sec of GLOSSARY_SECTIONS) {
      if (activeCategory !== 'all' && sec.id !== activeCategory) continue;

      const matchedItems = sec.items.filter((item) => {
        if (!q) return true;
        const haystack = normalizeText(
          `${sec.title} ${item.term} ${item.code} ${item.tag} ${item.summary} ${item.details}`
        );
        return haystack.includes(q);
      });

      if (!matchedItems.length) continue;
      visibleCount += matchedItems.length;

      const sectionEl = document.createElement('section');
      sectionEl.className = 'card glossary-section';

      const head = document.createElement('div');
      head.className = 'glossary-section-head';
      head.innerHTML = `
        <div>
          <h3><span aria-hidden="true">${sec.icon}</span> ${sec.title}</h3>
          <p class="hint">${sec.description}</p>
        </div>
        <span class="glossary-sec-badge">${matchedItems.length} ${matchedItems.length === 1 ? 'termo' : 'termos'}</span>
      `;
      sectionEl.append(head);

      const grid = document.createElement('div');
      grid.className = 'glossary-grid';

      for (const item of matchedItems) {
        const card = document.createElement('article');
        card.className = 'glossary-card';

        const top = document.createElement('div');
        top.className = 'glossary-card-top';

        const titleEl = document.createElement('h4');
        titleEl.textContent = item.term;

        const tagEl = document.createElement('span');
        tagEl.className = 'glossary-tag';
        tagEl.textContent = item.tag;

        top.append(titleEl, tagEl);

        const codeEl = document.createElement('code');
        codeEl.className = 'glossary-term-code';
        codeEl.textContent = item.code;

        const summaryEl = document.createElement('p');
        summaryEl.className = 'glossary-summary';
        summaryEl.textContent = item.summary;

        const detailsEl = document.createElement('p');
        detailsEl.className = 'glossary-details';
        detailsEl.textContent = item.details;

        card.append(top, codeEl, summaryEl, detailsEl);
        grid.append(card);
      }

      sectionEl.append(grid);
      container.append(sectionEl);
    }

    if (countEl) {
      countEl.textContent = `Exibindo ${visibleCount} de ${totalTerms} termos técnicos`;
    }

    if (visibleCount === 0) {
      const empty = document.createElement('section');
      empty.className = 'card glossary-empty';
      empty.innerHTML = `<p>Nenhum termo encontrado para <strong>"${searchQuery.replace(/</g, '&lt;')}"</strong>. Tente buscar por <code>odba</code>, <code>Macro F1</code>, <code>random_forest</code> ou <code>join_asof</code>.</p>`;
      container.append(empty);
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderSections();
    });
  }

  renderPills();
  renderSections();
}
