"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Download,
  Filter,
  Globe2,
  HandHeart,
  Leaf,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Wallet,
  type LucideIcon,
  X,
} from "lucide-react";
import { destinations, moduleInfo, type ModuleKey } from "@/lib/sagara-data";
import { baliMapView, projectBaliCoordinate } from "@/lib/bali-map";
import { InteractiveMap } from "@/components/interactive-map";
import { useDemoData } from "@/components/demo-data-provider";
import { buildRecommendations, type GovernanceRecommendation } from "@/lib/recommendation-engine";

function PageHeading({ module }: { module: ModuleKey }) {
  const info = moduleInfo[module];
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow"><span className="eyebrow-line" /> TATA KELOLA PARIWISATA BALI</div>
        <h1>{info.title}</h1>
        <p>{info.description}</p>
      </div>
      <div className="heading-actions">
        <button className="button button-outline" onClick={() => window.print()}>
          <Download size={15} /> Ekspor tampilan
        </button>
        <button className="button button-dark" onClick={() => window.location.reload()}>
          <RefreshCw size={15} /> Perbarui data
        </button>
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = "green",
  trend,
}: {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone?: "green" | "gold" | "red" | "blue";
  trend?: string;
}) {
  return (
    <article className="metric-card">
      <div className="metric-top">
        <span>{label}</span>
        <span className={`metric-icon metric-icon-${tone}`}><Icon size={17} /></span>
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-bottom">
        {trend && <span className={`metric-trend ${tone === "red" ? "trend-warn" : ""}`}><ArrowUpRight size={13} /> {trend}</span>}
        <span>{detail}</span>
      </div>
    </article>
  );
}

function SectionTitle({
  title,
  detail,
  action,
}: {
  title: string;
  detail?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="section-title-row">
      <div><h2>{title}</h2>{detail && <p>{detail}</p>}</div>
      {action}
    </div>
  );
}

function ArrivalChart() {
  const [period, setPeriod] = useState("12 bulan");
  const points = period === "3 bulan"
    ? [66, 75, 88]
    : period === "6 bulan"
      ? [52, 59, 63, 72, 78, 88]
      : [42, 48, 45, 54, 59, 52, 65, 63, 72, 67, 82, 88];
  const line = points.map((point, index) => `${(index / (points.length - 1)) * 506},${128 - point}`).join(" ");
  const area = `0,128 ${line} 506,128`;
  const currentIndex = points.at(-1) ?? 0;
  const xLabels = period === "3 bulan"
    ? ["Sep", "Okt", "Nov"]
    : period === "6 bulan"
      ? ["Jun", "Jul", "Agu", "Sep", "Okt", "Nov"]
      : ["Jan", "Mar", "Mei", "Jul", "Sep", "Nov"];
  return (
    <section className="panel chart-panel">
      <div className="panel-heading">
        <div><h2>Arus kunjungan terindikasi</h2><p>Indeks demonstrasi · perubahan relatif per bulan</p></div>
        <select aria-label="Periode grafik" value={period} onChange={(event) => setPeriod(event.target.value)}>
          <option>12 bulan</option><option>6 bulan</option><option>3 bulan</option>
        </select>
      </div>
      <div className="chart-summary"><strong>Indeks {currentIndex}</strong><span className="positive-change"><ArrowUpRight size={14} /> {period === "3 bulan" ? "5,2%" : period === "6 bulan" ? "6,8%" : "8,4%"}</span><small>dibanding periode sebelumnya · simulasi</small></div>
      <div className="line-chart-wrap">
        <div className="chart-y-labels"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div>
        <svg className="line-chart" viewBox="0 0 506 145" role="img" aria-label="Grafik tren indeks kunjungan demonstrasi">
          <defs><linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#27845b" stopOpacity=".17" /><stop offset="100%" stopColor="#27845b" stopOpacity="0" /></linearGradient></defs>
          {[0, 32, 64, 96, 128].map((y) => <line key={y} x1="0" x2="506" y1={y} y2={y} className="chart-grid-line" />)}
          <polygon points={area} fill="url(#chart-fill)" />
          <polyline points={line} fill="none" stroke="#27845b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="506" cy="40" r="4" fill="#27845b" stroke="white" strokeWidth="2" />
        </svg>
      </div>
      <div className="chart-x-labels">{xLabels.map((label) => <span key={label}>{label}</span>)}</div>
      <div className="chart-note"><span className="legend-dot green-dot" /> Indeks kunjungan <span className="chart-note-muted">Sumber: dataset simulasi SAGARA</span></div>
    </section>
  );
}

function RegionBars() {
  const regions = ["Selatan", "Tengah", "Timur", "Utara"].map((name) => ({
    name,
    value: regionalAverage(name, "tourismIndex"),
    visits: String(regionalAverage(name, "tourismIndex")),
  }));
  const southIndex = regionalAverage("Selatan", "tourismIndex");
  const northIndex = regionalAverage("Utara", "tourismIndex");
  return (
    <section className="panel region-panel">
      <SectionTitle title="Konsentrasi wilayah" detail="Indeks relatif dalam dataset demo" />
      <div className="region-bars">
        {regions.map((region, index) => (
          <div className="region-row" key={region.name}>
            <span className="region-name">{region.name}</span>
            <div className="bar-track"><span className={`bar-fill bar-${index}`} style={{ width: `${region.value}%` }} /></div>
            <strong>{region.visits} idx</strong>
          </div>
        ))}
      </div>
      <div className="region-insight"><span className="insight-mark"><ArrowDownRight size={14} /></span><span>Indeks Selatan sekitar <b>{(southIndex / northIndex).toFixed(1)}×</b> indeks Utara dalam dataset demo.</span></div>
      <Link href="/dashboard/equity" className="text-link">Lihat analisis pemerataan <ArrowRight size={14} /></Link>
    </section>
  );
}

function regionalAverage(
  region: string,
  indicator: "tourismIndex" | "pressure" | "potential" | "infrastructureReadiness" | "localEconomicOpportunity" | "communityReadiness",
) {
  const locations = destinations.filter((destination) => destination.region === region);
  if (!locations.length) return 0;
  return Math.round(locations.reduce((total, destination) => total + destination[indicator], 0) / locations.length);
}

function southernIndexShare() {
  const allIndex = destinations.reduce((total, destination) => total + destination.tourismIndex, 0);
  const southernIndex = destinations
    .filter((destination) => destination.region === "Selatan")
    .reduce((total, destination) => total + destination.tourismIndex, 0);
  return Math.round((southernIndex / allIndex) * 100);
}

