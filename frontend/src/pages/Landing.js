import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Users, Calendar, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';

const Landing = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Calendar,
      title: 'Kolay Program Oluşturma',
      description: 'Birkaç adımda hedefine uygun program oluştur'
    },
    {
      icon: Timer,
      title: 'Günlük Takip',
      description: 'Bugün ne çalışacağını net gör, ilerlemeni takip et'
    },
    {
      icon: Users,
      title: 'Birlikte Çalış',
      description: 'Online odalarda arkadaşlarınla beraber odaklan'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="container mx-auto px-4 md:px-8 py-16 md:py-24">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex justify-center mb-6">
              <div className="inline-flex items-center gap-2 bg-secondary/10 text-primary px-4 py-2 rounded-full text-sm font-medium">
                <Sparkles className="w-4 h-4" />
                YKS Öğrencileri İçin
              </div>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-text-primary mb-6 tracking-tight" data-testid="hero-title">
              Program yapmak zor değil.<br />
              Kolaylaştırılmış sistemle hemen başla.
            </h1>
            
            <p className="text-lg md:text-xl text-text-secondary mb-8 leading-relaxed" data-testid="hero-subtitle">
              Bugün ne çalışacağını düşünme. Biz senin için sadeleştirdik.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={() => navigate('/profile')}
                className="bg-primary hover:bg-primary-hover text-white rounded-full px-8 py-6 text-lg font-medium shadow-soft hover:shadow-hover hover:-translate-y-0.5 transition-all"
                data-testid="create-program-btn"
              >
                Programı Oluştur
              </Button>
              <Button
                onClick={() => navigate('/rooms')}
                className="bg-secondary/10 text-primary hover:bg-secondary/20 rounded-full px-8 py-6 text-lg font-medium transition-all"
                data-testid="join-rooms-btn"
              >
                Online Odalara Katıl
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 md:px-8 py-16">
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white border border-border/60 rounded-2xl p-6 hover:border-primary/20 transition-colors shadow-card"
                data-testid={`feature-card-${index}`}
              >
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-heading font-semibold text-text-primary mb-2">
                  {feature.title}
                </h3>
                <p className="text-text-secondary leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Landing;