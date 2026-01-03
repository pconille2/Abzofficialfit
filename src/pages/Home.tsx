import { useEffect, useState } from 'react';
import { ArrowRight, Zap, Target, Award, Star } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface HomeProps {
  onNavigate: (page: string) => void;
}

interface SiteContent {
  section: string;
  key: string;
  value: string | null;
}

interface HomepageService {
  id: string;
  title: string;
  description: string;
  display_order: number;
  is_active: boolean;
}

export default function Home({ onNavigate }: HomeProps) {
  const [content, setContent] = useState<SiteContent[]>([]);
  const [services, setServices] = useState<HomepageService[]>([]);
  const [loading, setLoading] = useState(true);

  const testimonials = [
    {
      name: 'Marcus Johnson',
      image: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=400',
      quote: 'Abz transformed not just my body, but my entire mindset. Down 40 pounds and stronger than ever!',
      rating: 5,
      transformation: 'Lost 40 lbs',
    },
    {
      name: 'Sarah Williams',
      image: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400',
      quote: 'The boxing sessions are intense and incredibly effective. Abz pushes you to reach your potential.',
      rating: 5,
      transformation: 'Gained confidence',
    },
    {
      name: 'David Chen',
      image: 'https://images.pexels.com/photos/1516680/pexels-photo-1516680.jpeg?auto=compress&cs=tinysrgb&w=400',
      quote: 'Best trainer I have worked with. His football conditioning program took my game to the next level.',
      rating: 5,
      transformation: 'Athletic performance',
    },
  ];

  useEffect(() => {
    fetchContent();
    fetchServices();
  }, []);

  const fetchContent = async () => {
    try {
      const { data } = await supabase.from('site_content').select('*');
      if (data) setContent(data);
    } catch (error) {
      console.error('Error fetching content:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchServices = async () => {
    try {
      const { data } = await supabase
        .from('homepage_services')
        .select('*')
        .eq('is_active', true)
        .order('display_order');
      if (data) setServices(data);
    } catch (error) {
      console.error('Error fetching services:', error);
    }
  };

  const getContent = (section: string, key: string, fallback: string = ''): string => {
    const item = content.find((c) => c.section === section && c.key === key);
    return item?.value || fallback;
  };


  return (
    <div className="min-h-screen bg-black">
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 w-full h-full">
          <video
            className="absolute top-1/2 left-1/2 w-[100vw] h-[56.25vw] min-h-[100vh] min-w-[177.77vh] -translate-x-1/2 -translate-y-1/2 object-cover"
            autoPlay
            muted
            loop
            playsInline
          >
            <source src="/videos/abzlatestvideo.mp4" type="video/mp4" />
          </video>
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/90"></div>

        <div className="relative z-10 text-center px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto pt-20">
          <h1 className="text-6xl sm:text-7xl lg:text-8xl font-black text-white mb-6 leading-tight tracking-tight uppercase">
            {getContent('hero', 'title', 'Elite Boxing & Strength Training').split('&').map((part, idx, arr) => (
              <span key={idx}>
                <span className="text-premium-gold-500">{part.trim()}</span>
                {idx < arr.length - 1 && (
                  <>
                    <br />
                    <span className="text-white">&</span>
                    <br />
                  </>
                )}
              </span>
            ))}
          </h1>

          <p className="text-xl sm:text-2xl text-gray-300 mb-8 max-w-2xl mx-auto font-light">
            {getContent('hero', 'subtitle', 'Abz – Specialized coaching in boxing, strength, and muscle development for real, measurable results.')}
          </p>

          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-6">
            <button
              onClick={() => onNavigate('booking')}
              className="bg-premium-gold-500 text-black px-10 py-5 rounded-lg text-lg font-bold hover:bg-premium-gold-400 transition-all transform hover:scale-105 inline-flex items-center justify-center space-x-3 uppercase tracking-wide shadow-2xl shadow-premium-gold-500/50"
            >
              <span>{getContent('hero', 'primary_cta', 'Book Now')}</span>
              <ArrowRight className="h-6 w-6" />
            </button>
            <button
              onClick={() => onNavigate('booking')}
              className="bg-transparent border-2 border-premium-gold-500 text-premium-gold-500 px-10 py-5 rounded-lg text-lg font-bold hover:bg-premium-gold-500 hover:text-black transition-all uppercase tracking-wide"
            >
              {getContent('hero', 'secondary_cta', 'Free Consultation')}
            </button>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-b from-black to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-black text-white mb-4 uppercase tracking-tight">
              {getContent('about_home', 'section_title', 'Meet')} <span className="text-premium-gold-500">Abz</span>
            </h2>
            <div className="w-24 h-1 bg-premium-gold-500 mx-auto mb-6"></div>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              {getContent('about_home', 'description', 'Personal trainer with a background in competitive boxing, muscle-building training, and football. I combine elite athletic experience with proven training methods to help you achieve the results you want.')}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 hover:border-premium-gold-500 transition-all transform hover:scale-105">
              <div className="bg-premium-gold-500 w-16 h-16 rounded-full flex items-center justify-center mb-6">
                <Target className="h-8 w-8 text-black" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3 uppercase">
                Strength Training
              </h3>
              <p className="text-gray-400">
                Transforming lives
              </p>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 hover:border-premium-gold-500 transition-all transform hover:scale-105">
              <div className="bg-premium-gold-500 w-16 h-16 rounded-full flex items-center justify-center mb-6">
                <Zap className="h-8 w-8 text-black fill-black" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3 uppercase">
                Boxing
              </h3>
              <p className="text-gray-400">
                Elite training techniques
              </p>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 hover:border-premium-gold-500 transition-all transform hover:scale-105">
              <div className="bg-premium-gold-500 w-16 h-16 rounded-full flex items-center justify-center mb-6">
                <Award className="h-8 w-8 text-black" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3 uppercase">
                Football Experience
              </h3>
              <p className="text-gray-400">
                Conditioning to optimize athletic performance
              </p>
            </div>
          </div>

          <div className="text-center">
            <button
              onClick={() => onNavigate('about')}
              className="text-premium-gold-500 font-bold hover:text-premium-gold-400 inline-flex items-center space-x-2 text-lg uppercase tracking-wide"
            >
              <span>Learn More About Abz</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-black text-white mb-4 uppercase tracking-tight">
              {getContent('services_home', 'section_title', 'Training')} <span className="text-premium-gold-500">Services</span>
            </h2>
            <div className="w-24 h-1 bg-premium-gold-500 mx-auto mb-6"></div>
            <p className="text-xl text-gray-400">
              {getContent('services_home', 'section_subtitle', 'Elite programs designed to unlock your full potential')}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <div
                key={index}
                className="bg-black border-2 border-gray-800 rounded-xl p-8 hover:border-premium-gold-500 hover:shadow-2xl hover:shadow-premium-gold-500/20 transition-all group"
              >
                <h3 className="text-xl font-bold text-white mb-4 uppercase group-hover:text-premium-gold-500 transition-colors">
                  {service.title}
                </h3>
                <p className="text-gray-400 mb-6">{service.description}</p>
                <button
                  onClick={() => onNavigate('services')}
                  className="text-premium-gold-500 font-semibold hover:text-premium-gold-400 inline-flex items-center space-x-2 uppercase text-sm tracking-wide"
                >
                  <span>Learn More</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <button
              onClick={() => onNavigate('services')}
              className="bg-premium-gold-500 text-black px-10 py-4 rounded-lg text-lg font-bold hover:bg-premium-gold-400 transition-all transform hover:scale-105 uppercase tracking-wide"
            >
              View All Services
            </button>
          </div>
        </div>
      </section>

      <section className="py-20 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-black text-white mb-4 uppercase tracking-tight">
              {getContent('testimonials_home', 'section_title', 'Success')} <span className="text-premium-gold-500">Stories</span>
            </h2>
            <div className="w-24 h-1 bg-premium-gold-500 mx-auto mb-6"></div>
            <p className="text-xl text-gray-400">
              {getContent('testimonials_home', 'section_subtitle', 'Real transformations from real people')}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="bg-gray-900 border border-gray-800 rounded-xl p-8 hover:border-premium-gold-500 transition-all"
              >
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-premium-gold-500 fill-current" />
                  ))}
                </div>
                <p className="text-gray-300 mb-6 italic">"{testimonial.quote}"</p>
                <div className="flex items-center space-x-4 mb-4">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-premium-gold-500"
                  />
                  <div>
                    <p className="font-bold text-white">{testimonial.name}</p>
                    <p className="text-sm text-premium-gold-500 font-semibold">{testimonial.transformation}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <button
              onClick={() => onNavigate('testimonials')}
              className="text-premium-gold-500 font-bold hover:text-premium-gold-400 inline-flex items-center space-x-2 text-lg uppercase tracking-wide"
            >
              <span>View All Transformations</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>

      <section className="py-24 bg-gradient-to-r from-premium-gold-600 via-premium-gold-500 to-premium-gold-600 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-black transform rotate-12 scale-150"></div>
        </div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-5xl font-black text-black mb-6 uppercase tracking-tight">
            {getContent('cta_home', 'main_title', 'Ready To Transform?')}
          </h2>
          <p className="text-xl text-black mb-10 font-semibold">
            {getContent('cta_home', 'subtitle', 'Stop waiting. Start your journey to a stronger, healthier you today.')}
          </p>
          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <button
              onClick={() => onNavigate('booking')}
              className="bg-black text-premium-gold-500 px-10 py-5 rounded-lg text-lg font-bold hover:bg-gray-900 transition-all transform hover:scale-105 inline-flex items-center justify-center space-x-3 uppercase tracking-wide shadow-2xl"
            >
              <span>{getContent('cta_home', 'primary_button', 'Book Your Session')}</span>
              <ArrowRight className="h-6 w-6" />
            </button>
            <button
              onClick={() => onNavigate('services')}
              className="bg-transparent border-2 border-black text-black px-10 py-5 rounded-lg text-lg font-bold hover:bg-black hover:text-premium-gold-500 transition-all uppercase tracking-wide"
            >
              {getContent('cta_home', 'secondary_button', 'View Packages')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
