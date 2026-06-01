const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

// Updated CORS configuration - FIXED: removed the problematic app.options line
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:5173', 'http://127.0.0.1:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
}));

app.use(express.json());

// Database connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // Update with your MySQL password
    database: 'SMS'
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// JWT Secret
const JWT_SECRET = 'your_jwt_secret_key_2026';

// ==================== AUTHENTICATION ENDPOINTS ====================

// Check auth status
app.get('/api/check-auth', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.json({ authenticated: false });
    }
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        res.json({ authenticated: true, username: decoded.username });
    } catch (error) {
        res.json({ authenticated: false });
    }
});

// Create account
app.post('/api/create-account', async (req, res) => {
    const { username, password, confirmPassword } = req.body;
    
    console.log('Create account request:', { username, passwordLength: password?.length });
    
    if (password !== confirmPassword) {
        return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }
    if (password.length < 4) {
        return res.status(400).json({ success: false, message: 'Password must be at least 4 characters' });
    }
    
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        db.query('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashedPassword], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ success: false, message: 'Username already exists' });
                }
                console.error('Database error:', err);
                return res.status(500).json({ success: false, message: 'Database error' });
            }
            res.json({ success: true, message: 'Account created successfully' });
        });
    } catch (error) {
        console.error('Server error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Login
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    
    console.log('Login request for user:', username);
    
    db.query('SELECT * FROM users WHERE username = ?', [username], async (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ success: false, message: err.message });
        }
        if (results.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
        
        const user = results[0];
        const validPassword = await bcrypt.compare(password, user.password);
        
        if (!validPassword) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
        
        const token = jwt.sign({ userId: user.userId, username: user.username }, JWT_SECRET, { expiresIn: '24h' });
        res.json({ success: true, token, username: user.username });
    });
});

// Logout
app.post('/api/logout', (req, res) => {
    res.json({ success: true, message: 'Logged out successfully' });
});

// Middleware to verify token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }
    
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid token' });
        req.user = user;
        next();
    });
};

// ==================== PRODUCT ENDPOINTS ====================

app.get('/api/products', authenticateToken, (req, res) => {
    db.query('SELECT * FROM Product ORDER BY productCode', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/products', authenticateToken, (req, res) => {
    const { productCode, productName, category, quantityInStock, unitPrice, supplierName, dateReceived } = req.body;
    
    db.query('INSERT INTO Product (productCode, productName, category, quantityInStock, unitPrice, supplierName, dateReceived) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [productCode, productName, category, quantityInStock, unitPrice, supplierName, dateReceived],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Product added successfully', productCode });
        });
});

app.put('/api/products/:code', authenticateToken, (req, res) => {
    const { code } = req.params;
    const { productName, category, quantityInStock, unitPrice, supplierName, dateReceived } = req.body;
    
    db.query('UPDATE Product SET productName=?, category=?, quantityInStock=?, unitPrice=?, supplierName=?, dateReceived=? WHERE productCode=?',
        [productName, category, quantityInStock, unitPrice, supplierName, dateReceived, code],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Product updated successfully' });
        });
});

app.delete('/api/products/:code', authenticateToken, (req, res) => {
    const { code } = req.params;
    
    db.query('DELETE FROM Product WHERE productCode=?', [code], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Product deleted successfully' });
    });
});

// ==================== WAREHOUSE ENDPOINTS ====================

app.get('/api/warehouses', authenticateToken, (req, res) => {
    db.query('SELECT * FROM Warehouse ORDER BY warehouseCode', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/warehouses', authenticateToken, (req, res) => {
    const { warehouseCode, warehouseName, warehouseLocation } = req.body;
    
    db.query('INSERT INTO Warehouse (warehouseCode, warehouseName, warehouseLocation) VALUES (?, ?, ?)',
        [warehouseCode, warehouseName, warehouseLocation],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Warehouse added successfully' });
        });
});

app.put('/api/warehouses/:code', authenticateToken, (req, res) => {
    const { code } = req.params;
    const { warehouseName, warehouseLocation } = req.body;
    
    db.query('UPDATE Warehouse SET warehouseName=?, warehouseLocation=? WHERE warehouseCode=?',
        [warehouseName, warehouseLocation, code],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Warehouse updated successfully' });
        });
});

app.delete('/api/warehouses/:code', authenticateToken, (req, res) => {
    const { code } = req.params;
    
    db.query('DELETE FROM Warehouse WHERE warehouseCode=?', [code], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Warehouse deleted successfully' });
    });
});

