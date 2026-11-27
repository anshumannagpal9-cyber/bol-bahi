import { useEffect, useState } from "react";
import "./App.css";

const LANGUAGES = {
  en: { label: "English", speech: "en-IN" },
  hi: { label: "हिन्दी", speech: "hi-IN" },
  pa: { label: "ਪੰਜਾਬੀ", speech: "pa-IN" },
};

const TEXT = {
  en: {
    subtitle: "Your shop, managed by voice",
    speak: "Tap to speak",
    listening: "Listening…",
    voiceHint: 'Try: “Add 200 rupees to Ramesh account” or “Ramesh paid 100 rupees”',
    commandPlaceholder: "Speak or type a shop transaction…",
    review: "Review transaction",
    dashboard: "Overview",
    inventory: "Inventory",
    customers: "Customer khata",
    activity: "Recent activity",
    sales: "Sales recorded",
    credit: "Udhaar outstanding",
    received: "Payments received",
    products: "Products in stock",
    addProduct: "Add product",
    productName: "Product name",
    quantity: "Quantity",
    price: "Price per unit (₹)",
    stock: "Stock",
    customer: "Customer",
    amount: "Amount",
    type: "Transaction",
    confirm: "Confirm and save",
    cancel: "Cancel",
    sale: "Sale",
    udhaar: "Udhaar",
    payment: "Payment received",
    stockIn: "Stock added",
    lowStock: "Low stock",
    noActivity: "No transactions yet.",
    emptyInventory: "No products yet. Add your shop's first product.",
    name: "Name",
    balance: "Balance",
    language: "App language",
    saved: "Transaction saved",
    unsupported: "Voice recognition is not supported here. Try Chrome or type your transaction.",
    micError: "Microphone access failed. Check browser permissions and try again.",
    missingAmount: "I couldn't find an amount. Please speak or type it clearly.",
    missingCustomer: "I understood the transaction type, but couldn't identify the customer. Please include their name.",
    unclear: "I couldn't tell if this is a sale, udhaar, or payment. Please say one clearly.",
    missingProduct: "Please enter a product name, quantity, and price.",
    productAdded: "Product added",
    unknownProduct: "That product isn't in your inventory yet. Add it first.",
    balanceWarning: "This payment is more than the customer's recorded udhaar. Please check it.",
  },
  hi: {
    subtitle: "आवाज़ से अपनी दुकान संभालें",
    speak: "बोलने के लिए दबाएँ",
    listening: "सुन रहा है…",
    voiceHint: 'कहें: “रमेश के खाते में 200 रुपये उधार जोड़ो” या “रमेश ने 100 रुपये दिए”',
    commandPlaceholder: "बोलें या लेन-देन लिखें…",
    review: "लेन-देन देखें",
    dashboard: "सारांश",
    inventory: "स्टॉक",
    customers: "ग्राहक खाता",
    activity: "हाल की गतिविधि",
    sales: "कुल बिक्री",
    credit: "बाकी उधार",
    received: "प्राप्त भुगतान",
    products: "स्टॉक में उत्पाद",
    addProduct: "उत्पाद जोड़ें",
    productName: "उत्पाद का नाम",
    quantity: "मात्रा",
    price: "प्रति यूनिट कीमत (₹)",
    stock: "स्टॉक",
    customer: "ग्राहक",
    amount: "राशि",
    type: "लेन-देन",
    confirm: "पुष्टि करें और सेव करें",
    cancel: "रद्द करें",
    sale: "बिक्री",
    udhaar: "उधार",
    payment: "भुगतान मिला",
    stockIn: "स्टॉक जोड़ा",
    lowStock: "कम स्टॉक",
    noActivity: "अभी कोई लेन-देन नहीं है।",
    emptyInventory: "अभी उत्पाद नहीं हैं। पहला उत्पाद जोड़ें।",
    name: "नाम",
    balance: "बाकी राशि",
    language: "ऐप की भाषा",
    saved: "लेन-देन सेव हुआ",
    unsupported: "यहाँ वॉइस रिकग्निशन उपलब्ध नहीं है। Chrome इस्तेमाल करें या लिखें।",
    micError: "माइक्रोफ़ोन नहीं चल पाया। ब्राउज़र की अनुमति जाँचें।",
    missingAmount: "राशि समझ नहीं आई। कृपया साफ़ बोलें या लिखें।",
    missingCustomer: "लेन-देन समझ आया, लेकिन ग्राहक का नाम नहीं मिला। नाम शामिल करें।",
    unclear: "यह बिक्री, उधार या भुगतान है—समझ नहीं आया। कृपया साफ़ बताएं।",
    missingProduct: "उत्पाद का नाम, मात्रा और कीमत दर्ज करें।",
    productAdded: "उत्पाद जोड़ा गया",
    unknownProduct: "यह उत्पाद स्टॉक में नहीं है। पहले इसे जोड़ें।",
    balanceWarning: "यह भुगतान ग्राहक के दर्ज उधार से अधिक है। कृपया जाँचें।",
  },
  pa: {
    subtitle: "ਆਪਣੀ ਦੁਕਾਨ ਆਵਾਜ਼ ਨਾਲ ਚਲਾਓ",
    speak: "ਬੋਲਣ ਲਈ ਦਬਾਓ",
    listening: "ਸੁਣ ਰਿਹਾ ਹੈ…",
    voiceHint: 'ਕਹੋ: “ਰਮੇਸ਼ ਦੇ ਖਾਤੇ ਵਿੱਚ 200 ਰੁਪਏ ਉਧਾਰ ਜੋੜੋ” ਜਾਂ “ਰਮੇਸ਼ ਨੇ 100 ਰੁਪਏ ਦਿੱਤੇ”',
    commandPlaceholder: "ਬੋਲੋ ਜਾਂ ਲੈਣ-ਦੇਣ ਲਿਖੋ…",
    review: "ਲੈਣ-ਦੇਣ ਵੇਖੋ",
    dashboard: "ਸੰਖੇਪ",
    inventory: "ਸਟਾਕ",
    customers: "ਗਾਹਕ ਖਾਤਾ",
    activity: "ਹਾਲੀਆ ਗਤੀਵਿਧੀ",
    sales: "ਕੁੱਲ ਵਿਕਰੀ",
    credit: "ਬਾਕੀ ਉਧਾਰ",
    received: "ਮਿਲੀ ਰਕਮ",
    products: "ਸਟਾਕ ਵਿੱਚ ਉਤਪਾਦ",
    addProduct: "ਉਤਪਾਦ ਜੋੜੋ",
    productName: "ਉਤਪਾਦ ਦਾ ਨਾਮ",
    quantity: "ਮਾਤਰਾ",
    price: "ਪ੍ਰਤੀ ਯੂਨਿਟ ਕੀਮਤ (₹)",
    stock: "ਸਟਾਕ",
    customer: "ਗਾਹਕ",
    amount: "ਰਕਮ",
    type: "ਲੈਣ-ਦੇਣ",
    confirm: "ਪੁਸ਼ਟੀ ਕਰਕੇ ਸੇਵ ਕਰੋ",
    cancel: "ਰੱਦ ਕਰੋ",
    sale: "ਵਿਕਰੀ",
    udhaar: "ਉਧਾਰ",
    payment: "ਭੁਗਤਾਨ ਮਿਲਿਆ",
    stockIn: "ਸਟਾਕ ਜੋੜਿਆ",
    lowStock: "ਘੱਟ ਸਟਾਕ",
    noActivity: "ਹਾਲੇ ਕੋਈ ਲੈਣ-ਦੇਣ ਨਹੀਂ।",
    emptyInventory: "ਹਾਲੇ ਉਤਪਾਦ ਨਹੀਂ ਹਨ। ਪਹਿਲਾ ਉਤਪਾਦ ਜੋੜੋ।",
    name: "ਨਾਮ",
    balance: "ਬਾਕੀ ਰਕਮ",
    language: "ਐਪ ਦੀ ਭਾਸ਼ਾ",
    saved: "ਲੈਣ-ਦੇਣ ਸੇਵ ਹੋਇਆ",
    unsupported: "ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਵੌਇਸ ਉਪਲਬਧ ਨਹੀਂ। Chrome ਵਰਤੋ ਜਾਂ ਲਿਖੋ।",
    micError: "ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਨਹੀਂ ਚੱਲਿਆ। ਬ੍ਰਾਊਜ਼ਰ ਦੀ ਇਜਾਜ਼ਤ ਚੈੱਕ ਕਰੋ।",
    missingAmount: "ਰਕਮ ਸਮਝ ਨਹੀਂ ਆਈ। ਕਿਰਪਾ ਕਰਕੇ ਸਾਫ਼ ਬੋਲੋ ਜਾਂ ਲਿਖੋ।",
    missingCustomer: "ਲੈਣ-ਦੇਣ ਸਮਝ ਆਇਆ, ਪਰ ਗਾਹਕ ਦਾ ਨਾਮ ਨਹੀਂ ਮਿਲਿਆ। ਨਾਮ ਦੱਸੋ।",
    unclear: "ਇਹ ਵਿਕਰੀ, ਉਧਾਰ ਜਾਂ ਭੁਗਤਾਨ ਹੈ—ਸਮਝ ਨਹੀਂ ਆਇਆ। ਕਿਰਪਾ ਕਰਕੇ ਸਾਫ਼ ਦੱਸੋ।",
    missingProduct: "ਉਤਪਾਦ ਦਾ ਨਾਮ, ਮਾਤਰਾ ਅਤੇ ਕੀਮਤ ਭਰੋ।",
    productAdded: "ਉਤਪਾਦ ਜੋੜਿਆ ਗਿਆ",
    unknownProduct: "ਇਹ ਉਤਪਾਦ ਸਟਾਕ ਵਿੱਚ ਨਹੀਂ। ਪਹਿਲਾਂ ਜੋੜੋ।",
    balanceWarning: "ਇਹ ਭੁਗਤਾਨ ਦਰਜ ਉਧਾਰ ਤੋਂ ਵੱਧ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਜਾਂਚੋ।",
  },
};