function BaliMap({
  selected,
  onSelect,
  compact = false,
}: {
  selected: string;
  onSelect: (name: string) => void;
  compact?: boolean;
}) {
  return (
    <div
      className={`bali-map ${compact ? "bali-map-compact" : ""}`}
      style={{ aspectRatio: `${baliMapView.width} / ${baliMapView.height}` }}
    >
      <div className="map-topo topo-one" /><div className="map-topo topo-two" />
      <div className="map-grid" />
      <div className="bali-admin-outline" aria-hidden="true" />
      <div className="sea-label sea-north">LAUT BALI</div>
      <div className="sea-label sea-south">SAMUDRA HINDIA</div>
      <div className="map-region-label region-north">BULELENG</div>
      <div className="map-region-label region-south">BADUNG · DENPASAR</div>
      {destinations.map((destination) => {
        const point = projectBaliCoordinate(destination.lon, destination.lat);
        const tone = destination.pressure > 75 ? "critical" : destination.pressure > 50 ? "high" : destination.pressure > 25 ? "medium" : "low";
        return (
          <button
            key={destination.name}
            aria-label={`Pilih ${destination.name}`}
            title={destination.name}
            className={`map-pin pin-${tone} ${selected === destination.name ? "pin-selected" : ""}`}
            style={{
              left: `${(point.x / baliMapView.width) * 100}%`,
              top: `${(point.y / baliMapView.height) * 100}%`,
            }}
            onClick={() => onSelect(destination.name)}
          >
            <span />
            {!compact && selected === destination.name && <span className="map-pin-label">{destination.name}</span>}
          </button>
        );
      })}
      <div className="map-attribution">Batas indikatif © BIG · skor destinasi simulasi</div>
    </div>
  );
}

function PriorityCard({
  tone,
  label,
  place,
  reason,
  action,
}: {
  tone: "gold" | "red" | "green";
  label: string;
  place: string;
  reason: string;
  action: string;
}) {
  return (
    <article className={`priority-card priority-${tone}`}>
      <div className="priority-top"><span className="priority-tag">{label}</span></div>
      <h3>{place}</h3>
      <p>{reason}</p>
      <div className="priority-action"><span>{action}</span><ArrowRight size={14} /></div>
    </article>
  );
}

function Overview() {
  const { interventions, reports } = useDemoData();
  const [selectedDestination, setSelectedDestination] = useState("Canggu");
  const recommendations = buildRecommendations();
  const averageTourismIndex = Math.round(
    destinations.reduce((total, destination) => total + destination.tourismIndex, 0) /
      destinations.length,
  );
  return (
    <>
      <PageHeading module="overview" />
      <div className="metric-grid">
        <MetricCard label="Indeks destinasi demo" value={`${averageTourismIndex}/100`} detail="rata-rata indeks relatif, bukan jumlah kunjungan" icon={Users} />
        <MetricCard label="Porsi indeks Selatan" value={`${southernIndexShare()}%`} detail="porsi dari total indeks demonstrasi" icon={Target} tone="gold" />
        <MetricCard label="Lokasi tekanan tinggi" value={`${destinations.filter((destination) => destination.pressure > 75).length} titik`} detail="berdasarkan skor demo" icon={ShieldAlert} tone="red" />
        <MetricCard label="Laporan komunitas" value={`${reports.length}`} detail={`${interventions.length} intervensi demo dalam ruang kerja ini`} icon={HandHeart} tone="blue" />
      </div>

      <div className="overview-grid">
        <ArrivalChart />
        <RegionBars />
      </div>

      <div className="map-priority-grid">
        <section className="panel map-panel">
          <div className="panel-heading">
            <div><h2>Sinyal spasial Bali</h2><p>Tekanan relatif dan titik pengamatan demonstrasi</p></div>
            <Link href="/dashboard/spatial" className="text-link">Buka peta <ArrowRight size={14} /></Link>
          </div>
          <BaliMap selected={selectedDestination} onSelect={setSelectedDestination} compact />
          <div className="map-legend"><span><i className="legend-dot red-dot" /> Tekanan tinggi</span><span><i className="legend-dot gold-dot" /> Sedang</span><span><i className="legend-dot green-dot" /> Potensi</span></div>
        </section>
        <section className="panel priority-panel">
          <SectionTitle title="Rekomendasi prioritas wilayah" detail="Tinjau sebelum menjadi keputusan kebijakan" />
          <div className="priority-stack">
            {recommendations.map((recommendation) => {
              const tone = recommendation.category === "Pengendalian"
                ? "red"
                : recommendation.category === "Konservasi"
                  ? "green"
                  : "gold";
              return (
                <PriorityCard
                  key={recommendation.id}
                  tone={tone}
                  label={recommendation.category.toUpperCase()}
                  place={recommendation.targetRegion}
                  reason={recommendation.reasoning}
                  action="Tinjau rekomendasi"
                />
              );
            })}
          </div>
          <Link href="/dashboard/ai" className="text-link priority-all-link">Jelajahi seluruh rekomendasi <ArrowRight size={14} /></Link>
        </section>
      </div>

      <div className="overview-bottom-grid">
        <section className="panel status-panel">
          <SectionTitle title="Rangkaian tata kelola" detail="Dari analisis hingga evaluasi" />
          <div className="governance-steps">
            <div className="governance-step completed"><span><Check size={14} /></span><div><b>Analisis wilayah</b><small>Indikator demonstrasi tersedia</small></div></div>
            <div className="governance-step active"><span>2</span><div><b>Tinjauan pemerintah</b><small>{recommendations.length} rekomendasi perlu tinjauan manusia</small></div></div>
            <div className="governance-step"><span>3</span><div><b>Intervensi lapangan</b><small>{interventions.length} intervensi dalam ruang demo</small></div></div>
          </div>
        </section>
        <section className="panel funding-panel">
          <div className="funding-icon"><Wallet size={19} /></div>
          <div className="funding-copy"><span>INFORMASI PWA DEMO</span><strong>Rp 12,4 M</strong><small>nilai simulasi pada skenario ini</small></div>
          <div className="funding-progress"><div><span style={{ width: "64%" }} /></div><small>64% alokasi simulasi dipetakan ke program</small><Link href="/dashboard/pwa">Telusuri pendanaan <ArrowRight size={13} /></Link></div>
        </section>
      </div>
      <div className="data-footnote"><CircleHelp size={14} /> Seluruh angka dan kategori pada halaman ini adalah data simulasi untuk demonstrasi. Bukan statistik pemerintah atau hasil pengukuran resmi.</div>
    </>
  );
}

