import { useEffect, useState } from "react";
import { ConfigPanel } from "./components/ConfigPanel";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Location } from "./components/Location";
import { QuoteForm } from "./components/QuoteForm";
import { Reviews } from "./components/Reviews";
import { Services } from "./components/Services";
import { TrustBar } from "./components/TrustBar";
import { useConfig } from "./hooks/useConfig";
import { FloatingWhatsApp } from "./components/FloatingWhatsApp";

export default function App() {
  const { config, updateConfig, resetConfig, adminMode } = useConfig();
  const [selectedService, setSelectedService] = useState<string>("");

  useEffect(() => {
    document.title = `${config.shopName} | Sitio Web`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', `${config.shopName} en ${config.city}. Presupuestos y turnos por WhatsApp.`);
  }, [config.shopName, config.city]);

  const handleSelectService = (service: string) => {
    setSelectedService(service);
  };

  return (
    <div className="min-h-screen bg-steel-950 text-slate-100">
      <Header config={config} />
      <main>
        <Hero config={config} />
        <TrustBar />
        <Services config={config} onSelectService={handleSelectService} />
        <QuoteForm config={config} preselectedService={selectedService} />
        <Reviews />
        <Location config={config} />
      </main>
      <Footer config={config} />
      <FloatingWhatsApp config={config} />
      {adminMode && (
        <ConfigPanel config={config} onChange={updateConfig} onReset={resetConfig} />
      )}
    </div>
  );
}
