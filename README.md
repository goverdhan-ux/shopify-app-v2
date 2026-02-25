# Product Manager - Shopify App

A Shopify app to manage products with full CRUD operations.

## Features

- ✅ View all products
- ✅ Create new products
- ✅ Update products
- ✅ Delete products
- ✅ Manage collections
- ✅ Webhook support

## Prerequisites

1. Shopify Partner Account
2. A development store
3. Node.js 18+

## Installation

### Step 1: Create App in Partner Dashboard

1. Go to [Shopify Partner Dashboard](https://partners.shopify.com/)
2. Apps → Create app → Select "Start from scratch"
3. Configure app:
   - Name: "Product Manager"
   - App URL: Your deployment URL (e.g., Vercel)
   - Allowed Redirection URL(s): 
     - `{app_url}/auth/callback`
     - `{app_url}/install/redirect`

### Step 2: Configure Scopes

In Partner Dashboard → App Setup → Configuration:
- `read_products`
- `write_products`
- `read_collections`
- `write_collections`

### Step 3: Deploy

Deploy to Vercel:
```bash
vercel --prod
```

### Step 4: Get API Credentials

1. In Partner Dashboard → App Setup → App credentials
2. Copy API Key and Secret
3. Add to Vercel environment variables:
   - `SHOPIFY_APP_KEY` = Your API Key
   - `SHOPIFY_API_SECRET` = Your API Secret
   - `SHOPIFY_APP_URL` = Your Vercel URL

### Step 5: Install App

1. Open your app URL
2. Click "Install"
3. You'll be redirected to Shopify
4. Authorize the app

## Development

### Local Development

```bash
# Install dependencies
npm install

# Run locally
npm run dev
```

### Using Shopify CLI

```bash
# Install Shopify CLI
npm install -g @shopify/cli

# Initialize from this repo
shopify app init --from https://github.com/goverdhan-ux/shopify-app-v2

# Or link to existing
shopify app link
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/products | List products |
| GET | /api/products/:id | Get product |
| POST | /api/products | Create product |
| PUT | /api/products/:id | Update product |
| DELETE | /api/products/:id | Delete product |
| GET | /api/collections | List collections |

## File Structure

```
shopify-app-v2/
├── web/
│   ├── index.js          # Express server
│   └── frontend/        # React frontend
├── extensions/          # App extensions
├── shopify.app.toml     # App configuration
└── package.json
```

## License

MIT
