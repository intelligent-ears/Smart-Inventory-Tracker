/*
 * Smart Inventory Tracker - ESP32 RFID Scanner
 * 
 * Hardware:
 * - ESP32 Development Board
 * - RFID RC522 Module
 * 
 * Connections:
 * RC522 Pin    ESP32 Pin
 * --------------------------
 * SDA (SS)     GPIO 5
 * SCK          GPIO 18
 * MOSI         GPIO 23
 * MISO         GPIO 19
 * IRQ          Not connected
 * GND          GND
 * RST          GPIO 22
 * 3.3V         3.3V
 */

#include <SPI.h>
#include <MFRC522.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <time.h>

// Pin Definitions
// RFID RC522 connection pins
#define SS_PIN 5     // SDA pin - connect RC522 SDA to GPIO 5
#define RST_PIN 22   // RST pin - connect RC522 RST to GPIO 22
#define LED_PIN 2    // Built-in LED on most ESP32 boards (GPIO 2)

// Hardware SPI Pins (automatically used by ESP32):
// SCK  = GPIO 18  (connect RC522 SCK here)
// MOSI = GPIO 23  (connect RC522 MOSI here)
// MISO = GPIO 19  (connect RC522 MISO here)

// WiFi Credentials (Update these with your actual WiFi details)
const char* ssid = "YOUR_WIFI_SSID";              // Replace with your WiFi network name
const char* password = "YOUR_WIFI_PASSWORD";       // Replace with your WiFi password

// Cloud API Endpoint (Update with your Google Apps Script Web App URL)
// IMPORTANT: Use the Web App URL that ends with /exec
// Example: https://script.google.com/macros/s/AKfycby.../exec
const char* serverUrl = "YOUR_GOOGLE_SCRIPT_URL";  // Replace with your deployed Google Apps Script URL

// NTP Server for timestamps
const char* ntpServer = "pool.ntp.org";
const long gmtOffset_sec = 0;
const int daylightOffset_sec = 0;

// RFID Reader
MFRC522 rfid(SS_PIN, RST_PIN);
MFRC522::MIFARE_Key key;

// Variables
String lastScannedUID = "";
unsigned long lastScanTime = 0;
const unsigned long scanCooldown = 2000; // 2 seconds between same tag scans

// Function Prototypes
void initWiFi();
void initRFID();
void initTime();
String readRFID();
void sendToCloud(String rfidID, String action, int quantity, String location, String notes);
void displayMenu();
void handleTransaction(String rfidID);
String getTimestamp();
void blinkLED(int times);

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  Serial.println("\n=================================");
  Serial.println("Smart Inventory Tracker v1.0");
  Serial.println("=================================\n");
  
  // Initialize LED
  pinMode(LED_PIN, OUTPUT);
  
  // Initialize WiFi
  initWiFi();
  
  // Initialize Time
  initTime();
  
  // Initialize RFID
  initRFID();
  
  Serial.println("\n[READY] System initialized. Please scan RFID tag...\n");
  blinkLED(3);
}

void loop() {
  // Check for RFID card
  if (!rfid.PICC_IsNewCardPresent()) {
    return;
  }
  
  if (!rfid.PICC_ReadCardSerial()) {
    return;
  }
  
  // Read RFID UID
  String rfidID = readRFID();
  
  // Cooldown check to prevent multiple reads
  if (rfidID == lastScannedUID && (millis() - lastScanTime) < scanCooldown) {
    rfid.PICC_HaltA();
    rfid.PCD_StopCrypto1();
    return;
  }
  
  lastScannedUID = rfidID;
  lastScanTime = millis();
  
  // Visual feedback
  blinkLED(1);
  
  Serial.println("\n--- RFID Tag Detected ---");
  Serial.print("Tag ID: ");
  Serial.println(rfidID);
  
  // Handle transaction
  handleTransaction(rfidID);
  
  // Halt PICC
  rfid.PICC_HaltA();
  rfid.PCD_StopCrypto1();
  
  Serial.println("\nReady for next scan...\n");
}

