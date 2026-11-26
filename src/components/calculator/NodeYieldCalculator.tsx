import React, { useState, useId } from 'react';

interface ProtocolLink {
  label: string;
  href: string;
}

interface HardwareProfile {
  id: string;
  name: string;
  category: 'GPU Enterprise' | 'GPU Consumer' | 'Apple Silicon' | 'Edge / Bandwidth';
  powerWatts: number;
  monthlyRevenueEst: number;
  defaultHardwareCost: number;
  protocols: ProtocolLink[];
  recommendation: string;
}

const HARDWARE_PRESETS: HardwareProfile[] = [
  {
    id: 'h100',
    name: 'NVIDIA H100 80GB SXM5',
    category: 'GPU Enterprise',
    powerWatts: 700,
    monthlyRevenueEst: 850,
    defaultHardwareCost: 28000,
    protocols: [
      { label: 'io.net', href: '/articles/io-net-gpu-worker-setup-guide/' },
      { label: 'Akash Network', href: '/articles/akash-network-cloud-compute-guide/' },
    ],
    recommendation: 'Prime candidate for foundation model training and high-tier Ray clusters.',
  },
  {
    id: 'a100',
    name: 'NVIDIA A100 80GB PCIe',
    category: 'GPU Enterprise',
    powerWatts: 300,
    monthlyRevenueEst: 420,
    defaultHardwareCost: 11500,
    protocols: [
      { label: 'io.net', href: '/articles/io-net-gpu-worker-setup-guide/' },
      { label: 'Akash Network', href: '/articles/akash-network-cloud-compute-guide/' },
    ],
    recommendation: 'Optimal for mid-tier enterprise LLM fine-tuning and batch inference.',
  },
  {
    id: 'rtx4090',
    name: 'NVIDIA RTX 4090 (24GB VRAM)',
    category: 'GPU Consumer',
    powerWatts: 380,
    monthlyRevenueEst: 110,
    defaultHardwareCost: 1850,
    protocols: [
      { label: 'io.net', href: '/articles/io-net-gpu-worker-setup-guide/' },
      { label: 'Bittensor (SN1/SN19)', href: '/articles/bittensor-tao-subnets-node-architecture/' },
      { label: 'Akash', href: '/articles/akash-network-cloud-compute-guide/' },
      { label: 'Livepeer AI', href: '/articles/livepeer-orchestrator-node-video-ai-guide/' },
    ],
    recommendation: 'The gold standard for consumer AI inference, quantized LLM serving, and SDXL pipelines.',
  },
  {
    id: 'rtx3080',
    name: 'NVIDIA RTX 3080 (10GB VRAM)',
    category: 'GPU Consumer',
    powerWatts: 320,
    monthlyRevenueEst: 38,
    defaultHardwareCost: 480,
    protocols: [
      { label: 'io.net (Inference)', href: '/articles/io-net-gpu-worker-setup-guide/' },
      { label: 'Livepeer Transcoding', href: '/articles/livepeer-orchestrator-node-video-ai-guide/' },
    ],
    recommendation: 'Solid for NVENC video transcoding pipelines and lightweight inference tasks.',
  },
  {
    id: 'm3max',
    name: 'Apple Silicon (M3/M4 Max 64GB+)',
    category: 'Apple Silicon',
    powerWatts: 65,
    monthlyRevenueEst: 45,
    defaultHardwareCost: 3400,
    protocols: [
      { label: 'io.net (Apple Silicon Pool)', href: '/articles/io-net-gpu-worker-setup-guide/' },
    ],
    recommendation: 'High unified memory allows serving 70B quantized models at ultra-low power.',
  },
  {
    id: 'minipc',
    name: 'Intel N100 Mini PC / Raspberry Pi 5',
    category: 'Edge / Bandwidth',
    powerWatts: 12,
    monthlyRevenueEst: 25,
    defaultHardwareCost: 180,
    protocols: [
      { label: 'Grass', href: '/articles/what-is-grass/' },
      { label: 'Dawn Internet', href: '/articles/what-is-dawn/' },
      { label: 'Nodepay', href: '/articles/nodepay-tutorial/' },
      { label: 'Gradient', href: '/articles/gradient-guide/' },
    ],
    recommendation: 'Extreme energy efficiency (<$1.50/mo electricity) for 24/7 bandwidth participation.',
  },
];

