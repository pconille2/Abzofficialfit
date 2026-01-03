import { useEffect, useState } from 'react';
import { Award, Target, Zap, TrendingUp, CheckCircle, Trophy } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AboutProps {
  onNavigate: (page: string) => void;
}

interface SiteContent {
  section: string;
  key: string;
  value: string | null;
}

export default function About({ onNavigate }: AboutProps) {
  const [content, setContent] = useState<SiteContent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContent();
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

  const getContent = (section: string, key: string, fallback: string = ''): string => {
    const item = content.find((c) => c.section === section && c.key === key);
    return item?.value || fallback;
  };

  const certifications = [
    {
      title: 'Certified Personal Trainer',
      organization: 'Certificate for sports coaching and physical education from Oxford Brookes University',
      year: '',
      icon: Award,
    },
    {
      title: 'Boxing Certification',
      organization: 'Boxing Coach of Team Masters Boxing Club Nyon',
      year: '',
      icon: Trophy,
    },
  ];

  const achievements = [
    'Successful client transformations',
    'Former competitive boxer with regional championships',
    'Servette FC football player with elite experience',
    '10+ years of professional training experience',
    'Specialized in boxing, and strength/muscle building',
  ];

  const philosophy = [
    {
      icon: Target,
      title: 'Goal-Driven Approach',
      description: 'Every training program is built around your specific goals with measurable milestones.',
    },
    {
      icon: Zap,
      title: 'High-Intensity Training',
      description: 'Athletic conditioning methods that push limits and deliver explosive results.',
    },
    {
      icon: Trophy,
      title: 'Championship Mindset',
      description: 'Mental toughness and discipline learned from competitive sports applied to your journey.',
    },
  ];

  return (
    <div className="min-h-screen pt-20 bg-black">
      <section className="relative py-24 bg-gradient-to-b from-black to-gray-900 overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 bg-gradient-to-r from-premium-gold-500 to-transparent"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-6xl font-black text-white mb-6 uppercase tracking-tight leading-tight">
                {getContent('about_page_hero', 'title', 'From The Field To The Gym To The Ring To Your Success').split('\n').map((line, idx) => (
                  <span key={idx}>
                    {line}
                    {idx < getContent('about_page_hero', 'title', 'From The Field To The Gym To The Ring To Your Success').split('\n').length - 1 && <br />}
                  </span>
                ))}
              </h1>
              <p className="text-xl text-gray-300 mb-6 leading-relaxed">
                {getContent('about_page_hero', 'description', "I'm Abz, a trainer shaped by competitive sport: a regional-level boxer, elite youth footballer at Servette FC, and a results-driven coach in the gym. My experience in high-performance environments taught me how to push past limits and deliver real results.")}
              </p>
              <p className="text-lg text-gray-400 mb-8 leading-relaxed">
                {getContent('about_page_hero', 'subtitle', 'Whether your goal is muscle growth, boxing mastery, or peak athletic performance, I bring intensity, structure, and discipline to get you there.')}
              </p>
              <button
                onClick={() => onNavigate('booking')}
                className="bg-premium-gold-500 text-black px-10 py-4 rounded-lg text-lg font-bold hover:bg-premium-gold-400 transition-all transform hover:scale-105 uppercase tracking-wide"
              >
                {getContent('about_page', 'cta_button', 'Train With Me')}
              </button>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-premium-gold-500 rounded-3xl transform rotate-3"></div>
              <img
                src="https://images.pexels.com/photos/4944421/pexels-photo-4944421.jpeg?auto=compress&cs=tinysrgb&w=800"
                alt="Abz - Personal Trainer"
                className="relative rounded-3xl shadow-2xl border-4 border-black"
              />
              <div className="absolute -bottom-6 -right-6 bg-black border-2 border-premium-gold-500 rounded-xl p-6">
                <p className="text-premium-gold-500 text-4xl font-black">
                  10+
                </p>
                <p className="text-white text-sm font-bold uppercase">Years Pro</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-black text-white mb-4 uppercase tracking-tight">
              {getContent('about_philosophy', 'section_title', 'My')} <span className="text-premium-gold-500">Philosophy</span>
            </h2>
            <div className="w-24 h-1 bg-premium-gold-500 mx-auto mb-6"></div>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              {getContent('about_philosophy', 'section_subtitle', 'Training brings physical transformation and an unstoppable mindset.')}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-black border-2 border-gray-800 rounded-2xl p-8 hover:border-premium-gold-500 transition-all transform hover:scale-105">
              <div className="bg-premium-gold-500 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Target className="h-10 w-10 text-black" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4 uppercase text-center">
                {getContent('about_philosophy', 'card1_title', 'Goal-Driven Approach')}
              </h3>
              <p className="text-gray-400 text-center">
                {getContent('about_philosophy', 'card1_description', 'Every training program is built around your specific goals with measurable milestones.')}
              </p>
            </div>
            <div className="bg-black border-2 border-gray-800 rounded-2xl p-8 hover:border-premium-gold-500 transition-all transform hover:scale-105">
              <div className="bg-premium-gold-500 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Zap className="h-10 w-10 text-black" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4 uppercase text-center">
                {getContent('about_philosophy', 'card2_title', 'High-Intensity Training')}
              </h3>
              <p className="text-gray-400 text-center">
                {getContent('about_philosophy', 'card2_description', 'Athletic conditioning methods that push limits and deliver explosive results.')}
              </p>
            </div>
            <div className="bg-black border-2 border-gray-800 rounded-2xl p-8 hover:border-premium-gold-500 transition-all transform hover:scale-105">
              <div className="bg-premium-gold-500 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trophy className="h-10 w-10 text-black" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4 uppercase text-center">
                {getContent('about_philosophy', 'card3_title', 'Championship Mindset')}
              </h3>
              <p className="text-gray-400 text-center">
                {getContent('about_philosophy', 'card3_description', 'Mental toughness and discipline learned from competitive sports applied to your journey.')}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-black text-white mb-4 uppercase tracking-tight">
              {getContent('about_background', 'section_title', 'Athletic')} <span className="text-premium-gold-500">Background</span>
            </h2>
            <div className="w-24 h-1 bg-premium-gold-500 mx-auto mb-6"></div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-gradient-to-br from-gray-900 to-black border-2 border-premium-gold-500 rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 opacity-10">
                <Trophy className="h-48 w-48 text-premium-gold-500" />
              </div>
              <div className="relative z-10">
                <div className="bg-premium-gold-500 w-16 h-16 rounded-full flex items-center justify-center mb-6">
                  <Trophy className="h-8 w-8 text-black" />
                </div>
                <h3 className="text-3xl font-black text-white mb-4 uppercase">
                  {getContent('about_boxing', 'title', 'Boxing')}
                </h3>
                <p className="text-gray-300 mb-4 text-lg">
                  {getContent('about_boxing', 'description', 'Competitive boxer with regional championship titles. I specialize in technical boxing, conditioning and power development.')}
                </p>
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-premium-gold-500 flex-shrink-0" />
                    <span className="text-gray-400">{getContent('about_boxing', 'feature1', 'Regional Championship Winner')}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-premium-gold-500 flex-shrink-0" />
                    <span className="text-gray-400">{getContent('about_boxing', 'feature2', '10+ Years Boxing Experience')}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-premium-gold-500 flex-shrink-0" />
                    <span className="text-gray-400">{getContent('about_boxing', 'feature3', 'Boxing Coach - Team Masters Boxing Club Nyon')}</span>
                  </div>
                </div>
              </div>
              <div className="mt-6">
                <img
                  src="https://images.pexels.com/photos/4761663/pexels-photo-4761663.jpeg?auto=compress&cs=tinysrgb&w=600"
                  alt="Boxing Training"
                  className="rounded-lg w-full h-48 object-cover border-2 border-gray-800"
                />
              </div>
            </div>

            <div className="bg-gradient-to-br from-gray-900 to-black border-2 border-premium-gold-500 rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 opacity-10">
                <Target className="h-48 w-48 text-premium-gold-500" />
              </div>
              <div className="relative z-10">
                <div className="bg-premium-gold-500 w-16 h-16 rounded-full flex items-center justify-center mb-6">
                  <Target className="h-8 w-8 text-black" />
                </div>
                <h3 className="text-3xl font-black text-white mb-4 uppercase">
                  {getContent('about_football', 'title', 'Football')}
                </h3>
                <p className="text-gray-300 mb-4 text-lg">
                  {getContent('about_football', 'description', 'Servette FC U18 football experience. Expertise in speed training, agility work, and sport-specific conditioning. Many tips from the footballing world that I have absorbed and added into other specific training routines and, most importantly, the mindset to persevere and remain disciplined.')}
                </p>
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-premium-gold-500 flex-shrink-0" />
                    <span className="text-gray-400">{getContent('about_football', 'feature1', 'Servette FC Elite Youth Football')}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-premium-gold-500 flex-shrink-0" />
                    <span className="text-gray-400">{getContent('about_football', 'feature2', 'Speed & Conditioning Expert')}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-premium-gold-500 flex-shrink-0" />
                    <span className="text-gray-400">{getContent('about_football', 'feature3', 'Performance Mindset Coach')}</span>
                  </div>
                </div>
              </div>
              <div className="mt-6">
                <img
                  src="https://images.pexels.com/photos/1618200/pexels-photo-1618200.jpeg?auto=compress&cs=tinysrgb&w=600"
                  alt="Football Training"
                  className="rounded-lg w-full h-48 object-cover border-2 border-gray-800"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-5xl font-black text-white mb-8 uppercase tracking-tight">
                {getContent('about_certifications', 'section_title', 'Certifications &')} <span className="text-premium-gold-500">Credentials</span>
              </h2>
              <div className="space-y-6">
                {certifications.map((cert, index) => (
                  <div
                    key={index}
                    className="bg-black border-2 border-gray-800 rounded-xl p-6 hover:border-premium-gold-500 transition-all"
                  >
                    <div className="flex items-start space-x-4">
                      <div className="bg-premium-gold-500 p-3 rounded-lg">
                        <cert.icon className="h-6 w-6 text-black" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-white mb-2">{cert.title}</h3>
                        <p className="text-gray-400 mb-1">{cert.organization}</p>
                        {cert.year && <p className="text-sm text-premium-gold-500 font-semibold">Certified {cert.year}</p>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-5xl font-black text-white mb-8 uppercase tracking-tight">
                {getContent('about_achievements', 'section_title', 'Key')} <span className="text-premium-gold-500">Achievements</span>
              </h2>
              <div className="bg-black border-2 border-gray-800 rounded-xl p-8">
                <ul className="space-y-5">
                  {achievements.map((achievement, index) => (
                    <li key={index} className="flex items-start space-x-4">
                      <CheckCircle className="h-6 w-6 text-premium-gold-500 flex-shrink-0 mt-1" />
                      <span className="text-gray-300 text-lg">{achievement}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 bg-gradient-to-r from-premium-gold-600 to-premium-gold-500 rounded-xl p-8">
                <h3 className="text-3xl font-black text-black mb-4 uppercase">{getContent('about_commitment', 'title', 'My Commitment')}</h3>
                <p className="text-black font-semibold text-lg">
                  {getContent('about_commitment', 'description', 'I promise to bring the same intensity, dedication and strategic approach from my athletic career to your training. Your goals become my goals. Together, we\'ll achieve what you want – then we can take it one step further.')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-black">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-5xl font-black text-white mb-6 uppercase tracking-tight">
            {getContent('about_final_cta', 'title', 'Ready To')} <span className="text-premium-gold-500">Start?</span>
          </h2>
          <p className="text-xl text-gray-300 mb-10">
            {getContent('about_final_cta', 'subtitle', 'Let\'s discuss your goals and create a personalized plan to transform your life')}
          </p>
          <button
            onClick={() => onNavigate('booking')}
            className="bg-premium-gold-500 text-black px-12 py-5 rounded-lg text-lg font-bold hover:bg-premium-gold-400 transition-all transform hover:scale-105 uppercase tracking-wide shadow-2xl shadow-premium-gold-500/30"
          >
            {getContent('about_final_cta', 'button_text', 'Book Free Consultation')}
          </button>
        </div>
      </section>
    </div>
  );
}
