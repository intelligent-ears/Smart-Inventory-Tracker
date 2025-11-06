# 🔧 Troubleshooting Guide - WiFi Connection Issues

## ❌ Error: "No WiFi connection. Data not synced"

This means your ESP32 couldn't connect to your WiFi network. Here's how to fix it:

---

## ✅ SOLUTION - Step by Step

### **Step 1: Check Your WiFi Settings**

Open your ESP32 code (`inventory_scanner.ino`) and verify these lines (33-34):

```cpp
const char* ssid = "YOUR_WIFI_SSID";        // Must be your EXACT WiFi name
const char* password = "YOUR_WIFI_PASSWORD"; // Must be your EXACT password
```

**Common Mistakes:**
- ❌ WiFi name has spaces or special characters - MUST use quotes
- ❌ Password is case-sensitive - check UPPERCASE/lowercase
- ❌ Extra spaces before/after the name or password
- ❌ Using 5GHz WiFi (ESP32 only supports 2.4GHz)

**Example (correct):**
```cpp
const char* ssid = "MyHome_WiFi_2.4G";     // Correct
const char* password = "MyP@ssw0rd123";     // Correct - includes special chars
```

---

### **Step 2: Verify WiFi is 2.4GHz**

ESP32 **ONLY** works with 2.4GHz WiFi, NOT 5GHz!

**How to check:**
1. On your router, check if you have two networks:
   - `MyWiFi` (2.4GHz) ✅ Use this one
   - `MyWiFi_5G` (5GHz) ❌ Don't use this

2. If unsure, check your router settings or use your phone:
   - Connect phone to WiFi
   - Check WiFi details (usually shows frequency)

**Solution:**
- Use the 2.4GHz network name
- Or enable 2.4GHz band on your router

---

### **Step 3: Update Your Code with REAL WiFi Details**

1. Find out your WiFi name:
   - **Windows**: Settings → Network & Internet → WiFi → Properties
   - **Phone**: Settings → WiFi → Tap connected network
   
2. Update the code:
   ```cpp
   // BEFORE (wrong):
   const char* ssid = "YOUR_WIFI_SSID";
   const char* password = "YOUR_WIFI_PASSWORD";
   
   // AFTER (example with real details):
   const char* ssid = "JohnHome_2.4G";
   const char* password = "Secret@123";
   ```

3. **Save the file** (Ctrl+S)

4. **Upload to ESP32 again** (Click Upload button)

---

### **Step 4: Test WiFi Connection**

1. Open **Serial Monitor** (Tools → Serial Monitor)
2. Set baud rate to **115200**
3. Press **RESET button** on ESP32 (or unplug/replug)
4. Watch for these messages:

**✅ SUCCESS - You should see:**
```
[WiFi] Connecting to YourWiFiName....
[WiFi] Connected!
[WiFi] IP Address: 192.168.1.xxx  ← This means it worked!
```

**❌ FAILED - If you see:**
```
[WiFi] Connecting to YourWiFiName....................
[WiFi] Connection failed! Running in offline mode.
```

→ Go to Step 5 below

---

### **Step 5: Advanced WiFi Troubleshooting**

If still not connecting, try these:

#### A. Move Closer to Router
- ESP32 must be within range of WiFi router
- Try moving ESP32 closer (within 5-10 meters)
- Avoid thick walls/metal objects between ESP32 and router

