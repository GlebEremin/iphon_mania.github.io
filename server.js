import express from "express";
import sqlite3 from "sqlite3";
import multer from "multer";
import session from "express-session";
import bcrypt from "bcrypt";
import fetch from "node-fetch";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use("/admin", express.static("admin"));
app.use("/uploads", express.static("uploads"));
app.use(session({ secret: "secret123", resave: false, saveUninitialized: false }));

app.get('/admin', (req, res) => {
  const filePath = path.join(__dirname, 'admin', 'login.html');

  res.sendFile(filePath, (err) => {
    if (err) {
      console.error('Файл не найден:', err);
      res.status(404).send('Страница не найдена');
    }
})
})

app.get('/', (req, res) => {
  const filePath = path.join(__dirname, 'js', 'index.html');

  res.sendFile(filePath, (err) => {
    if (err) {
      console.error('Файл не найден:', err);
      res.status(404).send('Страница не найдена');
    }
})
})

// Telegram
const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;
async function sendTelegramMessage(text){
  if(!TELEGRAM_TOKEN) return;
  await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`,{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body: JSON.stringify({chat_id: TELEGRAM_CHAT_ID, text, parse_mode:"HTML"})
  });
}

// SQLite
const db = new sqlite3.Database("./database.sqlite");
db.serialize(()=>{
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    price INTEGER,
    description TEXT,
    pros TEXT,
    cons TEXT,
    images TEXT
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer TEXT,
    phone TEXT,
    telegram TEXT,
    items TEXT,
    status TEXT DEFAULT 'new'
  )`);
});

// Multer
const storage = multer.diskStorage({
  destination: "./uploads",
  filename: (req,file,cb)=> cb(null, Date.now() + "-" + file.originalname)
});
const upload = multer({ storage }); 

// Админка
const ADMIN_LOGIN = "admin";
const ADMIN_PASSWORD_HASH = bcrypt.hashSync("12345",10);
function requireAdmin(req,res,next){ if(!req.session.admin) return res.redirect("/admin/login.html"); next(); }
app.post("/admin/login",(req,res)=>{
  const {login,password}=req.body;
  if(login===ADMIN_LOGIN && bcrypt.compareSync(password,ADMIN_PASSWORD_HASH)){
    req.session.admin=true; res.redirect("/admin/dashboard.html");
  }else res.send("Неверный логин или пароль");
});

// API товаров
app.get("/api/products", (req,res) => db.all("SELECT * FROM products",(err,rows)=>res.json(rows)));
app.get("/api/products/:id",(req,res)=> db.get("SELECT * FROM products WHERE id=?",[req.params.id],(err,row)=>res.json(row)));
app.post("/api/products",requireAdmin,upload.array("images",10),(req,res)=>{
  const {title,price,description,pros,cons}=req.body;
  const images=req.files.map(f=>"/uploads/"+f.filename).join(",");
  db.run("INSERT INTO products (title,price,description,pros,cons,images) VALUES (?,?,?,?,?,?)",
    [title,price,description,pros,cons,images],()=>res.redirect("/admin/dashboard.html"));
});
app.post("/api/products/:id",requireAdmin,upload.array("images",10),(req,res)=>{
  const {title,price,description,pros,cons}=req.body;
  let images=req.files.length>0?req.files.map(f=>"/uploads/"+f.filename).join(","):undefined;
  let sql=images?"UPDATE products SET title=?,price=?,description=?,pros=?,cons=?,images=? WHERE id=?":"UPDATE products SET title=?,price=?,description=?,pros=?,cons=? WHERE id=?";
  let params=images?[title,price,description,pros,cons,images,req.params.id]:[title,price,description,pros,cons,req.params.id];
  db.run(sql,params,()=>res.redirect("/admin/dashboard.html"));
});
app.delete("/api/products/:id",requireAdmin,(req,res)=>{ db.run("DELETE FROM products WHERE id=?",[req.params.id],()=>res.json({success:true})); });

// Заказы
app.post("/api/order", async(req,res)=>{
  const {customer,phone,telegram,items}=req.body;
  db.run("INSERT INTO orders (customer,phone,telegram,items) VALUES (?,?,?,?)",
    [customer,phone,telegram,JSON.stringify(items)],
    async function(){
      const productList=items.map(p=>`${p.title} - ${p.price}₽`).join("\n");
      const message=`🛒 <b>Новый заказ!</b>
👤 Имя: ${customer}
📞 Телефон: ${phone}
📲 Telegram: ${telegram}
📦 Кол-во товаров: ${items.length}
🛍 Товары:
${productList}`;
      await sendTelegramMessage(message);
      res.json({success:true});
    }
  );
});
app.get("/api/orders",requireAdmin,(req,res)=> db.all("SELECT * FROM orders ORDER BY id DESC",(err,rows)=>res.json(rows)));

const PORT = process.env.PORT || 3000;
app.listen(PORT,()=>console.log(`🚀 iPhone Mania запущен на порту ${PORT}`));