function SpatialModule() {
  const [selected, setSelected] = useState("Canggu");
  const [layer, setLayer] = useState("Tekanan lingkungan");
  const [region, setRegion] = useState("Semua wilayah");
  const [category, setCategory] = useState("Semua kategori");
  const visibleDestinations = destinations.filter((destination) =>
    (region === "Semua wilayah" || destination.region === region) &&
    (category === "Semua kategori" || destination.category === category),
  );
  const active = visibleDestinations.find((destination) => destination.name === selected)
    ?? visibleDestinations[0];
  const layers = ["Sebaran wisata", "Kepadatan wisata", "Tekanan lingkungan", "Daya dukung", "Potensi ekowisata", "Prioritas konservasi", "Pendanaan PWA"];
  return (
    <>
      <PageHeading module="spatial" />
      <div className="spatial-toolbar">
        <div className="layer-switcher" role="group" aria-label="Pilih lapisan peta">
          {layers.map((item) => <button type="button" key={item} aria-pressed={layer === item} className={layer === item ? "layer-active" : ""} onClick={() => setLayer(item)}>{item}</button>)}
        </div>
        <div className="map-filters">
          <label className="select-control"><Filter size={15} /><select aria-label="Filter wilayah" value={region} onChange={(event) => { const nextRegion = event.target.value; const nextVisible = destinations.filter((destination) => (nextRegion === "Semua wilayah" || destination.region === nextRegion) && (category === "Semua kategori" || destination.category === category)); setRegion(nextRegion); if (nextVisible[0]) setSelected(nextVisible[0].name); }}><option>Semua wilayah</option><option>Selatan</option><option>Tengah</option><option>Utara</option><option>Timur</option></select><ChevronDown size={14} /></label>
          <label className="select-control"><select aria-label="Filter kategori destinasi" value={category} onChange={(event) => { const nextCategory = event.target.value; const nextVisible = destinations.filter((destination) => (region === "Semua wilayah" || destination.region === region) && (nextCategory === "Semua kategori" || destination.category === nextCategory)); setCategory(nextCategory); if (nextVisible[0]) setSelected(nextVisible[0].name); }}><option>Semua kategori</option><option>Pantai & bahari</option><option>Budaya & alam</option><option>Pegunungan & danau</option><option>Ekowisata</option></select><ChevronDown size={14} /></label>
          <label className="select-control destination-picker"><MapPin size={14} /><select aria-label="Pilih destinasi pada peta" value={active?.name ?? ""} onChange={(event) => setSelected(event.target.value)} disabled={visibleDestinations.length === 0}><option value="" disabled>Pilih destinasi</option>{visibleDestinations.map((destination) => <option key={destination.name} value={destination.name}>{destination.name}</option>)}</select><ChevronDown size={14} /></label>
        </div>
      </div>
      <div className="spatial-layout">
        <section className="panel full-map-panel">
          <div className="panel-heading"><div><h2>Peta indikatif destinasi Bali</h2><p>Lapisan aktif: {layer} · {region}</p></div><span className="map-demo-chip">DATA SIMULASI</span></div>
          <InteractiveMap selected={active?.name ?? ""} onSelect={setSelected} layer={layer} region={region} category={category} />
          <div className="map-legend full-map-legend"><span><i className="legend-dot red-dot" /> Sinyal relatif tinggi</span><span><i className="legend-dot gold-dot" /> Perlu telaah</span><span><i className="legend-dot green-dot" /> Sinyal relatif rendah</span><span><i className="legend-dot unavailable-dot" /> Indikator belum tersedia</span><span>Batas indikatif © BIG · indikator simulasi</span></div>
        </section>
        <aside className="panel destination-detail">
          {active ? (
            <>
              <div className="detail-eyebrow"><span className="status-dot status-red" /> LOKASI TERPILIH</div>
              <div className="destination-photo-placeholder" role="img" aria-label={`Foto ${active.name} belum diverifikasi`}>
                <MapPin size={21} aria-hidden="true" />
                <strong>Foto destinasi belum diverifikasi</strong>
                <span>Foto spesifik lokasi tidak tersedia pada dataset demo.</span>
              </div>
              <h2>{active.name}</h2><p className="detail-region">{active.district} · Bali {active.region}</p>
              <span className="category-chip destination-category">{active.category}</span>
              <div className="detail-score"><div><span>Skor tekanan demo</span><strong>{active.pressure}<small>/100</small></strong></div><div className={`risk-pill ${active.pressure > 75 ? "risk-high" : active.pressure > 50 ? "risk-medium" : "risk-low"}`}>{active.pressure > 75 ? "Tinggi" : active.pressure > 50 ? "Sedang" : "Rendah"}</div></div>
              <div className="detail-meter"><span style={{ width: `${active.pressure}%` }} /></div>
              <div className="detail-facts"><div><span>Potensi ekowisata</span><b>{active.potential}/100 · demo</b></div><div><span>Kapasitas indikatif</span><b>{active.capacity} · demo</b></div><div><span>Arus kunjungan</span><b>{active.arrivals} · demo</b></div><div><span>Kesiapan infrastruktur</span><b>{active.infrastructureReadiness}/100 · demo</b></div><div><span>Kesiapan komunitas</span><b>{active.communityReadiness}/100 · demo</b></div></div>
              <div className="detail-reason"><strong>Interpretasi</strong><p>Skor adalah komposit demonstrasi, bukan kapasitas ilmiah terukur. Validasi data lapangan diperlukan sebelum intervensi.</p></div>
              <Link href="/dashboard/ai" className="button button-dark button-wide">Lihat rekomendasi <ArrowRight size={15} /></Link>
            </>
          ) : (
            <div className="module-empty">Tidak ada destinasi untuk kombinasi filter ini.</div>
          )}
        </aside>
      </div>
    </>
  );
}

