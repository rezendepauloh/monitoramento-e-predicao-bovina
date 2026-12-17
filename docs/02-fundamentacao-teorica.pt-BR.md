🌐 **Idioma / Language:** [English](02-fundamentacao-teorica.md) | **Português (PT-BR)**

[← Capítulo 1 — Introdução](01-introducao.md) | [Sumário](README.md) | [Capítulo 3 — Trabalhos Relacionados →](03-trabalhos-relacionados.md)

---

# 2. Fundamentação teórica

A realização do monitoramento bovino e a análise de seu comportamento demandam muitas técnicas e instrumentos computacionais para a produção de conteúdo de valor para a Pecuária de Precisão. Esses monitoramentos incluem sensores de movimentação e de posicionamento, comunicação sem fio e o reconhecimento de padrões. Para a devida apresentação deste trabalho, é necessário sintetizar os conhecimentos utilizados para a compreensão de suas metodologias, oportunidades e limitações para o desenvolvimento de um sistema de monitoramento bovino. O conteúdo foi dividido como se segue: a Seção 2.1 apresenta os fundamentos dos sensores de movimentação e de posicionamento. A Seção 2.2 relata o comportamento animal e seu monitoramento. A Seção 2.3 relata o amplo campo do Reconhecimento de Padrões, onde existem os preceitos de classificação que serão abordados posteriormente e a Seção 2.4 conclui as informações relatadas.

## 2.1 Os Sensores de movimentação e de posicionamento

Para a coleta dos dados que serão usados na análise de comportamento dos animais são usados colares com sensores de movimentação e de posicionamento. Esses sensores serão descritos a seguir. A Figura 1 apresenta algumas particularidades dos sensores de movimentação, ilustrando como os seus movimentos são registrados.

### 2.1.1 Acelerômetro

O acelerômetro registra a aceleração de um corpo, ou seja, o quão rápido ele aumenta de velocidade. O sensor consegue calcular a aceleração nos 3 eixos cartesianos: para frente e para trás (eixo das abscissas), para direita e esquerda (eixo das ordenadas) e para cina e para baixo (eixo das cotas). Sua unidade de medida é baseada na gravidade, onde 1g equivale a $9{,}8\,\text{m/s}^2$ (a velocidade gravitacional da Terra) (SCHEIBE; GROMANN, 2006). Scheibe e Gromann (2006) utilizaram esse tipo de sensor em vacas de um pasto na clínica veterinária Horse Clinic Havelland e também em um espaço de equitação. Coletaram amostras de 10 e 5 segundos de duração e analisaram os resultados. Os resultados foram elencados entre pastando, em pé, deitado e ruminando. Todos possuíram variações em relação aos eixos. Os dados desses eram gravados na própria memória do dispositivo, em 10ms, em arquivos de texto com informações sobre a variação

dos eixos e o horário da coleta para posteriormente serem coletados e analisados.

### 2.1.2 Giroscópio

O Giroscópio é um dispositivo que possui um rotor suspenso por dois círculos articulados. Seu funcionamento baseia-se essencialmente no princípio da inércia. Veio para substituir a bussola magnética nas navegações marítimas e como piloto automático em aviões, permitindo o voo em condições onde não possui visibilidade. Noda et al. (2014) empregou, principalmente, o giroscópio para analisar o comportamento de peixes Amberjacks (nome científico: Seriola quinqueradiata), podendo medir com perfeição a velocidade de manobra desses em um tanque, o que não conseguiram apenas com acelerômetro e magnetômetro. O objetivo do trabalho era analisar o comportamento de presa/predador dos peixes, com isso era importante analisar a velocidade com a qual nadam, e consequentemente a sua taxa de giro, o que acabou se tornando uma base de estudos em ambientes de laboratório (NODA et al., 2014).

### 2.1.3 Magnetômetro

O Magnetômetro é utilizado para fazer a medição de intensidade, direção e sentido em campos magnéticos em sua proximidade. Geralmente utilizado em bussolas, apontando para os polos terrestres. Smith et al. (2016) aplicaram em 24 vacas com colares e sensores - assim como esse trabalho - no pescoço. Cinco classes de comportamento seriam anotados (pastando, caminhando, ruminando, descansando e ”Outros”). Esses dados passaram pelo treinamento em vários modelos para descobrir a melhor acurácia dentre os modelos.

![Figura 1 — Particularidades do acelerômetro, giroscópio e magnetômetro](img/fig01-sensores-eixos.png)