void initWiFi() {
  Serial.print("[WiFi] Connecting to ");
  Serial.print(ssid);
  Serial.println();
  
  // Disconnect any previous connection
  WiFi.disconnect();
  delay(100);
  
  // Set WiFi to station mode
  WiFi.mode(WIFI_STA);
  delay(100);
  
  // Start connection
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {  // Increased to 30 attempts
    delay(500);
    Serial.print(".");
    
    // Print detailed status every 5 attempts
    if (attempts % 5 == 0 && attempts > 0) {
      Serial.println();
      Serial.print("[WiFi] Status code: ");
      Serial.print(WiFi.status());
      Serial.print(" | Attempt: ");
      Serial.print(attempts);
      Serial.print("/30 | Signal: ");
      Serial.println(WiFi.RSSI());
    }
    
    attempts++;
  }
  
  Serial.println();
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n[WiFi] ✓ Connected Successfully!");
    Serial.print("[WiFi] IP Address: ");
    Serial.println(WiFi.localIP());
    Serial.print("[WiFi] Signal Strength (RSSI): ");
    Serial.print(WiFi.RSSI());
    Serial.println(" dBm");
    Serial.print("[WiFi] MAC Address: ");
    Serial.println(WiFi.macAddress());
  } else {
    Serial.println("\n[WiFi] ✗ Connection FAILED!");
    Serial.print("[WiFi] Final Status Code: ");
    Serial.println(WiFi.status());
    Serial.println("[WiFi] Status Codes: 0=IDLE, 1=NO_SSID, 3=CONNECTED, 4=FAILED, 6=DISCONNECTED");
    Serial.println("[WiFi] Running in OFFLINE mode.");
    Serial.println("\n[DEBUG] Troubleshooting:");
    Serial.println("  1. Check WiFi name is correct (case-sensitive)");
    Serial.println("  2. Check password is correct");
    Serial.println("  3. Ensure WiFi is 2.4GHz (not 5GHz)");
    Serial.println("  4. Move ESP32 closer to router");
    Serial.println("  5. Try using phone hotspot for testing");
  }
}

void initRFID() {
  SPI.begin();
  rfid.PCD_Init();
  
  Serial.println("[RFID] Scanner initialized");
  Serial.print("[RFID] Reader Version: ");
  rfid.PCD_DumpVersionToSerial();
  
  // Prepare key (default key)
  for (byte i = 0; i < 6; i++) {
    key.keyByte[i] = 0xFF;
  }
}

void initTime() {
  configTime(gmtOffset_sec, daylightOffset_sec, ntpServer);
  Serial.println("[TIME] NTP time synchronization started");
}

String readRFID() {
  String content = "";
  
  for (byte i = 0; i < rfid.uid.size; i++) {
    content += String(rfid.uid.uidByte[i] < 0x10 ? "0" : "");
    content += String(rfid.uid.uidByte[i], HEX);
  }
  
  content.toUpperCase();
  return content;
}

void handleTransaction(String rfidID) {
  displayMenu();
  
  // Wait for user input
  Serial.println("\nWaiting for input (timeout: 30s)...");
  unsigned long startTime = millis();
  
  while (!Serial.available()) {
    if (millis() - startTime > 30000) {
      Serial.println("\n[TIMEOUT] No input received");
      return;
    }
    delay(100);
  }
  
  // Read transaction type
  String input = Serial.readStringUntil('\n');
  input.trim();
  int choice = input.toInt();
  
  String action = "";
  int quantity = 0;
  String location = "";
  String notes = "";
  
  switch (choice) {
    case 1: // Add Stock
      action = "ADD";
      Serial.print("Enter quantity to add: ");
      while (!Serial.available()) delay(100);
      quantity = Serial.readStringUntil('\n').toInt();
      Serial.println(quantity);
      break;
      
    case 2: // Remove Stock
      action = "REMOVE";
      Serial.print("Enter quantity to remove: ");
      while (!Serial.available()) delay(100);
      quantity = Serial.readStringUntil('\n').toInt();
      Serial.println(quantity);
      break;
      
    case 3: // Transfer Location
      action = "TRANSFER";
      Serial.print("Enter new location: ");
      while (!Serial.available()) delay(100);
      location = Serial.readStringUntil('\n');
      location.trim();
      Serial.println(location);
      break;
      
    case 4: // Register New Item
      action = "REGISTER";
      Serial.print("Enter item name: ");
      while (!Serial.available()) delay(100);
      notes = Serial.readStringUntil('\n');
      notes.trim();
      Serial.println(notes);
      
      Serial.print("Enter initial quantity: ");
      while (!Serial.available()) delay(100);
      quantity = Serial.readStringUntil('\n').toInt();
      Serial.println(quantity);
      
      Serial.print("Enter location: ");
      while (!Serial.available()) delay(100);
      location = Serial.readStringUntil('\n');
      location.trim();
      Serial.println(location);
      break;
      
    case 5: // Check Stock
      action = "CHECK";
      break;
      
    default:
      Serial.println("[ERROR] Invalid option");
      return;
  }
  
  // Send to cloud
  sendToCloud(rfidID, action, quantity, location, notes);
}

