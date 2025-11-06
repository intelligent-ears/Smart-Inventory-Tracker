/*
 * Smart Inventory Tracker - Google Apps Script Backend
 * 
 * Deployment:
 * 1. Create a new Google Sheet
 * 2. Go to Extensions > Apps Script
 * 3. Paste this code
 * 4. Deploy as Web App (Execute as: Me, Access: Anyone)
 * 5. Copy the Web App URL to ESP32 code
 */

// Sheet names
const ITEMS_SHEET = 'Items';
const TRANSACTIONS_SHEET = 'Transactions';
const ALERTS_SHEET = 'Alerts';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    const rfidId = data.rfid_id;
    
    Logger.log('Received action: ' + action + ' for RFID: ' + rfidId);
    
    let result;
    
    switch(action) {
      case 'ADD':
        result = addStock(rfidId, data.quantity, data.timestamp);
        break;
      case 'REMOVE':
        result = removeStock(rfidId, data.quantity, data.timestamp);
        break;
      case 'TRANSFER':
        result = transferLocation(rfidId, data.location, data.timestamp);
        break;
      case 'REGISTER':
        result = registerItem(rfidId, data.notes, data.quantity, data.location, data.timestamp);
        break;
      case 'CHECK':
        result = checkStock(rfidId);
        break;
      default:
        result = {
          status: 'error',
          message: 'Invalid action: ' + action
        };
    }
    
    // Check for alerts after stock changes
    if (action === 'ADD' || action === 'REMOVE') {
      checkAlerts(rfidId);
    }
    
    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    Logger.log('Error: ' + error.message);
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: error.message
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  const action = e.parameter.action;
  
  if (action === 'dashboard') {
    return HtmlService.createHtmlOutputFromFile('dashboard')
      .setTitle('Inventory Dashboard');
  }
  
  return ContentService.createTextOutput('Smart Inventory Tracker API v1.0');
}

function registerItem(rfidId, itemName, quantity, location, timestamp) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let itemsSheet = ss.getSheetByName(ITEMS_SHEET);
  
  // Create Items sheet if it doesn't exist
  if (!itemsSheet) {
    itemsSheet = ss.insertSheet(ITEMS_SHEET);
    itemsSheet.appendRow([
      'RFID ID', 'Item Name', 'SKU', 'Category', 'Current Quantity', 
      'Location', 'Reorder Threshold', 'Unit Cost', 'Supplier', 
      'Last Updated', 'Date Added'
    ]);
    itemsSheet.getRange(1, 1, 1, 11).setFontWeight('bold')
      .setBackground('#4285f4').setFontColor('#ffffff');
  }
  
  // Check if item already exists
  const data = itemsSheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === rfidId) {
      return {
        status: 'error',
        message: 'Item already registered with this RFID tag'
      };
    }
  }
  
  // Add new item
  itemsSheet.appendRow([
    rfidId,
    itemName,
    'SKU-' + rfidId.substring(0, 6), // Auto-generate SKU
    'General', // Default category
    quantity,
    location,
    10, // Default reorder threshold
    0, // Default unit cost
    '', // Supplier info
    timestamp,
    timestamp
  ]);
  
  // Log transaction
  logTransaction(rfidId, 'REGISTER', quantity, location, timestamp, 'Initial registration');
  
  return {
    status: 'success',
    message: 'Item registered successfully',
    item_name: itemName,
    current_quantity: quantity,
    location: location
  };
}

function addStock(rfidId, quantity, timestamp) {
  const itemsSheet = getSheet(ITEMS_SHEET);
  const data = itemsSheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === rfidId) {
      const currentQty = data[i][4];
      const newQty = currentQty + quantity;
      
      itemsSheet.getRange(i + 1, 5).setValue(newQty); // Update quantity
      itemsSheet.getRange(i + 1, 10).setValue(timestamp); // Update last_updated
      
      logTransaction(rfidId, 'ADD', quantity, data[i][5], timestamp, 'Stock added');
      
      return {
        status: 'success',
        message: 'Stock added: +' + quantity,
        item_name: data[i][1],
        current_quantity: newQty,
        location: data[i][5]
      };
    }
  }
  
  return {
    status: 'error',
    message: 'Item not found. Please register first.'
  };
}

function removeStock(rfidId, quantity, timestamp) {
  const itemsSheet = getSheet(ITEMS_SHEET);
  const data = itemsSheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === rfidId) {
      const currentQty = data[i][4];
      
      if (currentQty < quantity) {
        return {
          status: 'error',
          message: 'Insufficient stock! Available: ' + currentQty
        };
      }
      
      const newQty = currentQty - quantity;
      
      itemsSheet.getRange(i + 1, 5).setValue(newQty); // Update quantity
      itemsSheet.getRange(i + 1, 10).setValue(timestamp); // Update last_updated
      
      logTransaction(rfidId, 'REMOVE', quantity, data[i][5], timestamp, 'Stock removed');
      
      return {
        status: 'success',
        message: 'Stock removed: -' + quantity,
        item_name: data[i][1],
        current_quantity: newQty,
        location: data[i][5]
      };
    }
  }
  
  return {
    status: 'error',
    message: 'Item not found. Please register first.'
  };
}