*Figura 1: Particularidades do acelerômetro, giroscópio e magnetômetro – Adaptado de STMicroelectronics (2013b) e STMicroelectronics (2013a).*

Os seus resultados apresentaram as seguintes taxas de comportamento de predições corretas: Pastando com 98%; Ruminando com 87%; Descansando com 85% e Caminhando

com 73%. O modelo sugerido apresentou uma melhora de 5% em relação aos classificadores de séries temporais de multi-classe, pois treinaram os comportamentos de forma independente.

### 2.1.4 GPS

O GPS é um sistema formado por três segmentos: espacial, de controle e o utilizador. O espacial fornece a estrutura para a visualização dos satélites, que são 24 satélites ao todo, distribuídos em 6 planos orbitais; O segmento de controle fica encarregado do monitoramento das órbitas que os satélites percorrem e o segmento do utilizador é o receptor GPS, que capta os sinais dos satélites disponíveis. Um trabalho que se utilizou exclusivamente do GPS foi elaborado por Jesus (2014), onde os colares dos bovinos possuíam apenas os componentes básicos, como o microcontrolador, o sensor de GPS e o módulo de armazenamento das informações que coletava os dados e seu posicionamento para depois classificar nos algoritmos de aprendizagem de máquina.

## 2.2 Comportamento animal

O estudo que analisa os comportamentos dos animais e seu habitat é conhecido como etologia (FERRAZ, 2011). Para realizá-lo, é preciso observar a movimentação e reação do animal em relação ao meio, obtendo dados precisos para compreender as condições que os levam a acontecer. Para gerenciar o ambiente onde vivem, a identificação do comportamento é essencial, visto que uma mudança do padrão comportamental pode significar uma enfermidade ou algum incomodo externo (SCHEIBE; GROMANN, 2006).

### 2.2.1 Reconhecimento do Comportamento Animal

Smith et al. (2016) identificaram 5 classes de comportamentos (pastando, caminhando, ruminando, descansando e ”outros”). Os autores também afirmaram que o conhecimento prévio dos comportamentos podem auxiliar as tomadas de decisões dos pecuaristas, como uma doença, que pode estar associada a uma redução de interação social, ruminação e consumo menor da ração. A Figura 2 ilustra as distinções de comportamentos. Ainda definiram que modelos de comportamento mais simples são os binários (duas classes) e detectam ou um ou outro comportamento. Como exemplo, podemos definir que o comportamento de pastagem é detectado por computar a estabilidade do acelerômetro, enquanto dados mais variados desse conseguem detectar o caminhar dos bovinos. A me-

| (a) Andando | (b) Deitado | (c) Parado |
| :---: | :---: | :---: |
| ![Andando](img/fig02a-andando.png) | ![Deitado](img/fig02b-deitado.png) | ![Parado](img/fig02c-parado.png) |

| (d) Comendo | (e) Ruminando |
| :---: | :---: |
| ![Comendo](img/fig02d-comendo.png) | ![Ruminando](img/fig02e-ruminando.png) |

*Figura 2: Os comportamentos bovinos. Adaptado de Ferraz (2011).*

dida que as classes de comportamentos vão aumentando, a sua identificação se torna mais complexa, pois a decisão fica mais acirrada. Noda et al. (2014) procuraram analisar o comportamento de esquiva de peixes para comprovar a eficácia dos movimentos rápidos que fazem. Seus laboratórios são compostos de tanques com câmeras que investigam a movimentação em alta velocidade. O objetivo era tentar prever a movimentação quando os peixes começavam a realizar o movimento com mais velocidade no seu habitat natural, simbolizando uma evasiva contra um predador. Algumas informações acerca de diferentes ambientes podem revelar estratégias diferenciadas de sobrevivência. Hertem et al. (2017) desenvolveram um estudo em várias fazendas da Europa afim de melhorar o bem-estar dos animais durante sua vida pré-abate. Foram coletadas informações em granjas e chiqueiros e dados sobre o comportamentos dos frangos e porcos com câmeras e microfones. Os comportamentos inferidos foram a tosse do porco e o clima, a fim de verificar se esses estavam doentes durante uma crise de tosse. O comportamento de comer e beber água também foram avaliados e em algumas fazendas foi reduzido a quantidade desse recurso para avaliar as mudanças comportamentais.

### 2.2.2 Interferência do ambiente no comportamento animal

O ambiente ao qual os animais estão interagindo afeta diretamente o seu comportamento. Os sensores utilizados no campo coletam informações sobre o espaço físico e ambiental, enquanto os animais reagem ao contexto empregado pelas situações do ambiente.