function EquityModule() {
  const southernTourism = regionalAverage("Selatan", "tourismIndex");
  const northernTourism = regionalAverage("Utara", "tourismIndex");
  const southernPressure = regionalAverage("Selatan", "pressure");
  const northernPressure = regionalAverage("Utara", "pressure");
  const southernPotential = regionalAverage("Selatan", "potential");
  const northernPotential = regionalAverage("Utara", "potential");
  const southernInfrastructure = regionalAverage("Selatan", "infrastructureReadiness");
  const northernInfrastructure = regionalAverage("Utara", "infrastructureReadiness");
  const southernCommunity = regionalAverage("Selatan", "communityReadiness");
  const northernCommunity = regionalAverage("Utara", "communityReadiness");
  const comparisons = [
    { metric: "Indeks kunjungan", south: southernTourism, north: northernTourism, unit: "indeks relatif" },
    { metric: "Tekanan lingkungan", south: southernPressure, north: northernPressure, unit: "skor demo" },
    { metric: "Potensi ekowisata", south: southernPotential, north: northernPotential, unit: "indikasi demo" },
    { metric: "Kesiapan konektivitas", south: southernInfrastructure, north: northernInfrastructure, unit: "indikasi demo" },
    { metric: "Peluang ekonomi lokal", south: regionalAverage("Selatan", "localEconomicOpportunity"), north: regionalAverage("Utara", "localEconomicOpportunity"), unit: "indikasi demo" },
    { metric: "Kesiapan komunitas", south: southernCommunity, north: northernCommunity, unit: "indikasi demo" },
  ];
  const highPressureCount = destinations.filter((destination) => destination.pressure > 75).length;
  const developmentCount = destinations.filter((destination) => destination.potential >= 70 && destination.pressure < 50).length;
  const balancedCount = destinations.filter((destination) => destination.pressure >= 26 && destination.pressure <= 60 && destination.potential < 70).length;
  const conservationCount = destinations.filter((destination) => destination.pressure >= 50 && destination.potential >= 65).length;
  return (
    <>
      <PageHeading module="equity" />
      <div className="insight-banner"><div className="insight-banner-icon"><TrendingUp size={19} /></div><div><strong>Analisis kesenjangan pariwisata Bali</strong><p>Dataset demonstrasi memperlihatkan kontras antara konsentrasi kunjungan di selatan dan potensi ekowisata utara. Peluang pengembangan tetap perlu diuji terhadap infrastruktur, daya dukung, dan kesiapan komunitas tiap destinasi.</p></div></div>
      <div className="equity-summary-grid">
        <MetricCard label="Indeks kunjungan selatan" value={`${southernTourism}`} detail="rata-rata destinasi demo" icon={Target} tone="red" />
        <MetricCard label="Indeks kunjungan utara" value={`${northernTourism}`} detail="rata-rata destinasi demo" icon={MapPin} tone="green" />
        <MetricCard label="Potensi ekowisata utara" value={`${northernPotential}`} detail="indikasi, bukan kesiapan final" icon={Leaf} tone="gold" />
      </div>
      <section className="panel compare-panel">
        <SectionTitle title="Perbandingan wilayah" detail="Skala relatif 0–100 pada dataset demonstrasi" action={<div className="compare-legend"><span><i className="legend-dot green-dot" /> Bali Selatan</span><span><i className="legend-dot gold-dot" /> Bali Utara</span></div>} />
        <div className="compare-chart">{comparisons.map((row) => <div className="compare-row" key={row.metric}><div className="compare-label">{row.metric}<small>{row.unit}</small></div><div className="compare-bars"><div className="compare-barline"><span className="south-bar" style={{ width: `${row.south}%` }} /><b>{row.south}</b></div><div className="compare-barline"><span className="north-bar" style={{ width: `${row.north}%` }} /><b>{row.north}</b></div></div></div>)}</div>
        <div className="compare-scale"><span>0</span><span>50</span><span>100</span></div>
      </section>
      <div className="two-column-grid">
        <section className="panel">
          <SectionTitle title="Klasifikasi wilayah" detail="Kategori untuk membantu penapisan kebijakan" />
          <div className="classification-list">
            <div><span className="class-mark class-red" /><div><b>Tekanan wisata tinggi</b><small>Skor tekanan lebih dari 75 pada dataset demonstrasi.</small></div><span className="class-count">{highPressureCount} lokasi</span></div>
            <div><span className="class-mark class-gold" /><div><b>Peluang pengembangan</b><small>Potensi tinggi dan tekanan relatif lebih rendah; kesiapan tetap perlu dinilai.</small></div><span className="class-count">{developmentCount} lokasi</span></div>
            <div><span className="class-mark class-blue" /><div><b>Indikasi tekanan moderat</b><small>Skor menengah dan potensi di bawah ambang penapisan demo.</small></div><span className="class-count">{balancedCount} lokasi</span></div>
            <div><span className="class-mark class-green" /><div><b>Konservasi untuk ditelaah</b><small>Tekanan dan potensi beririsan; bukan penetapan prioritas resmi.</small></div><span className="class-count">{conservationCount} lokasi</span></div>
          </div>
        </section>
        <section className="panel">
          <SectionTitle title="Catatan analisis" detail="Batas interpretasi" />
          <div className="method-note"><ShieldAlert size={18} /><p>Nilai ini tidak mengukur keberhasilan atau kapasitas resmi. Indikator ekonomi, kualitas lingkungan, serta tren historis memerlukan sumber terverifikasi dan pembaruan berkala sebelum dipakai untuk keputusan publik.</p></div>
          <Link href="/dashboard/spatial" className="text-link">Telusuri titik destinasi <ArrowRight size={14} /></Link>
        </section>
      </div>
    </>
  );
}

function isRecommendationResponse(value: unknown): value is { recommendations: GovernanceRecommendation[] } {
  if (!value || typeof value !== "object") return false;
  const recommendations = (value as { recommendations?: unknown }).recommendations;
  if (!Array.isArray(recommendations)) return false;
  return recommendations.every((item) =>
    item && typeof item === "object" &&
    ["id", "category", "targetRegion", "title", "identifiedProblem", "reasoning", "proposedIntervention", "expectedOutcome", "priority", "confidence", "limitations"]
      .every((key) => typeof (item as Record<string, unknown>)[key] === "string") &&
    Array.isArray((item as Record<string, unknown>).supportingIndicators) &&
    (item as { supportingIndicators: unknown[] }).supportingIndicators.every((indicator) => typeof indicator === "string"),
  );
}