// ==================== STOCK TRANSACTION ENDPOINTS ====================

app.get('/api/transactions', authenticateToken, (req, res) => {
    db.query(`
        SELECT st.*, p.productName, w.warehouseName 
        FROM StockTransaction st
        JOIN Product p ON st.productCode = p.productCode
        JOIN Warehouse w ON st.warehouseCode = w.warehouseCode
        ORDER BY st.transactionDate DESC, st.transactionId DESC
    `, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/transactions', authenticateToken, (req, res) => {
    const { productCode, warehouseCode, transactionDate, quantityMoved, transactionType } = req.body;
    
    db.beginTransaction((err) => {
        if (err) return res.status(500).json({ error: err.message });
        
        db.query('INSERT INTO StockTransaction (productCode, warehouseCode, transactionDate, quantityMoved, transactionType) VALUES (?, ?, ?, ?, ?)',
            [productCode, warehouseCode, transactionDate, quantityMoved, transactionType],
            (err, result) => {
                if (err) {
                    return db.rollback(() => res.status(500).json({ error: err.message }));
                }
                
                const updateQuery = transactionType === 'IN' 
                    ? 'UPDATE Product SET quantityInStock = quantityInStock + ? WHERE productCode = ?'
                    : 'UPDATE Product SET quantityInStock = quantityInStock - ? WHERE productCode = ? AND quantityInStock >= ?';
                
                if (transactionType === 'OUT') {
                    db.query(updateQuery, [quantityMoved, productCode, quantityMoved], (err, updateResult) => {
                        if (err || updateResult.affectedRows === 0) {
                            return db.rollback(() => res.status(400).json({ error: 'Insufficient stock or invalid product' }));
                        }
                        db.commit((err) => {
                            if (err) return db.rollback(() => res.status(500).json({ error: err.message }));
                            res.json({ message: 'Transaction completed successfully', transactionId: result.insertId });
                        });
                    });
                } else {
                    db.query(updateQuery, [quantityMoved, productCode], (err) => {
                        if (err) {
                            return db.rollback(() => res.status(500).json({ error: err.message }));
                        }
                        db.commit((err) => {
                            if (err) return db.rollback(() => res.status(500).json({ error: err.message }));
                            res.json({ message: 'Transaction completed successfully', transactionId: result.insertId });
                        });
                    });
                }
            });
    });
});

app.put('/api/transactions/:id', authenticateToken, (req, res) => {
    const { id } = req.params;
    const { productCode, warehouseCode, transactionDate, quantityMoved, transactionType } = req.body;
    
    db.query('UPDATE StockTransaction SET productCode=?, warehouseCode=?, transactionDate=?, quantityMoved=?, transactionType=? WHERE transactionId=?',
        [productCode, warehouseCode, transactionDate, quantityMoved, transactionType, id],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            if (result.affectedRows === 0) return res.status(404).json({ error: 'Transaction not found' });
            res.json({ message: 'Transaction updated successfully' });
        });
});

app.delete('/api/transactions/:id', authenticateToken, (req, res) => {
    const { id } = req.params;
    
    db.beginTransaction((err) => {
        if (err) return res.status(500).json({ error: err.message });
        
        db.query('SELECT * FROM StockTransaction WHERE transactionId = ?', [id], (err, transaction) => {
            if (err || transaction.length === 0) {
                return db.rollback(() => res.status(404).json({ error: 'Transaction not found' }));
            }
            
            const trans = transaction[0];
            const reverseType = trans.transactionType === 'IN' ? 'OUT' : 'IN';
            const updateQuery = reverseType === 'IN' 
                ? 'UPDATE Product SET quantityInStock = quantityInStock + ? WHERE productCode = ?'
                : 'UPDATE Product SET quantityInStock = quantityInStock - ? WHERE productCode = ? AND quantityInStock >= ?';
            
            if (reverseType === 'OUT') {
                db.query(updateQuery, [trans.quantityMoved, trans.productCode, trans.quantityMoved], (err) => {
                    if (err) {
                        return db.rollback(() => res.status(500).json({ error: err.message }));
                    }
                    deleteTransaction();
                });
            } else {
                db.query(updateQuery, [trans.quantityMoved, trans.productCode], (err) => {
                    if (err) {
                        return db.rollback(() => res.status(500).json({ error: err.message }));
                    }
                    deleteTransaction();
                });
            }
            
            function deleteTransaction() {
                db.query('DELETE FROM StockTransaction WHERE transactionId = ?', [id], (err) => {
                    if (err) {
                        return db.rollback(() => res.status(500).json({ error: err.message }));
                    }
                    db.commit((err) => {
                        if (err) return db.rollback(() => res.status(500).json({ error: err.message }));
                        res.json({ message: 'Transaction deleted and stock updated successfully' });
                    });
                });
            }
        });
    });
});