Essas informações coletadas caracterizam e identificam os animais e seus comportamentos (REHMAN et al., 2011). Noda et al. (2014) utilizaram de um laboratório com dois tanques de 300 cm de diâmetro, com água do mar a uma temperatura de 19,05 ºC, profundidade de 1 m e oxigênio dissolvido no nível de 84,89%. Os peixes ficaram em um desses por uma semana antes do início das experiências, para poder se adaptar ao novo cenário, após esse período, eles são marcados para os testes. Quando transferiram alguns amberjacks para o outro tanque, com um volume de água um pouco menor, os peixes não apresentaram sinais de estresse e a transferência fora realizada empurrando-os um a um para o outro tanque. Oliveira (2013), Jesus (2014), Lomba (2015), Smith et al. (2016) utilizaram um ambiente controlado de bovinos para a realização de seus experimentos. O local era habitual para todos e bem amigável aos animais, com algumas árvores para sombras, bebedouro e capim para mastigação a vontade, o que não altera o seu comportamento normal, visto que é um ambiente natural de seus afazeres. Kilgour (2012) observou o comportamento de bovinos em seis rebanhos distintos dentro de cinco propriedades. O pasto ultrapassava 200 hectares e seus testes foram realizados em diferentes períodos do dia, durante dois meses de dois anos. Constatou-se que o gado ficou durante 10,9% do tempo em áreas sombreadas, reforçando o fato de que a temperatura incomoda os animais, fazendo com que repousem abaixo de árvores.

## 2.3 Aprendizado de Máquina

Aprender é um fenômeno elaborado. Adquirir novos conhecimentos, desenvolver habilidades motoras e cognitivas, organizar os novos saberes em representações efetivas e descobrir através de experiências de observação são alguns dos processos de aprendizagem. Quando o computador surgiu, pesquisadores procuraram implantar esses preceitos, mas isso continua sendo objeto de muito estudo e observação, visto que é desafiador desenvolver a inteligência artificial (IA). O estudo e a modelagem por computador de processos de aprendizagem em suas múltiplas manifestações constituem o tema de aprendizagem de máquina (CARBONELL; MICHALSKI; MITCHELL, 1983). O objetivo do aprendizado de máquina é classificar objetos em uma série de categorias ou classes. Os objetos são referidos seguindo seus termos genéricos. Esse conceito está presente especialmente na tomada de decisões (THEODORIDIS; KOUTROUMBAS, 2009). O trabalho de Theodoridis e Koutroumbas (2009) classificou um banco de imagens de uma determinada região do corpo. Algumas imagens eram uma lesão, como a Figura 3(a), e outras tratava-se de um câncer, conforme a assim como a Figura 3(b). O banco

| (a) Lesão | (b) Câncer |
| :---: | :---: |
| ![Lesão](img/fig03a-lesao.png) | ![Câncer](img/fig03b-cancer.png) |

*Figura 3: Exemplo das Classes A e B (THEODORIDIS; KOUTROUMBAS, 2009).*

era alimentado constantemente. Ao adicionar uma nova imagem ao banco, essa é caracterizada e classificada dentre essas duas opções. Quando a máquina é acionada para predizer os valores, os resultados são classificados de acordo com as peculiaridades de cada imagem, fazendo com que os padrões de diferenciação as classifiquem, tornando sua probabilidade ser mais próxima da classe escolhida do que da outra. Esse estudo foi possível apenas por que se tinha conhecimento das classes e já existia uma base com essas informações. As tarefas de classificação foram definidas por eles como:

- Os recursos são gerados de acordo com o contexto do problema, no exemplo anterior foi utilizado média aritmética e desvio padrão pois os autores sabiam como as imagens foram geradas. Essa etapa é conhecida como Geração de Recursos;

- A próxima etapa é a Seleção de Atributos. São analisadas características de um valor maior do que o necessário e o melhor resultado é adotado.

- A fase do Projeto do Classificador define alguns questionamentos a serem respondidos para que os resultados não sejam apresentados de maneira empírica. Por exemplo, é possível desenhar um gráfico linear para a representação do exemplo de imagens da Figura 3, coletando os resultados onde a máquina acerta a predição da classe da imagem, cada acerto contabiliza um ponto no gráfico cartesiano. Para o nível de otimização ser analisado, basta estudar a angulação que essa reta está fazendo: quanto maior, mais preciso é o modelo usado.

