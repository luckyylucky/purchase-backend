const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "purchase"
});

db.connect(err => {
  if (err) {
    console.log("DB connection failed");
    console.log(err);
    
    return;
  }
  console.log("Connected to MySQL");
});


// INSERT PURCHASE
app.post("/purchase", (req, res) => {
  const {
    date,
    party_name,
    city,
    billing_address,
    loading,
    insurance,
    freight,
    total,
    items
  } = req.body;

  const purchaseQuery = `
    INSERT INTO purchase 
    (date, party_name, city, billing_address, loading, insurance, freight, total)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    purchaseQuery,
    [date, party_name, city, billing_address, loading, insurance, freight, total],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).send("Error inserting purchase");
      }

      const purchaseId = result.insertId;

      if (!items || items.length === 0) {
        return res.send("Purchase saved without items");
      }

      const itemQuery = `
        INSERT INTO purchase_items
        (purchase_id, item_description, hsn, qty, unit, rate, tax)
        VALUES ?
      `;

      const values = items.map(item => [
        purchaseId,
        item.item_description,
        item.hsn,
        item.qty,
        item.unit,
        item.rate,
        item.tax
      ]);

      db.query(itemQuery, [values], (err2) => {
        if (err2) {
          console.log(err2);
          return res.status(500).send("Items insert failed");
        }

        res.send("Purchase and items saved");
      });
    }
  );
});

app.get("/purchase", (req, res) => {
  db.query("SELECT * FROM purchase ORDER BY id DESC", (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Error fetching data");
    }
    res.json(result);
  });
});



app.listen(3000, "0.0.0.0", () => {
  console.log("Server running on port 3000");
});
