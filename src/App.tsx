
import { BlockNoteSchema, defaultBlockSpecs } from "@blocknote/core";
import "@blocknote/core/fonts/inter.css";
import {
  BlockNoteView,
  lightDefaultTheme,
  type Theme,
} from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import { useCreateBlockNote } from "@blocknote/react";
import { useEffect, useRef, useState } from "react";
import {
  type Product,
  ProductsContext,
  productsStore,
  productListBlockSpec,
} from "./ProductListBlock";

// ── Fake API ────────────────────────────────────────────────────────────────

const ALL_PRODUCTS: Product[] = [
  { id: 1,  name: "Wireless Headphones",  price: 79.99,  category: "Electronics" },
  { id: 2,  name: "Coffee Mug",           price: 14.99,  category: "Kitchen"     },
  { id: 3,  name: "Running Shoes",        price: 129.99, category: "Sports"      },
  { id: 4,  name: "Notebook Set",         price: 24.99,  category: "Stationery"  },
  { id: 5,  name: "Desk Lamp",            price: 44.99,  category: "Home"        },
  { id: 6,  name: "Yoga Mat",             price: 34.99,  category: "Sports"      },
  { id: 7,  name: "Mechanical Keyboard",  price: 149.99, category: "Electronics" },
  { id: 8,  name: "Ceramic Plant Pot",    price: 19.99,  category: "Home"        },
  { id: 9,  name: "Protein Shaker",       price: 12.99,  category: "Sports"      },
  { id: 10, name: "Leather Wallet",       price: 39.99,  category: "Accessories" },
];

// Simulates a server call — returns a random subset each time
function fetchProducts(): Promise<Product[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const shuffled = [...ALL_PRODUCTS].sort(() => Math.random() - 0.5);
      const count = Math.floor(Math.random() * 4) + 3; // 3–6 items
      resolve(shuffled.slice(0, count));
    }, 600);
  });
}

// ── Schema ───────────────────────────────────────────────────────────────────

const schema = BlockNoteSchema.create({
  blockSpecs: {
    ...defaultBlockSpecs,
    productList: productListBlockSpec(),
  },
});

// ── Theme ────────────────────────────────────────────────────────────────────

const lightRedTheme = {
  colors: {
    editor:   { text: "#222222", background: "#ffeeee" },
    menu:     { text: "#ffffff", background: "#9b0000" },
    tooltip:  { text: "#ffffff", background: "#b00000" },
    hovered:  { text: "#ffffff", background: "#b00000" },
    selected: { text: "#ffffff", background: "#c50000" },
    disabled: { text: "#9b0000", background: "#7d0000" },
    shadow: "#640000",
    border: "#870000",
    sideMenu: "#bababa",
    highlights: lightDefaultTheme.colors!.highlights,
  },
  borderRadius: 4,
  fontFamily: "Helvetica Neue, sans-serif",
} satisfies Theme;

// ── App ───────────────────────────────────────────────────────────────────────

type DialogType = "html" | "json" | null;

export default function App() {
  const editor = useCreateBlockNote({
    schema,
    initialContent: [
      { type: "paragraph", content: "Welcome to this demo!" },
      { type: "productList", props: { padding: 12 } },
      { type: "paragraph" },
    ],
  });

  const [products, setProducts]   = useState<Product[]>([]);
  const [loading, setLoading]     = useState(false);
  const [html, setHtml]           = useState("");
  const [doc, setDoc]             = useState(() => editor.document);
  const [dialog, setDialog]       = useState<DialogType>(null);
  const dialogRef                 = useRef<HTMLDialogElement>(null);

  const updateContent = () => {
    setHtml(editor.blocksToHTMLLossy(editor.document));
    setDoc(editor.document);
  };

  const loadProducts = async () => {
    setLoading(true);
    const data = await fetchProducts();
    // Sync module store BEFORE updating HTML, so toExternalHTML reads fresh data
    productsStore.products = data;
    setProducts(data);
    setLoading(false);
    // Directly update HTML here instead of relying on useEffect([products])
    // to avoid React batching uncertainty between store sync and effect execution
    setHtml(editor.blocksToHTMLLossy(editor.document));
    setDoc(editor.document);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (dialog) dialogRef.current?.showModal();
    else dialogRef.current?.close();
  }, [dialog]);

  const insertProductList = () => {
    const currentBlock = editor.getTextCursorPosition().block;
    editor.insertBlocks(
      [{ type: "productList", props: { padding: 12 } }],
      currentBlock,
      "after"
    );
  };

  const btn = (color: string): React.CSSProperties => ({
    padding: "6px 14px",
    background: color,
    color: "#fff",
    border: "none",
    borderRadius: 4,
    cursor: "pointer",
    fontSize: 13,
    opacity: loading ? 0.6 : 1,
  });

  return (
    <ProductsContext.Provider value={products}>
      <div style={{ display: "flex", height: "100vh" }}>

        {/* Left: editor */}
        <div style={{ flex: 1, overflow: "auto", display: "flex", flexDirection: "column" }}>
          <div
            style={{
              padding: "8px 16px",
              borderBottom: "1px solid #ddd",
              background: "#fff",
              display: "flex",
              gap: 8,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <button onClick={insertProductList} style={btn("#2a7a2a")}>
              + Insert Product List
            </button>
            <button onClick={loadProducts} disabled={loading} style={btn("#7a5a00")}>
              {loading ? "Loading…" : "Refresh Products"}
            </button>
            <button onClick={() => setDialog("html")} style={btn("#9b0000")}>
              View HTML Source
            </button>
            <button onClick={() => setDialog("json")} style={btn("#1a5276")}>
              View JSON Document
            </button>
          </div>

          <div style={{ flex: 1, overflow: "auto" }}>
            <BlockNoteView
              editor={editor}
              theme={lightRedTheme}
              onChange={updateContent}
            />
          </div>
        </div>

        {/* Right: HTML preview */}
        <div
          style={{
            width: "40%",
            display: "flex",
            flexDirection: "column",
            borderLeft: "1px solid #ddd",
          }}
        >
          <div
            style={{
              padding: "8px 16px",
              borderBottom: "1px solid #ddd",
              background: "#f5f5f5",
              fontSize: 13,
              fontWeight: 600,
              color: "#555",
            }}
          >
            HTML Preview
          </div>
          <iframe
            srcDoc={html}
            style={{ flex: 1, border: "none", width: "100%" }}
            title="HTML Preview"
          />
        </div>

        {/* Dialog */}
        <dialog
          ref={dialogRef}
          onClose={() => setDialog(null)}
          style={{
            width: "70vw",
            maxHeight: "80vh",
            border: "1px solid #ccc",
            borderRadius: 8,
            padding: 0,
            boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 16px",
              borderBottom: "1px solid #eee",
              background: "#f5f5f5",
            }}
          >
            <span style={{ fontWeight: 600, fontSize: 14 }}>
              {dialog === "html" ? "HTML Source" : "JSON Document"}
            </span>
            <button
              onClick={() => setDialog(null)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: 18,
                color: "#666",
                lineHeight: 1,
              }}
            >
              ✕
            </button>
          </div>
          <pre
            style={{
              margin: 0,
              padding: "16px",
              overflow: "auto",
              maxHeight: "calc(80vh - 50px)",
              fontSize: 12,
              fontFamily: "monospace",
              background: "#1e1e1e",
              color: "#d4d4d4",
              whiteSpace: "pre-wrap",
              wordBreak: "break-all",
            }}
          >
            {dialog === "html" ? html : JSON.stringify(doc, null, 2)}
          </pre>
        </dialog>

      </div>
    </ProductsContext.Provider>
  );
}
