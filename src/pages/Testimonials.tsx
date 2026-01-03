import { useEffect, useState } from 'react';
import { Star, TrendingUp, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface TestimonialsProps {
  onNavigate: (page: string) => void;
}

interface SiteContent {
  section: string;
  key: string;
  value: string | null;
}

export default function Testimonials({ onNavigate }: TestimonialsProps) {
  const [content, setContent] = useState<SiteContent[]>([]);

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      const { data } = await supabase.from('site_content').select('*');
      if (data) setContent(data);
    } catch (error) {
      console.error('Error fetching content:', error);
    }
  };

  const getContent = (section: string, key: string, fallback: string = ''): string => {
    const item = content.find((c) => c.section === section && c.key === key);
    return item?.value || fallback;
  };
  const transformations = [
    {
      name: 'Marcus Johnson',
      age: 32,
      result: 'Lost 40 lbs in 4 months',
      image: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=400',
      quote:
        'Abz completely transformed my life. The boxing training was intense but incredible. Not only did I lose 40 pounds, but I gained confidence, discipline, and a whole new lifestyle. Best investment I ever made.',
      rating: 5,
      program: 'Weight Loss + Boxing',
    },
    {
      name: 'Sarah Williams',
      age: 28,
      result: 'Gained 15 lbs muscle',
      image: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400',
      quote:
        'I came to Abz wanting to build strength and confidence. His program was challenging but perfectly designed for my goals. I gained 15 pounds of muscle and feel stronger than ever.',
      rating: 5,
      program: 'Strength Training',
    },
    {
      name: 'David Chen',
      age: 24,
      result: 'Improved athletic performance by 40%',
      image: 'https://images.pexels.com/photos/1516680/pexels-photo-1516680.jpeg?auto=compress&cs=tinysrgb&w=400',
      quote:
        'As a college football player, I needed someone who understood athletic conditioning. Abz has a D1 background and it showed immediately. My 40-yard dash improved by 0.3 seconds and my vertical jump increased by 4 inches.',
      rating: 5,
      program: 'Athletic Conditioning',
    },
    {
      name: 'Jennifer Martinez',
      age: 35,
      result: 'Lost 30 lbs, transformed lifestyle',
      image: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=400',
      quote:
        'After having two kids, I struggled to get back in shape. Abz provided nutrition guidance combined with training that helped me lose 30 pounds and completely transform my relationship with fitness and food.',
      rating: 5,
      program: 'Weight Loss Coaching',
    },
    {
      name: 'Michael Brown',
      age: 40,
      result: 'Down 35 lbs, boxing competitor',
      image: 'https://images.pexels.com/photos/1484799/pexels-photo-1484799.jpeg?auto=compress&cs=tinysrgb&w=400',
      quote:
        'I always wanted to try boxing but thought I was too old. Abz showed me it is never too late. Lost 35 pounds and even competed in my first amateur bout at 40 years old!',
      rating: 5,
      program: 'Boxing Training',
    },
    {
      name: 'Lisa Thompson',
      age: 29,
      result: 'Complete body transformation',
      image: 'https://images.pexels.com/photos/1181519/pexels-photo-1181519.jpeg?auto=compress&cs=tinysrgb&w=400',
      quote:
        'The functional fitness program was exactly what I needed. Abz helped me build real-world strength and mobility. I feel more capable and confident in everything I do.',
      rating: 5,
      program: 'Functional Fitness',
    },
  ];

  const stats = [
    { number: '300+', label: 'Transformations' },
    { number: '8+', label: 'Years Experience' },
    { number: '95%', label: 'Client Success Rate' },
    { number: '4.9/5', label: 'Average Rating' },
  ];

  return (
    <div className="min-h-screen pt-20 bg-black">
      <section className="py-24 bg-gradient-to-b from-black to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-block bg-premium-gold-500 px-4 py-2 rounded-full mb-6">
            <span className="text-black font-bold uppercase text-sm tracking-wider">{getContent('testimonials_page', 'hero_tag', 'Success Stories')}</span>
          </div>
          <h1 className="text-6xl font-black text-white mb-6 uppercase tracking-tight">
            {getContent('testimonials_page', 'hero_title', 'Real Transformations').split(' ').slice(0, -1).join(' ')} <span className="text-premium-gold-500">{getContent('testimonials_page', 'hero_title', 'Real Transformations').split(' ').slice(-1)[0]}</span>
          </h1>
          <div className="w-24 h-1 bg-premium-gold-500 mx-auto mb-8"></div>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            {getContent('testimonials_page', 'hero_subtitle', 'These aren\'t just before and after photos—they\'re stories of dedication, perseverance, and life-changing results')}
          </p>
        </div>
      </section>

      <section className="py-12 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-5xl font-black text-premium-gold-500 mb-2">{stat.number}</div>
                <div className="text-gray-400 uppercase text-sm font-semibold tracking-wide">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {transformations.map((transformation, index) => (
              <div
                key={index}
                className="bg-gray-900 border-2 border-gray-800 rounded-2xl overflow-hidden hover:border-premium-gold-500 transition-all group"
              >
                <div className="relative">
                  <img
                    src={transformation.image}
                    alt={transformation.name}
                    className="w-full h-64 object-cover"
                  />
                  <div className="absolute top-4 right-4 bg-premium-gold-500 px-4 py-2 rounded-lg">
                    <p className="text-black font-black text-sm uppercase">{transformation.program}</p>
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-center mb-4">
                    {[...Array(transformation.rating)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 text-premium-gold-500 fill-current" />
                    ))}
                  </div>
                  <div className="mb-4">
                    <h3 className="text-2xl font-bold text-white mb-1">{transformation.name}</h3>
                    <p className="text-gray-400 text-sm mb-2">Age {transformation.age}</p>
                    <div className="inline-flex items-center space-x-2 bg-black px-3 py-1 rounded-full">
                      <TrendingUp className="h-4 w-4 text-premium-gold-500" />
                      <span className="text-premium-gold-500 font-bold text-sm">{transformation.result}</span>
                    </div>
                  </div>
                  <p className="text-gray-300 mb-4 italic">"{transformation.quote}"</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-5xl font-black text-white mb-6 uppercase tracking-tight">
            {getContent('testimonials_page', 'cta_title', 'Your Story Starts Here').split(' ').slice(0, -1).join(' ')} <span className="text-premium-gold-500">{getContent('testimonials_page', 'cta_title', 'Your Story Starts Here').split(' ').slice(-1)[0]}</span>
          </h2>
          <p className="text-xl text-gray-300 mb-10">
            {getContent('testimonials_page', 'cta_subtitle', 'Join hundreds of clients who have transformed their lives. Your journey to a stronger, healthier you begins with a single decision.')}
          </p>
          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <button
              onClick={() => onNavigate('booking')}
              className="bg-premium-gold-500 text-black px-10 py-5 rounded-lg text-lg font-bold hover:bg-premium-gold-400 transition-all transform hover:scale-105 inline-flex items-center justify-center space-x-3 uppercase tracking-wide shadow-2xl shadow-premium-gold-500/30"
            >
              <span>Start Your Transformation</span>
              <ArrowRight className="h-6 w-6" />
            </button>
            <button
              onClick={() => onNavigate('services')}
              className="bg-transparent border-2 border-premium-gold-500 text-premium-gold-500 px-10 py-5 rounded-lg text-lg font-bold hover:bg-premium-gold-500 hover:text-black transition-all uppercase tracking-wide"
            >
              View Programs
            </button>
          </div>
        </div>
      </section>

      <section className="py-20 bg-black border-t border-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-premium-gold-600 to-premium-gold-500 rounded-3xl p-12 text-center">
            <h2 className="text-4xl font-black text-black mb-6 uppercase">{getContent('testimonials_page', 'bottom_title', 'Ready To Write Your Success Story?')}</h2>
            <p className="text-xl text-black font-semibold mb-8 max-w-2xl mx-auto">
              {getContent('testimonials_page', 'bottom_subtitle', 'Every transformation starts with commitment. Let\'s work together to achieve your goals and create a success story you\'ll be proud to share.')}
            </p>
            <button
              onClick={() => onNavigate('booking')}
              className="bg-black text-premium-gold-500 px-12 py-5 rounded-lg text-lg font-bold hover:bg-gray-900 transition-all transform hover:scale-105 uppercase tracking-wide shadow-2xl"
            >
              Book Free Consultation
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
