import { Link } from "react-router-dom";
import { Package, Truck, MapPin, Shield, Clock, Users, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import heroImage from "@/assets/hero-delivery.jpg";

const features = [
  {
    icon: Clock,
    title: "Entregas Rápidas",
    description: "Conecte-se com entregadores próximos e receba suas encomendas em tempo recorde.",
  },
  {
    icon: Shield,
    title: "Seguro & Confiável",
    description: "Entregadores verificados e rastreamento em tempo real para sua tranquilidade.",
  },
  {
    icon: MapPin,
    title: "Cobertura Nacional",
    description: "Presente em todas as províncias de Angola, de Luanda ao Moxico.",
  },
  {
    icon: Users,
    title: "Comunidade Local",
    description: "Apoie entregadores locais e fortaleça a economia da sua região.",
  },
];

const stats = [
  { value: "5.000+", label: "Entregas Realizadas" },
  { value: "500+", label: "Entregadores Activos" },
  { value: "18", label: "Províncias" },
  { value: "98%", label: "Satisfação" },
];

const steps = [
  {
    number: "01",
    title: "Faça seu Pedido",
    description: "Informe os endereços de retirada e entrega, descreva o pacote e defina o valor.",
  },
  {
    number: "02",
    title: "Entregador Aceita",
    description: "Entregadores próximos visualizam seu pedido e o mais adequado aceita a tarefa.",
  },
  {
    number: "03",
    title: "Acompanhe em Tempo Real",
    description: "Rastreie o status da sua entrega e receba notificações em cada etapa.",
  },
  {
    number: "04",
    title: "Entrega Concluída",
    description: "Receba sua encomenda e avalie o entregador para ajudar a comunidade.",
  },
];

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Entrega em Luanda"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/70 to-foreground/40" />
        </div>

        {/* Content */}
        <div className="container relative z-10 py-20">
          <div className="max-w-2xl text-background">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 backdrop-blur-sm border border-primary/30 text-sm font-medium mb-6 animate-fade-in">
              <Package className="w-4 h-4" />
              Entregas de última milha em Angola
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6 animate-fade-in" style={{ animationDelay: "0.1s" }}>
              Entregamos o que{" "}
              <span className="text-primary">Angola</span>{" "}
              precisa, onde precisar
            </h1>

            <p className="text-lg sm:text-xl opacity-80 mb-8 animate-fade-in" style={{ animationDelay: "0.2s" }}>
              Conectamos clientes a entregadores locais para entregas rápidas, seguras e acessíveis em todo o país.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 animate-fade-in" style={{ animationDelay: "0.3s" }}>
              <Link to="/new-delivery">
                <Button size="xl" variant="hero">
                  Solicitar Entrega
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to="/register">
                <Button size="xl" variant="outline" className="border-background/30 text-background hover:bg-background hover:text-foreground">
                  Seja Entregador
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce-soft">
          <div className="w-6 h-10 rounded-full border-2 border-background/30 flex items-start justify-center p-2">
            <div className="w-1 h-3 rounded-full bg-background/50" />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-primary">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center text-primary-foreground">
                <p className="text-3xl sm:text-4xl font-bold mb-1">{stat.value}</p>
                <p className="text-sm opacity-80">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 sm:py-28">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Por que escolher a AngoEntrega?
            </h2>
            <p className="text-lg text-muted-foreground">
              A plataforma de entregas pensada para as necessidades de Angola
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="glass-card rounded-2xl p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group"
              >
                <div className="w-14 h-14 rounded-2xl gradient-hero flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-7 h-7 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 sm:py-28 bg-secondary/50">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Como funciona?
            </h2>
            <p className="text-lg text-muted-foreground">
              Em 4 passos simples, sua encomenda chega ao destino
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                <div className="text-6xl font-extrabold text-primary/10 mb-4">
                  {step.number}
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>

                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-10 right-0 translate-x-1/2">
                    <ArrowRight className="w-8 h-8 text-primary/30" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 sm:py-28">
        <div className="container">
          <div className="relative overflow-hidden rounded-3xl gradient-hero p-10 sm:p-16 text-center text-primary-foreground">
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Pronto para começar?
              </h2>
              <p className="text-lg opacity-90 mb-8">
                Junte-se a milhares de angolanos que já usam a AngoEntrega para enviar e receber encomendas.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/new-delivery">
                  <Button size="xl" variant="gold">
                    Solicitar Entrega
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="xl" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                    Criar Conta Grátis
                  </Button>
                </Link>
              </div>
            </div>

            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-3xl" />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
