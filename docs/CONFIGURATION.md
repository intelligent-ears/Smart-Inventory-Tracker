# Configuration Templates

## ESP32 Configuration

### config.h
Create this file in the `esp32_firmware` folder for easier configuration management:

```cpp
#ifndef CONFIG_H
#define CONFIG_H

// ============================================
// WiFi Configuration
// ============================================
#define WIFI_SSID "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"

// ============================================
// Google Apps Script Configuration
// ============================================
#define GOOGLE_SCRIPT_URL "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL"

// ============================================
// Hardware Pin Configuration
// ============================================
#define RFID_SS_PIN 5
#define RFID_RST_PIN 22

// SPI Pins (Default ESP32 SPI pins)
// SCK  - GPIO 18
// MOSI - GPIO 23
// MISO - GPIO 19

// ============================================
// Timing Configuration
// ============================================
#define SCAN_COOLDOWN 2000        // Milliseconds between same tag scans
#define WIFI_TIMEOUT 20000        // WiFi connection timeout
#define TRANSACTION_TIMEOUT 30000 // User input timeout

// ============================================
// NTP Configuration
// ============================================
#define NTP_SERVER "pool.ntp.org"
#define GMT_OFFSET_SEC 0           // Adjust for your timezone
#define DAYLIGHT_OFFSET_SEC 0      // Daylight saving offset

// ============================================
// Device Configuration
// ============================================
#define DEVICE_ID "ESP32-001"      // Unique identifier for this device
#define DEVICE_NAME "Scanner-01"   // Friendly name

// ============================================
// Feature Flags
// ============================================
#define ENABLE_LED_FEEDBACK true   // Enable LED blink on scan
#define ENABLE_SERIAL_DEBUG true   // Enable detailed serial output
#define ENABLE_LOCAL_LOGGING false // Enable SD card logging (requires SD module)

#endif
```

---

## Google Sheets Configuration

### Sheet Names and Structure

**Items Sheet Columns:**
```
A: RFID ID
B: Item Name
C: SKU
D: Category
E: Current Quantity
F: Location
G: Reorder Threshold
H: Unit Cost
I: Supplier
J: Last Updated
K: Date Added
```

**Transactions Sheet Columns:**
```
A: Transaction ID
B: RFID ID
C: Type
D: Quantity Change
E: Location
F: Timestamp
G: User ID
H: Notes
```

**Alerts Sheet Columns:**
```
A: Alert ID
B: RFID ID
C: Item Name
D: Alert Type
E: Message
F: Priority
G: Timestamp
H: Status
```

### Sample Data Import (CSV)

**items_sample.csv:**
```csv
RFID ID,Item Name,SKU,Category,Current Quantity,Location,Reorder Threshold,Unit Cost,Supplier,Last Updated,Date Added
A1B2C3D4,Laptop Dell XPS,SKU-001,Electronics,15,Zone-A-Shelf-3,5,1200,Dell Inc.,2024-01-15 10:30:00,2024-01-15 10:30:00
E5F6G7H8,Office Chair,SKU-002,Furniture,8,Zone-B-Shelf-1,3,250,Furniture Co.,2024-01-15 10:35:00,2024-01-15 10:35:00
I9J0K1L2,Wireless Mouse,SKU-003,Accessories,50,Zone-A-Shelf-1,10,25,Logitech,2024-01-15 10:40:00,2024-01-15 10:40:00
```

---

## Web Dashboard Configuration

### script.js Configuration

```javascript
// ============================================
// API Configuration
// ============================================
const CONFIG = {
    // Google Sheets Configuration
    GOOGLE_SHEET_ID: 'YOUR_GOOGLE_SHEET_ID_HERE',
    GOOGLE_API_KEY: 'YOUR_GOOGLE_API_KEY_HERE',
    
    // Sheet Names
    ITEMS_SHEET_NAME: 'Items',
    TRANSACTIONS_SHEET_NAME: 'Transactions',
    ALERTS_SHEET_NAME: 'Alerts',
    
    // Refresh Settings
    REFRESH_INTERVAL: 30000,  // 30 seconds
    AUTO_REFRESH: true,
    
    // Display Settings
    MAX_TRANSACTIONS_DISPLAY: 50,
    MAX_CHART_ITEMS: 10,
    DATE_FORMAT: 'en-US',
    
    // Alert Settings
    ENABLE_NOTIFICATIONS: false,
    ALERT_SOUND: false,
    
    // Export Settings
    EXPORT_FILENAME_PREFIX: 'inventory',
    EXPORT_DATE_FORMAT: 'YYYY-MM-DD'
};
```

---

## Warehouse Location Codes

### Recommended Location Format

```
Format: ZONE-SECTION-SHELF-BIN
Example: A-01-03-B

Components:
- ZONE: A, B, C, D (Warehouse zones)
- SECTION: 01-99 (Aisle/Section number)
- SHELF: 01-10 (Shelf level from bottom)
- BIN: A-Z (Bin position on shelf)
```

### Sample Location Codes

```
Zone A - Electronics
- A-01-01-A (Ground floor, Aisle 1, Bottom shelf, Bin A)
- A-01-03-B (Ground floor, Aisle 1, 3rd shelf, Bin B)

Zone B - Furniture
- B-05-02-C (Ground floor, Aisle 5, 2nd shelf, Bin C)

Zone C - Accessories
- C-03-01-A (Ground floor, Aisle 3, Bottom shelf, Bin A)

Zone D - Storage
- D-10-05-D (Ground floor, Aisle 10, 5th shelf, Bin D)
```

---

## Category Templates

### Suggested Item Categories

