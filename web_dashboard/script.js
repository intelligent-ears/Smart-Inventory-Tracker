// Configuration
const CONFIG = {
    GOOGLE_SHEET_URL: 'YOUR_GOOGLE_SHEET_ID_HERE',
    REFRESH_INTERVAL: 30000, // 30 seconds
    ITEMS_SHEET_NAME: 'Items',
    TRANSACTIONS_SHEET_NAME: 'Transactions',
    ALERTS_SHEET_NAME: 'Alerts'
};

// Global variables
let inventoryData = [];
let transactionsData = [];
let alertsData = [];
let stockChart = null;

// Initialize dashboard on page load
document.addEventListener('DOMContentLoaded', function() {
    initDashboard();
    setInterval(refreshDashboard, CONFIG.REFRESH_INTERVAL);
});

async function initDashboard() {
    console.log('Initializing dashboard...');
    await loadInventoryData();
    updateSummaryCards();
    renderInventoryTable();
    renderStockChart();
    renderTransactions();
    renderAlerts();
    updateLastUpdateTime();
}

async function refreshDashboard() {
    console.log('Refreshing dashboard...');
    await loadInventoryData();
    updateSummaryCards();
    renderInventoryTable();
    updateStockChart();
    renderTransactions();
    renderAlerts();
    updateLastUpdateTime();
}

