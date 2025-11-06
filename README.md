# 📦 Smart Inventory Tracker

A real-time inventory management system using RFID technology to automatically track stock levels, locations, and movements. The ESP32-based scanner logs all inventory transactions to the cloud, providing instant visibility and automated alerts for supply chain managers.

![System Status](https://img.shields.io/badge/status-active-success)
![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## 🌟 Features

### Core Functionality
- ✅ **Inventory Registration** - Register new items with RFID tags
- 📥 **Stock Management** - Add/remove stock with automatic tracking
- 🔄 **Location Transfers** - Track item movements across warehouse zones
- 📊 **Real-time Monitoring** - Live dashboard with current stock levels
- 🔔 **Automated Alerts** - Low stock, out-of-stock, and overstocking notifications
- 📈 **Analytics & Reports** - Transaction history, trends, and inventory insights

### Technical Highlights
- 🛡️ ESP32 microcontroller with WiFi connectivity
- 📡 RFID RC522 scanner for tag reading
- ☁️ Cloud-based storage using Google Sheets
- 🌐 Web dashboard for monitoring and management
- 📱 Responsive design for mobile access

## 🏗️ System Architecture

```
┌─────────────────┐
│   RFID Tags     │ ─┐
│  (on inventory) │  │
└─────────────────┘  │
                     │
┌─────────────────┐  │  ┌──────────────────┐
│  ESP32 + RFID   │ ◄┴─►│  WiFi Router     │
│  RC522 Scanner  │     │                  │
└─────────────────┘     └──────────────────┘
        │                        │
        │                        │
        ▼                        ▼
┌─────────────────────────────────────────┐
│         Cloud Backend                   │
│    (Google Apps Script + Sheets)        │
│  ┌──────────┐  ┌──────────┐  ┌───────┐ │
│  │  Items   │  │Transactions│ │Alerts │ │
│  │  Sheet   │  │   Sheet    │ │ Sheet │ │
│  └──────────┘  └──────────┘  └───────┘ │
└─────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────┐
│         Web Dashboard                   │
│   (HTML/CSS/JavaScript + Chart.js)      │
└─────────────────────────────────────────┘
```

## 🛠️ Hardware Components

| Component | Description | Quantity |
|-----------|-------------|----------|
| ESP32 Development Board | Main microcontroller with WiFi | 1 |
| RFID RC522 Module | 13.56MHz RFID reader | 1 |
| RFID Cards/Tags | Mifare 1K tags for inventory items | As needed |
| Breadboard & Jumper Wires | For prototyping connections | 1 set |
| USB Cable | For ESP32 programming and power | 1 |
| Power Supply (Optional) | 5V power adapter for standalone operation | 1 |

### Wiring Diagram

```
ESP32 Pin        RC522 Pin
─────────────────────────────
GPIO 5      →    SDA (SS)
GPIO 18     →    SCK
GPIO 23     →    MOSI
GPIO 19     →    MISO
GPIO 22     →    RST
GND         →    GND
3.3V        →    3.3V
```

## 📋 Prerequisites

### Software Requirements
- **Arduino IDE** (v1.8.19 or later) or **PlatformIO**
- **Google Account** (for Google Sheets and Apps Script)
- **Web Browser** (Chrome, Firefox, or Edge)

### Arduino Libraries
- `MFRC522` - RFID library
- `WiFi` - ESP32 WiFi connectivity
- `HTTPClient` - HTTP requests
- `ArduinoJson` - JSON parsing (v6.x)

## 🚀 Installation & Setup

### Step 1: Hardware Setup

1. Connect the RFID RC522 module to ESP32 as per the wiring diagram above
2. Ensure all connections are secure
3. Connect ESP32 to your computer via USB cable

### Step 2: Arduino IDE Setup

1. **Install Arduino IDE**
   - Download from [arduino.cc](https://www.arduino.cc/en/software)

2. **Add ESP32 Board Support**
   - Go to `File` → `Preferences`
   - Add to "Additional Board Manager URLs":
     ```
     https://dl.espressif.com/dl/package_esp32_index.json
     ```
   - Go to `Tools` → `Board` → `Boards Manager`
   - Search for "ESP32" and install "esp32 by Espressif Systems"

3. **Install Required Libraries**
   - Go to `Sketch` → `Include Library` → `Manage Libraries`
   - Install the following:
     - **MFRC522** by GithubCommunity
     - **ArduinoJson** by Benoit Blanchon (v6.x)

### Step 3: Configure ESP32 Firmware

1. Open `esp32_firmware/inventory_scanner.ino` in Arduino IDE

2. Update WiFi credentials:
   ```cpp
   const char* ssid = "YOUR_WIFI_SSID";
   const char* password = "YOUR_WIFI_PASSWORD";
   ```

3. Update Google Apps Script URL (after Step 4):
   ```cpp
   const char* serverUrl = "YOUR_GOOGLE_SCRIPT_WEB_APP_URL";
   ```

4. Select board: `Tools` → `Board` → `ESP32 Dev Module`

5. Select port: `Tools` → `Port` → (Select your ESP32 COM port)

6. Upload the code: Click the **Upload** button (→)

### Step 4: Setup Google Sheets Backend

1. **Create New Google Sheet**
   - Go to [sheets.google.com](https://sheets.google.com)
   - Create a new blank spreadsheet
   - Name it "Smart Inventory Tracker"

2. **Setup Apps Script**
   - In the sheet, go to `Extensions` → `Apps Script`
   - Delete any existing code
   - Copy and paste the entire content from `cloud_backend/google_apps_script.gs`
   - Save the project (Ctrl+S)
   - Name it "Inventory Tracker API"

3. **Deploy as Web App**
   - Click `Deploy` → `New deployment`
   - Click gear icon ⚙️ → Select "Web app"
   - Configure:
     - Description: "Inventory Tracker API v1"
     - Execute as: **Me** (your email)
     - Who has access: **Anyone**
   - Click `Deploy`
   - **Copy the Web App URL** (you'll need this!)
   - Click `Authorize access` and grant permissions

4. **Update ESP32 Code**
   - Paste the copied Web App URL into the ESP32 code:
     ```cpp
     const char* serverUrl = "YOUR_COPIED_WEB_APP_URL_HERE";
     ```
   - Re-upload the ESP32 code

### Step 5: Setup Web Dashboard

1. **Option A: Local Hosting**
   - Open `web_dashboard/index.html` in a web browser
   - Update `script.js` with your Google Sheet ID

2. **Option B: Deploy to Web Hosting**
   - Upload `web_dashboard/` folder to your web hosting service
   - Or use GitHub Pages, Netlify, or Vercel for free hosting

3. **Configure Dashboard**
   - Edit `web_dashboard/script.js`
   - Update the configuration:
     ```javascript
     const CONFIG = {
         GOOGLE_SHEET_URL: 'YOUR_GOOGLE_SHEET_ID',
         // ... other settings
     };
     ```

## 📱 Usage Guide

### Initial Setup

1. **Power on the ESP32**
   - Connect to power source
   - Wait for WiFi connection (check Serial Monitor)
   - Look for "READY" message

2. **Register Your First Item**
   - Place RFID tag near the scanner
   - Wait for beep/LED blink
   - Select option `4` (Register New Item) in Serial Monitor
   - Enter item details:
     - Item name
     - Initial quantity
     - Location
   - Confirmation will appear on screen

### Daily Operations

#### Adding Stock (Goods Inward)
1. Scan RFID tag
2. Select option `1` (Add Stock)
3. Enter quantity to add
4. System updates database automatically

#### Removing Stock (Goods Outward)
1. Scan RFID tag
2. Select option `2` (Remove Stock)
3. Enter quantity to remove
4. System validates available stock and updates

#### Transferring Location
1. Scan RFID tag
2. Select option `3` (Transfer Location)
3. Enter new location code
4. System logs the transfer

#### Checking Stock
1. Scan RFID tag
2. Select option `5` (Check Stock)
3. View current quantity and location

### Monitoring Dashboard

1. Open the web dashboard in your browser
2. View real-time inventory status
3. Check alerts for low stock items
4. Review recent transactions
5. Export reports as CSV

## 📊 Database Schema

### Items Sheet
| Column | Description |
|--------|-------------|
| RFID ID | Unique identifier from RFID tag |
| Item Name | Product/item name |
| SKU | Stock Keeping Unit code |
| Category | Item category (Electronics, Furniture, etc.) |
| Current Quantity | Available stock count |
| Location | Warehouse zone/shelf location |
| Reorder Threshold | Minimum quantity before alert |
| Unit Cost | Cost per unit |
| Supplier | Supplier information |
| Last Updated | Timestamp of last transaction |
| Date Added | When item was first registered |

### Transactions Sheet
| Column | Description |
|--------|-------------|
| Transaction ID | Unique transaction identifier |
| RFID ID | Reference to item |
| Type | ADD, REMOVE, TRANSFER, REGISTER |
| Quantity Change | Amount added/removed |
| Location | Transaction location |
| Timestamp | Date and time of transaction |
| User ID | Who performed the transaction |
| Notes | Additional details |

### Alerts Sheet
| Column | Description |
|--------|-------------|
| Alert ID | Unique alert identifier |
| RFID ID | Reference to item |
| Item Name | Product name |
| Alert Type | OUT_OF_STOCK, LOW_STOCK, etc. |
| Message | Alert description |
| Priority | HIGH, MEDIUM, LOW |
| Timestamp | When alert was created |
| Status | ACTIVE, RESOLVED |

## 🔧 Troubleshooting

### ESP32 Won't Connect to WiFi
- ✅ Verify SSID and password are correct
- ✅ Ensure WiFi is 2.4GHz (ESP32 doesn't support 5GHz)
- ✅ Check WiFi signal strength
- ✅ Restart ESP32

### RFID Tags Not Reading
- ✅ Check wiring connections
- ✅ Ensure RC522 is powered (3.3V, NOT 5V)
- ✅ Try different RFID tags
- ✅ Reduce distance between tag and reader (<5cm)

### Data Not Syncing to Cloud
- ✅ Verify Web App URL is correct
- ✅ Check internet connectivity
- ✅ Review Apps Script permissions
- ✅ Check Serial Monitor for error messages

### Dashboard Not Loading Data
- ✅ Update Google Sheet ID in script.js
- ✅ Check browser console for errors
- ✅ Verify sheet names match configuration
- ✅ Enable CORS if hosting on external server

## 🔐 Security Considerations

- 🔒 Keep your Google Apps Script Web App URL private
- 🔒 Consider adding authentication to the web dashboard
- 🔒 Use HTTPS for production deployments
- 🔒 Regularly backup your Google Sheets data
- 🔒 Implement user access controls for multi-user systems

## 🚀 Future Enhancements

- [ ] Multi-user authentication system
- [ ] Mobile app (iOS/Android)
- [ ] Barcode scanner support
- [ ] Advanced analytics (ABC analysis, forecasting)
- [ ] Email/SMS notifications
- [ ] Integration with ERP systems
- [ ] Offline mode with local SD card logging
- [ ] Battery-powered portable scanner
- [ ] Multiple ESP32 devices support
- [ ] Voice feedback system

## 📄 License

This project is open-source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues for bugs and feature requests.

## 👨‍💻 Author

Created for MPMC (Microprocessor and Microcontroller) Project

## 📞 Support

For questions or support:
- Open an issue on GitHub
- Check the troubleshooting section above
- Review the documentation

---

**Happy Tracking! 📦✨**
