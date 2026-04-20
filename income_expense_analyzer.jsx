import { useState, useRef } from "react";

const CATEGORIES = [
  "Housing", "Transport", "Groceries", "Utilities", "Subscriptions",
  "Dining Out", "Health", "Entertainment", "Clothing", "Savings", "Other"
];

const PALETTE = {
  bg: "#0f0f13",
  card: "#16161d",
  border: "#2a2a38",
  accent: "#e8c97e",
  accentSoft: "#e8c97e22",
  green: "#6fcf97",
  red: "#eb5757",
  text: "#f0ede8",
  muted: "#888899",
};

function formatCurrency(val) {
  if (!val && val !== 0) return "";
  return "$" + Number(val).toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function AnimatedBar({ pct, color, delay = 0 }) {
  return (
    <div style={{ background: "#2a2a38", borderRadius: 4, height: 8, overflow: "hidden", flex: 1 }}>
      <div
        style={{
          height: "100%",
          width: `${Math.min(pct, 100)}%`,
          background: color,
          borderRadius: 4,
          transition: `width 0.8s cubic-bezier(0.23,1,0.32,1) ${delay}ms`,
        }}
      />
    </div>
  );
}

export default function App() {
  const [income, setIncome] = useState("");
  const [expenses, setExpenses] = useState([{ category: "Housing", amount: "" }]);
  const [analyzed, setAnalyzed] = useState(false);
  const [aiInsight, setAiInsight] = useState("");
  const [loadingInsight, setLoadingInsight] = useState(false);
  const resultsRef = useRef(null);

  const totalExpenses = expenses.reduce((s, e) => s + (parseFloat(e.amount) || 0), 0);
  const incomeNum = parseFloat(income) || 0;
  const remaining = incomeNum - totalExpenses;
  const savingsRate = incomeNum > 0 ? (remaining / incomeNum) * 100 : 0;

  function addExpense() {
    setExpenses([...expenses, { category: "Other", amount: "" }]);
  }

  function removeExpense(i) {
    setExpenses(expenses.filter((_, idx) => idx !== i));
  }

  function updateExpense(i, field, val) {
    setExpenses(expenses.map((e, idx) => idx === i ? { ...e, [field]: val } : e));
  }

  async function analyze() {
    setAnalyzed(true);
    setLoadingInsight(true);
    setAiInsight("");
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth" }), 100);

    const expenseSummary = expenses
      .filter(e => parseFloat(e.amount) > 0)
      .map(e => `${e.category}: $${parseFloat(e.amount).toFixed(2)}`)
      .join(", ");

    const prompt = `You are a friendly personal finance advisor. Keep it conversational, no jargon.

Monthly take-home income: $${incomeNum.toFixed(2)}
Monthly expenses: ${expenseSummary}
Total expenses: $${totalExpenses.toFixed(2)}
Remaining: $${remaining.toFixed(2)}
Savings rate: ${savingsRate.toFixed(1)}%

In 3-4 short sentences, give a warm, honest assessment of this budget. Highlight one strength and one area to watch. Be direct but encouraging.`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }]
        })
      });
      const data = await res.json();
      setAiInsight(data.content?.[0]?.text || "Unable to generate insight.");
    } catch {
      setAiInsight("Couldn't load insight right now — but your numbers are above!");
    }
    setLoadingInsight(false);
  }

  const filteredExpenses = expenses.filter(e => parseFloat(e.amount) > 0);
  const maxExpense = Math.max(...filteredExpenses.map(e => parseFloat(e.amount) || 0), 1);

  return (
    <div style={{
      minHeight: "100vh",
      background: PALETTE.bg,
      color: PALETTE.text,
      fontFamily: "'DM Sans', sans-serif",
      padding: "0 0 60px 0",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{
        borderBottom: `1px solid ${PALETTE.border}`,
        padding: "32px 32px 28px",
        background: "linear-gradient(180deg, #13131a 0%, #0f0f13 100%)",
      }}>
        <div style={{ maxWidth: 680, margin: "0 auto" }}>
          <div style={{ fontSize: 11, letterSpacing: 3, color: PALETTE.accent, fontWeight: 600, marginBottom: 8, textTransform: "uppercase" }}>
            Personal Finance
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 700, margin: 0, lineHeight: 1.2 }}>
            Income vs. Expenses
          </h1>
          <p style={{ color: PALETTE.muted, margin: "8px 0 0", fontSize: 15, fontWeight: 300 }}>
            Enter your numbers below to see exactly where you stand.
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "32px 24px 0" }}>

        {/* Income Input */}
        <div style={{ marginBottom: 28 }}>
          <label style={{ display: "block", fontSize: 12, letterSpacing: 2, color: PALETTE.accent, fontWeight: 600, textTransform: "uppercase", marginBottom: 10 }}>
            Monthly Take-Home Pay
          </label>
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: PALETTE.muted, fontSize: 18, fontWeight: 500 }}>$</span>
            <input
              type="number"
              placeholder="e.g. 5000"
              value={income}
              onChange={e => setIncome(e.target.value)}
              style={{
                width: "100%",
                background: PALETTE.card,
                border: `1.5px solid ${PALETTE.border}`,
                borderRadius: 10,
                padding: "14px 16px 14px 36px",
                color: PALETTE.text,
                fontSize: 22,
                fontFamily: "'DM Sans', sans-serif",
                fontWeight: 500,
                outline: "none",
                boxSizing: "border-box",
                transition: "border-color 0.2s",
              }}
              onFocus={e => e.target.style.borderColor = PALETTE.accent}
              onBlur={e => e.target.style.borderColor = PALETTE.border}
            />
          </div>
          <p style={{ color: PALETTE.muted, fontSize: 13, margin: "6px 0 0", fontWeight: 300 }}>
            After tax — the amount that hits your bank account.
          </p>
        </div>

        {/* Expenses */}
        <div style={{ marginBottom: 8 }}>
          <label style={{ display: "block", fontSize: 12, letterSpacing: 2, color: PALETTE.accent, fontWeight: 600, textTransform: "uppercase", marginBottom: 12 }}>
            Monthly Expenses
          </label>

          {expenses.map((exp, i) => (
            <div key={i} style={{
              display: "flex",
              gap: 10,
              marginBottom: 10,
              alignItems: "center",
            }}>
              <select
                value={exp.category}
                onChange={e => updateExpense(i, "category", e.target.value)}
                style={{
                  background: PALETTE.card,
                  border: `1.5px solid ${PALETTE.border}`,
                  borderRadius: 8,
                  padding: "12px 10px",
                  color: PALETTE.text,
                  fontSize: 14,
                  fontFamily: "'DM Sans', sans-serif",
                  flex: "0 0 140px",
                  outline: "none",
                  cursor: "pointer",
                }}
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>

              <div style={{ position: "relative", flex: 1 }}>
                <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: PALETTE.muted, fontSize: 15 }}>$</span>
                <input
                  type="number"
                  placeholder="0.00"
                  value={exp.amount}
                  onChange={e => updateExpense(i, "amount", e.target.value)}
                  style={{
                    width: "100%",
                    background: PALETTE.card,
                    border: `1.5px solid ${PALETTE.border}`,
                    borderRadius: 8,
                    padding: "12px 12px 12px 28px",
                    color: PALETTE.text,
                    fontSize: 16,
                    fontFamily: "'DM Sans', sans-serif",
                    fontWeight: 500,
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {expenses.length > 1 && (
                <button
                  onClick={() => removeExpense(i)}
                  style={{
                    background: "none",
                    border: "none",
                    color: PALETTE.muted,
                    cursor: "pointer",
                    fontSize: 18,
                    padding: "4px 6px",
                    borderRadius: 6,
                    lineHeight: 1,
                    transition: "color 0.2s",
                  }}
                  onMouseEnter={e => e.target.style.color = PALETTE.red}
                  onMouseLeave={e => e.target.style.color = PALETTE.muted}
                >✕</button>
              )}
            </div>
          ))}

          <button
            onClick={addExpense}
            style={{
              background: "none",
              border: `1.5px dashed ${PALETTE.border}`,
              borderRadius: 8,
              color: PALETTE.muted,
              cursor: "pointer",
              padding: "10px 20px",
              fontSize: 13,
              fontFamily: "'DM Sans', sans-serif",
              width: "100%",
              marginTop: 4,
              transition: "all 0.2s",
            }}
            onMouseEnter={e => { e.target.style.borderColor = PALETTE.accent; e.target.style.color = PALETTE.accent; }}
            onMouseLeave={e => { e.target.style.borderColor = PALETTE.border; e.target.style.color = PALETTE.muted; }}
          >
            + Add another expense
          </button>
        </div>

        {/* Analyze Button */}
        <button
          onClick={analyze}
          disabled={!incomeNum || totalExpenses === 0}
          style={{
            width: "100%",
            background: incomeNum && totalExpenses > 0 ? PALETTE.accent : "#2a2a38",
            color: incomeNum && totalExpenses > 0 ? "#0f0f13" : PALETTE.muted,
            border: "none",
            borderRadius: 10,
            padding: "16px",
            fontSize: 15,
            fontFamily: "'DM Sans', sans-serif",
            fontWeight: 600,
            cursor: incomeNum && totalExpenses > 0 ? "pointer" : "not-allowed",
            marginTop: 24,
            letterSpacing: 0.5,
            transition: "all 0.2s",
          }}
        >
          Analyze My Budget →
        </button>

        {/* Results */}
        {analyzed && incomeNum > 0 && (
          <div ref={resultsRef} style={{ marginTop: 40 }}>
            <div style={{ fontSize: 12, letterSpacing: 3, color: PALETTE.accent, fontWeight: 600, textTransform: "uppercase", marginBottom: 20 }}>
              Your Breakdown
            </div>

            {/* Summary Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 24 }}>
              {[
                { label: "Income", value: formatCurrency(incomeNum), color: PALETTE.green },
                { label: "Expenses", value: formatCurrency(totalExpenses), color: PALETTE.red },
                { label: remaining >= 0 ? "Left Over" : "Shortfall", value: formatCurrency(Math.abs(remaining)), color: remaining >= 0 ? PALETTE.accent : PALETTE.red },
              ].map(({ label, value, color }) => (
                <div key={label} style={{
                  background: PALETTE.card,
                  border: `1px solid ${PALETTE.border}`,
                  borderRadius: 10,
                  padding: "16px 14px",
                  textAlign: "center",
                }}>
                  <div style={{ fontSize: 11, color: PALETTE.muted, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
                  <div style={{ fontSize: 18, fontWeight: 600, color }}>{value}</div>
                </div>
              ))}
            </div>

            {/* Savings Rate */}
            <div style={{
              background: PALETTE.card,
              border: `1px solid ${PALETTE.border}`,
              borderRadius: 10,
              padding: "18px 20px",
              marginBottom: 20,
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontSize: 13, color: PALETTE.muted }}>Savings Rate</span>
                <span style={{ fontWeight: 600, fontSize: 18, color: savingsRate >= 20 ? PALETTE.green : savingsRate >= 10 ? PALETTE.accent : PALETTE.red }}>
                  {savingsRate.toFixed(1)}%
                </span>
              </div>
              <AnimatedBar pct={savingsRate} color={savingsRate >= 20 ? PALETTE.green : savingsRate >= 10 ? PALETTE.accent : PALETTE.red} />
              <div style={{ fontSize: 12, color: PALETTE.muted, marginTop: 8 }}>
                {savingsRate >= 20 ? "Great — you're saving well above the recommended 20%." : savingsRate >= 10 ? "You're saving something — aim to push toward 20%." : "Under 10% saved. Worth looking for areas to trim."}
              </div>
            </div>

            {/* Expense Breakdown */}
            {filteredExpenses.length > 0 && (
              <div style={{
                background: PALETTE.card,
                border: `1px solid ${PALETTE.border}`,
                borderRadius: 10,
                padding: "18px 20px",
                marginBottom: 20,
              }}>
                <div style={{ fontSize: 12, color: PALETTE.muted, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 16 }}>Where It's Going</div>
                {filteredExpenses
                  .sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount))
                  .map((exp, i) => {
                    const amt = parseFloat(exp.amount) || 0;
                    const pct = incomeNum > 0 ? (amt / incomeNum) * 100 : 0;
                    return (
                      <div key={i} style={{ marginBottom: 14 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                          <span style={{ fontSize: 14, color: PALETTE.text }}>{exp.category}</span>
                          <span style={{ fontSize: 14, color: PALETTE.muted, fontWeight: 500 }}>
                            {formatCurrency(amt)} <span style={{ fontSize: 12 }}>({pct.toFixed(0)}%)</span>
                          </span>
                        </div>
                        <AnimatedBar pct={(amt / maxExpense) * 100} color={PALETTE.accent} delay={i * 60} />
                      </div>
                    );
                  })}
              </div>
            )}

            {/* AI Insight */}
            <div style={{
              background: `linear-gradient(135deg, ${PALETTE.accentSoft}, #16161d)`,
              border: `1px solid ${PALETTE.accent}44`,
              borderRadius: 10,
              padding: "20px 22px",
              marginBottom: 8,
            }}>
              <div style={{ fontSize: 12, color: PALETTE.accent, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 10, fontWeight: 600 }}>
                ✦ Advisor Take
              </div>
              {loadingInsight ? (
                <div style={{ color: PALETTE.muted, fontSize: 14, fontStyle: "italic" }}>Reviewing your numbers…</div>
              ) : (
                <p style={{ color: PALETTE.text, fontSize: 15, lineHeight: 1.7, margin: 0, fontWeight: 300 }}>{aiInsight}</p>
              )}
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
