import { createReactBlockSpec } from "@blocknote/react";

export type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
};

export const PRODUCTS: Product[] = [
  { id: 1, name: "Wireless Headphones", price: 79.99, category: "Electronics" },
  { id: 2, name: "Coffee Mug", price: 14.99, category: "Kitchen" },
  { id: 3, name: "Running Shoes", price: 129.99, category: "Sports" },
  { id: 4, name: "Notebook Set", price: 24.99, category: "Stationery" },
  { id: 5, name: "Desk Lamp", price: 44.99, category: "Home" },
];

// Placeholder shown inside the editor
function ProductListPlaceholder({ padding }: { padding: number }) {
  return (
    <div
      style={{
        border: "2px dashed #ccc",
        borderRadius: 6,
        padding: 12,
        background: "#fafafa",
      }}
    >
      {/* Fake image placeholder */}
      <div
        style={{
          width: "100%",
          height: 72,
          background: "linear-gradient(135deg, #e8e8e8 25%, #f4f4f4 50%, #e8e8e8 75%)",
          borderRadius: 4,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#aaa",
          fontSize: 13,
          fontFamily: "sans-serif",
          letterSpacing: 0.5,
        }}
      >
        [ Product List · {PRODUCTS.length} items ]
      </div>

      {/* Padding control */}
      <div
        style={{
          marginTop: 8,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: 6,
          fontSize: 12,
          color: "#888",
          fontFamily: "sans-serif",
        }}
      >
        <label>Table cell padding:</label>
        <span
          style={{
            padding: "2px 8px",
            background: "#e8e8e8",
            borderRadius: 3,
            fontWeight: 600,
            color: "#555",
          }}
        >
          {padding}px
        </span>
      </div>
    </div>
  );
}

export const productListBlockSpec = createReactBlockSpec(
  {
    type: "productList" as const,
    propSchema: {
      padding: { default: 12 as number },
    },
    content: "none" as const,
  },
  {
    render: ({ block, editor }) => {
      const padding = block.props.padding;
      return (
        <div>
          <ProductListPlaceholder padding={padding} />
          {/* Padding input rendered below the placeholder, outside of block content */}
          <div
            style={{
              marginTop: 4,
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              color: "#666",
              fontFamily: "sans-serif",
            }}
          >
            <span style={{ color: "#999" }}>Cell padding:</span>
            <input
              type="number"
              value={padding}
              min={0}
              max={64}
              step={4}
              onMouseDown={(e) => e.stopPropagation()}
              onChange={(e) =>
                editor.updateBlock(block, {
                  type: "productList",
                  props: { padding: Number(e.target.value) },
                })
              }
              style={{
                width: 52,
                padding: "2px 4px",
                border: "1px solid #ccc",
                borderRadius: 3,
                fontSize: 12,
              }}
            />
            <span style={{ color: "#bbb" }}>px</span>
          </div>
        </div>
      );
    },

    // This is what blocksToHTMLLossy uses — renders the full product table
    toExternalHTML: ({ block }) => {
      const p = block.props.padding;
      return (
        <table
          style={{
            borderCollapse: "collapse",
            width: "100%",
            fontFamily: "sans-serif",
            fontSize: 14,
          }}
        >
          <thead>
            <tr style={{ background: "#f5f5f5" }}>
              {["#", "Name", "Category", "Price"].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: p,
                    textAlign: "left",
                    borderBottom: "2px solid #ddd",
                    fontWeight: 600,
                    color: "#333",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PRODUCTS.map((product, i) => (
              <tr key={product.id} style={{ background: i % 2 === 0 ? "#fff" : "#fafafa" }}>
                <td style={{ padding: p, borderBottom: "1px solid #eee", color: "#aaa" }}>
                  {product.id}
                </td>
                <td style={{ padding: p, borderBottom: "1px solid #eee", fontWeight: 500 }}>
                  {product.name}
                </td>
                <td style={{ padding: p, borderBottom: "1px solid #eee", color: "#555" }}>
                  {product.category}
                </td>
                <td style={{ padding: p, borderBottom: "1px solid #eee", color: "#2a8a5e", fontWeight: 500 }}>
                  ${product.price.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      );
    },
  }
);
