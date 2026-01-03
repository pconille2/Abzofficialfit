import { useEffect, useState } from 'react';
import { Dumbbell, Target, Apple, Zap, Users, Trophy, ArrowRight, CheckCircle, Calendar, Video, Play } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface ServicesProps {
  onNavigate: (page: string) => void;
}

interface SiteContent {
  section: string;
  key: string;
  value: string | null;
}

interface TrainingService {
  id: string;
  title: string;
  icon: string;
  price: number;
  duration_unit: string;
  description: string;
  features: string[];
  image_url: string;
  display_order: number;
  is_active: boolean;
}

interface TrainingPackage {
  id: string;
  name: string;
  price: number;
  savings_text: string;
  description: string;
  sessions: number;
  features: string[];
  is_popular: boolean;
  display_order: number;
  is_active: boolean;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Dumbbell,
  Trophy,
  Target,
  Zap,
  Users,
};

export default function Services({ onNavigate }: ServicesProps) {
  const [services, setServices] = useState<TrainingService[]>([]);
  const [packages, setPackages] = useState<TrainingPackage[]>([]);
  const [content, setContent] = useState<SiteContent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [servicesRes, packagesRes, contentRes] = await Promise.all([
        supabase.from('training_services').select('*').eq('is_active', true).order('display_order'),
        supabase.from('training_packages').select('*').eq('is_active', true).order('display_order'),
        supabase.from('site_content').select('*'),
      ]);

      if (servicesRes.data) setServices(servicesRes.data);
      if (packagesRes.data) setPackages(packagesRes.data);
      if (contentRes.data) setContent(contentRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getContent = (section: string, key: string, fallback: string = ''): string => {
    const item = content.find((c) => c.section === section && c.key === key);
    return item?.value || fallback;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center pt-20">
        <div className="text-premium-gold-500 text-xl">Loading services...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 bg-black">
      <section className="py-24 bg-gradient-to-b from-black to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-block bg-premium-gold-500 px-4 py-2 rounded-full mb-6">
            <span className="text-black font-bold uppercase text-sm tracking-wider">{getContent('services_page', 'hero_tag', 'Elite Training Programs')}</span>
          </div>
          <h1 className="text-6xl font-black text-white mb-6 uppercase tracking-tight">
            {getContent('services_page', 'hero_title', 'Training')} <span className="text-premium-gold-500">Services</span>
          </h1>
          <div className="w-24 h-1 bg-premium-gold-500 mx-auto mb-8"></div>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8">
            {getContent('services_page', 'hero_subtitle', 'Choose from elite training programs designed to unlock your full potential and achieve extraordinary results')}
          </p>
          <button
            onClick={() => onNavigate('booking')}
            className="bg-premium-gold-500 text-black px-10 py-4 rounded-lg font-bold hover:bg-premium-gold-400 transition-all transform hover:scale-105 uppercase tracking-wide shadow-2xl shadow-premium-gold-500/30 inline-flex items-center space-x-2"
          >
            <span>Book Now</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </section>

      <section className="py-20 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-20">
            {services.map((service, index) => (
              <div
                key={index}
                className={`grid lg:grid-cols-2 gap-12 items-center ${
                  index % 2 === 1 ? 'lg:grid-flow-dense' : ''
                }`}
              >
                <div className={index % 2 === 1 ? 'lg:col-start-2' : ''}>
                  <div className="bg-premium-gold-500 w-16 h-16 rounded-full flex items-center justify-center mb-6">
                    {(() => {
                      const IconComponent = ICON_MAP[service.icon] || Dumbbell;
                      return <IconComponent className="h-8 w-8 text-black" />;
                    })()}
                  </div>
                  <h2 className="text-4xl font-black text-white mb-4 uppercase tracking-tight">{service.title}</h2>
                  <div className="mb-6">
                    <span className="text-5xl font-black text-premium-gold-500">
                      CHF {(service.price / 100).toFixed(0)}
                    </span>
                    <span className="text-gray-400 text-lg ml-2">{service.duration_unit}</span>
                  </div>
                  <p className="text-xl text-gray-300 mb-8">{service.description}</p>
                  <ul className="space-y-4 mb-8">
                    {service.features.map((feature, fIndex) => (
                      <li key={fIndex} className="flex items-start space-x-3">
                        <CheckCircle className="h-6 w-6 text-premium-gold-500 flex-shrink-0 mt-1" />
                        <span className="text-gray-300 text-lg">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => onNavigate('booking')}
                    className="bg-premium-gold-500 text-black px-8 py-4 rounded-lg font-bold hover:bg-premium-gold-400 transition-all inline-flex items-center space-x-2 uppercase tracking-wide transform hover:scale-105"
                  >
                    <span>Book Now</span>
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </div>
                <div className={index % 2 === 1 ? 'lg:col-start-1 lg:row-start-1' : ''}>
                  <div className="relative">
                    <div className="absolute inset-0 bg-premium-gold-500 rounded-2xl transform rotate-3"></div>
                    <img
                      src={service.image_url}
                      alt={service.title}
                      className="relative rounded-2xl w-full h-[500px] object-cover border-4 border-black shadow-2xl"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-black text-white mb-4 uppercase tracking-tight">
              {getContent('services_packages', 'section_title', 'Training')} <span className="text-premium-gold-500">Packages</span>
            </h2>
            <div className="w-24 h-1 bg-premium-gold-500 mx-auto mb-8"></div>
            <p className="text-xl text-gray-400">{getContent('services_packages', 'section_subtitle', 'Save more with bundled training packages')}</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {packages.map((pkg, index) => (
              <div
                key={index}
                className={`bg-gray-900 border-2 rounded-2xl p-8 relative ${
                  pkg.is_popular ? 'border-premium-gold-500 transform scale-105' : 'border-gray-800'
                }`}
              >
                {pkg.is_popular && (
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <span className="bg-premium-gold-500 text-black px-6 py-2 rounded-full text-sm font-black uppercase tracking-wide">
                      Most Popular
                    </span>
                  </div>
                )}
                <div className="text-center mb-6">
                  <h3 className="text-3xl font-black text-white mb-2 uppercase">{pkg.name}</h3>
                  <p className="text-gray-400">{pkg.description}</p>
                </div>
                <div className="text-center mb-6">
                  <span className="text-5xl font-black text-premium-gold-500">
                    CHF {(pkg.price / 100).toFixed(0)}
                  </span>
                  <p className="text-green-500 font-bold mt-2">{pkg.savings_text}</p>
                </div>
                <ul className="space-y-4 mb-8">
                  {pkg.features.map((feature, fIndex) => (
                    <li key={fIndex} className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-premium-gold-500 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-300">{feature}</span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => onNavigate('booking')}
                  className={`w-full py-4 rounded-lg font-bold transition-all uppercase tracking-wide ${
                    pkg.is_popular
                      ? 'bg-premium-gold-500 text-black hover:bg-premium-gold-400'
                      : 'bg-gray-800 text-white hover:bg-gray-700'
                  }`}
                >
                  Get Started
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-black text-white mb-4 uppercase tracking-tight">
              Video <span className="text-premium-gold-500">Training</span>
            </h2>
            <div className="w-24 h-1 bg-premium-gold-500 mx-auto mb-8"></div>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Train anywhere, anytime with personalized video training programs designed specifically for your goals
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="bg-premium-gold-500 w-16 h-16 rounded-full flex items-center justify-center mb-6">
                <Video className="h-8 w-8 text-black" />
              </div>
              <h3 className="text-4xl font-black text-white mb-4 uppercase tracking-tight">Remote Coaching</h3>
              <div className="mb-6">
                <span className="text-5xl font-black text-premium-gold-500">CHF 150</span>
                <span className="text-gray-400 text-lg ml-2">per month</span>
              </div>
              <p className="text-xl text-gray-300 mb-8">
                Get expert guidance from anywhere with customized video training plans, form reviews, and ongoing support.
              </p>
              <ul className="space-y-4 mb-8">
                <li className="flex items-start space-x-3">
                  <CheckCircle className="h-6 w-6 text-premium-gold-500 flex-shrink-0 mt-1" />
                  <span className="text-gray-300 text-lg">Personalized video workout programs</span>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle className="h-6 w-6 text-premium-gold-500 flex-shrink-0 mt-1" />
                  <span className="text-gray-300 text-lg">Weekly form check and feedback</span>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle className="h-6 w-6 text-premium-gold-500 flex-shrink-0 mt-1" />
                  <span className="text-gray-300 text-lg">Nutrition guidance and meal planning</span>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle className="h-6 w-6 text-premium-gold-500 flex-shrink-0 mt-1" />
                  <span className="text-gray-300 text-lg">24/7 messaging support</span>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle className="h-6 w-6 text-premium-gold-500 flex-shrink-0 mt-1" />
                  <span className="text-gray-300 text-lg">Progress tracking and adjustments</span>
                </li>
              </ul>
              <button
                onClick={() => onNavigate('booking')}
                className="bg-premium-gold-500 text-black px-8 py-4 rounded-lg font-bold hover:bg-premium-gold-400 transition-all inline-flex items-center space-x-2 uppercase tracking-wide transform hover:scale-105"
              >
                <span>Get Started</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-premium-gold-500 rounded-2xl transform -rotate-3"></div>
              <div className="relative rounded-2xl bg-gray-900 border-4 border-black shadow-2xl overflow-hidden h-[500px] flex items-center justify-center">
                <div className="text-center">
                  <div className="bg-premium-gold-500 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Play className="h-12 w-12 text-black fill-black ml-1" />
                  </div>
                  <p className="text-white text-2xl font-bold">Train From Anywhere</p>
                  <p className="text-gray-400 mt-2">Professional coaching at your fingertips</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-black border-2 border-premium-gold-500 rounded-2xl p-12">
            <Calendar className="h-16 w-16 text-premium-gold-500 mx-auto mb-6" />
            <h2 className="text-4xl font-black text-white mb-6 uppercase">
              {getContent('services_consultation', 'title', 'Schedule A')} <span className="text-premium-gold-500">Free Consultation</span>
            </h2>
            <p className="text-xl text-gray-300 mb-8">
              {getContent('services_consultation', 'description', 'Not sure which program is right for you? Book a free 15-minute consultation to discuss your goals and find the perfect training approach.')}
            </p>
            <button
              onClick={() => onNavigate('booking')}
              className="bg-premium-gold-500 text-black px-12 py-5 rounded-lg text-lg font-bold hover:bg-premium-gold-400 transition-all transform hover:scale-105 uppercase tracking-wide shadow-2xl shadow-premium-gold-500/30"
            >
              {getContent('services_consultation', 'button_text', 'Book Free Consultation')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