- O último estágio é conhecido como Avaliação do Sistema. Perguntas são feitas ao classificador, como avaliar o seu desempenho ou qual a taxa de erro que ele gera. A Figura 4 apresenta os estágios para a concepção de um sistema de classificação, com destaque para as setas, demonstrando que os estágios não seguem uma estrutura linear e podem voltar a se repetir no processo, todos relacionados entre si.

![Figura 4 — Estágios básicos de um sistema de classificação](img/fig04-estagios-classificacao.png)

*Figura 4: Os estágios básicos envolvidos na concepção de um sistema de classificação. Adaptado de Theodoridis e Koutroumbas (2009).*

Outro exemplo de classificação foi apresentado por Duda, Hart e Stork (2000), cujo objetivo era automatizar o processo de empacotamento de peixes de acordo com a espécie. No projeto piloto, utilizou-se detecção óptica para separar o salmão de outras espécies, onde as classes foram construídas. Foi instalada uma câmera e, a medida que os peixes iam passando pela esteira, foi-se notando diferenças sutis como comprimento, leveza, largura, dentre outros. Além disso, foi preciso tratar ruídos devido à problemas de iluminação, posição do peixe na esteira, foto mal tirada, etc. A cada novo registro fotográfico, o conhecimento da máquina que identifica os peixes aumenta.

### 2.3.1 Aprendizagem Supervisionada

A aprendizagem de máquina é definida por tarefas diferentes. Essas tarefas são classificadas como Aprendizagem Supervisionada, Não Supervisionada e Semi-Supervisionada, as quais serão descritas com detalhes adiante. No primeiro exemplo proposto por Theodoridis e Koutroumbas (2009), o conjunto de dados do banco de imagens já era conhecido e o aprendizado foi desenvolvido explorando essa informação. A maioria dos exemplos e situações do cotidiano que envolvem o aprendizado de máquina se baseiam nessa classificação, cujo cada observação de medidas de preditores em um plano cartesiano onde cada entrada há uma resposta associada a uma saída. Foi encaixado um modelo que relaciona as respostas aos seus preditores com o objetivo de prever as respostas para as futuras experiências ou poder entender melhor a relação da resposta com o resultado (inferência). Métodos clássicos de aprendizagem estatística, como a regressão linear, e algumas modernas, como o Support Vector Machines (SVM) operam como aprendizagem supervisionada (JAMES et al., 2014). Quando não se possui a classe definida, é preciso encontrar as semelhanças entre os dados e agrupá-los, como foi no exemplo informado por Duda, Hart e Stork (2000), onde as fotografias de peixes eram armazenadas e agrupadas de acordo com suas igualdades. Esse processo é conhecido como Aprendizagem Não Supervisionada. Se existirem apenas alguns dados ou sua maioria não possuir classes, a tarefa de Aprendizagem Semi-Supervisiona é a melhor opção, pois trabalha com os que possuem rótulos e atribui automaticamente uma classe aos que não tiverem (BENGIO; DELAL-

LEAU; ROUX, 2006). Esse trabalho trabalhará exclusivamente com a Aprendizagem Supervisionada, visto que as classes são pré-definidas nos experimentos, tornando esse método o mais adequado para este fim.

### 2.3.2 Mineração de Dados

Uma das áreas de pesquisa do Aprendizado de Máquina que extrai conhecimento de informação (processo conhecido como Knowledge Discovery in Database - KDD) é a Mineração de Dados. Esse processo consiste em uma conversão de dados para informações e depois para conhecimento, seguindo etapas de pré-processamento, mineração de dados e pós-processamento de dados (STEINBACH; TAN; KUMAR, 2009). A Figura 5 ilustra com mais detalhes o processo de descoberta de conhecimento em uma base de dados.

![Figura 5 — Processo KDD](img/fig05-processo-kdd.png)

*Figura 5: O processo para a descoberta do conhecimento. Adaptado de Steinbach, Tan e Kumar (2009).*

As funções da Mineração de Dados são divididas em duas séries, conforme definido por Steinbach, Tan e Kumar (2009):

- Previsão: Preveem o valor de atributos a partir de valores de outros atributos;

- Descrição: Derivam padrões utilizando tendências, grupos, correlações, anomalias, trajetórias, dentre outros, que indicam relacionamentos entre os dados. Segundo eles, o pós-processamento é a etapa final que analisa os resultados válidos que integram a tomada de decisões.

### 2.3.3 Pré-Processamento