function AiModule() {
  const { interventions, recommendationReviews, reviewRecommendation } = useDemoData();
  const [recommendations, setRecommendations] = useState<GovernanceRecommendation[]>([]);
  const [redistribution, setRedistribution] = useState(20);
  const [simulationRun, setSimulationRun] = useState(false);
  const [retry, setRetry] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/recommendations", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Layanan rekomendasi mengembalikan status ${response.status}.`);
        const payload: unknown = await response.json();
        if (!isRecommendationResponse(payload)) throw new Error("Format rekomendasi tidak sesuai.");
        if (active) setRecommendations(payload.recommendations);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : "Rekomendasi tidak dapat dimuat.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [retry]);

  return (
    <>
      <PageHeading module="ai" />
      <div className="ai-notice"><Sparkles size={17} /><span>Mesin rekomendasi deterministik untuk demonstrasi. Rekomendasi tidak menyetujui kebijakan secara otomatis.</span><span className="ai-notice-tag">PERLU TINJAUAN MANUSIA</span></div>
      <div className="ai-layout">
        <section className="panel recommendations-panel">
          <SectionTitle title="Rekomendasi untuk ditinjau" detail="Dihasilkan oleh aturan deterministik dari indikator demo" />
          {loadError && <div className="inline-error" role="alert"><ShieldAlert size={15} /><span>{loadError}</span><button onClick={() => { setLoadError(""); setLoading(true); setRetry((value) => value + 1); }}>Coba lagi</button></div>}
          {loading && <div className="module-loading" role="status">Memuat rekomendasi dan bukti indikator…</div>}
          {!loading && !loadError && recommendations.length === 0 && <div className="module-empty">Belum ada rekomendasi untuk ditampilkan.</div>}
          <div className="recommendation-list">{recommendations.map((item) => {
            const alreadyAdded = interventions.some((intervention) => intervention.sourceRecommendation === item.id);
            const status = alreadyAdded
              ? "Disetujui untuk perencanaan"
              : recommendationReviews[item.id] ?? "Menunggu tinjauan";
            const tone = item.category === "Pengendalian" ? "red" : item.category === "Konservasi" ? "green" : "gold";
            const statusTone = status === "Disetujui untuk perencanaan"
              ? "approved"
              : status === "Ditolak"
                ? "rejected"
                : status === "Perlu revisi"
                  ? "revision"
                  : "pending";
            return <article className="recommendation-item" key={item.id}>
              <div className={`recommendation-marker marker-${tone}`}><Sparkles size={16} /></div>
              <div className="recommendation-copy">
                <div className="recommendation-meta"><span>{item.targetRegion.toUpperCase()} · {item.category.toUpperCase()}</span><span className={`state-pill state-${statusTone}`}>{status}</span></div>
                <h3>{item.title}</h3>
                <p><b>Masalah:</b> {item.identifiedProblem} {item.reasoning}</p>
                <div className="recommendation-evidence">{item.supportingIndicators.join(" · ")}</div>
                <div className="recommendation-detail"><span><b>Intervensi</b>{item.proposedIntervention}</span><span><b>Hasil yang diharapkan</b>{item.expectedOutcome}</span></div>
                <div className="evidence-row"><span><ShieldAlert size={13} /> Prioritas {item.priority}</span><span><CircleHelp size={13} /> Keyakinan {item.confidence.toLowerCase()}</span></div>
                <small className="recommendation-limit">{item.limitations}</small>
                <div className="recommendation-actions">
                  <button className="button button-outline button-small" disabled={alreadyAdded} onClick={() => reviewRecommendation(item, "Perlu revisi")}>Minta revisi</button>
                  <button className="button button-outline button-small" disabled={alreadyAdded} onClick={() => reviewRecommendation(item, "Ditolak")}>Tolak</button>
                  <button className="button button-dark button-small" disabled={alreadyAdded} onClick={() => reviewRecommendation(item, "Disetujui untuk perencanaan")}><Check size={14} /> {alreadyAdded ? "Sudah diintervensi" : "Setujui untuk perencanaan"}</button>
                </div>
              </div>
            </article>;
          })}</div>
        </section>
        <aside className="panel simulation-panel">
          <div className="simulation-heading"><div className="simulation-icon"><SlidersHorizontal size={17} /></div><div><h2>Simulasi kebijakan</h2><p>Uji skenario, bukan prediksi nyata</p></div></div>
          <label className="form-label" htmlFor="redistribution">Redistribusi aktivitas wisata</label>
          <div className="range-value"><span>Fokus redistribusi</span><b>{redistribution}%</b></div>
          <input id="redistribution" className="range-input" type="range" min="0" max="60" step="5" value={redistribution} onChange={(event) => { setRedistribution(Number(event.target.value)); setSimulationRun(false); }} />
          <div className="range-ends"><span>Tanpa perubahan</span><span>Intervensi tinggi</span></div>
          <label className="form-label scenario-label" htmlFor="scenario">Skenario intervensi</label>
          <select id="scenario" className="form-select"><option>Penguatan destinasi utara</option><option>Perlindungan lingkungan</option><option>Konservasi berbasis komunitas</option></select>
          <button className="button button-dark button-wide" onClick={() => setSimulationRun(true)}><Sparkles size={15} /> Jalankan simulasi</button>
          {simulationRun && <div className="simulation-result"><strong>Hasil skenario demo</strong><div><span>Indeks pemerataan</span><b>+{Math.round(redistribution * 0.34)} poin</b></div><div><span>Tekanan selatan</span><b>−{Math.round(redistribution * 0.22)} poin</b></div><small>Estimasi matematis sederhana untuk demo, bukan dampak yang dijamin.</small></div>}
        </aside>
      </div>
    </>
  );
}

function EnvironmentModule() {
  const [filter, setFilter] = useState("Semua");
  const records = destinations.map((item) => ({ ...item, risk: item.pressure > 75 ? "Kritis" : item.pressure > 50 ? "Tinggi" : item.pressure > 25 ? "Sedang" : "Rendah" }));
  const filtered = records.filter((item) => filter === "Semua" || item.risk === filter);
  const criticalCount = records.filter((item) => item.risk === "Kritis").length;
  const highCount = records.filter((item) => item.risk === "Tinggi").length;
  return (
    <>
      <PageHeading module="environment" />
      <div className="metric-grid">
        <MetricCard label="Sinyal kritis" value={`${criticalCount} lokasi`} detail="skor demo 76–100" icon={ShieldAlert} tone="red" />
        <MetricCard label="Perlu pemantauan" value={`${highCount} lokasi`} detail="skor demo 51–75" icon={Activity} tone="gold" />
        <MetricCard label="Indikator terhubung" value="4 jenis" detail="sampah, air, lahan, kepadatan" icon={Leaf} tone="green" />
        <MetricCard label="Kapasitas terukur" value="Belum ada" detail="perlu kajian ilmiah per lokasi" icon={CircleHelp} tone="blue" />
      </div>
      <div className="two-column-grid environment-grid">
        <section className="panel risk-list-panel">
          <SectionTitle title="Peringkat sinyal tekanan" detail="Skor komposit demonstrasi · bukan daya dukung terukur" action={<label className="select-control compact-select"><Filter size={14} /><select aria-label="Filter tingkat tekanan" value={filter} onChange={(event) => setFilter(event.target.value)}><option>Semua</option><option>Kritis</option><option>Tinggi</option><option>Sedang</option><option>Rendah</option></select><ChevronDown size={13} /></label>} />
          <div className="risk-table">
            <div className="risk-table-head"><span>DESTINASI</span><span>SKOR DEMO</span><span>KLASIFIKASI</span></div>
            {filtered.sort((a, b) => b.pressure - a.pressure).map((item) => <div className="risk-table-row" key={item.name}><div><strong>{item.name}</strong><small>{item.district}</small></div><div className="risk-score"><div className="tiny-meter"><span style={{ width: `${item.pressure}%` }} /></div><b>{item.pressure}</b></div><span className={`risk-pill risk-${item.risk === "Kritis" || item.risk === "Tinggi" ? "high" : item.risk === "Sedang" ? "medium" : "low"}`}>{item.risk}</span></div>)}
          </div>
        </section>
        <section className="panel methodology-panel">
          <div className="methodology-icon"><Leaf size={19} /></div><h2>Cara membaca skor</h2><p>Skor 0–100 di sini adalah komposit demonstrasi dari indikator kepadatan, sampah, air, dan tekanan lahan. Nilai ini bukan hasil pengukuran lingkungan aktual dan tidak sama dengan batas daya dukung ilmiah.</p>
          <div className="risk-scale"><div><span className="scale-low" />0–25<small>Rendah</small></div><div><span className="scale-mid" />26–50<small>Sedang</small></div><div><span className="scale-high" />51–75<small>Tinggi</small></div><div><span className="scale-critical" />76–100<small>Kritis</small></div></div>
          <div className="data-caveat"><ShieldAlert size={15} /><span>Perlu data sumber, metode tervalidasi, dan verifikasi lapangan sebelum dipakai sebagai dasar intervensi.</span></div>
        </section>
      </div>
    </>
  );
}

