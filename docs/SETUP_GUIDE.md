# Smart Inventory Tracker - Setup Guide

This guide will walk you through the complete setup process step-by-step.

## Table of Contents
1. [Hardware Assembly](#hardware-assembly)
2. [Software Installation](#software-installation)
3. [Cloud Backend Configuration](#cloud-backend-configuration)
4. [ESP32 Programming](#esp32-programming)
5. [Testing & Verification](#testing--verification)
6. [Dashboard Setup](#dashboard-setup)

---

## 1. Hardware Assembly

### Materials Needed
- ESP32 Development Board
- RFID RC522 Module
- Breadboard
- Jumper wires (Male-to-Female)
- USB cable
- RFID cards/tags (13.56MHz Mifare)

### Step-by-Step Wiring

1. **Place the RC522 module on breadboard**

2. **Connect power lines:**
   ```
   RC522 3.3V  →  ESP32 3.3V
   RC522 GND   →  ESP32 GND
   ```
   ⚠️ **IMPORTANT**: Use 3.3V, NOT 5V! 5V will damage the RC522.

3. **Connect SPI communication pins:**
   ```
   RC522 SDA   →  ESP32 GPIO 5
   RC522 SCK   →  ESP32 GPIO 18
   RC522 MOSI  →  ESP32 GPIO 23
   RC522 MISO  →  ESP32 GPIO 19
   RC522 RST   →  ESP32 GPIO 22
   ```

4. **Leave RC522 IRQ pin unconnected** (not used in this project)

5. **Visual check:**
   - All connections are secure
   - No loose wires
   - Correct voltage (3.3V)

---

## 2. Software Installation

### Install Arduino IDE

1. Download Arduino IDE from [arduino.cc](https://www.arduino.cc/en/software)
2. Install for Windows/Mac/Linux
3. Launch Arduino IDE

### Add ESP32 Board Support

1. Open Arduino IDE
2. Go to `File` → `Preferences`
3. In "Additional Boards Manager URLs", add:
   ```
   https://dl.espressif.com/dl/package_esp32_index.json
   ```
4. Click OK
5. Go to `Tools` → `Board` → `Boards Manager`
6. Search for "ESP32"
7. Install "esp32 by Espressif Systems"
8. Wait for installation to complete

### Install Required Libraries

1. Go to `Sketch` → `Include Library` → `Manage Libraries`
2. Search and install:
   - **MFRC522** by GithubCommunity
   - **ArduinoJson** by Benoit Blanchon (version 6.x)

---

## 3. Cloud Backend Configuration

### Create Google Sheet

1. Go to [sheets.google.com](https://sheets.google.com)
2. Click `+ Blank` to create a new spreadsheet
3. Rename it to **"Smart Inventory Tracker"**
4. Keep this tab open

### Setup Apps Script

1. In the Google Sheet, click `Extensions` → `Apps Script`
2. A new tab will open with Apps Script editor
3. Delete any existing code in the editor
4. Open the file `cloud_backend/google_apps_script.gs` from this project
5. Copy ALL the code
6. Paste it into the Apps Script editor
7. Click the save icon (💾) or press `Ctrl+S`
8. Rename the project to **"Inventory Tracker API"**

### Deploy Web App

1. In Apps Script editor, click `Deploy` → `New deployment`
2. Click the gear icon (⚙️) next to "Select type"
3. Choose **"Web app"**
4. Configure deployment:
   - **Description**: `Inventory Tracker API v1.0`
   - **Execute as**: Select **"Me (your-email@gmail.com)"**
   - **Who has access**: Select **"Anyone"**
5. Click `Deploy`
6. Click `Authorize access`
7. Choose your Google account
8. Click `Advanced` → `Go to Inventory Tracker API (unsafe)`
9. Click `Allow`
10. **IMPORTANT**: Copy the **Web App URL** (looks like `https://script.google.com/macros/s/...`)
11. Save this URL - you'll need it for ESP32 configuration

### Initialize Sheets

The sheets will be created automatically when you first use the system. The Apps Script will create:
- **Items** sheet
- **Transactions** sheet  
- **Alerts** sheet

---

## 4. ESP32 Programming

### Configure Code

1. Open `esp32_firmware/inventory_scanner.ino` in Arduino IDE

2. **Update WiFi credentials** (lines 30-31):
   ```cpp
   const char* ssid = "YOUR_WIFI_SSID";        // Replace with your WiFi name
   const char* password = "YOUR_WIFI_PASSWORD"; // Replace with your WiFi password
   ```

3. **Update Google Apps Script URL** (line 34):
   ```cpp
   const char* serverUrl = "PASTE_YOUR_WEB_APP_URL_HERE";
   ```
   Paste the URL you copied from Step 3.

### Upload to ESP32

1. Connect ESP32 to computer via USB cable

2. In Arduino IDE:
   - `Tools` → `Board` → `ESP32 Arduino` → **"ESP32 Dev Module"**
   - `Tools` → `Port` → Select your ESP32 port (e.g., COM3, /dev/ttyUSB0)
   - `Tools` → `Upload Speed` → **"115200"**

3. Click the **Upload** button (→) or press `Ctrl+U`

4. Wait for upload to complete (status bar shows "Done uploading")

### Monitor Serial Output

1. Open Serial Monitor: `Tools` → `Serial Monitor`
2. Set baud rate to **115200**
3. You should see:
   ```
   =================================
   Smart Inventory Tracker v1.0
   =================================
   
   [WiFi] Connecting to YourWiFiName....
   [WiFi] Connected!
   [WiFi] IP Address: 192.168.1.xxx
   [RFID] Scanner initialized
   
   [READY] System initialized. Please scan RFID tag...
   ```

---

## 5. Testing & Verification

### Test RFID Reading

1. Hold an RFID card/tag near the RC522 reader (within 5cm)
2. The LED on ESP32 should blink
3. Serial Monitor should show:
   ```
   --- RFID Tag Detected ---
   Tag ID: A1B2C3D4
   ```

### Register First Item

1. Scan an RFID tag
2. In Serial Monitor, type `4` and press Enter (Register New Item)
3. Follow the prompts:
   ```
   Select option (1-5): 4
   Enter item name: Test Item
   Enter initial quantity: 10
   Enter location: Zone-A-Shelf-1
   ```
4. You should see:
   ```
   [CLOUD] Sending data...
   ✓ Transaction Successful
   Item registered successfully
   ```

### Verify in Google Sheets

1. Go back to your Google Sheet
2. You should now see a new sheet named **"Items"**
3. Your registered item should appear in the first row
4. Also check **"Transactions"** sheet for the registration log

### Test Other Operations

1. **Add Stock**:
   - Scan the same tag
   - Type `1` and press Enter
   - Enter quantity: `5`
   - Verify quantity increased in Google Sheet

2. **Remove Stock**:
   - Scan tag
   - Type `2`
   - Enter quantity: `3`
   - Verify quantity decreased

3. **Check Stock**:
   - Scan tag
   - Type `5`
   - View current stock information

---

## 6. Dashboard Setup

### Local Testing

1. Navigate to the `web_dashboard` folder
2. Right-click `index.html` and open with a web browser
3. The dashboard should load with sample data

### Connect to Real Data

To connect the dashboard to your actual Google Sheets data, you need to:

1. **Enable Google Sheets API**:
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create a new project or select existing
   - Enable "Google Sheets API"
   - Create API credentials (API Key)

2. **Update Dashboard Configuration**:
   - Open `web_dashboard/script.js`
   - Find line 2-7 (CONFIG object)
   - Update:
     ```javascript
     const CONFIG = {
         GOOGLE_SHEET_URL: 'YOUR_SHEET_ID_HERE',  // From URL
         // ... rest of config
     };
     ```

3. **Get Sheet ID**:
   - In your Google Sheet URL: `https://docs.google.com/spreadsheets/d/SHEET_ID_HERE/edit`
   - Copy the SHEET_ID part

### Deploy to Web (Optional)

**Option 1: GitHub Pages (Free)**
1. Create a GitHub repository
2. Upload `web_dashboard` folder
3. Enable GitHub Pages in repository settings
4. Access via `https://yourusername.github.io/repository-name`

**Option 2: Netlify (Free)**
1. Create account at [netlify.com](https://netlify.com)
2. Drag and drop `web_dashboard` folder
3. Get instant deployment URL

**Option 3: Local Server**
- Keep accessing via `file:///` path
- Or use Python: `python -m http.server 8000`

---

## Troubleshooting Common Issues

### ESP32 Not Found
- Install CH340/CP2102 USB drivers
- Try different USB cable
- Check Device Manager (Windows) or `ls /dev/tty*` (Linux/Mac)

### RFID Not Reading
- Verify wiring (especially 3.3V, not 5V)
- Try holding card closer (<3cm)
- Test with different RFID cards
- Check SPI connections

### WiFi Connection Failed
- Verify SSID and password
- Ensure 2.4GHz WiFi (not 5GHz)
- Move closer to router
- Check for special characters in password

### Cloud Sync Errors
- Verify Web App URL is correct
- Check Apps Script permissions
- Ensure "Anyone" access is enabled
- Test URL in browser (should return API message)

### Dashboard Not Loading
- Check browser console (F12) for errors
- Verify Google Sheets API is enabled
- Check CORS settings if hosting externally
- Ensure Sheet ID is correct

---

## Next Steps

1. ✅ Register more inventory items
2. ✅ Set up warehouse location codes
3. ✅ Configure reorder thresholds
4. ✅ Test all transaction types
5. ✅ Monitor alerts
6. ✅ Train users on the system
7. ✅ Set up backup procedures

---

## Need Help?

- Check the main [README.md](README.md)
- Review troubleshooting section
- Check Serial Monitor output for error messages
- Verify all configuration settings

**Setup Complete! 🎉**

Your Smart Inventory Tracker is now ready to use!