O Pré-Processamento utiliza KDD pra executar seu processo, que consiste na aplicação de diversas técnicas que realizam captação, organização, tratamento e a preparação dos dados. É um processo de vital importância para a realização do aprendizado

de máquina, visto que seu resultado melhora os resultados de predições. Realiza tanto a correção de dados errados quanto a formatação devida (SCHMITT, 2005). A seguir serão apresentados alguns dos processos que são realizados no tratamento dos dados no pré-processamento. A Seleção de Atributos escolhe um grupo de variáveis que visam criar ou substituir outros atributos para reduzir a dimensão do banco de dados, diminuindo sua complexidade e seu tempo de processamento que realizará a extração de algum conhecimento. Dependendo do atributo, esse pode causar apenas ruído no resultado, dificultando algum resultado concreto. A Limpeza de Dados realiza o tratamento sobre dados selecionados para garantir qualidade do que eles representam. Realizam correções em partes da base onde está com informações ausentes, com erros ou inconsistentes, para evitar qualquer desvio nos resultados da mineração destes posteriormente. A Discretização aborda que os dados necessitam estar categorizados, especialmente os que serão utilizados por algoritmos de classificação. Portanto, é importante utilizar algum atributo no conjunto como categórico. A Binarização consiste em transformar alguns dos atributos em binários, pois alguns algoritmos que usam descobertas de padrões de associação podem utilizar desses recursos para descobrir algum conhecimento. A Construção de atributos gera novos atributos com base nos dados já existentes. Essa abordagem é justificada pois esses criam relações com os atributos já existentes e auxiliam na redução dos conjuntos de dados, simplificando o processamento realizado mais tarde. A Transformação de variáveis realiza transformações em todos os atributos da base. São aplicados mudanças em cada objeto do atributo, como por exemplo uma normalização de dados, que ajusta os valores em pequenos intervalos, como entre 0 e 1. Esse procedimento é realizado para evitar que alguns atributos influenciam de forma tendenciosa os resultados gerados na Mineração de Dados.

### 2.3.4 Modelos de Classificação

A classificação é o trabalho de identificar cada registro em categorias que são prédefinidas. Os dados são rotulados em um plano cartesiano onde o eixo x são os atributos e y as categorias a serem classificadas e as funções que determinam as categorias são os algoritmos de classificação (STEINBACH; TAN; KUMAR, 2009). Um modelo é construído possuindo, inicialmente, um modelo de treinamento e que esse seja processado pelo algoritmo de classificação. Em seguida, o modelo de teste é

executado com os rótulos desconhecidos, pois é executada a classificação a partir da aprendizagem adquirida no conjunto de treinamento (STEINBACH; TAN; KUMAR, 2009).

### 2.3.5 Métodos para a Concepção de Modelos de Classificação

Existem diversos algoritmos de Aprendizagem de Máquina para realizar a classificação, divididos nas categorias de Árvores de Decisão, Redes Neurais, Máquinas de Vetor de Suporte, dentre outros. Serão apresentados algumas dessas a seguir.

- Árvores de Decisão: Trata-se de uma estrutura de dados com hierarquias, fundamentado em estágios de decisão (nós) e a separação entre as classes. O primeiro nó é conhecido como raiz, os que estão no meio da árvore são os nós internos e as extremidades são chamadas de folhas. O nó raiz e os internos são apontados como não terminais, pois possuem duas ou mais condições de testes para um ou mais atributos, enquanto o nó folha possui o rótulo que categoriza o registro e não tem ramificações (STEINBACH; TAN; KUMAR, 2009). A Figura 6 ilustra um modelo de árvore de decisão.

![Figura 6 — Exemplo de Árvore de Decisão](img/fig06-arvore-decisao.png)

*Figura 6: Exemplo de Árvore de Decisão: Classifica se irá jogar ou não de acordo com o clima.*

- Classificação baseada em regras: Essa técnica utiliza as regras de "se... então"para classificar as classes. A condição estando atendido, a classe é identificada. Esse modelo possui similaridade com as árvores de decisão, contudo como afirma Steinbach, Tan e Kumar (2009) permitem que diversas regras sejam jogadas para um determinado registro, criando um modelo com um limite de decisão mais profundo. Um exemplo prático para essa técnica consiste em ordenação de classes, onde ela se torna promissora com um conjunto de dados com classes desequilibradas.

- Modelos lineares generalizados: São métodos designados para regressões, onde os valores de destino são combinações lineares das variáveis de entrada, conforme a notação matemática, sendo $\hat{y}$ o valor predito:

$$