function PwaModule() {
  const programs = [
    { name: "Pemulihan ekosistem pesisir", location: "Buleleng", amount: "Rp 4,2 M", progress: 68, state: "Berjalan" },
    { name: "Pengurangan sampah destinasi", location: "Badung", amount: "Rp 3,6 M", progress: 42, state: "Berjalan" },
    { name: "Pemantauan habitat laut", location: "Karangasem", amount: "Rp 2,1 M", progress: 83, state: "Berjalan" },
    { name: "Edukasi konservasi komunitas", location: "Tabanan", amount: "Rp 1,4 M", progress: 25, state: "Persiapan" },
  ];
  const exportCsv = () => downloadCsv("sagara-pendanaan-demo.csv", ["Program", "Wilayah", "Nilai simulasi", "Progres simulasi"], programs.map(({ name, location, amount, progress }) => [name, location, amount, `${progress}%`]));
  return (
    <>
      <PageHeading module="pwa" />
      <div className="pwa-disclaimer"><Wallet size={16} /><span>Data pendanaan berikut adalah catatan simulasi. SAGARA tidak terhubung langsung ke Love Bali dan tidak mengalokasikan dana.</span></div>
      <div className="metric-grid">
        <MetricCard label="Pencatatan PWA demo" value="Rp 12,4 M" detail="nilai simulasi, bukan penerimaan resmi" icon={Wallet} tone="green" />
        <MetricCard label="Program konservasi" value="4 program" detail="alokasi demonstrasi" icon={Leaf} tone="gold" />
        <MetricCard label="Progres rata-rata" value="55%" detail="rata-rata catatan simulasi" icon={TrendingUp} tone="blue" />
        <MetricCard label="Kepatuhan pembayaran" value="—" detail="tidak tersedia pada data demo" icon={ShieldAlert} tone="red" />
      </div>
      <section className="panel funding-table-panel">
        <SectionTitle title="Pendanaan & pelaksanaan konservasi" detail="Alur: kebutuhan wilayah → program → pemantauan dampak" action={<button className="button button-outline button-small" onClick={exportCsv}><Download size={14} /> Unduh CSV</button>} />
        <div className="funding-flow"><div><span className="flow-icon"><Target size={17} /></span><b>Prioritas lokasi</b><small>Identifikasi kebutuhan</small></div><ArrowRight size={16} /><div><span className="flow-icon"><Wallet size={17} /></span><b>Informasi dana</b><small>Data simulasi PWA</small></div><ArrowRight size={16} /><div><span className="flow-icon"><Leaf size={17} /></span><b>Program konservasi</b><small>Pelaksanaan dipantau</small></div></div>
        <div className="program-list">{programs.map((program) => <div className="program-row" key={program.name}><div className="program-title"><strong>{program.name}</strong><small>{program.location}</small></div><b className="program-amount">{program.amount}</b><div className="program-progress"><div className="tiny-meter"><span style={{ width: `${program.progress}%` }} /></div><small>{program.progress}% simulasi</small></div><span className={`status-pill ${program.state === "Berjalan" ? "status-green" : "status-gold"}`}>{program.state}</span></div>)}</div>
      </section>
    </>
  );
}

function CommunityModule() {
  const { interventions, reports, addReport, advanceReport } = useDemoData();
  const [submitted, setSubmitted] = useState(false);
  const [place, setPlace] = useState("");
  const [summary, setSummary] = useState("");
  const [category, setCategory] = useState("Sampah");
  const [documentationName, setDocumentationName] = useState("");
  function submitReport(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!place.trim() || !summary.trim()) return;
    addReport({
      place: place.trim(),
      category,
      summary: summary.trim(),
      ...(documentationName ? { documentationName } : {}),
    });
    setPlace(""); setSummary(""); setDocumentationName(""); setSubmitted(true);
  }
  return (
    <>
      <PageHeading module="community" />
      <div className="metric-grid">
        <MetricCard label="Direktori kelompok STT" value="Belum tersedia" detail="belum terhubung ke direktori mitra" icon={Users} tone="green" />
        <MetricCard label="Laporan komunitas" value={`${reports.length}`} detail="laporan dalam demo lokal ini" icon={MapPin} tone="gold" />
        <MetricCard label="Intervensi konservasi" value={`${interventions.filter((item) => item.category === "Konservasi").length}`} detail="tercatat dalam alur demo" icon={Leaf} tone="blue" />
        <MetricCard label="Menunggu tinjauan" value={`${reports.filter((report) => report.state === "Dikirim" || report.state === "Ditinjau").length}`} detail="laporan demo yang belum disetujui" icon={CircleHelp} tone="red" />
      </div>
      <div className="community-grid">
        <section className="panel report-form-panel">
          <SectionTitle title="Kirim laporan lapangan" detail="Data disimpan di browser ini untuk alur demonstrasi; jangan masukkan data pribadi." />
          {submitted && <div className="inline-success"><CheckCircle2 size={16} /> Laporan ditambahkan ke daftar demonstrasi.</div>}
          <form onSubmit={submitReport} className="report-form">
            <label className="form-label" htmlFor="report-place">Lokasi laporan</label>
            <input id="report-place" className="form-input" placeholder="Contoh: Pantai Pemuteran" value={place} onChange={(event) => setPlace(event.target.value)} required />
            <label className="form-label" htmlFor="report-category">Kategori</label>
            <select id="report-category" className="form-select" value={category} onChange={(event) => setCategory(event.target.value)}><option>Sampah</option><option>Keramaian</option><option>Kualitas air</option><option>Konservasi</option><option>Lainnya</option></select>
            <label className="form-label" htmlFor="report-summary">Ringkasan temuan</label>
            <textarea id="report-summary" className="form-input form-textarea" placeholder="Jelaskan kondisi, waktu, dan dampak yang terlihat." value={summary} onChange={(event) => setSummary(event.target.value)} required />
            <label className="upload-field"><Plus size={16} /><span>Dokumentasi foto (nama berkas saja; tidak diunggah)</span><input type="file" accept="image/*" onChange={(event) => setDocumentationName(event.target.files?.[0]?.name ?? "")} /></label>
            <button type="submit" className="button button-dark button-wide">Kirim laporan <ArrowRight size={15} /></button>
          </form>
        </section>
        <section className="panel reports-list-panel">
          <SectionTitle title="Laporan terbaru" detail="Alur: dikirim → ditinjau → disetujui → berjalan → selesai" />
          <div className="community-reports">{reports.map((report) => {
            const nextAction: Record<string, string> = {
              Dikirim: "Tandai ditinjau",
              Ditinjau: "Setujui laporan",
              Disetujui: "Mulai tindak lanjut",
              "Dalam proses": "Tandai selesai",
            };
            const statusClass = report.state === "Dikirim" ? "status-gold" : report.state === "Ditinjau" ? "status-blue" : "status-green";
            return <article className="community-report" key={report.id}><div className="report-type-icon"><Leaf size={16} /></div><div><div className="report-meta"><b>{report.place}</b><span>{report.category}</span></div><p>{report.summary}</p>{report.documentationName && <small className="report-documentation">Dokumentasi: {report.documentationName} · nama berkas saja</small>}<div className="report-bottom"><small>{report.createdAt} · Demo lokal</small><span className={`status-pill ${statusClass}`}>{report.state}</span></div>{report.interventionId && <Link className="report-follow-up" href="/dashboard/interventions">Terhubung ke intervensi {report.interventionId.replace("community-", "")} <ArrowRight size={12} /></Link>}{nextAction[report.state] && <button className="review-report-button" onClick={() => advanceReport(report.id)}>{nextAction[report.state]} <ArrowRight size={12} /></button>}</div></article>;
          })}</div>
          {reports.length === 0 && <div className="module-empty">Belum ada laporan. Kirim laporan lapangan untuk memulai.</div>}
          <Link className="text-link community-follow-up" href="/dashboard/interventions">Lihat tindak lanjut intervensi <ArrowRight size={14} /></Link>
        </section>
      </div>
    </>
  );
}

