import { useEffect, useMemo, useState } from "react";
import "./App.css";

const STORAGE_KEYS = {
  products: "bolbahi_products",
  customers: "bolbahi_customers",
  activity: "bolbahi_activity",
};

const LANGUAGES = [
  { label: "English", value: "en-IN", short: "EN" },
  { label: "हिन्दी", value: "hi-IN", short: "हि" },
  { label: "ਪੰਜਾਬੀ", value: "pa-IN", short: "ਪੰ" },
];

function loadFromStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function makeId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function money(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

function parseTransaction(text) {
  const raw = text.trim();
  const normalized = raw.toLowerCase().replace(/[₹,]/g, "");
  const amountMatch = normalized.match(/\d+(?:\.\d+)?/);

  if (!raw) return { error: "Enter or speak a transaction first." };
  if (!amountMatch) return { error: "I couldn't find an amount. Please include a number." };

  const amount = Number(amountMatch[0]);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: "Please enter an amount greater than zero." };
  }

  // Payment is checked before udhaar and sale.
  if (/\b(paid|payment|received| जमा|भुगतान|ਦਿੱਤੇ|ਦੇ ਦਿੱਤੇ)\b/.test(normalized)) {
    const customerMatch =
      raw.match(/^(.+?)\s+(?:paid|pay|sent)\b/i) ||
      raw.match(/(?:from|by)\s+([a-zA-Z][a-zA-Z'-]*)/i);

    const customer = customerMatch?.[1]?.trim();
    if (!customer) return { error: "Please include the customer's name, e.g. “Ramesh paid 100 rupees”." };

    return { type: "payment", amount, customer };
  }

  if (/\b(udhaar|credit|borrow|account|उधार|खाते|ਉਧਾਰ|ਖਾਤੇ)\b/.test(normalized)) {
    const customerMatch =
      raw.match(/\b(?:to|for)\s+([a-zA-Z][a-zA-Z'-]*)/i) ||
      raw.match(/([a-zA-Z][a-zA-Z'-]*)\s+(?:account|udhaar)/i);

    const customer = customerMatch?.[1]?.trim();
    if (!customer) return { error: "Please include the customer's name, e.g. “Add 200 rupees to Ramesh account”." };

    return { type: "udhaar", amount, customer };
  }

  if (/\b(sale|sold|sales|बिक्री|ਵੇਚਿਆ|ਵਿਕਰੀ)\b/.test(normalized)) {
    return { type: "sale", amount };
  }

  return {
    error: "I couldn't identify this transaction. Say whether it is a sale, udhaar, or payment.",
  };
}

function StatCard({ title, value, note, icon }) {
  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span className="stat-icon">{icon}</span>
        <span className="stat-note">{note}</span>
      </div>
      <p className="stat-title">{title}</p>
      <strong className="stat-value">{value}</strong>
    </article>
  );
}

export default function App() {
  const [language, setLanguage] = useState("en-IN");
  const [view, setView] = useState("dashboard");

  // Empty by default for a first-time user. Saved data is preserved.
  const [products, setProducts] = useState(() =>
    loadFromStorage(STORAGE_KEYS.products, [])
  );
  const [customers, setCustomers] = useState(() =>
    loadFromStorage(STORAGE_KEYS.customers, [])
  );
  const [activity, setActivity] = useState(() =>
    loadFromStorage(STORAGE_KEYS.activity, [])
  );

  const [productName, setProductName] = useState("");
  const [productQuantity, setProductQuantity] = useState("0");
  const [productPrice, setProductPrice] = useState("");
  const [command, setCommand] = useState("");
  const [preview, setPreview] = useState(null);
  const [message, setMessage] = useState("");
  const [listening, setListening] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.customers, JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.activity, JSON.stringify(activity));
  }, [activity]);

  const totalStockItems = useMemo(
    () => products.reduce((sum, product) => sum + Number(product.quantity || 0), 0),
    [products]
  );

  const totalUdhaar = useMemo(
    () => customers.reduce((sum, customer) => sum + Number(customer.balance || 0), 0),
    [customers]
  );

  const todaySales = useMemo(() => {
    const today = new Date().toDateString();
    return activity
      .filter(
        (item) =>
          item.type === "sale" &&
          new Date(item.createdAt).toDateString() === today
      )
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }, [activity]);

  function showMessage(text) {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 3000);
  }

  function addProduct(event) {
    event.preventDefault();

    const name = productName.trim();
    const quantity = Number(productQuantity);
    const price = Number(productPrice || 0);

    if (!name) return showMessage("Please enter a product name.");
    if (!Number.isInteger(quantity) || quantity < 0) {
      return showMessage("Quantity must be zero or a positive whole number.");
    }
    if (price < 0) return showMessage("Price cannot be negative.");

    const existing = products.find(
      (product) => product.name.toLowerCase() === name.toLowerCase()
    );

    if (existing) {
      setProducts((current) =>
        current.map((product) =>
          product.id === existing.id
            ? { ...product, quantity: product.quantity + quantity, price }
            : product
        )
      );
      showMessage("Product updated.");
    } else {
      setProducts((current) => [
        ...current,
        { id: makeId(), name, quantity, price },
      ]);
      showMessage("Product added.");
    }

    setProductName("");
    setProductQuantity("0");
    setProductPrice("");
  }

  function changeStock(productId, difference) {
    setProducts((current) =>
      current.map((product) => {
        if (product.id !== productId) return product;
        return {
          ...product,
          quantity: Math.max(0, Number(product.quantity || 0) + difference),
        };
      })
    );
  }

  function deleteProduct(productId) {
    const confirmed = window.confirm("Remove this product from your inventory?");
    if (!confirmed) return;
    setProducts((current) => current.filter((product) => product.id !== productId));
    showMessage("Product removed.");
  }

  function startVoiceInput() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      showMessage("Voice input isn't supported in this browser. Please type instead.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => {
      setListening(false);
      showMessage("Couldn't recognize speech. Please try again or type.");
    };
    recognition.onresult = (event) => {
      setCommand(event.results[0][0].transcript);
    };

    recognition.start();
  }

  function createPreview(event) {
    event.preventDefault();
    const parsed = parseTransaction(command);
    if (parsed.error) {
      setPreview(null);
      return showMessage(parsed.error);
    }
    setPreview(parsed);
  }

  function confirmTransaction() {
    if (!preview) return;

    const entry = {
      id: makeId(),
      type: preview.type,
      amount: preview.amount,
      customer: preview.customer || "",
      createdAt: new Date().toISOString(),
    };

    if (preview.type === "udhaar") {
      setCustomers((current) => {
        const found = current.some(
          (customer) =>
            customer.name.toLowerCase() === preview.customer.toLowerCase()
        );

        if (found) {
          return current.map((customer) =>
            customer.name.toLowerCase() === preview.customer.toLowerCase()
              ? { ...customer, balance: customer.balance + preview.amount }
              : customer
          );
        }

        return [
          ...current,
          { id: makeId(), name: preview.customer, balance: preview.amount },
        ];
      });
    }

    if (preview.type === "payment") {
      const customer = customers.find(
        (item) => item.name.toLowerCase() === preview.customer.toLowerCase()
      );

      if (!customer) {
        return showMessage("This customer has no recorded udhaar yet.");
      }
      if (preview.amount > customer.balance) {
        return showMessage("Payment is greater than the customer's recorded balance.");
      }

      setCustomers((current) =>
        current.map((item) =>
          item.id === customer.id
            ? { ...item, balance: item.balance - preview.amount }
            : item
        )
      );
    }

    setActivity((current) => [entry, ...current]);
    setCommand("");
    setPreview(null);
    showMessage("Transaction saved.");
  }

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "⌂" },
    { id: "inventory", label: "Inventory", icon: "▦" },
    { id: "customers", label: "Customer Khata", icon: "♙" },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">B</div>
          <div>
            <strong>Bol-Bahi</strong>
            <span>Smart shop khata</span>
          </div>
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${view === item.id ? "active" : ""}`}
              onClick={() => setView(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <span className="online-dot" />
          Prototype running locally
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">SHOP MANAGEMENT</p>
            <h1>
              {view === "dashboard"
                ? "Your shop at a glance"
                : view === "inventory"
                ? "Inventory"
                : "Customer Khata"}
            </h1>
          </div>

          <label className="language-picker">
            <span>Language</span>
            <select value={language} onChange={(event) => setLanguage(event.target.value)}>
              {LANGUAGES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </header>

        {message && <div className="toast" role="status">{message}</div>}

        {view === "dashboard" && (
          <>
            <section className="stats-grid">
              <StatCard title="Today's Sales" value={money(todaySales)} note="Today" icon="₹" />
              <StatCard title="Customer Udhaar" value={money(totalUdhaar)} note="Outstanding" icon="↗" />
              <StatCard title="Products" value={products.length} note="In inventory" icon="▦" />
              <StatCard title="Stock Units" value={totalStockItems} note="Total quantity" icon="＋" />
            </section>

            <section className="dashboard-grid">
              <div className="panel voice-panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">QUICK ENTRY</p>
                    <h2>Record with your voice</h2>
                  </div>
                  <span className="voice-badge">Voice + text</span>
                </div>

                <p className="muted">
                  Try “Add 200 rupees to Ramesh account”, “Ramesh paid 100 rupees”,
                  or “I made a sale of 500 rupees”.
                </p>

                <form onSubmit={createPreview}>
                  <div className="command-box">
                    <textarea
                      value={command}
                      onChange={(event) => setCommand(event.target.value)}
                      placeholder="Type a transaction or use the microphone…"
                      rows={3}
                    />
                    <button
                      type="button"
                      className={`mic-button ${listening ? "listening" : ""}`}
                      onClick={startVoiceInput}
                      aria-label="Start voice input"
                      title="Start voice input"
                    >
                      {listening ? "●" : "🎙"}
                    </button>
                  </div>
                  <button className="primary-button" type="submit">
                    Review transaction
                  </button>
                </form>

                {preview && (
                  <div className="preview-card">
                    <div>
                      <span className="preview-label">TRANSACTION PREVIEW</span>
                      <h3>
                        {preview.type === "udhaar"
                          ? `Add udhaar for ${preview.customer}`
                          : preview.type === "payment"
                          ? `Payment from ${preview.customer}`
                          : "Record sale"}
                      </h3>
                      <strong>{money(preview.amount)}</strong>
                    </div>
                    <div className="preview-actions">
                      <button className="secondary-button" onClick={() => setPreview(null)}>
                        Cancel
                      </button>
                      <button className="primary-button" onClick={confirmTransaction}>
                        Confirm
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">RECENT ACTIVITY</p>
                    <h2>Latest transactions</h2>
                  </div>
                </div>
                <ActivityList activity={activity.slice(0, 5)} />
              </div>
            </section>
          </>
        )}

        {view === "inventory" && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">STOCK MANAGEMENT</p>
                <h2>Your products</h2>
              </div>
              <span className="count-pill">{products.length} products</span>
            </div>

            <form className="product-form" onSubmit={addProduct}>
              <label>
                Product name
                <input
                  value={productName}
                  onChange={(event) => setProductName(event.target.value)}
                  placeholder="e.g. Biscuits"
                />
              </label>
              <label>
                Starting quantity
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={productQuantity}
                  onChange={(event) => setProductQuantity(event.target.value)}
                />
              </label>
              <label>
                Unit price (₹)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={productPrice}
                  onChange={(event) => setProductPrice(event.target.value)}
                  placeholder="Optional"
                />
              </label>
              <button className="primary-button" type="submit">Add product</button>
            </form>

            {products.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">▦</div>
                <h3>Your stock is empty</h3>
                <p>Add your first product above to start tracking inventory.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Unit price</th>
                      <th>Quantity</th>
                      <th>Stock controls</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product.id}>
                        <td className="product-cell">
                          <span className="product-avatar">
                            {product.name.slice(0, 1).toUpperCase()}
                          </span>
                          <strong>{product.name}</strong>
                        </td>
                        <td>{money(product.price)}</td>
                        <td>
                          <span className={`quantity-pill ${product.quantity === 0 ? "out-of-stock" : ""}`}>
                            {product.quantity}
                          </span>
                        </td>
                        <td>
                          <div className="quantity-controls">
                            <button
                              type="button"
                              className="quantity-button"
                              onClick={() => changeStock(product.id, -1)}
                              disabled={product.quantity <= 0}
                              aria-label={`Remove one ${product.name}`}
                              title="Subtract one"
                            >
                              −
                            </button>
                            <button
                              type="button"
                              className="quantity-button add"
                              onClick={() => changeStock(product.id, 1)}
                              aria-label={`Add one ${product.name}`}
                              title="Add one"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="delete-button"
                            onClick={() => deleteProduct(product.id)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {view === "customers" && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">CUSTOMER BALANCES</p>
                <h2>Khata accounts</h2>
              </div>
              <span className="count-pill">{customers.length} customers</span>
            </div>

            {customers.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">♙</div>
                <h3>No customer balances yet</h3>
                <p>Record a customer udhaar from the dashboard to create an account.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr><th>Customer</th><th>Outstanding udhaar</th></tr>
                  </thead>
                  <tbody>
                    {customers.map((customer) => (
                      <tr key={customer.id}>
                        <td className="product-cell">
                          <span className="product-avatar">
                            {customer.name.slice(0, 1).toUpperCase()}
                          </span>
                          <strong>{customer.name}</strong>
                        </td>
                        <td><strong>{money(customer.balance)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

function ActivityList({ activity }) {
  if (!activity.length) {
    return (
      <div className="empty-activity">
        <p>No transactions yet.</p>
        <span>Your confirmed entries will appear here.</span>
      </div>
    );
  }

  return (
    <div className="activity-list">
      {activity.map((item) => (
        <div className="activity-row" key={item.id}>
          <span className={`activity-icon ${item.type}`}>
            {item.type === "sale" ? "₹" : item.type === "payment" ? "↓" : "↗"}
          </span>
          <div className="activity-details">
            <strong>
              {item.type === "sale"
                ? "Sale recorded"
                : item.type === "payment"
                ? `Payment from ${item.customer}`
                : `Udhaar for ${item.customer}`}
            </strong>
            <span>{new Date(item.createdAt).toLocaleString()}</span>
          </div>
          <strong className="activity-amount">{money(item.amount)}</strong>
        </div>
      ))}
    </div>
  );
}