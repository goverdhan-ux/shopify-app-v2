// @ts-check
import { shopifyApp } from "@shopify/shopify-app-express";
import { SQLiteSessionStorage } from "@shopify/shopify-app-session-storage-sqlite";
import express from "express";
import { join } from "path";

// Initialize SQLite session storage
const sessionStorage = new SQLiteSessionStorage(join(process.cwd(), "sessions.sqlite"));

// Create Express app
const app = express();

// Initialize Shopify App
const shopify = shopifyApp({
  appKey: process.env.SHOPIFY_APP_KEY || "your-app-key",
  appSecret: process.env.SHOPIFY_API_SECRET || "your-app-secret",
  appUrl: process.env.SHOPIFY_APP_URL || "https://your-app.vercel.app",
  scopes: process.env.SHOPIFY_SCOPES?.split(",") || ["read_products", "write_products"],
  sessionStorage,
  webhooks: {
    PRODUCTS_CREATE: {
      deliveryMethod: "http",
      callbackUrl: "/webhooks/products-create",
    },
    PRODUCTS_UPDATE: {
      deliveryMethod: "http",
      callbackUrl: "/webhooks/products-update",
    },
    PRODUCTS_DELETE: {
      deliveryMethod: "http",
      callbackUrl: "/webhooks/products-delete",
    },
  },
  hooks: {
    afterAuth: async (session) => {
      shopify.registerWebhooks(session);
    },
  },
  future: {
    unstable_newEmbeddedAuthStrategy: true,
  },
});

// Mount Shopify app
app.use(shopify.exports.authRoutes());
app.use(shopify.exports.cspRoutes());

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// ============================================
// Product API Routes
// ============================================

// Middleware to ensure authenticated
const authenticate = shopify.exports.authenticate;

// Get all products
app.get("/api/products", authenticate, async (req, res) => {
  try {
    const session = req.session;
    const client = new shopify.api.clients.Rest({
      session,
    });

    const response = await client.get({
      path: "products",
      query: { limit: 50 },
    });

    res.json({ success: true, products: response.body.products });
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single product
app.get("/api/products/:id", authenticate, async (req, res) => {
  try {
    const session = req.session;
    const client = new shopify.api.clients.Rest({ session });

    const response = await client.get({
      path: `products/${req.params.id}`,
    });

    res.json({ success: true, product: response.body.product });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create product
app.post("/api/products", authenticate, async (req, res) => {
  try {
    const session = req.session;
    const client = new shopify.api.clients.Rest({ session });

    const { title, description, vendor, productType, price, compareAtPrice, sku } = req.body;

    const productData = {
      title: title || "New Product",
      body_html: description || "",
      vendor: vendor || "",
      product_type: productType || "",
      variants: [
        {
          price: price || "0.00",
          compare_at_price: compareAtPrice || "",
          sku: sku || "",
        },
      ],
    };

    const response = await client.post({
      path: "products",
      data: { product: productData },
      type: "application/json",
    });

    res.json({ success: true, product: response.body.product });
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update product
app.put("/api/products/:id", authenticate, async (req, res) => {
  try {
    const session = req.session;
    const client = new shopify.api.clients.Rest({ session });

    const { title, description, vendor, productType, status } = req.body;

    const productData = {
      id: parseInt(req.params.id),
      title,
      body_html: description,
      vendor,
      product_type: productType,
      status,
    };

    // Remove undefined
    Object.keys(productData).forEach(
      (key) => productData[key] === undefined && delete productData[key]
    );

    const response = await client.put({
      path: `products/${req.params.id}`,
      data: { product: productData },
      type: "application/json",
    });

    res.json({ success: true, product: response.body.product });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete product
app.delete("/api/products/:id", authenticate, async (req, res) => {
  try {
    const session = req.session;
    const client = new shopify.api.clients.Rest({ session });

    await client.delete({
      path: `products/${req.params.id}`,
    });

    res.json({ success: true, message: "Product deleted" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================
// Collection Routes
// ============================================

app.get("/api/collections", authenticate, async (req, res) => {
  try {
    const session = req.session;
    const client = new shopify.api.clients.Rest({ session });

    const response = await client.get({
      path: "custom_collections",
      query: { limit: 50 },
    });

    res.json({ success: true, collections: response.body.custom_collections });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================
// Webhooks
// ============================================

app.post("/webhooks/products-create", express.json(), async (req, res) => {
  try {
    await shopify.webhooks.process(req, res);
    console.log("Product created:", req.body);
  } catch (error) {
    console.error("Webhook error:", error);
    res.status(500).json({ error: "Webhook processing failed" });
  }
});

// Export for Vercel
export default app;
