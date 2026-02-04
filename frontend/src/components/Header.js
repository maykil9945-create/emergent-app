import { Link } from 'react-router-dom';
import { Brain } from 'lucide-react';

const Header = () => {
  return (
    <header className="backdrop-blur-xl bg-white/70 border-b border-white/20 sticky top-0 z-50">
      <div className="container mx-auto px-4 md:px-8 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group" data-testid="header-logo">
            <Brain className="w-8 h-8 text-primary group-hover:text-primary-hover transition-colors" />
            <span className="text-2xl font-heading font-bold text-text-primary">Neuron Spark</span>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Header;