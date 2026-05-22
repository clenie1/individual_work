const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const session = require("express-session");

const app = express();
const port = 5000;

app.use(express.json());
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(session({
  secret: "mysessionsecret",
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, httpOnly: true, maxAge: 1000 * 60 * 60 }
}));

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "individual",
});

db.connect((err) => {
  if (err) {
    console.error("Database connection failed:", err);
    process.exit();
  }
  console.log("✅ Connected to individual database");
});

// ============ CREATE ACCOUNT - Matches your database structure ============
app.post("/api/create-account", (req, res) => {
  console.log("📝 Creating account with:", req.body);
  
  const { username, password } = req.body;
  
  // Validation
  if (!username || !password) {
    return res.status(400).json({ 
      success: false, 
      message: "Username and password are required" 
    });
  }
  
  // Check if username exists
  db.query("SELECT * FROM users WHERE username = ?", [username], (err, results) => {
    if (err) {
      console.error("❌ Database error:", err);
      return res.status(500).json({ 
        success: false, 
        message: "Database error" 
      });
    }
    
    if (results.length > 0) {
      return res.status(400).json({ 
        success: false, 
        message: "Username already exists" 
      });
    }
    
    // Insert new user - using user_id (auto-increment) and only username/password
    const query = `INSERT INTO users (username, password) VALUES (?, ?)`;
    
    db.query(query, [username, password], (err, result) => {
      if (err) {
        console.error("❌ Insert error:", err);
        return res.status(500).json({ 
          success: false, 
          message: "Failed to create account" 
        });
      }
      
      console.log("✅ User created successfully, ID:", result.insertId);
      
      // Auto-login after registration
      req.session.user = { 
        user_id: result.insertId, 
        username: username
      };
      
      res.json({ 
        success: true, 
        message: "Account created successfully!",
        user: req.session.user
      });
    });
  });
});

// ============ LOGIN - Matches your database structure ============
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ 
      success: false, 
      message: "Username and password are required" 
    });
  }
  
  db.query("SELECT * FROM users WHERE username = ? AND password = ?", [username, password], (err, results) => {
    if (err) {
      console.error("Login error:", err);
      return res.status(500).json({ success: false, message: "Database error" });
    }
    
    if (results.length > 0) {
      req.session.user = {
        user_id: results[0].user_id,
        username: results[0].username
      };
      res.json({ 
        success: true, 
        user: req.session.user
      });
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  });
});

// ============ LOGOUT ============
app.post("/api/logout", (req, res) => {
  req.session.destroy();
  res.json({ success: true, message: "Logged out" });
});

// ============ CHECK AUTH STATUS ============
app.get("/api/check-auth", (req, res) => {
  if (req.session.user) {
    res.json({ success: true, user: req.session.user });
  } else {
    res.json({ success: false, message: "Not logged in" });
  }
});

// ============ CLASS ENDPOINTS ============
app.get("/api/classes", (req, res) => {
  db.query("SELECT * FROM class", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, data: results });
  });
});

app.post("/api/classes", (req, res) => {
  const { level, department } = req.body;
  db.query("INSERT INTO class (level, department) VALUES (?, ?)", [level, department], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, message: "Class added", id: result.insertId });
  });
});

app.put("/api/classes/:id", (req, res) => {
  const { level, department } = req.body;
  db.query("UPDATE class SET level=?, department=? WHERE class_id=?", [level, department, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

app.delete("/api/classes/:id", (req, res) => {
  db.query("DELETE FROM class WHERE class_id=?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// ============ STUDENT ENDPOINTS ============
app.get("/api/students", (req, res) => {
  db.query(`SELECT s.*, c.level, c.department 
            FROM student s 
            LEFT JOIN class c ON s.class_id = c.class_id`, 
  (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, data: results });
  });
});

app.post("/api/students", (req, res) => {
  const { firstname, lastname, class_id } = req.body;
  db.query("INSERT INTO student (firstname, lastname, class_id) VALUES (?, ?, ?)", 
    [firstname, lastname, class_id || null], 
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, message: "Student added", id: result.insertId });
    });
});

app.put("/api/students/:id", (req, res) => {
  const { firstname, lastname, class_id } = req.body;
  db.query("UPDATE student SET firstname=?, lastname=?, class_id=? WHERE student_id=?", 
    [firstname, lastname, class_id || null, req.params.id], 
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    });
});

app.delete("/api/students/:id", (req, res) => {
  db.query("DELETE FROM student WHERE student_id=?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Test endpoint
app.get("/api/test", (req, res) => {
  res.json({ message: "Server is running!" });
});

app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
});