#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>
#include <TinyGPS++.h>
const char* ssid = "Virus Activated";
const char* password = "9062589638";
String serverName = "https://script.google.com/macros/s/AKfycbzc8BnP9lwPFScpJ7uYi811_EHdD3Osl8voNc2I9Mj7tfN5pFCg80IO3RSn1_EXhcKI/exec";
#define DHT_PIN 15
#define DHT_TYPE DHT22
DHT dht(DHT_PIN, DHT_TYPE);

#define MQ4_PIN 4
#define MQ7_PIN 36
#define MQ135_PIN 39

TinyGPSPlus gps;
HardwareSerial gpsSerial(2);
#define RXD2 16
#define TXD2 17

unsigned long lastSend = 0;
const long interval = 30000; 

void readGPS(double &lat, double &lng) {
  unsigned long start = millis();

  while (millis() - start < 2000) {
    while (gpsSerial.available()) {
      gps.encode(gpsSerial.read());
    }
  }

  if (gps.location.isValid()) {
    lat = gps.location.lat();
    lng = gps.location.lng();
  } else {
    lat = 0.0;
    lng = 0.0;
    Serial.println("GPS: No fix yet...");
  }
}

void setup() {
  Serial.begin(115200);

  dht.begin();
  gpsSerial.begin(9600, SERIAL_8N1, RXD2, TXD2);

  // WiFi connect
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("\nWiFi Connected!");
}

void loop() {

  if (millis() - lastSend >= interval) {

    lastSend = millis();
    float temp = dht.readTemperature();
    float humid = dht.readHumidity();

    if (isnan(temp) || isnan(humid)) {
      Serial.println("DHT Error!");
      return;
    }

    float mq4 = readMQ(MQ4_PIN);
    float mq7 = readMQ(MQ7_PIN);
    float mq135 = readMQ(MQ135_PIN);
    double lat, lng;
    readGPS(lat, lng);
    Serial.println("\n===== SENSOR REPORT =====");
    Serial.printf("Temp: %.2f °C\n", temp);
    Serial.printf("Humidity: %.2f %%\n", humid);
    Serial.printf("MQ4: %.3f V\n", mq4);
    Serial.printf("MQ7: %.3f V\n", mq7);
    Serial.printf("MQ135: %.3f V\n", mq135);
    Serial.printf("Lat: %.6f\n", lat);
    Serial.printf("Lng: %.6f\n", lng);
    if (WiFi.status() == WL_CONNECTED) {
      HTTPClient http;
      String url = serverName +
                   "?temp=" + String(temp, 2) +
                   "&humid=" + String(humid, 2) +
                   "&mq4=" + String(mq4, 3) +
                   "&mq7=" + String(mq7, 3) +
                   "&mq135=" + String(mq135, 3) +
                   "&lat=" + String(lat, 6) +
                   "&lng=" + String(lng, 6);

      Serial.println("\nSending to server...");
      Serial.println(url);
      http.begin(url);
      int code = http.GET();
      Serial.print("Response Code: ");
      Serial.println(code);
      http.end();
    } else {
      Serial.println("WiFi Disconnected!");
    }
  }
}
float readMQ(int pin) {
  int raw = analogRead(pin);
  float voltage = (raw / 4095.0) * 3.3;
  return voltage;
}