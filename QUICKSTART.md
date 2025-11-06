# 🚀 QUICK START GUIDE
## Smart Inventory Tracker - Get Running in 30 Minutes!

### ⚡ Fast Track Setup

## Step 1: Hardware Assembly (5 minutes)

### What You Need:
- ESP32 board
- RFID RC522 module  
- 7 jumper wires
- USB cable
- RFID cards/tags

### Wiring (Connect these exactly):
```
RC522 → ESP32
─────────────
3.3V → 3.3V
GND  → GND
SDA  → GPIO 5
SCK  → GPIO 18
MOSI → GPIO 23
MISO → GPIO 19
RST  → GPIO 22
```

⚠️ **CRITICAL**: Use 3.3V, NOT 5V! (5V will damage RC522)

---

## Step 2: Install Arduino IDE (5 minutes)

1. **Download**: https://www.arduino.cc/en/software
2. **Install** and open Arduino IDE
3. **Add ESP32 Support**:
   - File → Preferences
   - In "Additional Board Manager URLs" paste:
     ```
     https://dl.espressif.com/dl/package_esp32_index.json
     ```
   - Tools → Board → Boards Manager
   - Search "ESP32" → Install "esp32 by Espressif"

4. **Install Libraries**:
   - Sketch → Include Library → Manage Libraries
   - Search and install:
     - **MFRC522** (by GithubCommunity)
     - **ArduinoJson** (by Benoit Blanchon - version 6.x)

---

## Step 3: Setup Google Sheets Backend (10 minutes)

### A. Create Google Sheet
1. Go to https://sheets.google.com
2. Click "+ Blank" to create new sheet
3. Name it: **"Smart Inventory Tracker"**

### B. Setup Apps Script
1. In the sheet: Extensions → Apps Script
2. Delete any existing code
3. Open this file: `cloud_backend/google_apps_script.gs`
4. Copy ALL code and paste into Apps Script editor
5. Save (Ctrl+S) and name project: **"Inventory API"**

### C. Deploy as Web App
1. Click **Deploy** → **New deployment**
2. Click gear icon ⚙️ → Select **"Web app"**
3. Settings:
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Click **Deploy**
5. Click **Authorize access** → Choose your account
6. Click **Advanced** → **Go to Inventory API (unsafe)**
7. Click **Allow**
8. **📋 COPY THE WEB APP URL** (looks like: `https://script.google.com/macros/s/.../exec`)

---

## Step 4: Program ESP32 (5 minutes)

### A. Configure Code
1. Open `esp32_firmware/inventory_scanner.ino` in Arduino IDE
2. **Update WiFi** (lines 30-31):
   ```cpp
   const char* ssid = "YOUR_WIFI_NAME";      // Your WiFi network name
   const char* password = "YOUR_WIFI_PASS";  // Your WiFi password
   ```

3. **Update API URL** (line 34):
   ```cpp
   const char* serverUrl = "PASTE_YOUR_WEB_APP_URL_HERE";
   ```
   Paste the URL from Step 3C

### B. Upload to ESP32
1. Connect ESP32 via USB
2. Tools → Board → **ESP32 Dev Module**
3. Tools → Port → Select your ESP32 (e.g., COM3)
4. Click **Upload** button (→)
5. Wait for "Done uploading"

### C. Test Connection
1. Tools → Serial Monitor
2. Set baud rate: **115200**
3. You should see:
   ```
   [WiFi] Connected!
   [RFID] Scanner initialized
   [READY] System initialized. Please scan RFID tag...
   ```

✅ If you see this, hardware is working!

---

## Step 5: Register Your First Item (5 minutes)

1. **Scan RFID card** near the RC522 reader
2. Serial Monitor shows: `Tag ID: XXXXXXXX`
3. **Type `4`** and press Enter (Register New Item)
4. **Enter details**:
   ```
   Enter item name: Test Laptop
   Enter initial quantity: 10
   Enter location: Zone-A-Shelf-1
   ```
5. You should see: **✓ Transaction Successful**

6. **Check Google Sheet**:
   - Refresh your sheet
   - You'll see new tabs: **Items**, **Transactions**, **Alerts**
   - Your item is registered!

---

## Step 6: Open Web Dashboard

### Option A: Quick Test (Local)
1. Navigate to `web_dashboard` folder
2. Right-click `index.html`
3. Open with **Chrome** or **Firefox**
4. Dashboard loads with sample data

### Option B: Live Data (Optional)
To show real Google Sheets data, you need Google Sheets API:
- See full setup in `docs/SETUP_GUIDE.md`
- Or use Google Apps Script HTML service (advanced)

---

## 🎯 You're Done! Test All Features:

### Test Operations:

**1. Add Stock**
- Scan tag → Type `1` → Enter quantity: `5`
- Check Google Sheet - quantity increased!

**2. Remove Stock**  
- Scan tag → Type `2` → Enter quantity: `3`
- Quantity decreased!

**3. Transfer Location**
- Scan tag → Type `3` → Enter: `Zone-B-Shelf-2`
- Location updated!

**4. Check Stock**
- Scan tag → Type `5`
- View current info!

---

## 📱 Access From Anywhere

### Your Google Sheet URL:
```
https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/edit
```
- Bookmark this!
- Share with team
- Access from phone/tablet

---

## ⚠️ Troubleshooting

| Problem | Solution |
|---------|----------|
| ESP32 not found | Install CH340/CP2102 drivers |
| WiFi won't connect | Check SSID/password, use 2.4GHz WiFi |
| RFID not reading | Check wiring, hold card closer (<5cm) |
| Cloud sync fails | Verify Web App URL is correct |
| "Permission denied" | Re-authorize in Apps Script |

---

## 📊 What You Have Now:

✅ Working RFID scanner  
✅ Cloud database (Google Sheets)  
✅ Real-time inventory tracking  
✅ Transaction logging  
✅ Automated alerts  
✅ Web dashboard  
✅ Mobile access via Google Sheets  

---

## 🚀 Next Steps:

1. Register all your inventory items
2. Set reorder thresholds in Google Sheet
3. Define your warehouse locations
4. Train users on the system
5. Set up daily backups

---

## 📚 Need More Help?

- **Full Setup Guide**: `docs/SETUP_GUIDE.md`
- **Configuration**: `docs/CONFIGURATION.md`
- **Parts List**: `docs/BOM.md`
- **Main README**: `README.md`

---

## 💡 Pro Tips:

🔥 **Bulk Registration**: Register 10 items first, then deploy  
🔥 **Location Codes**: Use format `ZONE-AISLE-SHELF-BIN`  
🔥 **Backup**: Star your Google Sheet for easy access  
🔥 **Testing**: Use same RFID tag multiple times to test  
🔥 **Serial Monitor**: Keep open for debugging  

---

**Total Setup Time: ~30 minutes**
**Enjoy your Smart Inventory Tracker! 📦✨**
