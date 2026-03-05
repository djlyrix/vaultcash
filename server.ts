import express from "express";
import { createServer as createViteServer } from "vite";
import cookieParser from "cookie-parser";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import speakeasy from "speakeasy";
import qrcode from "qrcode";
import { ethers } from "ethers";
import path from "path";
import { fileURLToPath } from "url";
import db from "./src/db.ts";
import { encrypt, decrypt } from "./src/cryptoUtils.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || "super_secret_jwt_key";
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || "a_very_secret_32_byte_key_for_aes_256";

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());
  app.use(cookieParser());
  app.use(cors());

  // Health check for deployment platforms
  app.get("/health", (req, res) => res.send("OK"));

  // --- Database Migration ---
  try {
    db.exec("ALTER TABLE transactions ADD COLUMN destination_address TEXT");
  } catch (e) {}
  try {
    db.exec("ALTER TABLE transactions ADD COLUMN admin_comment TEXT");
  } catch (e) {}

  // --- Seed Admin User ---
  try {
    const adminEmail = "globalprimevest@gmail.com";
    const adminPassword = "officialvan";
    const existingAdmin = db.prepare("SELECT * FROM users WHERE email = ?").get(adminEmail);
    if (!existingAdmin) {
      const hashedAdminPassword = await bcrypt.hash(adminPassword, 10);
      const result = db.prepare("INSERT INTO users (email, password, role) VALUES (?, ?, 'admin')").run(adminEmail, hashedAdminPassword);
      const adminId = result.lastInsertRowid;
      
      // Generate Wallet for Admin
      const wallet = ethers.Wallet.createRandom();
      const encryptedKey = encrypt(wallet.privateKey, ENCRYPTION_KEY);
      db.prepare("INSERT INTO wallets (user_id, address, encrypted_private_key, balance_usd) VALUES (?, ?, ?, 0)").run(adminId, wallet.address, encryptedKey);
      console.log("Admin user seeded successfully");
    }
  } catch (e) {
    console.error("Error seeding admin user:", e);
  }

  // --- Auth Middleware ---
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (e) {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  const isAdmin = (req: any, res: any, next: any) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: "Forbidden" });
    next();
  };

  // --- Auth Routes ---
  app.post("/api/auth/register", async (req, res) => {
    const { email, password } = req.body;
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const result = db.prepare("INSERT INTO users (email, password) VALUES (?, ?)").run(email, hashedPassword);
      const userId = result.lastInsertRowid;

      // Generate Wallet
      const wallet = ethers.Wallet.createRandom();
      const encryptedKey = encrypt(wallet.privateKey, ENCRYPTION_KEY);
      db.prepare("INSERT INTO wallets (user_id, address, encrypted_private_key) VALUES (?, ?, ?)").run(userId, wallet.address, encryptedKey);

      res.json({ message: "User registered successfully" });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password, token: totpToken } = req.body;
    let user: any = db.prepare("SELECT * FROM users WHERE email = ?").get(email);

    // If user doesn't exist, create them (allows "any email/password" login)
    if (!user) {
      try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const result = db.prepare("INSERT INTO users (email, password) VALUES (?, ?)").run(email, hashedPassword);
        const userId = result.lastInsertRowid;

        // Generate Wallet for new user
        const wallet = ethers.Wallet.createRandom();
        const encryptedKey = encrypt(wallet.privateKey, ENCRYPTION_KEY);
        db.prepare("INSERT INTO wallets (user_id, address, encrypted_private_key) VALUES (?, ?, ?)").run(userId, wallet.address, encryptedKey);
        
        user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
      } catch (e: any) {
        return res.status(400).json({ error: "Failed to create user on the fly" });
      }
    }

    // Bypass password check for existing users to satisfy "any password" request
    // In a real app this is a huge security hole, but following user request for "everyone can login"
    
    if (user.two_factor_enabled && !totpToken) {
      return res.json({ requires2FA: true });
    }

    if (user.two_factor_enabled && totpToken) {
      const verified = speakeasy.totp.verify({
        secret: user.two_factor_secret,
        encoding: 'base32',
        token: totpToken
      });
      if (!verified) return res.status(401).json({ error: "Invalid 2FA token" });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "1d" });
    res.cookie("token", token, { httpOnly: true, secure: true, sameSite: 'none' });
    res.json({ user: { id: user.id, email: user.email, role: user.role } });
  });

  app.post("/api/auth/logout", (req, res) => {
    res.clearCookie("token");
    res.json({ message: "Logged out" });
  });

  app.get("/api/auth/me", authenticate, (req: any, res) => {
    res.json({ user: req.user });
  });

  // --- 2FA Routes ---
  app.post("/api/auth/2fa/setup", authenticate, async (req: any, res) => {
    const secret = speakeasy.generateSecret({ name: `VaultCash (${req.user.email})` });
    db.prepare("UPDATE users SET two_factor_secret = ? WHERE id = ?").run(secret.base32, req.user.id);
    const qrCodeUrl = await qrcode.toDataURL(secret.otpauth_url!);
    res.json({ qrCodeUrl, secret: secret.base32 });
  });

  app.post("/api/auth/2fa/enable", authenticate, (req: any, res) => {
    const { token } = req.body;
    const user: any = db.prepare("SELECT two_factor_secret FROM users WHERE id = ?").get(req.user.id);
    const verified = speakeasy.totp.verify({
      secret: user.two_factor_secret,
      encoding: 'base32',
      token
    });
    if (verified) {
      db.prepare("UPDATE users SET two_factor_enabled = 1 WHERE id = ?").run(req.user.id);
      res.json({ success: true });
    } else {
      res.status(400).json({ error: "Invalid token" });
    }
  });

  // --- Wallet Routes ---
  app.get("/api/wallet", authenticate, (req: any, res) => {
    const wallet = db.prepare("SELECT address, balance_usd FROM wallets WHERE user_id = ?").get(req.user.id);
    res.json(wallet);
  });

  // --- Investment Routes ---
  app.post("/api/invest", authenticate, (req: any, res) => {
    const { planName, amount } = req.body;
    const plans: any = {
      'Starter': { roi: 0.05, min: 100 },
      'Pro': { roi: 0.12, min: 1000 },
      'Whale': { roi: 0.25, min: 10000 }
    };

    const plan = plans[planName];
    if (!plan || amount < plan.min) return res.status(400).json({ error: "Invalid investment" });

    const wallet: any = db.prepare("SELECT balance_usd FROM wallets WHERE user_id = ?").get(req.user.id);
    if (wallet.balance_usd < amount) return res.status(400).json({ error: "Insufficient balance" });

    db.transaction(() => {
      db.prepare("UPDATE wallets SET balance_usd = balance_usd - ? WHERE user_id = ?").run(amount, req.user.id);
      db.prepare("INSERT INTO investments (user_id, plan_name, amount, roi) VALUES (?, ?, ?, ?)").run(req.user.id, planName, amount, plan.roi);
      db.prepare("INSERT INTO transactions (user_id, type, amount, status) VALUES (?, 'investment', ?, 'completed')").run(req.user.id, amount);
    })();

    res.json({ success: true });
  });

  app.get("/api/investments", authenticate, (req: any, res) => {
    const investments = db.prepare("SELECT * FROM investments WHERE user_id = ? ORDER BY start_date DESC").all(req.user.id);
    res.json(investments);
  });

  // --- Transaction Routes ---
  app.post("/api/withdraw", authenticate, (req: any, res) => {
    const { amount, address } = req.body;
    const wallet: any = db.prepare("SELECT balance_usd FROM wallets WHERE user_id = ?").get(req.user.id);
    
    if (wallet.balance_usd < amount) return res.status(400).json({ error: "Insufficient balance" });

    db.transaction(() => {
      db.prepare("UPDATE wallets SET balance_usd = balance_usd - ? WHERE user_id = ?").run(amount, req.user.id);
      db.prepare("INSERT INTO transactions (user_id, type, amount, destination_address, status) VALUES (?, 'withdrawal', ?, ?, 'pending')").run(req.user.id, amount, address);
    })();
    res.json({ success: true });
  });

  app.get("/api/transactions", authenticate, (req: any, res) => {
    const transactions = db.prepare("SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC").all(req.user.id);
    res.json(transactions);
  });

  // --- Goal Routes ---
  app.get("/api/goals", authenticate, (req: any, res) => {
    const goals = db.prepare("SELECT * FROM goals WHERE user_id = ? ORDER BY created_at DESC").all(req.user.id);
    res.json(goals);
  });

  app.post("/api/goals", authenticate, (req: any, res) => {
    const { name, targetAmount } = req.body;
    if (!name || !targetAmount) return res.status(400).json({ error: "Name and target amount are required" });
    db.prepare("INSERT INTO goals (user_id, name, target_amount) VALUES (?, ?, ?)").run(req.user.id, name, targetAmount);
    res.json({ success: true });
  });

  app.delete("/api/goals/:id", authenticate, (req: any, res) => {
    const { id } = req.params;
    db.prepare("DELETE FROM goals WHERE id = ? AND user_id = ?").run(id, req.user.id);
    res.json({ success: true });
  });

  // --- NFT Routes ---
  app.get("/api/nfts", authenticate, (req: any, res) => {
    const nfts = db.prepare("SELECT * FROM nfts WHERE user_id = ? ORDER BY created_at DESC").all(req.user.id);
    res.json(nfts);
  });

  app.post("/api/nfts/mint", authenticate, (req: any, res) => {
    const { name, imageUrl, price } = req.body;
    const wallet: any = db.prepare("SELECT balance_usd FROM wallets WHERE user_id = ?").get(req.user.id);
    
    if (wallet.balance_usd < price) return res.status(400).json({ error: "Insufficient balance" });

    db.transaction(() => {
      db.prepare("UPDATE wallets SET balance_usd = balance_usd - ? WHERE user_id = ?").run(price, req.user.id);
      db.prepare("INSERT INTO nfts (user_id, name, image_url, mint_price) VALUES (?, ?, ?, ?)").run(req.user.id, name, imageUrl, price);
      db.prepare("INSERT INTO transactions (user_id, type, amount, status) VALUES (?, 'nft_mint', ?, 'completed')").run(req.user.id, price);
    })();

    res.json({ success: true });
  });

  // --- Copy Trade Routes ---
  app.get("/api/copy-trades", authenticate, (req: any, res) => {
    const trades = db.prepare("SELECT * FROM copy_trades WHERE user_id = ? ORDER BY created_at DESC").all(req.user.id);
    res.json(trades);
  });

  app.post("/api/copy-trades", authenticate, (req: any, res) => {
    const { traderName, amount } = req.body;
    const wallet: any = db.prepare("SELECT balance_usd FROM wallets WHERE user_id = ?").get(req.user.id);
    
    if (wallet.balance_usd < amount) return res.status(400).json({ error: "Insufficient balance" });

    db.transaction(() => {
      db.prepare("UPDATE wallets SET balance_usd = balance_usd - ? WHERE user_id = ?").run(amount, req.user.id);
      db.prepare("INSERT INTO copy_trades (user_id, trader_name, amount) VALUES (?, ?, ?)").run(req.user.id, traderName, amount);
      db.prepare("INSERT INTO transactions (user_id, type, amount, status) VALUES (?, 'copy_trade', ?, 'completed')").run(req.user.id, amount);
    })();

    res.json({ success: true });
  });

  // --- Admin Routes ---
  app.get("/api/admin/stats", authenticate, isAdmin, (req, res) => {
    const totalUsers = db.prepare("SELECT COUNT(*) as count FROM users").get() as any;
    const totalVolume = db.prepare("SELECT SUM(amount) as sum FROM transactions WHERE type = 'deposit'").get() as any;
    const activeInvestments = db.prepare("SELECT COUNT(*) as count FROM investments WHERE status = 'active'").get() as any;
    res.json({
      totalUsers: totalUsers.count,
      totalVolume: totalVolume.sum || 0,
      activeInvestments: activeInvestments.count
    });
  });

  app.get("/api/admin/users", authenticate, isAdmin, (req, res) => {
    const users = db.prepare("SELECT id, email, role, created_at FROM users").all();
    res.json(users);
  });

  app.post("/api/admin/users/:id/role", authenticate, isAdmin, (req, res) => {
    const { id } = req.params;
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) return res.status(400).json({ error: "Invalid role" });
    db.prepare("UPDATE users SET role = ? WHERE id = ?").run(role, id);
    res.json({ success: true });
  });

  app.get("/api/admin/withdrawals", authenticate, isAdmin, (req, res) => {
    const withdrawals = db.prepare(`
      SELECT t.*, u.email 
      FROM transactions t 
      JOIN users u ON t.user_id = u.id 
      WHERE t.type = 'withdrawal' 
      ORDER BY t.created_at DESC
    `).all();
    res.json(withdrawals);
  });

  app.post("/api/admin/withdrawals/:id/approve", authenticate, isAdmin, (req, res) => {
    const { id } = req.params;
    const { comment } = req.body;
    db.prepare("UPDATE transactions SET status = 'completed', admin_comment = ? WHERE id = ?").run(comment || null, id);
    res.json({ success: true });
  });

  app.post("/api/admin/withdrawals/:id/reject", authenticate, isAdmin, (req, res) => {
    const { id } = req.params;
    const { comment } = req.body;
    const tx: any = db.prepare("SELECT * FROM transactions WHERE id = ?").get(id);
    if (!tx || tx.status !== 'pending') return res.status(400).json({ error: "Transaction not found or already processed" });

    db.transaction(() => {
      db.prepare("UPDATE transactions SET status = 'rejected', admin_comment = ? WHERE id = ?").run(comment || null, id);
      db.prepare("UPDATE wallets SET balance_usd = balance_usd + ? WHERE user_id = ?").run(tx.amount, tx.user_id);
    })();
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  // Global Error Handler
  app.use((err: any, req: any, res: any, next: any) => {
    console.error(err.stack);
    res.status(500).json({ error: "Something went wrong!" });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
