# Validação da migração para Arduino Nano

Data: **18/10/2026**, Windows 11 x64 do usuário.

## Firmware

- Placa física identificada: CH340 `VID_1A86&PID_7523`, COM12, assinatura ATmega328P `0x1E950F`.
- Bootloader respondeu a **115200 baud** (opção Novo); a tentativa inicial a 57600 não concluiu e foi encerrada.
- Firmware MX Nano v2.0 compilado com Arduino AVR Boards 1.8.6 e U8g2 2.36.17.
- Flash: **15.140 / 30.720 bytes**. RAM estática: **1.155 / 2.048 bytes**.
- HEX somente de aplicação, gravado com `arduino-cli upload --verify`; retorno zero. Nenhum fuse ou bootloader foi gravado. Os valores de fuse informados pelo protocolo STK500 do bootloader não foram usados como leitura confiável dos fuses físicos.
- SHA256 do HEX: `5BF31095DE50E85F9C15D701710A0DFB506B26B6128DF4D46A627207C61A5710`.
- Uma cópia dos fontes do pacote de entrega foi compilada pelo script portátil e reproduziu o mesmo HEX byte a byte.

## Serial física e aplicativo

- `tools/check-nano.cjs COM12`: recebeu identidade MX Nano v2.0, quatro valores ADC, **10 comandos confirmados**, desconexão e reconexão. Não carregou o serviço de áudio.
- `tools/check-nano-app.cjs`: conexão automática com o Nano real dentro do Electron; nome **Mixer de Audio**, modelo **Arduino Nano · ATmega328P**, versão **MX Nano v2.0**, status **Conectado**. Desconectar permaneceu desconectado após o próximo ciclo automático; Conectar restabeleceu a conexão.
- Perfil de teste isolado, sem destinos de áudio. Configurações reais e autostart do usuário não foram alterados.
- `tools/smoke.cjs`: quatro canais, três modelos de tela, 1.897 ícones/495 marcas, busca em português, bitmap OLED e persistência. As opções removidas continuaram ausentes.
- **20 testes automatizados passaram**: CRC com vetor de referência, fragmentação em cada posição de corte, ruído, corrupção, validação de identidade, confirmação/sequência, reenvio, timeout, reconexão, cancelamento de conexão e seleção de ícones.
- Executável portátil **0.4.0** gerado e executado com `--verify`: quatro canais, três modelos de tela, enumeração serial e serviço de áudio disponíveis no pacote.
- A mesma verificação física do aplicativo foi executada carregando o `main.cjs` de `resources/app.asar`, comprovando a biblioteca serial nativa e a conexão automática da versão empacotada.
- SHA256 do executável: `E234FCC23D0A680458792A2DF1509F7E1C1928CF95C14F14E3E5AE452D9CE2AF`.

## Nome no Windows

- `windows/Configurar-Nano.ps1 -Modo Aplicar -Porta COM12`: backup das propriedades anteriores e aplicação de nome, modelo do contêiner, categoria e ícone.
- `windows/Consultar-Apresentacao.ps1`: o catálogo Dispositivos e Impressoras retornou **Mixer de Audio**, categoria **Input / Dispositivo de entrada**, ícone próprio do projeto.
- PnP do Nano permaneceu com status OK. Driver CH340, classe Ports e COM12 preservados. A alteração é local ao computador/instância USB.

## Pendências físicas

A OLED não respondeu ao Nano nesta validação (`oledAddress: null`). Os quatro potenciômetros novos não foram validados fisicamente. Os valores ADC observados sem circuito completo não demonstram leitura de um potenciômetro nem substituem teste de curso 0–1023. A validação comprovou comunicação e integração do aplicativo com a placa, não o funcionamento de uma montagem ainda não concluída.

## Diferença para a versão anterior

O aplicativo 0.4.0 e o firmware MX Nano v2 se comunicam por serial. Não usam a interface HID do Pro Micro nem são compatíveis com o firmware original do Dot X. A interface e as funcionalidades solicitadas pelo usuário foram preservadas.

## Atualização de software 0.4.1 — 23/10/2026