\hat{y}(w, x) = w_0 + w_1 x_1 + \dots + w_p x_p

$$

Com isso, podemos definir o vetor $w = (w_1, \dots, w_p)$ como coeficiente e $w_0$ como a intercepção;

- Métodos de conjunto: Seu objetivo é combinar previsões de diversos estimadores de base construídos com algum algoritmo de aprendizagem, com o intuito de melhorar a generalização/robustez de um único estimador. Existem duas categorias de métodos a seguir distinguidas: Para as médias, são construídos diversos estimadores independentes e depois calcula-se a média das previsões. A média gerada geralmente é melhor que qualquer um dos estimadores únicos pois sua variância é reduzida. RandomForest é um exemplo. A outra categoria se trata de métodos de reforço, onde os estimadores são trabalhados sequencialmente, reduzindo o viés do estimador combinado. Quando se combina vários modelos fracos, o conjunto se torna poderoso (BREIMAN, 2001). Exemplos: Gradient Tree Boosting.

- Vizinhos mais próximos: Os métodos de vizinhos mais próximos tiveram como princípio um número pré-definido de amostras de treinamento próximas da distância do novo ponto e previam o seu rótulo a partir deles. A quantidade de amostras pode ser definida pelo usuário (k-nearest neighbor learning) ou variar de acordo com a densidade local dos pontos (radius-based neighbor learning). A Figura 7 apresenta o resultado de um algoritmo de k vizinhos mais próximos, onde cada cor definida pelo gráfico cartesiano representa um rótulo definido pelo algoritmo.

![Figura 7 — Exemplo de KNN](img/fig07-knn.png)

*Figura 7: Exemplo de Vizinhos mais próximos: Cada cor define um rótulo diferente classificado pelo algoritmo.*

- Máquinas de vetores de suporte: São métodos de aprendizagem que são eficazes nos espaços dimensionais elevados - sendo que esse apresenta bom desempenho até quando as dimensões são maiores que as amostras. Utiliza subconjunto de pontos de treinamento para funções de decisão (conhecidos como vetores de suporte), mostrando eficiência no consumo de memória; É personalizável em relação ao Kernel, podendo esse ser específico para a função de decisão ou customizado pelo usuário. Um ponto negativo seria que, caso o número de informações for maior que as amostras, seria prudente evitar ajustes excessivos no kernel.

- Redes Neurais Artificiais: Esse modelo é composto de nós interconectados (neurônios) e as ligações direcionadas como uma rede em Malha1 (axônios), assim como o cérebro humano. O modelo possui uma Camada de Entrada, onde contém suas inúmeras saídas para a próxima camada, denominada Camada Oculta, onde é realizado o processamento dessas conexões. Por fim, a Camada de Saída é o resultado das influências geradas nas camadas anteriores. Cada modelo de rede neural apresenta uma regra de treinamento que determina o peso onde as conexões irão percorrer até o resultado da classe na Camada de Saída. A Figura 8 apresenta um exemplo claro do procedimento que a rede neural executa.

![Figura 8 — Exemplo de Rede Neural](img/fig08-rede-neural.png)

*Figura 8: Exemplo de Rede Neural com multicamadas – Adaptado de Steinbach, Tan e Kumar (2009).*

1

Também conhecida como Rede Mesh, é composta por vários nós que passam a formar uma única grande rede sem a necessidade de um comutador de dados (Switch), fazendo com que a comunicação seja de nó para nó, podendo percorrer o caminho por outros nós dentro dessa rede até o destinatário

### 2.3.6 Estrutura para Avaliação de Modelos

Na construção do modelo, o algoritmo tem apenas conhecimento do conjunto de treinamento, não possuindo o acesso ao conjunto de teste. Para definir o erro de generalização, Steinbach, Tan e Kumar (2009) apresentam três métodos:

- Re-substituição: Esse método considera que o conjunto de treinamento é suficiente para representar os dados gerais e fornece uma visão sobre o erro de generalização, contudo o erro de treinamento produz uma estimativa pequena em relação ao erro de generalização.

- Holdout: O modelo é inferido pelo conjunto de treinamento e avaliado pelo conjunto de teste. Sua definição é personalizada, limitando ao fato da quantidade de dados que serão utilizados para o conjunto de testes e essa decisão é proporcional à quantidade de dados, ou seja, quanto maior o conjunto de treinamento, maior a confiança porém a quantidade de teste será menor, em contrapeso quanto menor o conjunto de treinamento, menor sua confiança e maior a quantidade do conjunto de teste.

