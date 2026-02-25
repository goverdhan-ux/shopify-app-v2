import { AppProvider } from "@shopify/app-bridge-react";
import { Theme } from "@shopify/polaris";
import "@shopify/polaris/build/esm/styles.css";
import ProductsPage from "./pages/ProductsPage";

const config = {
  apiKey: window.shopifyApiKey,
  shopOrigin: window.shopifyShopOrigin,
  forceRedirect: true,
};

function App() {
  return (
    <AppProvider config={config}>
      <Theme>
        <ProductsPage />
      </Theme>
    </AppProvider>
  );
}

export default App;