#### B. Check Router Settings
- Ensure router is ON and working
- Check if MAC filtering is disabled (or add ESP32's MAC)
- Ensure DHCP is enabled on router
- Try restarting your router

#### C. Test with Phone Hotspot
1. Enable hotspot on your phone (2.4GHz if option available)
2. Set hotspot name: `TestHotspot`
3. Set password: `12345678`
4. Update ESP32 code:
   ```cpp
   const char* ssid = "TestHotspot";
   const char* password = "12345678";
   ```
5. Upload and test
6. If this works → Problem is with your main router settings

#### D. Add Debug Code
Add this to see more WiFi details. In `initWiFi()` function, add:

```cpp
void initWiFi() {
  Serial.print("[WiFi] Connecting to ");
  Serial.print(ssid);
  
  // Add these debug lines:
  Serial.print("\n[WiFi] Using password: ");
  Serial.println(password);
  Serial.print("[WiFi] WiFi mode: ");
  WiFi.mode(WIFI_STA);  // Explicitly set to station mode
  
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    
    // Add detailed status:
    if (attempts % 5 == 0) {
      Serial.print("\n[WiFi] Status: ");
      Serial.println(WiFi.status());
    }
    
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n[WiFi] Connected!");
    Serial.print("[WiFi] IP Address: ");
    Serial.println(WiFi.localIP());
    Serial.print("[WiFi] Signal Strength: ");
    Serial.println(WiFi.RSSI());  // Show signal strength
  } else {
    Serial.println("\n[WiFi] Connection failed! Running in offline mode.");
    Serial.print("[WiFi] Final Status Code: ");
    Serial.println(WiFi.status());
  }
}
```

**WiFi Status Codes:**
- `0` = IDLE
- `1` = NO_SSID_AVAIL (WiFi name not found)
- `3` = CONNECTED (Success!)
- `4` = CONNECT_FAILED (Wrong password)
- `6` = DISCONNECTED

---

### **Step 6: Quick Fix - Use Your Current Setup**

**Your transaction WAS saved locally!** The system said:
```
[INFO] Transaction logged locally
```

Once WiFi is fixed, you can:
1. Re-scan the same RFID tag
2. Select option 4 (Register) again
3. Enter the same details
4. This time it will sync to cloud!

---

## 🎯 QUICK CHECKLIST

Before uploading code again, verify:

- [ ] WiFi name is EXACTLY correct (check on your device)
- [ ] Password is EXACTLY correct (case-sensitive!)
- [ ] Using 2.4GHz WiFi (not 5GHz)
- [ ] WiFi name and password are in quotes: `"like this"`
- [ ] No extra spaces in the strings
- [ ] Router is turned ON and working
- [ ] ESP32 is within range of router
- [ ] Code is saved before uploading
- [ ] Selected correct COM port in Arduino IDE

---

## 💡 EXAMPLE - Correct Configuration

```cpp
// ✅ CORRECT Examples:

// Example 1: Simple WiFi
const char* ssid = "HomeWiFi";
const char* password = "password123";

// Example 2: WiFi with spaces
const char* ssid = "John's Home Network";  // Note: Spaces are OK in quotes
const char* password = "MyP@ss123";

// Example 3: WiFi with special characters  
const char* ssid = "WiFi_2.4G";
const char* password = "P@ssw0rd!#$";

// Example 4: Phone hotspot
const char* ssid = "iPhone_Hotspot";
const char* password = "12345678";
```

```cpp
// ❌ WRONG Examples:

// Wrong 1: No quotes
const char* ssid = MyWiFi;  // ERROR! Must use quotes

// Wrong 2: Missing characters
const char* ssid = "HomeWiFi ";  // Extra space at end - won't match!

// Wrong 3: Wrong case
const char* password = "PASSWORD";  // If real password is "password" - won't work!
```

---

## 🔍 Still Not Working?

If you've tried everything above:

1. **Share your Serial Monitor output** - Copy the full WiFi connection section
2. **Verify your WiFi details** - Double-check on your phone/computer
3. **Try the phone hotspot test** - This isolates if it's a router issue
4. **Check ESP32 hardware** - Try a different ESP32 board if available

---

## ✅ Next Steps After WiFi is Fixed

Once you see `[WiFi] Connected!`:

1. **Setup Google Sheets backend** (see SETUP_GUIDE.md Step 3)
2. **Deploy Apps Script as Web App**
3. **Copy the Web App URL**
4. **Update line 37 in code:**
   ```cpp
   const char* serverUrl = "https://script.google.com/macros/s/.../exec";
   ```
5. **Upload code again**
6. **Test registration** - Should now sync to cloud!

---

**Remember:** WiFi issues are the #1 most common problem with ESP32 projects. You're not alone! Once WiFi connects, everything else will work smoothly. 🚀
