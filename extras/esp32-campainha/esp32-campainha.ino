// Carrega! · campainha física com ESP32
// Um botão grande (campainha) e quatro botões de resposta (A, B, C, D).
// A placa entra na sala como um jogador e usa as mesmas funções do servidor que os telemóveis.
// Precisa da biblioteca ArduinoJson (versão 7) e do pacote de placas ESP32 da Espressif.

#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// ---------- Configuração ----------
const char* WIFI_NOME  = "a-tua-rede";
const char* WIFI_SENHA = "a-tua-senha";
String SALA = "KXRP";                    // também se pode escrever no monitor série: sala ABCD
String NOME = "Campainha";               // até 16 letras
const char* COR = "#FF6B5E";

const char* SUPABASE = "https://vafkqanziaqbytapmzni.supabase.co";
const char* CHAVE    = "sb_publishable_VMVdWNbA3A7_9QAr91B-gA_KS9cRsbk";

// Pinos (ligar cada botão entre o pino e GND; o LED com resistência de 220 Ω)
const int PINO_CAMPAINHA = 13;
const int PINOS_RESP[4]  = {14, 27, 26, 25};   // A, B, C, D
const int PINO_LED       = 2;

// ---------- Estado ----------
String token, refresco, eu;
unsigned long tokenAte = 0;
double baseServidor = 0;      // hora do servidor (ms) = baseServidor + millis()
bool minhaVez = false;
WiFiClientSecure tls;

double agora() { return baseServidor + (double)millis(); }

int pedido(const char* metodo, const String& caminho, const String& corpo, String& resposta, bool comToken = true) {
  HTTPClient http;
  http.begin(tls, String(SUPABASE) + caminho);
  http.addHeader("apikey", CHAVE);
  http.addHeader("Content-Type", "application/json");
  if (comToken && token.length()) http.addHeader("Authorization", "Bearer " + token);
  int codigo = http.sendRequest(metodo, corpo);
  resposta = http.getString();
  http.end();
  return codigo;
}

bool guardarSessao(const String& resposta) {
  JsonDocument doc;
  if (deserializeJson(doc, resposta)) return false;
  if (!doc["access_token"].is<const char*>()) return false;
  token = doc["access_token"].as<String>();
  refresco = doc["refresh_token"].as<String>();
  eu = doc["user"]["id"].as<String>();
  tokenAte = millis() + (unsigned long)(doc["expires_in"] | 3600) * 1000UL - 120000UL;
  return true;
}

bool entrarAnonimo() {
  String r;
  int c = pedido("POST", "/auth/v1/signup", "{}", r, false);
  Serial.printf("Sessão anónima: %d\n", c);
  return c == 200 && guardarSessao(r);
}

void renovarSessao() {
  if (millis() < tokenAte) return;
  String r;
  int c = pedido("POST", "/auth/v1/token?grant_type=refresh_token", "{\"refresh_token\":\"" + refresco + "\"}", r, false);
  if (c != 200 || !guardarSessao(r)) entrarAnonimo();
}

// Acerta o relógio com o servidor: fica com a medição de ida e volta mais curta
void sincronizar() {
  unsigned long melhor = 1e9;
  for (int i = 0; i < 6; i++) {
    String r;
    unsigned long t0 = millis();
    int c = pedido("POST", "/rest/v1/rpc/cr_agora", "{}", r);
    unsigned long t1 = millis();
    if (c != 200) continue;
    double servidor = r.toDouble();
    if (t1 - t0 < melhor) { melhor = t1 - t0; baseServidor = servidor - (double)(t0 + t1) / 2.0; }
  }
  Serial.printf("Relógio acertado (ida e volta %lu ms)\n", melhor);
}

bool entrarNaSala() {
  String r;
  JsonDocument doc;
  doc["p_code"] = SALA; doc["p_nome"] = NOME; doc["p_cor"] = COR;
  String corpo; serializeJson(doc, corpo);
  int c = pedido("POST", "/rest/v1/rpc/cr_entrar", corpo, r);
  Serial.printf("Entrar na sala %s: %d %s\n", SALA.c_str(), c, r.c_str());
  return c >= 200 && c < 300;
}

void tocar(int opcao) {   // -1 = campainha; 0..3 = resposta
  char corpo[120];
  if (opcao < 0) snprintf(corpo, sizeof corpo, "{\"p_code\":\"%s\",\"p_t\":%.0f,\"p_opcao\":null}", SALA.c_str(), agora());
  else snprintf(corpo, sizeof corpo, "{\"p_code\":\"%s\",\"p_t\":%.0f,\"p_opcao\":%d}", SALA.c_str(), agora(), opcao);
  String r;
  int c = pedido("POST", "/rest/v1/rpc/cr_tocar", corpo, r);
  Serial.printf("%s: %d %s\n", opcao < 0 ? "Campainha" : "Resposta", c, r.c_str());
}

// Vê se é a vez desta campainha responder (acende o LED)
void verEstado() {
  String r;
  int c = pedido("GET", "/rest/v1/cr_salas?select=fase,estado&code=eq." + SALA, "", r);
  if (c != 200) return;
  JsonDocument doc;
  if (deserializeJson(doc, r) || !doc.is<JsonArray>() || doc.size() == 0) return;
  minhaVez = String((const char*)(doc[0]["estado"]["respondente"] | "")) == eu;
  digitalWrite(PINO_LED, minhaVez ? HIGH : LOW);
}

bool carregado(int pino) {   // deteta o momento em que o botão é carregado, com antirressalto
  static unsigned long ultimo[40];
  static bool antes[40];
  bool agoraEm = digitalRead(pino) == LOW;
  bool novo = agoraEm && !antes[pino] && millis() - ultimo[pino] > 150;
  if (agoraEm != antes[pino]) ultimo[pino] = millis();
  antes[pino] = agoraEm;
  return novo;
}

void setup() {
  Serial.begin(115200);
  pinMode(PINO_CAMPAINHA, INPUT_PULLUP);
  for (int p : PINOS_RESP) pinMode(p, INPUT_PULLUP);
  pinMode(PINO_LED, OUTPUT);
  // Sem certificado embutido: a ligação é cifrada mas o servidor não é verificado.
  // Para verificar, troca por tls.setCACert(...) com o certificado raiz do supabase.co.
  tls.setInsecure();
  WiFi.begin(WIFI_NOME, WIFI_SENHA);
  while (WiFi.status() != WL_CONNECTED) { delay(300); Serial.print('.'); }
  Serial.println("\nWi-Fi ligado");
  while (!entrarAnonimo()) delay(2000);
  sincronizar();
  while (!entrarNaSala()) delay(3000);
}

unsigned long proximoEstado = 0, proximaSinc = 0;
void loop() {
  if (Serial.available()) {
    String l = Serial.readStringUntil('\n'); l.trim();
    if (l.startsWith("sala ")) { SALA = l.substring(5); SALA.toUpperCase(); entrarNaSala(); }
  }
  if (carregado(PINO_CAMPAINHA)) tocar(-1);
  for (int i = 0; i < 4; i++) if (carregado(PINOS_RESP[i])) tocar(i);
  if (millis() > proximoEstado) { renovarSessao(); verEstado(); proximoEstado = millis() + 500; }
  if (millis() > proximaSinc) { if (proximaSinc) sincronizar(); proximaSinc = millis() + 60000; }
}