const initialProducts = [
  { id: 1, name: "Rice", quantity: 20, unit: "kg", price: 60 },
  { id: 2, name: "Wheat flour", quantity: 15, unit: "kg", price: 35 },
  { id: 3, name: "Soap", quantity: 8, unit: "pcs", price: 30 },
];

function readSaved(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function normalizeText(value) {
  return value
    .toLowerCase()
    .replace(/[₹,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseTransaction(raw, products) {
  const text = normalizeText(raw);

  // Supports digits and common Hindi/Punjabi number words for basic amounts.
  const amountMatch = text.match(/\d+(?:\.\d{1,2})?/);
  const amount = amountMatch ? Number(amountMatch[0]) : 0;

  if (!amount || !Number.isFinite(amount)) {
    return { error: "missingAmount" };
  }

  const paymentWords =
    /\b(paid|pay|payment|received|repaid|returned)\b|ने पैसे दिए|पैसे दिए|भुगतान|जमा किया|ਪੈਸੇ ਦਿੱਤੇ|ਭੁਗਤਾਨ|ਜਮ੍ਹਾਂ ਕਰਵਾਏ/i;

  const udhaarWords =
    /\b(udhaar|udhar|credit|khata|account|on account)\b|उधार|खाते में|खाता|उਧारी|ਉਧਾਰ|ਖਾਤੇ ਵਿੱਚ|ਖਾਤਾ/i;

  const saleWords =
    /\b(sale|sold|sell|selling)\b|बिक्री|बेचा|ਵੇਚਿਆ|ਵਿਕਰੀ/i;

  const stockWords =
    /\b(stock|inventory)\b|स्टॉक|भंडार|ਸਟਾਕ/i;

  let type = "";

  // Payment first: "Ramesh paid 200" must never become a sale.
  if (paymentWords.test(raw)) {
    type = "payment";
  } else if (udhaarWords.test(raw)) {
    type = "udhaar";
  } else if (stockWords.test(raw)) {
    type = "stock";
  } else if (saleWords.test(raw)) {
    type = "sale";
  } else {
    return { error: "unclear" };
  }

  // Extract a customer name from "to Ramesh", "for Ramesh",
  // "from Ramesh", or "Ramesh paid 200".
  let customer = "";

  const customerPatterns = [
    /\b(?:to|for|from)\s+([a-zA-Z][a-zA-Z'-]*)/i,
    /^([a-zA-Z][a-zA-Z'-]*)\s+(?:paid|pay|has paid|have paid|gave|sent)\b/i,
    /([^\s]+)\s+(?:के खाते में|के खाते|ने पैसे दिए|ने .*दिए)/,
    /([^\s]+)\s+(?:ਦੇ ਖਾਤੇ ਵਿੱਚ|ਨੇ ਪੈਸੇ ਦਿੱਤੇ)/,
  ];

  for (const pattern of customerPatterns) {
    const match = raw.match(pattern);
    if (match) {
      customer = match[1].trim();
      break;
    }
  }

  // For "Ramesh account" / "Ramesh udhaar", capture the name before the keyword.
  if (!customer && type === "udhaar") {
    const accountMatch = raw.match(
      /([a-zA-Z][a-zA-Z'-]*)\s+(?:account|udhaar|udhar|khata)\b/i
    );
    if (accountMatch) customer = accountMatch[1].trim();
  }

  if ((type === "udhaar" || type === "payment") && !customer) {
    return { error: "missingCustomer" };
  }

  if (type === "stock") {
    const product = products.find((item) =>
      text.includes(item.name.toLowerCase())
    );

    if (!product) {
      return { error: "unknownProduct" };
    }

    return {
      type: "stock",
      amount,
      quantity: amount,
      product: product.name,
      customer: "",
      description: `Stock added: ${product.name}`,
    };
  }

  const description =
    type === "sale"
      ? `Sale${customer ? ` — ${customer}` : ""}`
      : type === "udhaar"
        ? `Udhaar added for ${customer}`
        : `Payment received from ${customer}`;

  return { type, amount, customer, product: "", quantity: 0, description };
}

function App() {
  const [language, setLanguage] = useState(() =>
    readSaved("bolbahi-language", "en")
  );
  const [products, setProducts] = useState(() =>
    readSaved("bolbahi-products", initialProducts)
  );
  const [activity, setActivity] = useState(() =>
    readSaved("bolbahi-activity", [])
  );

  const [command, setCommand] = useState("");
  const [preview, setPreview] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [notice, setNotice] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  const [productName, setProductName] = useState("");
  const [productQuantity, setProductQuantity] = useState("");
  const [productPrice, setProductPrice] = useState("");

  const t = TEXT[language] || TEXT.en;

  useEffect(() => {
    localStorage.setItem("bolbahi-language", JSON.stringify(language));
  }, [language]);

  useEffect(() => {
    localStorage.setItem("bolbahi-products", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem("bolbahi-activity", JSON.stringify(activity));
  }, [activity]);

  const totalSales = activity
    .filter((item) => item.type === "sale")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalUdhaar = activity.reduce((sum, item) => {
    if (item.type === "udhaar") return sum + item.amount;
    if (item.type === "payment") return sum - item.amount;
    return sum;
  }, 0);

  const totalPayments = activity
    .filter((item) => item.type === "payment")
    .reduce((sum, item) => sum + item.amount, 0);

  function money(amount) {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
  }

  function startListening() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setNotice(t.unsupported);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = LANGUAGES[language].speech;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setNotice("");
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setCommand(transcript);
    };

    recognition.onerror = () => {
      setIsListening(false);
      setNotice(t.micError);
    };

    recognition.onend = () => setIsListening(false);

    try {
      recognition.start();
    } catch {
      setIsListening(false);
      setNotice(t.micError);
    }
  }

  function processCommand() {
    const result = parseTransaction(command, products);

    if (result.error) {
      setNotice(t[result.error] || t.unclear);
      setPreview(null);
      return;
    }

    setPreview(result);
    setNotice("");
  }

  function getCustomerBalance(customerName) {
    const normalizedName = customerName.trim().toLowerCase();

    return activity.reduce((balance, item) => {
      if ((item.customer || "").trim().toLowerCase() !== normalizedName) {
        return balance;
      }

      if (item.type === "udhaar") return balance + item.amount;
      if (item.type === "payment") return balance - item.amount;
      return balance;
    }, 0);
  }

  function confirmTransaction() {
    if (!preview) return;

    if (preview.type === "stock") {
      const matchedProduct = products.find(
        (item) => item.name.toLowerCase() === preview.product.toLowerCase()
      );

      if (!matchedProduct) {
        setNotice(t.unknownProduct);
        return;
      }

      setProducts((current) =>
        current.map((item) =>
          item.id === matchedProduct.id
            ? { ...item, quantity: item.quantity + preview.quantity }
            : item
        )
      );
    } else {
      if (preview.type === "payment") {
        const currentBalance = getCustomerBalance(preview.customer);

        if (preview.amount > currentBalance) {
          setNotice(t.balanceWarning);
          return;
        }
      }

      setActivity((current) => [
        {
          id: Date.now(),
          type: preview.type,
          text: preview.description,
          amount: preview.amount,
          customer: preview.customer || "",
        },
        ...current,
      ]);
    }

    setNotice(t.saved);
    setCommand("");
    setPreview(null);
  }

  function addProduct(event) {
    event.preventDefault();

    const name = productName.trim();
    const quantity = Number(productQuantity);
    const price = Number(productPrice);

    if (
      !name ||
      productQuantity === "" ||
      productPrice === "" ||
      !Number.isFinite(quantity) ||
      quantity < 0 ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setNotice(t.missingProduct);
      return;
    }

    const existing = products.find(
      (item) => item.name.toLowerCase() === name.toLowerCase()
    );

    if (existing) {
      setProducts((current) =>
        current.map((item) =>
          item.id === existing.id
            ? { ...item, quantity: item.quantity + quantity, price }
            : item
        )
      );
    } else {
      setProducts((current) => [
        ...current,
        { id: Date.now(), name, quantity, unit: "pcs", price },
      ]);
    }

    setProductName("");
    setProductQuantity("");
    setProductPrice("");
    setNotice(t.productAdded);
  }

  const customerBalances = activity.reduce((balances, item) => {
    if (!item.customer) return balances;

    const name = item.customer;
    if (!balances[name]) balances[name] = 0;

    if (item.type === "udhaar") balances[name] += item.amount;
    if (item.type === "payment") balances[name] -= item.amount;

    return balances;
  }, {});

  const navItems = [
    { id: "overview", label: t.dashboard, icon: "▦" },
    { id: "inventory", label: t.inventory, icon: "▤" },
    { id: "customers", label: t.customers, icon: "♙" },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">B</div>
          <div>
            <h1>Bol-Bahi</h1>
            <p>Smart shop khata</p>
          </div>
        </div>

        <nav className="side-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={activeTab === item.id ? "nav-item active" : "nav-item"}
              onClick={() => setActiveTab(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <span className="online-dot" />
          Your shop is ready
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">SHOP MANAGEMENT</p>
            <h2>
              {activeTab === "overview"
                ? t.dashboard
                : activeTab === "inventory"
                  ? t.inventory
                  : t.customers}
            </h2>
          </div>

          <label className="language-select">
            <span>{t.language}</span>
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
            >
              {Object.entries(LANGUAGES).map(([key, item]) => (
                <option key={key} value={key}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </header>

        {activeTab === "overview" && (
          <>
            <section className="welcome-row">
              <div>
                <h3>Good to see you!</h3>
                <p>Speak naturally. Review every entry before it is saved.</p>
              </div>
              <span className="date-chip">
                {new Date().toLocaleDateString("en-IN")}
              </span>
            </section>

            <section className="stats-grid">
              <StatCard label={t.sales} value={money(totalSales)} icon="₹" tone="green" />
              <StatCard label={t.credit} value={money(Math.max(0, totalUdhaar))} icon="↗" tone="amber" />
              <StatCard label={t.received} value={money(totalPayments)} icon="↓" tone="blue" />
              <StatCard label={t.products} value={products.length} icon="▤" tone="purple" />
            </section>

            <section className="voice-panel">
              <div className="voice-panel-heading">
                <div>
                  <span className="section-kicker">VOICE ASSISTANT</span>
                  <h3>What happened in your shop?</h3>
                  <p>{t.voiceHint}</p>
                </div>
                <div className={isListening ? "voice-orb listening" : "voice-orb"}>🎙</div>
              </div>

              <button
                className={isListening ? "speak-button listening" : "speak-button"}
                onClick={startListening}
                disabled={isListening}
              >
                <span>🎙</span>
                {isListening ? t.listening : t.speak}
              </button>

              <textarea
                value={command}
                onChange={(event) => setCommand(event.target.value)}
                placeholder={t.commandPlaceholder}
                rows={2}
              />

              <div className="voice-footer">
                <span>● {LANGUAGES[language].label}</span>
                <button className="primary-button" onClick={processCommand}>
                  {t.review} <span>→</span>
                </button>
              </div>

              {notice && <p className="notice">{notice}</p>}

              {preview && (
                <div className="transaction-preview">
                  <div className="preview-heading">
                    <div>
                      <span className="section-kicker">PLEASE REVIEW</span>
                      <h4>{preview.description}</h4>
                    </div>
                    <strong>
                      {preview.type === "stock"
                        ? `${preview.quantity} units`
                        : money(preview.amount)}
                    </strong>
                  </div>

                  {preview.customer && <p>{t.customer}: {preview.customer}</p>}
                  {preview.product && <p>{t.name}: {preview.product}</p>}

                  <div className="preview-actions">
                    <button className="primary-button" onClick={confirmTransaction}>
                      {t.confirm}
                    </button>
                    <button
                      className="secondary-button"
                      onClick={() => setPreview(null)}
                    >
                      {t.cancel}
                    </button>
                  </div>
                </div>
              )}
            </section>

            <section className="content-card">
              <div className="card-heading">
                <div>
                  <span className="section-kicker">LATEST ENTRIES</span>
                  <h3>{t.activity}</h3>
                </div>
                <button
                  className="text-button"
                  onClick={() => setActiveTab("customers")}
                >
                  View khata →
                </button>
              </div>
              <ActivityList activity={activity} money={money} t={t} />
            </section>
          </>
        )}

        {activeTab === "inventory" && (
          <section className="content-card">
            <div className="card-heading">
              <div>
                <span className="section-kicker">SHOP STOCK</span>
                <h3>{t.inventory}</h3>
              </div>
              <span className="count-pill">{products.length} items</span>
            </div>

            <form className="add-product-form" onSubmit={addProduct}>
              <input
                value={productName}
                onChange={(event) => setProductName(event.target.value)}
                placeholder={t.productName}
              />
              <input
                type="number"
                min="0"
                value={productQuantity}
                onChange={(event) => setProductQuantity(event.target.value)}
                placeholder={t.quantity}
              />
              <input
                type="number"
                min="0"
                step="0.01"
                value={productPrice}
                onChange={(event) => setProductPrice(event.target.value)}
                placeholder={t.price}
              />
              <button className="primary-button" type="submit">
                {t.addProduct}
              </button>
            </form>

            {products.length === 0 ? (
              <p className="empty-state">{t.emptyInventory}</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{t.name}</th>
                      <th>{t.stock}</th>
                      <th>{t.price}</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product.id}>
                        <td>{product.name}</td>
                        <td>{product.quantity} {product.unit}</td>
                        <td>{money(product.price)}</td>
                        <td>
                          <span className={product.quantity <= 5 ? "stock-status low" : "stock-status"}>
                            {product.quantity <= 5 ? t.lowStock : "In stock"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {activeTab === "customers" && (
          <section className="content-card">
            <div className="card-heading">
              <div>
                <span className="section-kicker">CUSTOMER ACCOUNTS</span>
                <h3>{t.customers}</h3>
              </div>
            </div>

            {Object.keys(customerBalances).length === 0 ? (
              <p className="empty-state">
                Customer balances will appear here after you record udhaar or payments.
              </p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{t.customer}</th>
                      <th>{t.balance}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(customerBalances).map(([customer, balance]) => (
                      <tr key={customer}>
                        <td>{customer}</td>
                        <td>{money(Math.max(0, balance))}</td>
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

function StatCard({ label, value, icon, tone }) {
  return (
    <article className="stat-card">
      <span className={`stat-icon ${tone}`}>{icon}</span>
      <p>{label}</p>
      <strong>{value}</strong>
    </article>
  );
}

function ActivityList({ activity, money, t }) {
  if (activity.length === 0) {
    return <p className="empty-state">{t.noActivity}</p>;
  }

  return (
    <div className="activity-list">
      {activity.slice(0, 8).map((item) => (
        <div className="activity-row" key={item.id}>
          <div className={`activity-icon ${item.type}`}>
            {item.type === "sale"
              ? "↗"
              : item.type === "udhaar"
                ? "◷"
                : item.type === "payment"
                  ? "↓"
                  : "▤"}
          </div>
          <div className="activity-description">
            <strong>{item.text}</strong>
            <span>
              {item.type === "udhaar"
                ? t.udhaar
                : item.type === "payment"
                  ? t.payment
                  : item.type === "stock"
                    ? t.stockIn
                    : t.sale}
            </span>
          </div>
          <strong className="activity-amount">{money(item.amount)}</strong>
        </div>
      ))}
    </div>
  );
}

export default App;