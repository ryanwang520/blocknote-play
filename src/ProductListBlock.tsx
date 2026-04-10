import { createReactBlockSpec } from "@blocknote/react";
import { createContext, useContext } from "react";

export type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
};

// React context — used inside the editor render (React tree)
export const ProductsContext = createContext<Product[]>([]);

// Module-level store — used by toExternalHTML (called outside React tree by blocksToHTMLLossy)
export const productsStore: { products: Product[] } = { products: [] };

function EditorPlaceholder({
  products,
  padding,
  onPaddingChange,
}: {
  products: Product[];
  padding: number;
  onPaddingChange: (v: number) => void;
}) {
  return (
    <div style={{ border: "2px dashed #ccc", borderRadius: 6, padding: 12, background: "#fafafa" }}>
      {/* Placeholder image */}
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
          gap: 8,
        }}
      >
        <span>Product List</span>
        <span style={{ color: "#ccc" }}>·</span>
        <span>{products.length} items</span>
      </div>

      {/* Controls row */}
      <div
        style={{
          marginTop: 8,
          display: "flex",
          alignItems: "center",
          gap: 6,
          fontSize: 12,
          color: "#888",
          fontFamily: "sans-serif",
        }}
      >
        <span style={{ color: "#bbb", fontSize: 11 }}>
          {products.map((p) => p.name).join(", ")}
        </span>
        <label
          style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 4 }}
        >
          Cell padding:
          <input
            type="number"
            value={padding}
            min={0}
            max={64}
            step={4}
            onMouseDown={(e) => e.stopPropagation()}
            onChange={(e) => onPaddingChange(Number(e.target.value))}
            style={{
              width: 52,
              padding: "2px 4px",
              border: "1px solid #ccc",
              borderRadius: 3,
              fontSize: 12,
            }}
          />
          px
        </label>
      </div>
    </div>
  );
}

function ProductTable({ products, padding }: { products: Product[]; padding: number }) {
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
                padding,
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
        {products.map((product, i) => (
          <tr key={product.id} style={{ background: i % 2 === 0 ? "#fff" : "#fafafa" }}>
            <td style={{ padding, borderBottom: "1px solid #eee", color: "#aaa" }}>
              {product.id}
            </td>
            <td style={{ padding, borderBottom: "1px solid #eee", fontWeight: 500 }}>
              {product.name}
            </td>
            <td style={{ padding, borderBottom: "1px solid #eee", color: "#555" }}>
              {product.category}
            </td>
            <td style={{ padding, borderBottom: "1px solid #eee", color: "#2a8a5e", fontWeight: 500 }}>
              ${product.price.toFixed(2)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

type BlockProps = { block: { props: { padding: number } }; editor: { updateBlock: (b: unknown, u: unknown) => void } };

function ProductListRender({ block, editor }: BlockProps) {
  const products = useContext(ProductsContext);
  return (
    <EditorPlaceholder
      products={products}
      padding={block.props.padding}
      onPaddingChange={(v) =>
        editor.updateBlock(block, { type: "productList", props: { padding: v } })
      }
    />
  );
}

function ProductListExternalHTML({ block }: Pick<BlockProps, "block">) {
  return <ProductTable products={productsStore.products} padding={block.props.padding} />;
}

export const productListBlockSpec = createReactBlockSpec(
  {
    type: "productList" as const,
    propSchema: { padding: { default: 12 as number } },
    content: "none" as const,
  },
  {
    // Arrow functions here don't use hooks — hooks live in the named components above
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    render: (props: any) => <ProductListRender block={props.block} editor={props.editor} />,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    toExternalHTML: (props: any) => <ProductListExternalHTML block={props.block} />,
  }
);