function transferLocation(rfidId, newLocation, timestamp) {
  const itemsSheet = getSheet(ITEMS_SHEET);
  const data = itemsSheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === rfidId) {
      const oldLocation = data[i][5];
      
      itemsSheet.getRange(i + 1, 6).setValue(newLocation); // Update location
      itemsSheet.getRange(i + 1, 10).setValue(timestamp); // Update last_updated
      
      logTransaction(rfidId, 'TRANSFER', 0, newLocation, timestamp, 
                     'Transferred from: ' + oldLocation);
      
      return {
        status: 'success',
        message: 'Location updated: ' + oldLocation + ' → ' + newLocation,
        item_name: data[i][1],
        current_quantity: data[i][4],
        location: newLocation
      };
    }
  }
  
  return {
    status: 'error',
    message: 'Item not found. Please register first.'
  };
}

function checkStock(rfidId) {
  const itemsSheet = getSheet(ITEMS_SHEET);
  const data = itemsSheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === rfidId) {
      return {
        status: 'success',
        message: 'Stock information retrieved',
        item_name: data[i][1],
        sku: data[i][2],
        category: data[i][3],
        current_quantity: data[i][4],
        location: data[i][5],
        reorder_threshold: data[i][6]
      };
    }
  }
  
  return {
    status: 'error',
    message: 'Item not found. Please register first.'
  };
}

function logTransaction(rfidId, type, quantity, location, timestamp, notes) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let transSheet = ss.getSheetByName(TRANSACTIONS_SHEET);
  
  // Create Transactions sheet if it doesn't exist
  if (!transSheet) {
    transSheet = ss.insertSheet(TRANSACTIONS_SHEET);
    transSheet.appendRow([
      'Transaction ID', 'RFID ID', 'Type', 'Quantity Change', 
      'Location', 'Timestamp', 'User ID', 'Notes'
    ]);
    transSheet.getRange(1, 1, 1, 8).setFontWeight('bold')
      .setBackground('#34a853').setFontColor('#ffffff');
  }
  
  const transId = 'TXN-' + Date.now();
  
  transSheet.appendRow([
    transId,
    rfidId,
    type,
    quantity,
    location,
    timestamp,
    'ESP32-001', // User/Device ID
    notes
  ]);
}

function checkAlerts(rfidId) {
  const itemsSheet = getSheet(ITEMS_SHEET);
  const data = itemsSheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === rfidId) {
      const itemName = data[i][1];
      const currentQty = data[i][4];
      const threshold = data[i][6];
      
      if (currentQty === 0) {
        createAlert(rfidId, itemName, 'OUT_OF_STOCK', 
                   'Item is out of stock!', 'HIGH');
      } else if (currentQty <= threshold) {
        createAlert(rfidId, itemName, 'LOW_STOCK', 
                   'Stock below reorder threshold (' + threshold + ')', 'MEDIUM');
      }
      
      break;
    }
  }
}

function createAlert(rfidId, itemName, alertType, message, priority) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let alertsSheet = ss.getSheetByName(ALERTS_SHEET);
  
  if (!alertsSheet) {
    alertsSheet = ss.insertSheet(ALERTS_SHEET);
    alertsSheet.appendRow([
      'Alert ID', 'RFID ID', 'Item Name', 'Alert Type', 
      'Message', 'Priority', 'Timestamp', 'Status'
    ]);
    alertsSheet.getRange(1, 1, 1, 8).setFontWeight('bold')
      .setBackground('#ea4335').setFontColor('#ffffff');
  }
  
  const alertId = 'ALERT-' + Date.now();
  const timestamp = new Date().toISOString();
  
  alertsSheet.appendRow([
    alertId,
    rfidId,
    itemName,
    alertType,
    message,
    priority,
    timestamp,
    'ACTIVE'
  ]);
  
  // Send email notification (optional)
  // sendEmailAlert(itemName, message, priority);
}

function sendEmailAlert(itemName, message, priority) {
  const email = 'your-email@example.com'; // Update with your email
  const subject = '[' + priority + '] Inventory Alert: ' + itemName;
  const body = 'Alert: ' + message + '\n\nItem: ' + itemName + 
               '\n\nPlease check the inventory dashboard for details.';
  
  // Uncomment to enable email alerts
  // MailApp.sendEmail(email, subject, body);
}

function getSheet(sheetName) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(sheetName);
  
  if (!sheet) {
    throw new Error('Sheet "' + sheetName + '" not found. Please initialize the system.');
  }
  
  return sheet;
}

// Utility function to get all inventory data (for dashboard)
function getAllInventory() {
  const itemsSheet = getSheet(ITEMS_SHEET);
  const data = itemsSheet.getDataRange().getValues();
  
  const items = [];
  for (let i = 1; i < data.length; i++) {
    items.push({
      rfid_id: data[i][0],
      item_name: data[i][1],
      sku: data[i][2],
      category: data[i][3],
      current_quantity: data[i][4],
      location: data[i][5],
      reorder_threshold: data[i][6],
      unit_cost: data[i][7],
      supplier: data[i][8],
      last_updated: data[i][9]
    });
  }
  
  return items;
}

// Utility function to get recent transactions (for dashboard)
function getRecentTransactions(limit = 50) {
  const transSheet = getSheet(TRANSACTIONS_SHEET);
  const data = transSheet.getDataRange().getValues();
  
  const transactions = [];
  const startRow = Math.max(1, data.length - limit);
  
  for (let i = data.length - 1; i >= startRow; i--) {
    transactions.push({
      transaction_id: data[i][0],
      rfid_id: data[i][1],
      type: data[i][2],
      quantity: data[i][3],
      location: data[i][4],
      timestamp: data[i][5],
      user_id: data[i][6],
      notes: data[i][7]
    });
  }
  
  return transactions;
}
