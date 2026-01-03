import { HelpCircle, ArrowRight } from 'lucide-react';

interface FAQProps {
  onNavigate: (page: string) => void;
}

export default function FAQ({ onNavigate }: FAQProps) {
  const faqs = [
    {
      question: 'What is included in a training session?',
      answer:
        'Each session includes a warm-up, customized workout based on your goals, form correction, and cool-down. Sessions are 60 minutes and fully personalized to your fitness level.',
    },
    {
      question: 'Do I need previous experience to start training?',
      answer:
        'No experience necessary! I work with clients of all fitness levels, from complete beginners to advanced athletes. Programs are tailored to your current abilities.',
    },
    {
      question: 'What should I bring to my first session?',
      answer:
        'Wear comfortable workout clothes and athletic shoes. Bring water and a towel. All training equipment will be provided.',
    },
    {
      question: 'How often should I train?',
      answer:
        'For optimal results, I recommend 3-4 sessions per week. However, this can be adjusted based on your goals, schedule, and fitness level.',
    },
    {
      question: 'Do you provide nutrition guidance?',
      answer:
        'Yes! Nutrition coaching is included with weight loss programs and available as an add-on for other services. I provide meal plans, macro guidance, and ongoing support.',
    },
    {
      question: 'What is your cancellation policy?',
      answer:
        'Please provide 24-hour notice for cancellations. Late cancellations may result in a charge for the session.',
    },
    {
      question: 'Do you train at a gym or at home?',
      answer:
        'Sessions are primarily conducted at my training facility, which is fully equipped with professional gear. For package clients, outdoor or home training options may be available.',
    },
    {
      question: 'How long does it take to see results?',
      answer:
        'Most clients see noticeable improvements within 4-6 weeks with consistent training and proper nutrition. Transformation timelines vary based on individual goals and commitment.',
    },
  ];

  return (
    <div className="min-h-screen pt-20 bg-black">
      <section className="py-24 bg-gradient-to-b from-black to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-block bg-premium-gold-500 px-4 py-2 rounded-full mb-6">
            <span className="text-black font-bold uppercase text-sm tracking-wider">Help Center</span>
          </div>
          <h1 className="text-6xl font-black text-white mb-6 uppercase tracking-tight">
            Frequently Asked <span className="text-premium-gold-500">Questions</span>
          </h1>
          <div className="w-24 h-1 bg-premium-gold-500 mx-auto mb-8"></div>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Find answers to common questions about training programs, sessions, and getting started
          </p>
        </div>
      </section>

      <section className="py-20 bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-6">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="bg-black border-2 border-gray-800 rounded-2xl p-8 hover:border-premium-gold-500 transition-all"
              >
                <div className="flex items-start space-x-4">
                  <div className="bg-premium-gold-500 p-3 rounded-lg flex-shrink-0">
                    <HelpCircle className="h-6 w-6 text-black" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-white mb-3">{faq.question}</h3>
                    <p className="text-gray-300 text-lg leading-relaxed">{faq.answer}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-black">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-5xl font-black text-white mb-6 uppercase tracking-tight">
            Still Have <span className="text-premium-gold-500">Questions?</span>
          </h2>
          <p className="text-xl text-gray-300 mb-10">
            Get in touch and I'll be happy to answer any questions you have about training programs
          </p>
          <button
            onClick={() => onNavigate('contact')}
            className="bg-premium-gold-500 text-black px-12 py-5 rounded-lg text-lg font-bold hover:bg-premium-gold-400 transition-all transform hover:scale-105 inline-flex items-center space-x-3 uppercase tracking-wide shadow-2xl shadow-premium-gold-500/30"
          >
            <span>Contact Me</span>
            <ArrowRight className="h-6 w-6" />
          </button>
        </div>
      </section>

      <section className="py-20 bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-4xl font-black text-white mb-6 uppercase">Ready To Get Started?</h3>
          <p className="text-xl text-gray-300 mb-8">
            Book your free consultation and let's discuss how I can help you achieve your goals
          </p>
          <button
            onClick={() => onNavigate('booking')}
            className="bg-transparent border-2 border-premium-gold-500 text-premium-gold-500 px-10 py-4 rounded-lg text-lg font-bold hover:bg-premium-gold-500 hover:text-black transition-all uppercase tracking-wide"
          >
            Book Free Consultation
          </button>
        </div>
      </section>
    </div>
  );
}
