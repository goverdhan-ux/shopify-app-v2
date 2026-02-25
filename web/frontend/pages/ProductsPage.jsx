import { Page, Layout, Card, Button, Text, TextField, Banner, List, BlockStack, InlineGrid, InlineStack } from "@shopify/polaris";
import { TitleBar, useAppBridge } from "@shopify/app-bridge-react";
import { useState, useEffect, useCallback } from "react";
import { authenticatedFetch } from "@shopify/app-bridge-react";

export default function ProductsPage() {
  const app = useAppBridge();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    vendor: "",
    productType: "",
    price: "",
    compareAtPrice: "",
    sku: "",
  });
  const [error, setError] = useState(null);

  // Fetch products using authenticated fetch
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await authenticatedFetch(app)("/api/products");
      const data = await response.json();
      if (data.success) {
        setProducts(data.products || []);
      } else {
        setError(data.error || "Failed to load products");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [app]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Create product
  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await authenticatedFetch(app)("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (data.success) {
        setShowForm(false);
        setFormData({
          title: "",
          description: "",
          vendor: "",
          productType: "",
          price: "",
          compareAtPrice: "",
          sku: "",
        });
        fetchProducts();
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Delete product
  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return;
    setLoading(true);
    try {
      const response = await authenticatedFetch(app)(`/api/products/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (data.success) {
        fetchProducts();
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page>
      <TitleBar title="Product Manager" />
      
      <BlockStack gap="500">
        {error && (
          <Banner title="Error" tone="critical">
            <p>{error}</p>
          </Banner>
        )}

        <Layout>
          <Layout.Section>
            <Card>
              <BlockStack gap="400">
                <InlineGrid columns={{ xs: "1fr", md: "1fr 1fr" }} gap="400">
                  <InlineStack blockAlign="center">
                    <Text variant="headingMd" as="h2">
                      Products ({products.length})
                    </Text>
                  </InlineStack>
                  <InlineStack align="end">
                    <Button onClick={() => setShowForm(!showForm)}>
                      {showForm ? "Cancel" : "Add Product"}
                    </Button>
                    <Button onClick={fetchProducts} disabled={loading}>
                      Refresh
                    </Button>
                  </InlineStack>
                </InlineGrid>

                {showForm && (
                  <Card>
                    <BlockStack gap="400">
                      <Text variant="headingSm" as="h3">
                        New Product
                      </Text>
                      <form onSubmit={handleCreate}>
                        <BlockStack gap="400">
                          <TextField
                            label="Title"
                            value={formData.title}
                            onChange={(v) => setFormData({ ...formData, title: v })}
                            required
                          />
                          <TextField
                            label="Description (HTML)"
                            value={formData.description}
                            onChange={(v) => setFormData({ ...formData, description: v })}
                            multiline={3}
                          />
                          <InlineGrid columns={{ xs: "1fr", md: "1fr 1fr 1fr" }} gap="400">
                            <TextField
                              label="Price"
                              type="number"
                              value={formData.price}
                              onChange={(v) => setFormData({ ...formData, price: v })}
                              prefix="$"
                            />
                            <TextField
                              label="Compare at Price"
                              type="number"
                              value={formData.compareAtPrice}
                              onChange={(v) => setFormData({ ...formData, compareAtPrice: v })}
                              prefix="$"
                            />
                            <TextField
                              label="SKU"
                              value={formData.sku}
                              onChange={(v) => setFormData({ ...formData, sku: v })}
                            />
                          </InlineGrid>
                          <InlineGrid columns={{ xs: "1fr", md: "1fr 1fr" }} gap="400">
                            <TextField
                              label="Vendor"
                              value={formData.vendor}
                              onChange={(v) => setFormData({ ...formData, vendor: v })}
                            />
                            <TextField
                              label="Product Type"
                              value={formData.productType}
                              onChange={(v) => setFormData({ ...formData, productType: v })}
                            />
                          </InlineGrid>
                          <Button submit disabled={loading}>
                            {loading ? "Creating..." : "Create Product"}
                          </Button>
                        </BlockStack>
                      </form>
                    </BlockStack>
                  </Card>
                )}

                {loading && !showForm ? (
                  <Text as="span" tone="subdued">Loading...</Text>
                ) : products.length === 0 ? (
                  <Text as="span" tone="subdued">No products found. Create your first product!</Text>
                ) : (
                  <List type="bullet">
                    {products.map((product) => (
                      <List.Item key={product.id}>
                        <InlineGrid columns={{ xs: "1fr", md: "1fr 1fr 1fr auto" }} gap="400">
                          <Text as="span" fontWeight="medium">
                            {product.title}
                          </Text>
                          <Text as="span" tone="subdued">
                            {product.vendor || "No vendor"}
                          </Text>
                          <Text as="span">
                            ${product.variants?.[0]?.price || "0.00"}
                          </Text>
                          <Button destructive onClick={() => handleDelete(product.id)}>
                            Delete
                          </Button>
                        </InlineGrid>
                      </List.Item>
                    ))}
                  </List>
                )}
              </BlockStack>
            </Card>
          </Layout.Section>
        </Layout>
      </BlockStack>
    </Page>
  );
}