```
1. Electronics
   - Computers & Laptops
   - Monitors & Displays
   - Peripherals
   - Network Equipment

2. Furniture
   - Desks
   - Chairs
   - Storage Units
   - Tables

3. Office Supplies
   - Stationery
   - Paper Products
   - Writing Instruments
   - Filing Supplies

4. IT Accessories
   - Cables & Adapters
   - USB Devices
   - Keyboards & Mice
   - Headsets

5. Equipment
   - Printers & Scanners
   - Projectors
   - Tools
   - Safety Equipment

6. Consumables
   - Printer Ink/Toner
   - Batteries
   - Cleaning Supplies
   - Packaging Materials
```

---

## SKU Generation Template

### SKU Format

```
Format: PREFIX-CATEGORY-SEQUENCE
Example: INV-ELEC-00001

Components:
- PREFIX: INV (Inventory), RET (Return), PROMO (Promotional)
- CATEGORY: ELEC (Electronics), FURN (Furniture), ACC (Accessories)
- SEQUENCE: 5-digit number (00001-99999)
```

### JavaScript SKU Generator

```javascript
function generateSKU(category, sequence) {
    const categoryMap = {
        'Electronics': 'ELEC',
        'Furniture': 'FURN',
        'Office Supplies': 'SUPP',
        'IT Accessories': 'ACC',
        'Equipment': 'EQUIP',
        'Consumables': 'CONS'
    };
    
    const categoryCode = categoryMap[category] || 'GEN';
    const sequenceNumber = String(sequence).padStart(5, '0');
    
    return `INV-${categoryCode}-${sequenceNumber}`;
}

// Example usage:
console.log(generateSKU('Electronics', 1));  // INV-ELEC-00001
console.log(generateSKU('Furniture', 42));   // INV-FURN-00042
```

---

## Alert Configuration

### Alert Thresholds Template

```javascript
// Apps Script Configuration
const ALERT_CONFIG = {
    // Stock Level Alerts
    LOW_STOCK_ENABLED: true,
    OUT_OF_STOCK_ENABLED: true,
    OVERSTOCK_ENABLED: false,
    
    // Overstock Threshold Multiplier
    OVERSTOCK_MULTIPLIER: 3,  // Alert if stock > (threshold * 3)
    
    // Inactivity Alert
    INACTIVITY_DAYS: 90,  // Alert if no movement for 90 days
    INACTIVITY_ENABLED: false,
    
    // Email Notification Settings
    EMAIL_ALERTS_ENABLED: false,
    ALERT_EMAIL: 'manager@company.com',
    
    // Priority Levels
    PRIORITY_HIGH: 'HIGH',     // Out of stock
    PRIORITY_MEDIUM: 'MEDIUM', // Low stock
    PRIORITY_LOW: 'LOW'        // Overstock, inactivity
};
```

---

## Backup Configuration

### Automated Backup Script (Apps Script)

```javascript
// Add to Google Apps Script for automated backups

function createDailyBackup() {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const timestamp = Utilities.formatDate(new Date(), 
                     Session.getScriptTimeZone(), 'yyyy-MM-dd_HHmmss');
    const backupName = 'Inventory_Backup_' + timestamp;
    
    // Create a copy
    const backup = ss.copy(backupName);
    
    // Move to backup folder (optional)
    const backupFolder = DriveApp.getFoldersByName('Inventory Backups').next();
    DriveApp.getFileById(backup.getId()).moveTo(backupFolder);
    
    Logger.log('Backup created: ' + backupName);
}

// Set up trigger: Edit → Current project's triggers
// Add trigger: createDailyBackup, Time-driven, Day timer, 12am-1am
```

---

## Environment Variables Template

### For production deployment, use environment variables:

**.env** (for local development):
```
# WiFi Configuration
WIFI_SSID=MyWiFiNetwork
WIFI_PASSWORD=SecurePassword123

# API Configuration
GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/.../exec
GOOGLE_SHEET_ID=1234567890abcdef
GOOGLE_API_KEY=AIza...

# Device Configuration
DEVICE_ID=ESP32-001
WAREHOUSE_ZONE=Zone-A

# Feature Flags
ENABLE_DEBUG=true
ENABLE_ALERTS=true
ENABLE_LOCAL_STORAGE=false
```

---

## Testing Configuration

### Test RFID IDs

```
Test Card 1: A1B2C3D4 (Laptop)
Test Card 2: E5F6G7H8 (Chair)
Test Card 3: I9J0K1L2 (Mouse)
Test Card 4: M3N4O5P6 (Cable)
Test Card 5: Q7R8S9T0 (Monitor)
```

### Test Scenarios

1. **New Item Registration**
   - RFID: A1B2C3D4
   - Name: Test Laptop
   - Quantity: 10
   - Location: A-01-01-A

2. **Stock Addition**
   - RFID: A1B2C3D4
   - Add: 5 units

3. **Stock Removal**
   - RFID: A1B2C3D4
   - Remove: 3 units

4. **Location Transfer**
   - RFID: A1B2C3D4
   - New Location: B-02-03-C

5. **Low Stock Alert**
   - RFID: M3N4O5P6
   - Set threshold: 10
   - Reduce to: 2 units
   - Verify alert appears

---

## Production Checklist

- [ ] Update all placeholder credentials
- [ ] Test WiFi connectivity in target location
- [ ] Verify Google Apps Script permissions
- [ ] Test all RFID cards
- [ ] Configure location codes
- [ ] Set reorder thresholds
- [ ] Enable/disable desired alerts
- [ ] Set up backup schedule
- [ ] Train users on system
- [ ] Document custom workflows
- [ ] Plan maintenance schedule

---

**Configuration Complete! 🎉**
