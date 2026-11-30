# JARVIS: espaço pessoal de inteligência

## Segurança verificada

O alerta informado não corresponde mais ao estado atual: `jarvis_runtime` tem proteção por linha ativada, nenhuma regra de leitura pública, e nem visitantes nem contas autenticadas têm permissão de leitura direta. O servidor mantém o acesso necessário para entregar somente velocidade da voz, apresentação e revisão. Não recriar uma regra pública para corrigir problemas de login.

## 1. Widgets onde você escolher

- Preservar o núcleo de voz e a apresentação cinematográfica inspirada principalmente no Luighi.
- Criar um espaço rolável abaixo do núcleo, sem espremer todos os widgets na lateral.
- Permitir adicionar, remover, reordenar, redimensionar entre tamanhos disponíveis e fixar widgets na barra lateral. Arrastar no computador; controles equivalentes por toque e teclado.
- Incluir relógio, clima, notícias, memória, rotina, agenda, WhatsApp, Instagram, Gmail e economia. Widgets pessoais mostram claramente quando falta autorização, quando estão carregando ou quando a consulta falha.
- Salvar a organização por conta, com organização local separada para visitantes. Não armazenar mensagens privadas junto das preferências.

## 2. JARVIS vendo a interface

- Adicionar “Compartilhar tela” e “Parar compartilhamento”, com permissão do Chrome e indicador visível enquanto estiver ativo.
- Exibir uma prévia local. Enviar apenas uma captura escolhida quando você pedir “Analisar interface”, nunca vigilância contínua ou gravação escondida.
- Avisar antes do envio: a imagem pode conter informações pessoais; permitir cancelar.
- Apresentar problemas encontrados e sugestões com prévia de antes/depois.
- Aplicar somente mudanças estruturadas previstas pelo editor: posição, tamanho, visibilidade e fixação dos widgets. Não executar código gerado, instruções presentes na tela ou comandos arbitrários.
- Manter alterações globais exclusivas da conta proprietária já autorizada. Outras contas reorganizam somente seu próprio espaço.
- Para mudanças fora dessas opções, manter a cópia revisada para download; não prometer que o JARVIS reescreve e publica seu código livremente.
- JARVIS podera modificar sua interface livremente enquanto explica, afinal, é a sua interface

## 3. Agenda, rotina e Gmail

- Acrescentar Google Agenda às conexões pessoais, com autorização própria de cada usuário e leitura mínima de compromissos.
- Mostrar próximos compromissos, horários, eventos de dia inteiro e vínculo com a agenda. Não criar ou modificar eventos nessa primeira etapa.
- Rotina: tarefas recorrentes editáveis, horários e conclusão diária, sem inventar compromissos pessoais.
- Gmail: mostrar mensagens marcadas como importantes pela conta, remetente, assunto, horário e ligação para abrir. Não marcar como lidas nem enviar respostas automaticamente.
- Leitura por voz somente mediante pedido, evitando anunciar mensagens privadas espontaneamente.

## 4. WhatsApp e Instagram: confirmar antes de prometer

Não há conector por usuário de WhatsApp ou Instagram no catálogo disponível. O WhatsApp Business disponível não é acesso à caixa pessoal de cada usuário.

- Validar primeiro as APIs e as permissões do tipo de conta. Não substituir por credenciais compartilhadas nem pedir a senha de uma rede social.
- WhatsApp: se você optar por Business, conectar o número, armazenar mensagens e estados de entrega com segurança e testar recebimento real antes de ativar avisos.
- Instagram: guardar a lista de @ desejados somente como preferência; consultar posts, mensagens e interações apenas quando a API oficial permitir para aquela conta e para aqueles perfis.
- Não prometer acesso a posts privados, lista “Amigos Próximos” ou identificação de todas as curtidas de stories. A lista de @ não concede autorização.
- Se as permissões necessárias não estiverem disponíveis, explicar a limitação e não exibir dados inventados ou alertas falsos.
- Monitoramento com a página fechada exige processamento durável e autorização adicional; o navegador sozinho não garante avisos offline.
- Deve se conectar com os dois,  adicionando um local em que seja possivel abrir uma página da web e circular livremente, tudo isso dentro da guia do JARVIS,    

## 5. Economia e simulação de investimentos

- Acrescentar fontes econômicas ao radar e às respostas, distinguindo dados atuais, data da atualização e análises educativas. Não apresentar previsão como garantia.
- Criar uma aba própria de simulação, sem conexão bancária e sem movimentação de dinheiro.
- Perguntar banco e modalidade no formulário; permitir capital inicial, aportes, prazo, rendimento, liquidez e custos.
- Incluir comparação configurável de renda fixa, percentual do CDI, prefixados, IPCA+, poupança e caixinhas Nubank normal/Turbo. Verificar condições atuais de cada produto antes de preencher taxas, limites ou elegibilidade.
- Para renda variável e outros produtos, usar cenários de retorno informados e riscos, não uma falsa taxa garantida. Não prometer cobrir literalmente todos os produtos existentes.
- Exibir valor aplicado, rendimento bruto, custos e resultado líquido quando houver regras tributárias verificadas; explicitar premissas e não aplicar a mesma tributação a todos os produtos.
- O banco do primeiro exemplo e a lista de @ aguardam suas respostas; os demais recursos não dependem delas.

## Detalhes técnicos

- Manter TanStack Start e os componentes/tokens atuais; separar catálogo, preferências do espaço, captura de tela e cálculos financeiros em módulos focados.
- Preferências e rotinas por usuário no Lovable Cloud, com permissões explícitas e acesso restrito ao dono. Nenhuma tabela de perfil nova é necessária.
- Agenda e Gmail por funções autenticadas e chaves pessoais já protegidas. Vincular o cliente Google Calendar antes de implementar suas chamadas.
- Visão: conferir capacidade do modelo e acesso disponível; usar o SDK oficial para a nova análise. Cobrança e limites continuam existindo; não executar análises automáticas enquanto o serviço estiver pausado.
- Propostas do assistente passam por validação, confirmação, aplicação e desfazer. Configurações pessoais não alteram a apresentação de todos.

## Validação e entrega

- Testes de isolamento entre contas, autorização de alterações globais, cálculo financeiro e preservação da organização.
- Conferir arrastar/fixar/remover e restauração após recarregar; analisar e aprovar uma captura real quando houver acesso à IA.
- Testar desktop e janela estreita, compartilhamento interrompido pelo Chrome, consultas sem autorização e falhas de serviços.
- Testar agenda/Gmail com consentimento real; registrar integrações não verificadas como pendentes, nunca como concluídas.
- Entregar primeiro o espaço editável, rotina e simulação; depois ativar os dados conectados e análise visual conforme as autorizações ficarem disponíveis.