// ==================== DASHBOARD STATS ENDPOINTS ====================

app.get('/api/dashboard/stats', authenticateToken, (req, res) => {
    const queries = {
        totalProducts: 'SELECT COUNT(*) as count FROM Product',
        totalWarehouses: 'SELECT COUNT(*) as count FROM Warehouse',
        totalTransactions: 'SELECT COUNT(*) as count FROM StockTransaction',
        totalStockValue: 'SELECT SUM(quantityInStock * unitPrice) as total FROM Product',
        lowStockItems: 'SELECT COUNT(*) as count FROM Product WHERE quantityInStock < 10'
    };
    
    Promise.all(Object.values(queries).map(query => 
        new Promise((resolve, reject) => {
            db.query(query, (err, results) => {
                if (err) reject(err);
                else resolve(results[0]);
            });
        })
    )).then(([products, warehouses, transactions, stockValue, lowStock]) => {
        res.json({
            totalProducts: products.count,
            totalWarehouses: warehouses.count,
            totalTransactions: transactions.count,
            totalStockValue: stockValue.total || 0,
            lowStockItems: lowStock.count
        });
    }).catch(err => res.status(500).json({ error: err.message }));
});

// ==================== REPORTS ENDPOINTS ====================

app.get('/api/reports/daily', authenticateToken, (req, res) => {
    db.query(`
        SELECT 
            DATE(transactionDate) as date,
            SUM(CASE WHEN transactionType = 'IN' THEN quantityMoved ELSE 0 END) as stockIn,
            SUM(CASE WHEN transactionType = 'OUT' THEN quantityMoved ELSE 0 END) as stockOut,
            SUM(CASE WHEN transactionType = 'IN' THEN quantityMoved ELSE -quantityMoved END) as netChange
        FROM StockTransaction
        WHERE transactionDate >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
        GROUP BY DATE(transactionDate)
        ORDER BY date DESC
    `, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ reportType: 'daily', data: results, reportDate: new Date().toISOString().split('T')[0] });
    });
});

app.get('/api/reports/weekly', authenticateToken, (req, res) => {
    db.query(`
        SELECT 
            YEARWEEK(transactionDate) as weekNumber,
            MIN(DATE(transactionDate)) as weekStart,
            MAX(DATE(transactionDate)) as weekEnd,
            SUM(CASE WHEN transactionType = 'IN' THEN quantityMoved ELSE 0 END) as stockIn,
            SUM(CASE WHEN transactionType = 'OUT' THEN quantityMoved ELSE 0 END) as stockOut
        FROM StockTransaction
        WHERE transactionDate >= DATE_SUB(CURDATE(), INTERVAL 8 WEEK)
        GROUP BY YEARWEEK(transactionDate)
        ORDER BY weekNumber DESC
    `, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ reportType: 'weekly', data: results });
    });
});

app.get('/api/reports/monthly', authenticateToken, (req, res) => {
    db.query(`
        SELECT 
            DATE_FORMAT(transactionDate, '%Y-%m') as month,
            SUM(CASE WHEN transactionType = 'IN' THEN quantityMoved ELSE 0 END) as stockIn,
            SUM(CASE WHEN transactionType = 'OUT' THEN quantityMoved ELSE 0 END) as stockOut,
            COUNT(*) as transactionCount
        FROM StockTransaction
        WHERE transactionDate >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
        GROUP BY DATE_FORMAT(transactionDate, '%Y-%m')
        ORDER BY month DESC
    `, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ reportType: 'monthly', data: results });
    });
});

app.get('/api/reports/available-stock', authenticateToken, (req, res) => {
    db.query(`
        SELECT 
            productCode,
            productName,
            category,
            quantityInStock,
            unitPrice,
            (quantityInStock * unitPrice) as totalValue
        FROM Product
        WHERE quantityInStock > 0
        ORDER BY quantityInStock DESC
    `, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ reportType: 'available-stock', data: results });
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
    console.log(`✅ CORS enabled for: http://localhost:3000, http://localhost:5173`);
    console.log(`✅ Ready to accept connections`);
});