- Cross-Validation: O conjunto de dados completo é subdividido em n partes com tamanhos aproximados chamadas de folds, onde n-1 são os blocos constituídos pelo conjunto de treinamento e o restante trata-se do conjunto de teste. O procedimento se repete n vezes até que todos os folds sejam utilizados. O erro de generalização será a média aritmética dos erros dessas execuções.

Em geral, é importante medir o desempenho do modelo no conjunto de testes, pois cada medida fornece uma estimativa imparcial do erro de generalização. O ideal é utilizar um pouco de cada método, a fim de evitar as desvantagens de cada um. Por exemplo: o Holdout precisa avaliar cada modelo para o conjunto de treinamento e teste, evitando que esse tenha um viés para o treinamento; O Cross-Validation precisa ser bem nivelado para que todos os conjuntos sejam executados e o tempo levado para seu processamento seja adequado, pois quanto mais folds são utilizados, mais dispendioso será a utilização de poder computacional, levando mais tempo para ser executado.

### 2.3.7 Python

A linguagem de programação Python está se consolidando como uma das linguagens mais populares para a ciência da computação. Sua interatividade de alto nível e as diversas bibliotecas científicas intensificam essa afirmação, sendo largamente utilizada também na indústria (DUBOIS, 2007; MILLMAN; AIVAZIS, 2011).

Esse trabalho utilizou algumas dessas bibliotecas com o intuito de facilitar o manuseio do Pré-Processamento e Inteligência Artificial. Seguem abaixo as utilizadas: O NumPy é a biblioteca que permite trabalhar com arrays, vetores e matrizes de $n$ dimensões, similar ao software matemático MatLab (WALT; COLBERT; VAROQUAUX, 2011). Dentre as operações que provê, destacam-se:

- Um objeto array para implementar arranjos multidimensionais;

- Um objeto matrix para cálculos com matrizes;

- Álgebra linear;

- Ferramentas geradoras de números aleatórios; O SciPy é uma biblioteca feita para matemáticos, cientistas e engenheiros, sendo que NumPy é uma de suas bibliotecas centrais, com a vantagem de ser Open Source (JONES et al., 2001). O Pandas é usado para análise e estrutura de dados de alta performance, servindo para realizar análise, filtragem e utilitário para o pré-processamento (MCKINNEY, 2010). É possível apagar trechos dos registros que possuem informações nulas, bem como acrescentar valores com médias aritméticas, substituindo esses. A Figura 9 ilustra o Pandas na ferramenta Jupyter, que será apresentada adiante.

![Figura 9 — Estrutura do Pandas no Jupyter](img/fig09-pandas-jupyter.png)

*Figura 9: A estrutura do Pandas no Jupyter.*

O Matplotlib é um recurso de exibição de gráficos cartesianos 2D e 3D em Python permitindo a visualização dos dados com qualidade de publicação. John Hunter, criador da biblioteca, desenvolveu-a para replicar os recursos de visualização de dados do MatLab no Python. Ele, junto com o Seaborn, consegue imprimir gráficos de barras, histogramas, espectros de potência, gráfico de erros, dentre outros. (HUNTER, 2007). O Seaborn, em

comparação, possui mais recursos de visualização que o Matplotlib. A Figura 10 demonstra gráficos em barras do Matplotlib (Figura 10(a)) e do Seaborn (Figura 10(b)).

| (a) Matplotlib | (b) Seaborn |
| :---: | :---: |
| ![Matplotlib](img/fig10a-matplotlib.png) | ![Seaborn](img/fig10b-seaborn.png) |

*Figura 10: Diferenças entre os gráficos em barras do Matplotlib e Seaborn.*

O Jupyter - antes conhecido como IPython - é um interpretador interativo para diversas linguagens de programação, mas especialmente focada no Python. O código produzido na ferramenta é dinâmico, possuindo visualizações de gráficos, limpeza de dados e textos em rich text format 2 , que auxiliam nas explicações onde pode possuir código complexo, incluindo inclusive textos em LATEX, que é conveniente para explicações matemáticas (PéREZ; GRANGER, 2007). A Figura 11 apresenta a interface gráfica do Jupyter, com menus e ícones intuitivos que facilitam o desenvolvimento de aplicações e scripts.

### 2.3.8 A ferramenta Scikit-Learn