void displayMenu() {
  Serial.println("\n╔════════════════════════════════╗");
  Serial.println("║     Transaction Menu           ║");
  Serial.println("╠════════════════════════════════╣");
  Serial.println("║ 1. Add Stock (Goods Inward)    ║");
  Serial.println("║ 2. Remove Stock (Goods Outward)║");
  Serial.println("║ 3. Transfer Location           ║");
  Serial.println("║ 4. Register New Item           ║");
  Serial.println("║ 5. Check Stock Level           ║");
  Serial.println("╚════════════════════════════════╝");
  Serial.print("\nSelect option (1-5): ");
}

void sendToCloud(String rfidID, String action, int quantity, String location, String notes) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("\n[ERROR] No WiFi connection. Data not synced.");
    Serial.println("[INFO] Transaction logged locally (implement SD card logging)");
    return;
  }
  
  HTTPClient http;
  http.begin(serverUrl);
  http.addHeader("Content-Type", "application/json");
  
  // Enable following redirects (fixes 302 error)
  http.setFollowRedirects(HTTPC_FORCE_FOLLOW_REDIRECTS);
  
  // Create JSON payload
  StaticJsonDocument<512> doc;
  doc["rfid_id"] = rfidID;
  doc["action"] = action;
  doc["quantity"] = quantity;
  doc["location"] = location;
  doc["notes"] = notes;
  doc["timestamp"] = getTimestamp();
  
  String jsonPayload;
  serializeJson(doc, jsonPayload);
  
  Serial.println("\n[CLOUD] Sending data...");
  Serial.println(jsonPayload);
  
  int httpResponseCode = http.POST(jsonPayload);
  
  if (httpResponseCode > 0) {
    String response = http.getString();
    Serial.print("[CLOUD] Response code: ");
    Serial.println(httpResponseCode);
    Serial.print("[CLOUD] Response: ");
    Serial.println(response);
    
    // Parse response
    StaticJsonDocument<512> responseDoc;
    DeserializationError error = deserializeJson(responseDoc, response);
    
    if (!error) {
      String status = responseDoc["status"];
      String message = responseDoc["message"];
      
      Serial.println("\n╔════════════════════════════════╗");
      if (status == "success") {
        Serial.println("║  ✓ Transaction Successful      ║");
        blinkLED(2);
      } else {
        Serial.println("║  ✗ Transaction Failed          ║");
      }
      Serial.println("╠════════════════════════════════╣");
      Serial.print("║ ");
      Serial.println(message);
      Serial.println("╚════════════════════════════════╝");
      
      // Display updated stock info if available
      if (responseDoc.containsKey("item_name")) {
        Serial.println("\n--- Item Information ---");
        Serial.print("Item: ");
        Serial.println(responseDoc["item_name"].as<String>());
        Serial.print("Current Stock: ");
        Serial.println(responseDoc["current_quantity"].as<int>());
        Serial.print("Location: ");
        Serial.println(responseDoc["location"].as<String>());
      }
    }
  } else {
    Serial.print("[ERROR] HTTP Error code: ");
    Serial.println(httpResponseCode);
  }
  
  http.end();
}

String getTimestamp() {
  struct tm timeinfo;
  if (!getLocalTime(&timeinfo)) {
    return "N/A";
  }
  
  char timestamp[30];
  strftime(timestamp, sizeof(timestamp), "%Y-%m-%d %H:%M:%S", &timeinfo);
  return String(timestamp);
}

void blinkLED(int times) {
  for (int i = 0; i < times; i++) {
    digitalWrite(LED_PIN, HIGH);
    delay(100);
    digitalWrite(LED_PIN, LOW);
    delay(100);
  }
}