export default function NodeYieldCalculator() {
  const [selectedId, setSelectedId] = useState<string>('rtx4090');
  const [quantity, setQuantity] = useState<number>(1);
  const [kwhCost, setKwhCost] = useState<number>(0.12);
  const [uptimeHours, setUptimeHours] = useState<number>(24);
  const [utilizationPct, setUtilizationPct] = useState<number>(75);
  const [hardwareCost, setHardwareCost] = useState<number>(1850);

  const hardwareSelectId = useId();
  const quantityInputId = useId();
  const electricityInputId = useId();
  const hardwareCostId = useId();
  const uptimeInputId = useId();
  const utilizationInputId = useId();

  const hardware = HARDWARE_PRESETS.find((h) => h.id === selectedId) || HARDWARE_PRESETS[2];

  const handlePresetChange = (id: string) => {
    setSelectedId(id);
    const next = HARDWARE_PRESETS.find((h) => h.id === id);
    if (next) setHardwareCost(next.defaultHardwareCost);
  };

  // Calculations
  const hoursPerMonth = (uptimeHours * 365) / 12;
  const monthlyKwh = (hardware.powerWatts * quantity * hoursPerMonth) / 1000;
  const monthlyElectricCost = monthlyKwh * kwhCost;
  const uptimeFactor = uptimeHours / 24;
  const utilizationFactor = utilizationPct / 100;
  const grossMonthlyYield = hardware.monthlyRevenueEst * quantity * uptimeFactor * utilizationFactor;
  const netMonthlyProfit = grossMonthlyYield - monthlyElectricCost;
  const annualNetProfit = netMonthlyProfit * 12;
  const totalCapex = hardwareCost * quantity;
  const paybackMonths = netMonthlyProfit > 0 && totalCapex > 0 ? totalCapex / netMonthlyProfit : null;
  const efficiencyRatio = monthlyElectricCost > 0 ? (grossMonthlyYield / monthlyElectricCost).toFixed(1) : '∞';

  return (
    <div className="surface" style={{ padding: 'clamp(1.5rem, 4vw, 2.5rem)', marginBlock: '2.5rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <span className="eyebrow">Interactive Simulator</span>
          <h3 style={{ margin: '.2rem 0 0', font: '800 1.6rem var(--font-display)' }}>Node Hardware &amp; Yield Calculator</h3>
        </div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '.5rem', padding: '.4rem .8rem', background: 'var(--surface-raised)', borderRadius: '.6rem', fontSize: '.8rem', color: 'var(--muted)' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' }}></span>
          Updated for Q4 2026 Metrics
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
        {/* Input Parameters */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label htmlFor={hardwareSelectId} style={{ display: 'block', fontSize: '.85rem', fontWeight: 700, marginBottom: '.4rem', color: 'var(--muted)' }}>
              Target Hardware Profile
            </label>
            <select
              id={hardwareSelectId}
              value={selectedId}
              onChange={(e) => handlePresetChange(e.target.value)}
              style={{
                width: '100%',
                padding: '.75rem .9rem',
                borderRadius: '.6rem',
                border: '1px solid var(--line)',
                background: 'var(--bg)',
                color: 'var(--text)',
                fontSize: '.95rem',
                cursor: 'pointer',
              }}
            >
              {HARDWARE_PRESETS.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} — ({h.category})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '.75rem' }}>
            <div>
              <label htmlFor={quantityInputId} style={{ display: 'block', fontSize: '.82rem', fontWeight: 700, marginBottom: '.4rem', color: 'var(--muted)' }}>
                Units
              </label>
              <input
                id={quantityInputId}
                type="number"
                min={1}
                max={64}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                style={{
                  width: '100%',
                  padding: '.7rem .8rem',
                  borderRadius: '.6rem',
                  border: '1px solid var(--line)',
                  background: 'var(--bg)',
                  color: 'var(--text)',
                  fontSize: '.95rem',
                }}
              />
            </div>
            <div>
              <label htmlFor={electricityInputId} style={{ display: 'block', fontSize: '.82rem', fontWeight: 700, marginBottom: '.4rem', color: 'var(--muted)' }}>
                Electric ($/kWh)
              </label>
              <input
                id={electricityInputId}
                type="number"
                step="0.01"
                min={0}
                value={kwhCost}
                onChange={(e) => setKwhCost(Math.max(0, parseFloat(e.target.value) || 0))}
                style={{
                  width: '100%',
                  padding: '.7rem .8rem',
                  borderRadius: '.6rem',
                  border: '1px solid var(--line)',
                  background: 'var(--bg)',
                  color: 'var(--text)',
                  fontSize: '.95rem',
                }}
              />
            </div>
            <div>
              <label htmlFor={hardwareCostId} style={{ display: 'block', fontSize: '.82rem', fontWeight: 700, marginBottom: '.4rem', color: 'var(--muted)' }}>
                CapEx ($/unit)
              </label>
              <input
                id={hardwareCostId}
                type="number"
                step="50"
                min={0}
                value={hardwareCost}
                onChange={(e) => setHardwareCost(Math.max(0, parseFloat(e.target.value) || 0))}
                style={{
                  width: '100%',
                  padding: '.7rem .8rem',
                  borderRadius: '.6rem',
                  border: '1px solid var(--line)',
                  background: 'var(--bg)',
                  color: 'var(--text)',
                  fontSize: '.95rem',
                }}
              />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.85rem', fontWeight: 700, marginBottom: '.4rem' }}>
              <label htmlFor={uptimeInputId} style={{ color: 'var(--muted)' }}>Average Daily Uptime</label>
              <span style={{ color: 'var(--accent)' }}>{uptimeHours} hrs / day</span>
            </div>
            <input
              id={uptimeInputId}
              type="range"
              min={6}
              max={24}
              step={1}
              value={uptimeHours}
              onChange={(e) => setUptimeHours(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent)' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.85rem', fontWeight: 700, marginBottom: '.4rem' }}>
              <label htmlFor={utilizationInputId} style={{ color: 'var(--muted)' }}>Active Job Utilization</label>
              <span style={{ color: 'var(--accent)' }}>{utilizationPct}%</span>
            </div>
            <input
              id={utilizationInputId}
              type="range"
              min={10}
              max={100}
              step={5}
              value={utilizationPct}
              onChange={(e) => setUtilizationPct(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent)' }}
            />
          </div>

          <div style={{ padding: '1rem', borderRadius: '.6rem', background: 'var(--surface-raised)', border: '1px solid var(--line)' }}>
            <div style={{ fontSize: '.8rem', color: 'var(--muted)', marginBottom: '.4rem' }}>MATCHING PROTOCOL GUIDES:</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.45rem', marginBottom: '.75rem' }}>
              {hardware.protocols.map((p) => (
                <a
                  key={p.label}
                  href={p.href}
                  style={{
                    padding: '.25rem .65rem',
                    borderRadius: '.4rem',
                    background: 'var(--bg)',
                    border: '1px solid var(--line)',
                    color: 'var(--accent)',
                    fontSize: '.8rem',
                    fontWeight: 700,
                    textDecoration: 'none',
                  }}
                >
                  {p.label} →
                </a>
              ))}
            </div>
            <p style={{ margin: 0, fontSize: '.85rem', color: 'var(--muted)', lineHeight: 1.45 }}>{hardware.recommendation}</p>
          </div>
        </div>

        {/* Results Matrix */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: 'var(--bg)', borderRadius: '1rem', padding: '1.5rem', border: '1px solid var(--line)' }}>
          <div>
            <div style={{ fontSize: '.75rem', textTransform: 'uppercase', letterSpacing: '.1em', color: 'var(--muted)', fontWeight: 800 }}>ESTIMATED MONTHLY NET VALUE</div>
            <div style={{ font: '900 clamp(2.4rem, 5vw, 3.2rem)/1.1 var(--font-display)', color: netMonthlyProfit >= 0 ? 'var(--accent)' : 'var(--danger)', margin: '.5rem 0 .75rem' }}>
              ${netMonthlyProfit.toFixed(2)}
            </div>
            <p style={{ fontSize: '.85rem', color: 'var(--muted)', margin: 0 }}>
              Annualized net estimate: <strong style={{ color: 'var(--text)' }}>${annualNetProfit.toFixed(0)}/yr</strong> at {utilizationPct}% utilization.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBlock: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--line)' }}>
            <div>
              <div style={{ fontSize: '.75rem', color: 'var(--muted)', fontWeight: 600 }}>EST. REWARDS</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text)' }}>${grossMonthlyYield.toFixed(2)}</div>
            </div>
            <div>
              <div style={{ fontSize: '.75rem', color: 'var(--muted)', fontWeight: 600 }}>ELECTRICITY COST</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f87171' }}>-${monthlyElectricCost.toFixed(2)}</div>
            </div>
            <div>
              <div style={{ fontSize: '.75rem', color: 'var(--muted)', fontWeight: 600 }}>EST. PAYBACK HORIZON</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: paybackMonths ? 'var(--text)' : 'var(--danger)' }}>
                {paybackMonths ? `${paybackMonths.toFixed(1)} mo` : 'N/A'}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '.75rem', color: 'var(--muted)', fontWeight: 600 }}>POWER / EFFICIENCY</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent)' }}>
                {monthlyKwh.toFixed(0)} kWh ({efficiencyRatio}x)
              </div>
            </div>
          </div>

          <div style={{ fontSize: '.75rem', color: 'var(--muted)', lineHeight: 1.4 }}>
            * Educational simulation only—not financial advice. Actual DePIN rewards fluctuate with token price, job utilization, regional latency, and hardware depreciation.
          </div>
        </div>
      </div>
    </div>
  );
}
