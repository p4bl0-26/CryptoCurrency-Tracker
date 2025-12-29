import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [a, setA] = useState([]); // coins array
  const [l, setL] = useState(true); // loading
  const [m, setM] = useState(true); // mode (true=dark, false=light)
  const [s, setS] = useState(''); // search query
  const [u, setU] = useState(''); // update time

  const g = async () => {
    try {
      // Added sparkline=true to get trend data
      const r = await fetch(
        'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=25&page=1&sparkline=true'
      );
      const d = await r.json();
      setA(d);
      setL(false);
      setU(new Date().toLocaleTimeString()); // set timestamp
    } catch (e) {
      console.log("error", e);
    }
  };

  useEffect(() => {
    g();
    const i = setInterval(g, 30000);
    return () => clearInterval(i);
  }, []);

  const t = () => setM(!m);

  // Filter logic for search bar
  const filtered = a.filter(c => 
    c.name.toLowerCase().includes(s.toLowerCase()) || 
    c.symbol.toLowerCase().includes(s.toLowerCase())
  );

  return (
    <div className={m ? "main dark-p" : "main light-w"}>
      <div className="top-bar">
        <div className="brand">CryptoTrack</div>
        <input 
          type="text" 
          placeholder="Search coins..." 
          className="search-in" 
          onChange={(e) => setS(e.target.value)}
        />
        <button onClick={t} className="mode-btn">
          {m ? "☀️ Light" : "🌙 Purple"}
        </button>
      </div>

      <div className="info-row">
        <span>Top 25 Market Cap</span>
        <span className="time-tag">Last updated: {u}</span>
      </div>

      {l ? (
        <div className="wait">Syncing with Market...</div>
      ) : (
        <div className="table-wrap">
          <table className="main-tbl">
            <thead>
              <tr>
                <th>#</th>
                <th>Coin</th>
                <th>Price</th>
                <th>24h %</th>
                <th>7d Trend</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((v) => (
                <tr key={v.id}>
                  <td>{v.market_cap_rank}</td>
                  <td className="c-info">
                    <img src={v.image} alt="" width="22" />
                    <b>{v.name}</b>
                  </td>
                  <td>${v.current_price.toLocaleString()}</td>
                  <td style={{ color: v.price_change_percentage_24h > 0 ? '#00ff88' : '#ff4d4d' }}>
                    {v.price_change_percentage_24h.toFixed(2)}%
                  </td>
                  <td>
                    {/* Simple SVG Sparkline */}
                    <svg width="80" height="30">
                      <polyline
                        fill="none"
                        stroke={v.price_change_percentage_24h > 0 ? "#00ff88" : "#ff4d4d"}
                        strokeWidth="2"
                        points={v.sparkline_in_7d.price
                          .filter((_, idx) => idx % 20 === 0) // simplify points
                          .map((p, i) => `${i * 10},${30 - ((p - Math.min(...v.sparkline_in_7d.price)) / (Math.max(...v.sparkline_in_7d.price) - Math.min(...v.sparkline_in_7d.price))) * 30}`)
                          .join(' ')}
                      />
                    </svg>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default App;