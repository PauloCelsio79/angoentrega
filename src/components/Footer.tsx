import { Link } from "react-router-dom";
import { Package, Mail, Phone, MapPin, Facebook, Instagram, Twitter } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-foreground text-background py-16">
      <div className="container">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <Package className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl">
                Ango<span className="text-primary">Entrega</span>
              </span>
            </Link>
            <p className="text-sm opacity-70">
              Conectando clientes a entregadores locais para entregas rápidas e seguras em Angola.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold mb-4">Links Rápidos</h4>
            <ul className="space-y-2 text-sm opacity-70">
              <li>
                <Link to="/" className="hover:opacity-100 transition-opacity">
                  Início
                </Link>
              </li>
              <li>
                <Link to="/deliveries" className="hover:opacity-100 transition-opacity">
                  Entregas
                </Link>
              </li>
              <li>
                <Link to="/track" className="hover:opacity-100 transition-opacity">
                  Rastrear
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:opacity-100 transition-opacity">
                  Seja Entregador
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Contacto</h4>
            <ul className="space-y-3 text-sm opacity-70">
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Luanda, Angola
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                +244 923 456 789
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                info@angoentrega.ao
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-semibold mb-4">Redes Sociais</h4>
            <div className="flex gap-3">
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-background/10 flex items-center justify-center hover:bg-primary transition-colors"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-background/10 flex items-center justify-center hover:bg-primary transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-background/10 flex items-center justify-center hover:bg-primary transition-colors"
              >
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-background/10 text-center text-sm opacity-50">
          <p>© 2025 AngoEntrega. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