function InterventionsModule() {
  const { interventions, addDraftIntervention, updateIntervention } = useDemoData();
  const [query, setQuery] = useState("");
  const visible = interventions.filter((item) => `${item.title} ${item.place} ${item.category}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <PageHeading module="interventions" />
      <div className="intervention-flow"><span className="flow-done">Analisis</span><ArrowRight size={14} /><span className="flow-current">Tinjauan pemerintah</span><ArrowRight size={14} /><span>Persetujuan</span><ArrowRight size={14} /><span>Pelaksanaan</span><ArrowRight size={14} /><span>Evaluasi</span></div>
      <section className="panel intervention-panel">
        <SectionTitle title="Pemantauan intervensi" detail="Rancangan dari rekomendasi dan draf manual; status disimpan lokal" action={<button className="button button-dark button-small" onClick={addDraftIntervention}><Plus size={14} /> Buat rancangan</button>} />
        <div className="table-controls"><label className="table-search"><Search size={15} /><input placeholder="Cari intervensi atau wilayah" value={query} onChange={(event) => setQuery(event.target.value)} /></label></div>
        <div className="intervention-table"><div className="intervention-head"><span>INTERVENSI</span><span>KATEGORI</span><span>PENANGGUNG JAWAB</span><span>PROGRES DEMO</span><span>STATUS</span><span>AKSI TINJAUAN</span></div>
          {visible.map((item) => <div className="intervention-row" key={item.id}>
            <div className="intervention-name"><strong>{item.title}</strong><small><MapPin size={12} /> {item.place}</small><small>Anggaran indikatif: {item.budget}</small>{item.sourceReportId && <small className="linked-report-label">Dari laporan komunitas demo</small>}<details className="intervention-evidence"><summary>Lihat masalah dan bukti</summary><p>{item.problem}</p><small>{item.evidence.length ? item.evidence.join(" · ") : "Belum ada indikator pendukung."}</small><p>Hasil yang diharapkan: {item.outcome}</p></details></div>
            <span className="category-chip">{item.category}</span>
            <div className="assignment-cell"><label><span>Instansi</span><select aria-label={`Instansi penanggung jawab ${item.title}`} value={item.lead} onChange={(event) => updateIntervention(item.id, { lead: event.target.value })}><option>Dinas Pariwisata</option><option>Dinas Lingkungan</option><option>Bappeda</option><option>Belum ditugaskan</option></select></label><label><span>Mitra</span><select aria-label={`Mitra komunitas ${item.title}`} value={item.partner} onChange={(event) => updateIntervention(item.id, { partner: event.target.value })}><option>STT setempat</option><option>STT Pemuteran</option><option>STT Canggu</option><option>STT Munduk</option><option>Pengelola destinasi</option><option>Belum ditugaskan</option></select></label></div>
            <div className="table-progress"><div className="tiny-meter"><span style={{ width: `${item.progress}%` }} /></div><small>{item.progress}%</small></div>
            <span className={`status-pill ${item.state === "Berjalan" || item.state === "Selesai" ? "status-green" : item.state === "Perencanaan" || item.state === "Disetujui untuk perencanaan" ? "status-blue" : item.state === "Ditolak" ? "status-red" : "status-gold"}`}>{item.state}</span>
            <div className="row-actions"><button aria-label={`Setujui ${item.title}`} title="Setujui untuk perencanaan" className="approve-button" onClick={() => updateIntervention(item.id, { state: "Perencanaan" })}><Check size={14} /></button><button aria-label={`Tambah progres ${item.title}`} title="Tambah progres 10%" className="progress-button" disabled={item.state === "Menunggu" || item.state === "Ditolak" || item.state === "Selesai"} onClick={() => { const progress = Math.min(100, item.progress + 10); updateIntervention(item.id, { progress, state: progress === 100 ? "Selesai" : "Berjalan" }); }}><ArrowUpRight size={14} /></button><button aria-label={`Tolak ${item.title}`} title="Tolak rancangan" className="reject-button" onClick={() => updateIntervention(item.id, { state: "Ditolak" })}><X size={14} /></button></div>
          </div>)}
          {visible.length === 0 && <div className="module-empty">Tidak ada intervensi yang cocok dengan pencarian.</div>}
        </div>
        <p className="table-footnote"><ShieldAlert size={14} /> Aksi dan penugasan disimpan hanya pada browser ini. Bukan persetujuan kebijakan atau alokasi dana nyata.</p>
      </section>
    </>
  );
}

function ImpactModule() {
  const { interventions, reports } = useDemoData();
  const indicators = [
    { sdg: "SDG 8", title: "Peluang ekonomi lokal", detail: "Partisipasi usaha dan komunitas pada program", measured: "Belum terukur", icon: TrendingUp, tone: "gold" },
    { sdg: "SDG 11", title: "Pengelolaan destinasi", detail: "Intervensi yang menghubungkan risiko dengan lokasi", measured: `${interventions.length} intervensi demo`, icon: Building2, tone: "green" },
    { sdg: "SDG 12", title: "Praktik wisata bertanggung jawab", detail: "Kegiatan pengurangan sampah dan konservasi", measured: "12 aktivitas demo", icon: Leaf, tone: "blue" },
    { sdg: "SDG 17", title: "Kemitraan multipihak", detail: "Kolaborasi pemerintah, STT, dan pengelola", measured: `${reports.length} laporan komunitas`, icon: Users, tone: "red" },
  ];
  return (
    <>
      <PageHeading module="impact" />
      <div className="impact-intro"><div className="sdg-wheel"><GlobeIcon /></div><div><h2>Dari intervensi menuju dampak</h2><p>Indikator di bawah memetakan jenis kontribusi SAGARA terhadap SDGs. Ini bukan persentase capaian resmi. Dampak perlu dinilai dengan baseline, metode, dan data terverifikasi.</p></div></div>
      <div className="impact-grid">{indicators.map((item) => { const Icon = item.icon; return <article className="panel impact-card" key={item.sdg}><div className={`sdg-icon sdg-${item.tone}`}><Icon size={18} /></div><span className="sdg-label">{item.sdg}</span><h3>{item.title}</h3><p>{item.detail}</p><div className="impact-measure"><span>Status indikator</span><b>{item.measured}</b></div><div className="impact-unverified"><ShieldAlert size={13} /> Bukan capaian resmi</div></article>; })}</div>
      <section className="panel impact-method"><div className="impact-method-icon"><CircleHelp size={18} /></div><div><h2>Kerangka pengukuran</h2><p>Tetapkan baseline tiap wilayah, dokumentasikan sumber dan periode data, lalu evaluasi perubahan setelah intervensi. Pisahkan output kegiatan (misalnya jumlah pelatihan) dari dampak (misalnya pendapatan lokal atau kualitas habitat).</p></div><Link href="/dashboard/reports" className="text-link">Buka pusat laporan <ArrowRight size={14} /></Link></section>
    </>
  );
}

function ReportsModule() {
  const { interventions, reports: communityReports } = useDemoData();
  const reportCatalog = [
    { title: "Ketimpangan spasial pariwisata", detail: "Konsentrasi wilayah dan indikator pembanding", format: "CSV" },
    { title: "Prioritas pengembangan wilayah", detail: "Potensi, kesiapan, dan kebutuhan validasi", format: "CSV" },
    { title: "Tekanan lingkungan", detail: "Skor demo dan catatan metodologi", format: "CSV" },
    { title: "Pemantauan pendanaan konservasi", detail: "Alokasi dan progres simulasi program", format: "CSV" },
    { title: "Partisipasi komunitas", detail: "Laporan dan kegiatan demonstrasi", format: "CSV" },
    { title: "Dampak intervensi & SDGs", detail: "Indikator output dan kebutuhan evaluasi", format: "CSV" },
  ];
  return (
    <>
      <PageHeading module="reports" />
      <div className="reports-disclaimer"><ShieldAlert size={16} /> Berkas yang diunduh berlabel data simulasi. PDF belum tersedia pada prototipe ini; gunakan cetak browser untuk menyimpan tampilan sebagai PDF.</div>
      <div className="report-catalog">{reportCatalog.map((report, index) => <article className="panel report-card" key={report.title}><div className="report-file-icon"><BarChart3 size={18} /></div><div className="report-card-copy"><span>LAPORAN {String(index + 1).padStart(2, "0")}</span><h3>{report.title}</h3><p>{report.detail}</p></div><span className="file-format">{report.format}</span><button className="icon-button download-icon" aria-label={`Unduh ${report.title}`} onClick={() => {
        const interventionRows = interventions.map((item) => [item.title, item.place, item.category, item.lead, item.partner, item.state, `${item.progress}%`, "SIMULASI"]);
        const communityRows = communityReports.map((item) => [item.place, item.category, item.summary, item.state, item.createdAt, item.documentationName ?? "", "SIMULASI"]);
        if (index === 4) {
          downloadCsv("sagara-partisipasi-komunitas-demo.csv", ["Lokasi", "Kategori", "Laporan", "Status", "Tanggal", "Dokumentasi", "Jenis data"], communityRows);
        } else if (index === 5 || index === 1) {
          downloadCsv(`sagara-intervensi-dampak-${index + 1}-demo.csv`, ["Intervensi", "Wilayah", "Kategori", "Instansi", "Mitra komunitas", "Status", "Progres", "Jenis data"], interventionRows);
        } else {
          downloadCsv(`sagara-laporan-${index + 1}-demo.csv`, ["Laporan", "Keterangan", "Status data"], [[report.title, report.detail, "SIMULASI"]]);
        }
      }}><Download size={17} /></button></article>)}</div>
    </>
  );
}

function SettingsModule() {
  const { resetDemoData } = useDemoData();
  const [email, setEmail] = useState(true);
  const [weekly, setWeekly] = useState(false);
  const [density, setDensity] = useState("Nyaman");
  return (
    <>
      <PageHeading module="settings" />
      <div className="settings-layout">
        <section className="panel settings-panel" data-density={density === "Ringkas" ? "compact" : "comfortable"}><SectionTitle title="Preferensi tampilan" detail="Pengaturan lokal untuk sesi demonstrasi" />
          <div className="setting-row"><div><strong>Kepadatan tampilan</strong><small>Atur jarak antar elemen pada tabel.</small></div><select className="form-select setting-select" value={density} onChange={(event) => setDensity(event.target.value)}><option>Nyaman</option><option>Ringkas</option></select></div>
          <div className="setting-row"><div><strong>Pembaruan rekomendasi</strong><small>Tampilkan pemberitahuan untuk pembaruan analisis.</small></div><button role="switch" aria-checked={email} aria-label="Pemberitahuan rekomendasi" className={`toggle ${email ? "toggle-on" : ""}`} onClick={() => setEmail(!email)}><span /></button></div>
          <div className="setting-row"><div><strong>Ringkasan mingguan</strong><small>Contoh preferensi notifikasi, tidak mengirim pesan.</small></div><button role="switch" aria-checked={weekly} aria-label="Ringkasan mingguan" className={`toggle ${weekly ? "toggle-on" : ""}`} onClick={() => setWeekly(!weekly)}><span /></button></div>
        </section>
        <section className="panel settings-data-panel"><div className="settings-data-icon"><ShieldAlert size={18} /></div><h2>Mode demonstrasi</h2><p>Rekomendasi, intervensi, dan laporan disimpan di penyimpanan browser. Belum ada integrasi autentikasi, basis data, PostGIS, atau sumber data pemerintah.</p><div className="settings-data-list"><span>Status data</span><b><i className="legend-dot gold-dot" /> SIMULASI</b><span>Integrasi resmi</span><b>Belum tersedia</b></div><button className="button button-outline button-small reset-demo-button" onClick={() => { if (window.confirm("Hapus perubahan demonstrasi dan pulihkan data awal di browser ini?")) resetDemoData(); }}>Pulihkan data awal</button><Link href="/" className="text-link">Kembali ke beranda publik <ArrowRight size={14} /></Link></section>
      </div>
    </>
  );
}

function GlobeIcon() {
  return <Globe2 size={24} />;
}

function downloadCsv(filename: string, header: string[], rows: string[][]) {
  const quote = (value: string) => `"${value.replaceAll('"', '""')}"`;
  const content = [header, ...rows].map((row) => row.map(quote).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF", content], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function DashboardContent({ module }: { module: ModuleKey }) {
  const content = useMemo(() => {
    switch (module) {
      case "overview": return <Overview />;
      case "spatial": return <SpatialModule />;
      case "equity": return <EquityModule />;
      case "ai": return <AiModule />;
      case "environment": return <EnvironmentModule />;
      case "pwa": return <PwaModule />;
      case "community": return <CommunityModule />;
      case "interventions": return <InterventionsModule />;
      case "impact": return <ImpactModule />;
      case "reports": return <ReportsModule />;
      case "settings": return <SettingsModule />;
      default: return <Overview />;
    }
  }, [module]);
  return <div key={module} className="module-content">{content}</div>;
}