// Load data from Google Sheets
async function loadInventoryData() {
    try {
        // For demonstration, using sample data
        // Replace this with actual Google Sheets API call
        inventoryData = getSampleInventoryData();
        transactionsData = getSampleTransactionsData();
        alertsData = getSampleAlertsData();
        
        // Actual implementation would be:
        /*
        const response = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${CONFIG.GOOGLE_SHEET_URL}/values/${CONFIG.ITEMS_SHEET_NAME}?key=YOUR_API_KEY`);
        const data = await response.json();
        inventoryData = parseSheetData(data.values);
        */
        
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

// Update summary cards
function updateSummaryCards() {
    const totalItems = inventoryData.length;
    const inStock = inventoryData.filter(item => item.quantity > item.threshold).length;
    const lowStock = inventoryData.filter(item => item.quantity > 0 && item.quantity <= item.threshold).length;
    const outOfStock = inventoryData.filter(item => item.quantity === 0).length;
    
    document.getElementById('totalItems').textContent = totalItems;
    document.getElementById('inStock').textContent = inStock;
    document.getElementById('lowStock').textContent = lowStock;
    document.getElementById('outOfStock').textContent = outOfStock;
}

// Render inventory table
function renderInventoryTable() {
    const tbody = document.getElementById('inventoryTableBody');
    
    if (inventoryData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="no-data">No inventory data available</td></tr>';
        return;
    }
    
    let html = '';
    
    inventoryData.forEach(item => {
        const statusClass = getStatusClass(item.quantity, item.threshold);
        const statusText = getStatusText(item.quantity, item.threshold);
        
        html += `
            <tr onclick="showItemDetails('${item.rfid_id}')">
                <td>${item.name}</td>
                <td>${item.sku}</td>
                <td>${item.category}</td>
                <td><strong>${item.quantity}</strong></td>
                <td>${item.location}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td>${formatDateTime(item.lastUpdated)}</td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
}

// Get status class based on quantity
function getStatusClass(quantity, threshold) {
    if (quantity === 0) return 'status-out';
    if (quantity <= threshold) return 'status-low';
    return 'status-ok';
}

// Get status text
function getStatusText(quantity, threshold) {
    if (quantity === 0) return 'Out of Stock';
    if (quantity <= threshold) return 'Low Stock';
    return 'In Stock';
}

// Filter table based on search
function filterTable() {
    const input = document.getElementById('searchInput').value.toLowerCase();
    const tbody = document.getElementById('inventoryTableBody');
    const rows = tbody.getElementsByTagName('tr');
    
    for (let row of rows) {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(input) ? '' : 'none';
    }
}

// Render stock chart
function renderStockChart() {
    const ctx = document.getElementById('stockChart');
    
    // Get top 10 items by quantity
    const topItems = inventoryData
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 10);
    
    const labels = topItems.map(item => item.name);
    const quantities = topItems.map(item => item.quantity);
    const thresholds = topItems.map(item => item.threshold);
    
    stockChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Current Stock',
                data: quantities,
                backgroundColor: 'rgba(66, 133, 244, 0.7)',
                borderColor: 'rgba(66, 133, 244, 1)',
                borderWidth: 1
            }, {
                label: 'Reorder Threshold',
                data: thresholds,
                backgroundColor: 'rgba(251, 188, 4, 0.7)',
                borderColor: 'rgba(251, 188, 4, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            }
        }
    });
}

// Update existing chart
function updateStockChart() {
    if (!stockChart) {
        renderStockChart();
        return;
    }
    
    const topItems = inventoryData
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 10);
    
    stockChart.data.labels = topItems.map(item => item.name);
    stockChart.data.datasets[0].data = topItems.map(item => item.quantity);
    stockChart.data.datasets[1].data = topItems.map(item => item.threshold);
    stockChart.update();
}

// Render recent transactions
function renderTransactions() {
    const container = document.getElementById('transactionsList');
    
    if (transactionsData.length === 0) {
        container.innerHTML = '<div class="no-data">No recent transactions</div>';
        return;
    }
    
    let html = '';
    
    transactionsData.slice(0, 10).forEach(trans => {
        const typeClass = trans.type.toLowerCase();
        const icon = getTransactionIcon(trans.type);
        
        html += `
            <div class="transaction-item ${typeClass}">
                <div class="transaction-header">
                    <span>${icon} ${trans.itemName}</span>
                    <span class="transaction-time">${formatDateTime(trans.timestamp)}</span>
                </div>
                <div class="transaction-details">
                    ${trans.type}: ${trans.quantity > 0 ? trans.quantity + ' units' : ''} 
                    ${trans.location ? '@ ' + trans.location : ''}
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Get transaction icon
function getTransactionIcon(type) {
    const icons = {
        'ADD': '➕',
        'REMOVE': '➖',
        'TRANSFER': '🔄',
        'REGISTER': '📝'
    };
    return icons[type] || '📋';
}

// Render alerts
function renderAlerts() {
    const container = document.getElementById('alertsList');
    
    const activeAlerts = alertsData.filter(alert => alert.status === 'ACTIVE');
    
    if (activeAlerts.length === 0) {
        container.innerHTML = '<div class="no-data">No active alerts</div>';
        return;
    }
    
    let html = '';
    
    activeAlerts.forEach(alert => {
        const priorityClass = alert.priority.toLowerCase();
        
        html += `
            <div class="alert-item ${priorityClass}">
                <div class="alert-header">
                    ${alert.priority === 'HIGH' ? '🔴' : '⚠️'} ${alert.itemName}
                </div>
                <div class="alert-message">${alert.message}</div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Show item details modal
function showItemDetails(rfidId) {
    const item = inventoryData.find(i => i.rfid_id === rfidId);
    
    if (!item) return;
    
    const modal = document.getElementById('itemModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    
    modalTitle.textContent = item.name;
    
    modalBody.innerHTML = `
        <table style="width: 100%;">
            <tr><td><strong>RFID ID:</strong></td><td>${item.rfid_id}</td></tr>
            <tr><td><strong>SKU:</strong></td><td>${item.sku}</td></tr>
            <tr><td><strong>Category:</strong></td><td>${item.category}</td></tr>
            <tr><td><strong>Current Quantity:</strong></td><td>${item.quantity}</td></tr>
            <tr><td><strong>Location:</strong></td><td>${item.location}</td></tr>
            <tr><td><strong>Reorder Threshold:</strong></td><td>${item.threshold}</td></tr>
            <tr><td><strong>Unit Cost:</strong></td><td>$${item.unitCost}</td></tr>
            <tr><td><strong>Supplier:</strong></td><td>${item.supplier || 'N/A'}</td></tr>
            <tr><td><strong>Last Updated:</strong></td><td>${formatDateTime(item.lastUpdated)}</td></tr>
        </table>
    `;
    
    modal.style.display = 'block';
}

// Close modal
function closeModal() {
    document.getElementById('itemModal').style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('itemModal');
    if (event.target == modal) {
        modal.style.display = 'none';
    }
}

// Export data to CSV
function exportData() {
    let csv = 'Item Name,SKU,Category,Quantity,Location,Reorder Threshold,Unit Cost,Last Updated\n';
    
    inventoryData.forEach(item => {
        csv += `"${item.name}","${item.sku}","${item.category}",${item.quantity},"${item.location}",${item.threshold},${item.unitCost},"${item.lastUpdated}"\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventory_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
}

// Update last update time
function updateLastUpdateTime() {
    const now = new Date();
    document.getElementById('lastUpdate').textContent = now.toLocaleTimeString();
}

// Format date and time
function formatDateTime(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString();
}

// Sample data for demonstration
function getSampleInventoryData() {
    return [
        { rfid_id: 'A1B2C3D4', name: 'Laptop Dell XPS', sku: 'SKU-A1B2C3', category: 'Electronics', quantity: 15, location: 'Zone-A-Shelf-3', threshold: 5, unitCost: 1200, supplier: 'Dell Inc.', lastUpdated: new Date() },
        { rfid_id: 'E5F6G7H8', name: 'Office Chair', sku: 'SKU-E5F6G7', category: 'Furniture', quantity: 3, location: 'Zone-B-Shelf-1', threshold: 5, unitCost: 250, supplier: 'Furniture Co.', lastUpdated: new Date() },
        { rfid_id: 'I9J0K1L2', name: 'Wireless Mouse', sku: 'SKU-I9J0K1', category: 'Accessories', quantity: 50, location: 'Zone-A-Shelf-1', threshold: 10, unitCost: 25, supplier: 'Logitech', lastUpdated: new Date() },
        { rfid_id: 'M3N4O5P6', name: 'USB Cable', sku: 'SKU-M3N4O5', category: 'Accessories', quantity: 0, location: 'Zone-A-Shelf-2', threshold: 20, unitCost: 5, supplier: 'Cable Corp.', lastUpdated: new Date() },
        { rfid_id: 'Q7R8S9T0', name: 'Monitor 27"', sku: 'SKU-Q7R8S9', category: 'Electronics', quantity: 8, location: 'Zone-A-Shelf-4', threshold: 3, unitCost: 350, supplier: 'Samsung', lastUpdated: new Date() },
        { rfid_id: 'U1V2W3X4', name: 'Desk Lamp', sku: 'SKU-U1V2W3', category: 'Lighting', quantity: 12, location: 'Zone-C-Shelf-2', threshold: 5, unitCost: 45, supplier: 'Light Co.', lastUpdated: new Date() },
    ];
}

function getSampleTransactionsData() {
    return [
        { transactionId: 'TXN-001', rfidId: 'A1B2C3D4', itemName: 'Laptop Dell XPS', type: 'ADD', quantity: 5, location: 'Zone-A-Shelf-3', timestamp: new Date(Date.now() - 3600000) },
        { transactionId: 'TXN-002', rfidId: 'I9J0K1L2', itemName: 'Wireless Mouse', type: 'REMOVE', quantity: 10, location: 'Zone-A-Shelf-1', timestamp: new Date(Date.now() - 7200000) },
        { transactionId: 'TXN-003', rfidId: 'E5F6G7H8', itemName: 'Office Chair', type: 'TRANSFER', quantity: 0, location: 'Zone-B-Shelf-1', timestamp: new Date(Date.now() - 10800000) },
    ];
}

function getSampleAlertsData() {
    return [
        { alertId: 'ALERT-001', rfidId: 'M3N4O5P6', itemName: 'USB Cable', alertType: 'OUT_OF_STOCK', message: 'Item is out of stock!', priority: 'HIGH', status: 'ACTIVE' },
        { alertId: 'ALERT-002', rfidId: 'E5F6G7H8', itemName: 'Office Chair', alertType: 'LOW_STOCK', message: 'Stock below reorder threshold (5)', priority: 'MEDIUM', status: 'ACTIVE' },
    ];
}