- O usuário confirmou o funcionamento da montagem final, incluindo OLED e potenciômetros. Esse relato atualiza as pendências da bancada de 18/10; não representa uma nova medição feita pelas ferramentas.
- 23 testes automatizados passaram. Os três casos novos cobrem a identidade de aplicações sem caminho disponível, distinção entre cliente e partida, normalização de caminhos Windows e mesclagem de resultados recentes.
- Um processo de teste criou uma sessão real de áudio silenciosa depois da primeira consulta. A consulta seguinte encontrou a nova sessão; o volume de 37% foi aplicado e confirmado somente nessa sessão de teste.
- A interface Electron foi verificada em perfil isolado, sem conexão automática e sem alterar configurações pessoais: quatro canais, três layouts, 1.897 ícones, persistência e remoção do contador de aplicativos.
- Por IPC, uma segunda aplicação foi adicionada depois da consulta inicial. Chamadas novas de Atualizar trouxeram a aplicação; o catálogo instalado foi solicitado duas vezes, sem reutilizar cache antigo. Os nomes originais dos processos são preservados.
- O LoL real não estava aberto nesta validação. A descoberta real de uma sessão nova foi comprovada com áudio silencioso; a atualização de linhas e a seleção de vários programas foram verificadas com dados de teste.
- O firmware HEX permaneceu inalterado, SHA256 `5BF31095DE50E85F9C15D701710A0DFB506B26B6128DF4D46A627207C61A5710`.

- O executável portátil final 0.4.1 foi executado com --verify: quatro canais, três layouts, sessões de áudio e enumeração serial disponíveis no pacote. O modo de teste usa perfil isolado e não inicia conexão com a placa. SHA256: 59594D01E103B1052797D8E09BA3B4DAFB2C765C8039FA6A437D7B97F79BEA7C.

## Atualização 0.4.2 — 23/10/2026

Removida a notificação de nenhum destino de áudio ativo no processamento comum aos quatro canais. Um retorno com zero sessões correspondentes passa a ser tratado sem aviso; as associações são preservadas. Mantidas as três opções de OLED e o mesmo firmware HEX da versão 0.4.1. Não é necessário regravar o Arduino.

Na verificação da inicialização, a preferência estava ativa, mas o caminho sem aspas era interpretado pelo Electron como um executável truncado antes dos espaços. A nova rotina delimita o caminho, verifica a entrada do usuário e sua aprovação no Windows e renova o destino ao abrir uma nova versão com a preferência ativa. O teste nativo criou uma entrada temporária, confirmou ativação/desativação e removeu a entrada de teste; quatro testes automatizados adicionais cobrem a rotina. Não foi realizado logoff ou reinício do computador.

Os 27 testes automatizados passaram, assim como a verificação Electron em perfil separado: quatro canais, três layouts, 1.897 ícones e nomes originais preservados. A entrada pessoal de inicialização foi corrigida com o caminho completo do executável existente e confirmada como registrada e habilitada pelo Windows, sem logoff ou reinício.
O portátil final 0.4.2 passou em --verify: quatro canais, três layouts, serviço de áudio e enumeração serial. SHA256: F84BFE92F91B05CDC968EB532F70F6073F2578D9E2BBC9F05EAE564F4AF5E357.

## Atualização 0.4.3 — 24/10/2026

O usuário confirmou que a versão anterior iniciou junto com o Windows. A entrada automática agora inclui `--start-in-tray`; somente essa forma de lançamento cria a janela oculta desde o início. O ícone da bandeja permanece disponível e usa a mesma ação Abrir mixer / duplo clique para mostrar a janela. A abertura manual continua exibindo a interface. Não houve alteração no firmware ou nas três opções da OLED.

Os quatro testes da rotina de inicialização passaram. Um teste nativo criou uma entrada temporária, confirmou no registro do Windows a presença de `--start-in-tray`, validou ativação/desativação e removeu a entrada de teste. A entrada pessoal existente não foi alterada nesse teste.

O portátil final 0.4.3 foi verificado com --verify --start-in-tray em perfil isolado: janela inicialmente oculta, bandeja disponível e ação de reabertura confirmada, além de quatro canais e três layouts. A verificação encerrou normalmente. SHA256: 6C4579A82DF3DE0CCBC41709BEDE009E9E05410E64F1A4788768E2030200B31C.