A biblioteca Scikit-learn oferece um ambiente rico com implementações dos algoritmos de aprendizado de máquina largamente conhecidos e preservando uma interface simples de manusear e integrada com a linguagem Python. O Scikit-learn foi fornecido para atender a necessidade constante de análise de dados estatísticos por indivíduos não especialistas em desenvolvimento de software e áreas além de Tecnologia da Informação, como física ou biologia (PEDREGOSA et al., 2011). Seu desenvolvimento iniciou-se em 2007 por uma equipe internacional de mais de 12 integrantes, incluindo pesquisadores de diversos campos do conhecimento - Ciência da Computação, Neurociência, Astrofísica, dentre outros - e outros contribuintes que auxiliam através de ferramentas de versionamento, como o GitHub3 . O Scikit-Learn possui algumas diferenças em relação a outras ferramentas de aprendizado de máquina, como descrito a seguir: é distribuído sob a licença BSD; tem dependência apenas do NumPy e Scipy; concentra em programação imperativa (sequência de comandos executados em ordem), o que simplifica seu entendimento; 2

3

Conhecido também como RTF, é um formato de texto desenvolvido pela Microsoft com o objetivo de facilitar a interação de documentos de texto em diversas plataformas. É uma plataforma que versiona código-fonte na web utilizando a tecnologia Git, amplamente usada por programadores ao redor do mundo

![Figura 11 — Interface do Jupyter](img/fig11-interface-jupyter.png)

*Figura 11: A interface do Jupyter.*

A ferramenta encontra-se popular segundo alguns indicadores: diversas citações em publicações científicas, êxito em desafios de aprendizagem de máquina e estatísticas dos repositórios. O projeto é assistido por 1.890 pessoas, 12.059 forks realizados, 964 contribuintes e 22.358 commits executados no GitHub. A documentação online recebeu 37 mil visitas e 295 mil visualizações de página por mês (BUITINCK et al., 2013). A seguir, serão tratados alguns conceitos em relação a ferramenta, de acordo com Pedregosa et al. (2011).

- Qualidade do código: Os desenvolvedores do pacote se concentraram em fornecer apenas conceitos sólidos, ao invés de adicionar uma grande quantidade de recursos. A qualidade foi proporcionada por testes de unidade. Também cuidaram o fato de normalizar a codificação, seguindo as diretrizes da codificação Python e documentaram de forma similar ao numpy.

- Licença BSD: A maioria do ecossistema Python está licenciado com licenças não copyleft, como a GPLv3, o que dificulta em alguns aspectos, como a não utilização do código desenvolvido em aplicações comerciais. Portanto, o Scikit-Learn utilizou o mínimo de algumas funções e aplicou outras nas matrizes do numpy.

- Comunidade: O desenvolvimento da ferramenta está baseado e encorajado pela comunidade. Soluções como GitHub4 , listas públicas de discussões5 e outros são utilizados e estão sempre abertos a contribuições.

- Documentação: A documentação do Scikit-learn é um guia de usuário de 300 páginas, com trechos narrativos, referências de classes, tutoriais e instruções de instalação. Possui mais de 60 exemplos com resultados reais. Os desenvolvedores tentaram eliminar jargões técnicos, focando a documentação precisa em relação aos algoritmos empregados. Os trabalhos da parceria entre Embrapa e FACOM/UFMS, a citar Oliveira (2013), Jesus (2014), Lomba (2015), utilizaram a ferramenta WEKA, da University of Waikato, como solução para seus problemas de aprendizado de máquina, contudo ela é distribuída sob a Licença GPLv3 (WEKA, 2015), que permite apenas desenvolvimentos open source e para produzir uma aplicação comercial é necessário adquirir a licença com o fabricante. O Scikit-Learn, que está embasado na Licença BSD, não possui esse problema.

## 2.4 Considerações finais

Este capítulo relatou os temas abordados nesse trabalho, apresentando as concepções principais da pesquisa. As características sobre o Comportamento Animal foram detalhadas, bem como trabalhos relacionados que embasam as explicações e também os sensores utilizados e suas peculiaridades. Concluindo, o Aprendizado de Máquina foi abordado de maneira simples, citando autores renomados desse campo do conhecimento, a linguagem de programação Python e suas ferramentas científicas, as ferramentas de mineração de dados e os métodos utilizados para a criação de modelos de aprendizagem.

4 5

https://github.com/scikit-learn/scikit-learn https://mail.python.org/mailman/listinfo/scikit-learn

---

[← Capítulo 1 — Introdução](01-introducao.md) | [Sumário](README.md) | [Capítulo 3 — Trabalhos Relacionados →](03-trabalhos-relacionados.md)
