import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

const Track = () => {
  const [searchParams] = useSearchParams();
  const trackingCodeFromUrl = searchParams.get("code") || "";
  const [trackingCode, setTrackingCode] = useState(trackingCodeFromUrl);
  const [showTracking, setShowTracking] = useState(!!trackingCodeFromUrl);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackingCode.trim()) {
      setShowTracking(true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12">
        <div className="container max-w-6xl">
          {/* Search Form */}
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Rastrear Entrega
            </h1>
            <p className="text-muted-foreground mb-6">
              Insira o código da sua entrega para acompanhar o status em tempo real
            </p>

            <form onSubmit={handleSearch} className="flex gap-3 max-w-md mx-auto">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Ex: ANG-2026-000003"
                  className="pl-10"
                  value={trackingCode}
                  onChange={(e) => setTrackingCode(e.target.value)}
                />
              </div>
              <Button type="submit">Rastrear</Button>
            </form>
          </div>

          {/* Map */}
          {showTracking && (
            <div>
              <h3 className="text-lg font-semibold mb-4 text-foreground">Localização da Entrega</h3>
              <div className="glass-card rounded-2xl overflow-hidden aspect-video">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d63145.371096820504!2d13.191379947265625!3d-8.838333!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1a521634b2d0d9a9%3A0x6e5c7e8e8e8e8e8e!2sLuanda%2C%20Angola!5e0!3m2!1spt-BR!2sbr!4v1620000000000!5m2!1spt-BR!2sbr"
                  width="100%"
                  height="100%"
                  style={{ border: 0, minHeight: "400px" }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Mapa da entrega"
                />
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Track;
