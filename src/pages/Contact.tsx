import { useState, useEffect } from 'react';
import { CheckCircle, Send } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface ContactProps {
  onNavigate: (page: string) => void;
}

interface SiteContent {
  section: string;
  key: string;
  value: string | null;
}

export default function Contact({ onNavigate }: ContactProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: '',
    message: '',
  });
  const [content, setContent] = useState<SiteContent[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');

    try {
      const { error } = await supabase.from('contact_submissions').insert([
        {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          service: formData.service,
          message: formData.message,
        },
      ]);

      if (error) throw error;

      setSubmitSuccess(true);
      setFormData({
        name: '',
        email: '',
        phone: '',
        service: '',
        message: '',
      });

      setTimeout(() => {
        setSubmitSuccess(false);
      }, 5000);
    } catch (error) {
      console.error('Error submitting form:', error);
      setSubmitError('Something went wrong. Please try again or contact us directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 bg-black">
      <section className="py-24 bg-gradient-to-b from-black to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-block bg-premium-gold-500 px-4 py-2 rounded-full mb-6">
            <span className="text-black font-bold uppercase text-sm tracking-wider">{getContent('contact_page', 'hero_tag', 'Get In Touch')}</span>
          </div>
          <h1 className="text-6xl font-black text-white mb-6 uppercase tracking-tight">
            {getContent('contact_page', 'hero_title', 'Let\'s Connect').split(' ').slice(0, -1).join(' ')} <span className="text-premium-gold-500">{getContent('contact_page', 'hero_title', 'Let\'s Connect').split(' ').slice(-1)[0]}</span>
          </h1>
          <div className="w-24 h-1 bg-premium-gold-500 mx-auto mb-8"></div>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            {getContent('contact_page', 'hero_subtitle', 'Ready to transform your life? Reach out today to schedule your free consultation and start your journey')}
          </p>
        </div>
      </section>

      <section className="py-20 bg-gray-900">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-black border-2 border-gray-800 rounded-2xl p-8 md:p-12">
            <h2 className="text-4xl font-black text-white mb-6 uppercase tracking-tight text-center">
              {getContent('contact_page', 'form_title', 'Send A Message').split(' ').slice(0, -1).join(' ')} <span className="text-premium-gold-500">{getContent('contact_page', 'form_title', 'Send A Message').split(' ').slice(-1)[0]}</span>
            </h2>
            {submitSuccess && (
              <div className="mb-6 bg-premium-gold-500 bg-opacity-10 border border-premium-gold-500 rounded-lg p-4 flex items-start space-x-3">
                <CheckCircle className="h-6 w-6 text-premium-gold-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-premium-gold-500 font-bold">Message Sent Successfully!</p>
                  <p className="text-gray-400 text-sm">We'll get back to you within 24 hours.</p>
                </div>
              </div>
            )}
            {submitError && (
              <div className="mb-6 bg-red-500 bg-opacity-10 border border-red-500 rounded-lg p-4">
                <p className="text-red-500">{submitError}</p>
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-bold text-gray-400 mb-2 uppercase">
                  Full Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-4 bg-gray-900 border-2 border-gray-800 rounded-lg focus:ring-2 focus:ring-premium-gold-500 focus:border-transparent text-white"
                  placeholder="John Doe"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="email" className="block text-sm font-bold text-gray-400 mb-2 uppercase">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-4 bg-gray-900 border-2 border-gray-800 rounded-lg focus:ring-2 focus:ring-premium-gold-500 focus:border-transparent text-white"
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-bold text-gray-400 mb-2 uppercase">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-4 bg-gray-900 border-2 border-gray-800 rounded-lg focus:ring-2 focus:ring-premium-gold-500 focus:border-transparent text-white"
                    placeholder="(555) 123-4567"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="service" className="block text-sm font-bold text-gray-400 mb-2 uppercase">
                  Service Interested In *
                </label>
                <select
                  id="service"
                  name="service"
                  value={formData.service}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-4 bg-gray-900 border-2 border-gray-800 rounded-lg focus:ring-2 focus:ring-premium-gold-500 focus:border-transparent text-white"
                >
                  <option value="">Select a service</option>
                  <option value="personal-training">1-on-1 Personal Training</option>
                  <option value="boxing-training">Boxing Training</option>
                  <option value="athletic-conditioning">Athletic Conditioning</option>
                  <option value="weight-loss">Weight Loss Coaching</option>
                  <option value="strength-training">Strength Training</option>
                  <option value="functional-fitness">Functional Fitness</option>
                  <option value="package">Training Package</option>
                </select>
              </div>
              <div>
                <label htmlFor="message" className="block text-sm font-bold text-gray-400 mb-2 uppercase">
                  Message *
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={6}
                  className="w-full px-4 py-4 bg-gray-900 border-2 border-gray-800 rounded-lg focus:ring-2 focus:ring-premium-gold-500 focus:border-transparent text-white resize-none"
                  placeholder="Tell me about your fitness goals..."
                ></textarea>
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-premium-gold-500 text-black px-8 py-5 rounded-lg text-lg font-bold hover:bg-premium-gold-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wide inline-flex items-center justify-center space-x-3"
              >
                <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
                <Send className="h-5 w-5" />
              </button>
            </form>
          </div>
        </div>
      </section>

      <section className="py-20 bg-black">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-5xl font-black text-white mb-6 uppercase tracking-tight">
            {getContent('contact_page', 'bottom_title', 'Not Ready To Commit?').split(' ').slice(0, -1).join(' ')} <span className="text-premium-gold-500">{getContent('contact_page', 'bottom_title', 'Not Ready To Commit?').split(' ').slice(-1)[0]}</span>
          </h2>
          <p className="text-xl text-gray-300 mb-10">
            {getContent('contact_page', 'bottom_subtitle', 'Check out our services and success stories to learn more about what we offer')}
          </p>
          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <button
              onClick={() => onNavigate('services')}
              className="bg-premium-gold-500 text-black px-10 py-4 rounded-lg text-lg font-bold hover:bg-premium-gold-400 transition-all uppercase tracking-wide"
            >
              View Services
            </button>
            <button
              onClick={() => onNavigate('testimonials')}
              className="bg-transparent border-2 border-premium-gold-500 text-premium-gold-500 px-10 py-4 rounded-lg text-lg font-bold hover:bg-premium-gold-500 hover:text-black transition-all uppercase tracking-wide"
            >
              Read Success Stories
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
