# Campainha física (ESP32)

Uma caixa com um botão grande e quatro botões coloridos que entra no Carrega! como mais um jogador.

## Material

- ESP32 (qualquer placa DevKit)
- 1 botão grande (a campainha) e 4 botões de pressão (A azul, B laranja, C verde, D rosa)
- 1 LED e uma resistência de 220 Ω

## Ligações

| Peça | Pino |
|---|---|
| Campainha | 13 → GND |
| A, B, C, D | 14, 27, 26, 25 → GND |
| LED | 2 → resistência → GND |

Os botões usam a resistência interna do ESP32, por isso basta ligá-los entre o pino e o GND.

## Como usar

1. Instala no Arduino IDE o pacote de placas **esp32** (Espressif) e a biblioteca **ArduinoJson** (versão 7).
2. Abre `esp32-campainha.ino`, escreve o nome e a senha do Wi-Fi, o código da sala e o nome do jogador.
3. Envia para a placa. No monitor série (115200) vês quando entra na sala; podes mudar de sala escrevendo `sala ABCD`.
4. O LED acende quando é a vez desta campainha responder.

## O que funciona

- Rondas de campainha (incluindo Baile e Risca e Rabisca): carrega no botão grande e responde com A, B, C ou D.
- Rondas em que todos respondem (Aquecimento, Desfolhada, Falta de Luz, Pau de Sebo, etc.): responde diretamente com A–D.
- A hora de cada toque é a do servidor, acertada como nos telemóveis, por isso a campainha física é tão justa como as outras.

Não dá para A Olho, Procissão, Rifa, Partida, Carteirista, Sardinha a Escaldar nem minijogos: nessas o jogador da caixa fica sem jogar.

> Não testado em placa real: foi escrito com as mesmas chamadas que a app usa.
