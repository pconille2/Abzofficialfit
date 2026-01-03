import { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, ChevronRight, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface SessionType {
  id: string;
  title: string;
  description: string;
  duration_unit: string;
  price: number;
  icon: string;
}

interface PricingTier {
  id: string;
  name: string;
  sessions: number;
  price: number;
  description: string;
  features: string[];
  is_popular: boolean;
}

interface AvailabilitySlot {
  day_of_week: number;
  start_time: string;
  end_time: string;
}

interface BookingProps {
  onNavigate: (page: string) => void;
}

export default function Booking({ onNavigate }: BookingProps) {
  const [step, setStep] = useState(1);
  const [sessionTypes, setSessionTypes] = useState<SessionType[]>([]);
  const [pricingTiers, setPricingTiers] = useState<PricingTier[]>([]);
  const [availability, setAvailability] = useState<AvailabilitySlot[]>([]);
  const [blackoutDates, setBlackoutDates] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    sessionTypeId: '',
    pricingTierId: '',
    date: '',
    time: '',
    locationType: 'gym',
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    fitnessGoal: '',
    notes: ''
  });

  useEffect(() => {
    loadSessionTypes();
    loadPricingTiers();
    loadAvailability();
    loadBlackoutDates();
  }, []);

  const loadSessionTypes = async () => {
    const { data, error } = await supabase
      .from('training_services')
      .select('*')
      .eq('is_active', true)
      .order('display_order');

    if (data) setSessionTypes(data);
    if (error) console.error('Error loading session types:', error);
  };

  const loadPricingTiers = async () => {
    const { data, error } = await supabase
      .from('training_packages')
      .select('*')
      .eq('is_active', true)
      .order('display_order');

    if (data) setPricingTiers(data);
    if (error) console.error('Error loading pricing tiers:', error);
  };

  const loadAvailability = async () => {
    const { data, error } = await supabase
      .from('availability_schedule')
      .select('*')
      .eq('is_active', true);

    if (data) setAvailability(data);
    if (error) console.error('Error loading availability:', error);
  };

  const loadBlackoutDates = async () => {
    const { data, error } = await supabase
      .from('blackout_dates')
      .select('start_date, end_date');

    if (data) {
      const dates: string[] = [];
      data.forEach(range => {
        const start = new Date(range.start_date);
        const end = new Date(range.end_date);
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          dates.push(d.toISOString().split('T')[0]);
        }
      });
      setBlackoutDates(dates);
    }
    if (error) console.error('Error loading blackout dates:', error);
  };

  const getAvailableTimeSlots = () => {
    if (!formData.date) return [];

    const selectedDate = new Date(formData.date + 'T00:00:00');
    const dayOfWeek = selectedDate.getDay();

    const dayAvailability = availability.filter(slot => slot.day_of_week === dayOfWeek);

    const slots: string[] = [];
    dayAvailability.forEach(slot => {
      const [startHour, startMin] = slot.start_time.split(':').map(Number);
      const [endHour, endMin] = slot.end_time.split(':').map(Number);

      let currentHour = startHour;
      let currentMin = startMin;

      while (currentHour < endHour || (currentHour === endHour && currentMin < endMin)) {
        const timeStr = `${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}`;
        slots.push(timeStr);

        currentMin += 30;
        if (currentMin >= 60) {
          currentMin = 0;
          currentHour++;
        }
      }
    });

    return slots;
  };

  const isDateAvailable = (dateStr: string) => {
    const date = new Date(dateStr + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (date < today) return false;
    if (blackoutDates.includes(dateStr)) return false;

    const dayOfWeek = date.getDay();
    return availability.some(slot => slot.day_of_week === dayOfWeek);
  };

  const getNextAvailableDates = () => {
    const dates: string[] = [];
    const today = new Date();

    for (let i = 1; i <= 30 && dates.length < 14; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];

      if (isDateAvailable(dateStr)) {
        dates.push(dateStr);
      }
    }

    return dates;
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError('');

    const selectedService = sessionTypes.find(t => t.id === formData.sessionTypeId);
    const selectedPackage = pricingTiers.find(t => t.id === formData.pricingTierId);

    if (!selectedService || !selectedPackage) {
      setError('Please select a service and package');
      setSubmitting(false);
      return;
    }

    const bookingDateTime = new Date(`${formData.date}T${formData.time}:00`);

    const { error: insertError } = await supabase
      .from('bookings')
      .insert({
        client_name: formData.clientName,
        client_email: formData.clientEmail,
        client_phone: formData.clientPhone,
        fitness_goal: formData.fitnessGoal,
        location_type: formData.locationType,
        notes: `Service: ${selectedService.title}\nPackage: ${selectedPackage.name}\n\n${formData.notes}`,
        scheduled_datetime: bookingDateTime.toISOString(),
        duration_minutes: 60,
        status: 'pending',
        payment_status: 'pending',
        amount_cents: selectedPackage.price
      });

    setSubmitting(false);

    if (insertError) {
      setError('Failed to create booking. Please try again.');
      console.error('Booking error:', insertError);
    } else {
      setSuccess(true);
    }
  };

  const selectedSessionType = sessionTypes.find(st => st.id === formData.sessionTypeId);
  const selectedPricingTier = pricingTiers.find(pt => pt.id === formData.pricingTierId);

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 pt-24 pb-16 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-green-500/10 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
            <Check className="w-12 h-12 text-green-500" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">Booking Confirmed!</h1>
          <p className="text-xl text-gray-300 mb-8">
            Thank you for booking with Abz. A confirmation email has been sent to {formData.clientEmail}.
          </p>
          <div className="bg-white/5 backdrop-blur-sm rounded-lg p-6 mb-8 text-left">
            <h3 className="text-lg font-semibold text-white mb-4">Booking Details</h3>
            <div className="space-y-3 text-gray-300">
              <p><span className="text-gray-400">Session:</span> {selectedSessionType?.title}</p>
              <p><span className="text-gray-400">Package:</span> {selectedPricingTier?.name}</p>
              <p><span className="text-gray-400">Date:</span> {new Date(formData.date).toLocaleDateString()}</p>
              <p><span className="text-gray-400">Time:</span> {formData.time}</p>
              <p><span className="text-gray-400">Location:</span> {formData.locationType === 'gym' ? 'At Gym' : 'Your Location'}</p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('home')}
            className="bg-orange-500 text-white px-8 py-3 rounded-lg hover:bg-orange-600 transition-colors"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 pt-24 pb-16 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">Book Your Session</h1>
          <p className="text-xl text-gray-300">Get started on your training journey with Abz</p>
        </div>

        <div className="flex items-center justify-center mb-12">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                step >= s ? 'bg-orange-500 text-white' : 'bg-gray-700 text-gray-400'
              }`}>
                {s}
              </div>
              {s < 4 && (
                <div className={`w-16 h-1 mx-2 ${step > s ? 'bg-orange-500' : 'bg-gray-700'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="bg-white/5 backdrop-blur-sm rounded-lg p-8">
          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Select Session Type</h2>
              <div className="grid gap-4">
                <button
                  onClick={() => onNavigate('contact')}
                  className="text-left p-6 rounded-lg border-2 transition-all border-premium-gold-500 bg-premium-gold-500/10 hover:bg-premium-gold-500/20"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="inline-block bg-premium-gold-500 text-black text-xs font-bold px-3 py-1 rounded-full mb-2 uppercase">
                        Free
                      </div>
                      <h3 className="text-xl font-semibold text-white mb-2">Free Consultation</h3>
                      <p className="text-gray-300 mb-2">
                        Not sure where to start? Book a free 15-minute consultation to discuss your goals and find the perfect training program for you.
                      </p>
                      <div className="flex items-center text-sm text-gray-400">
                        <Clock className="w-4 h-4 mr-1" />
                        15 minutes
                      </div>
                    </div>
                    <ChevronRight className="w-6 h-6 text-premium-gold-500" />
                  </div>
                </button>

                {sessionTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => {
                      setFormData({ ...formData, sessionTypeId: type.id, pricingTierId: '' });
                      setStep(2);
                    }}
                    className="text-left p-6 rounded-lg border-2 transition-all border-gray-700 bg-gray-800/50 hover:border-orange-500/50"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-semibold text-white mb-2">{type.title}</h3>
                        <p className="text-gray-300 mb-2">{type.description}</p>
                        <div className="flex items-center text-sm text-gray-400">
                          <span className="font-semibold text-orange-500">
                            CHF {(type.price / 100).toFixed(2)} / {type.duration_unit}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-6 h-6 text-orange-500" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Choose Your Package</h2>
              <div className="grid gap-4 mb-6">
                {pricingTiers.map((tier) => (
                  <button
                    key={tier.id}
                    onClick={() => setFormData({ ...formData, pricingTierId: tier.id })}
                    className={`text-left p-6 rounded-lg border-2 transition-all relative ${
                      formData.pricingTierId === tier.id
                        ? 'border-orange-500 bg-orange-500/10'
                        : 'border-gray-700 bg-gray-800/50 hover:border-orange-500/50'
                    }`}
                  >
                    {tier.is_popular && (
                      <div className="absolute top-0 right-0 bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-lg">
                        MOST POPULAR
                      </div>
                    )}
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-white mb-2">{tier.name}</h3>
                        <p className="text-gray-400 text-sm mb-3">{tier.description}</p>
                        <div className="mb-3">
                          {tier.features.map((feature, idx) => (
                            <div key={idx} className="flex items-center text-sm text-gray-300 mb-1">
                              <Check className="w-4 h-4 mr-2 text-green-500" />
                              {feature}
                            </div>
                          ))}
                        </div>
                        <p className="text-2xl font-bold text-orange-500">
                          CHF {(tier.price / 100).toFixed(2)}
                        </p>
                      </div>
                      {formData.pricingTierId === tier.id && (
                        <Check className="w-6 h-6 text-orange-500 flex-shrink-0 ml-4" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
              <div className="flex gap-4">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 bg-gray-700 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={() => formData.pricingTierId && setStep(3)}
                  disabled={!formData.pricingTierId}
                  className="flex-1 bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Schedule Your Session</h2>

              <div className="mb-6">
                <label className="block text-white mb-2 font-semibold">Select Date</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {getNextAvailableDates().map((dateStr) => {
                    const date = new Date(dateStr + 'T00:00:00');
                    return (
                      <button
                        key={dateStr}
                        onClick={() => setFormData({ ...formData, date: dateStr, time: '' })}
                        className={`p-3 rounded-lg border-2 transition-all text-center ${
                          formData.date === dateStr
                            ? 'border-orange-500 bg-orange-500/10'
                            : 'border-gray-700 bg-gray-800/50 hover:border-orange-500/50'
                        }`}
                      >
                        <div className="text-white font-semibold">
                          {date.toLocaleDateString('en-US', { weekday: 'short' })}
                        </div>
                        <div className="text-gray-300">
                          {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {formData.date && (
                <div className="mb-6">
                  <label className="block text-white mb-2 font-semibold">Select Time</label>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {getAvailableTimeSlots().map((timeStr) => (
                      <button
                        key={timeStr}
                        onClick={() => setFormData({ ...formData, time: timeStr })}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          formData.time === timeStr
                            ? 'border-orange-500 bg-orange-500/10'
                            : 'border-gray-700 bg-gray-800/50 hover:border-orange-500/50'
                        }`}
                      >
                        <div className="text-white font-semibold">{timeStr}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-6">
                <label className="block text-white mb-2 font-semibold">Location Type</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setFormData({ ...formData, locationType: 'gym' })}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      formData.locationType === 'gym'
                        ? 'border-orange-500 bg-orange-500/10'
                        : 'border-gray-700 bg-gray-800/50 hover:border-orange-500/50'
                    }`}
                  >
                    <MapPin className="w-6 h-6 text-orange-500 mx-auto mb-2" />
                    <div className="text-white font-semibold">At Gym</div>
                  </button>
                  <button
                    onClick={() => setFormData({ ...formData, locationType: 'mobile' })}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      formData.locationType === 'mobile'
                        ? 'border-orange-500 bg-orange-500/10'
                        : 'border-gray-700 bg-gray-800/50 hover:border-orange-500/50'
                    }`}
                  >
                    <MapPin className="w-6 h-6 text-orange-500 mx-auto mb-2" />
                    <div className="text-white font-semibold">Your Location</div>
                  </button>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 bg-gray-700 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={() => formData.date && formData.time && setStep(4)}
                  disabled={!formData.date || !formData.time}
                  className="flex-1 bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Your Information</h2>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-white mb-2 font-semibold">Full Name *</label>
                  <input
                    type="text"
                    value={formData.clientName}
                    onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-orange-500"
                    placeholder="John Doe"
                    required
                  />
                </div>

                <div>
                  <label className="block text-white mb-2 font-semibold">Email *</label>
                  <input
                    type="email"
                    value={formData.clientEmail}
                    onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-orange-500"
                    placeholder="john@example.com"
                    required
                  />
                </div>

                <div>
                  <label className="block text-white mb-2 font-semibold">Phone *</label>
                  <input
                    type="tel"
                    value={formData.clientPhone}
                    onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-orange-500"
                    placeholder="(555) 123-4567"
                    required
                  />
                </div>

                <div>
                  <label className="block text-white mb-2 font-semibold">Fitness Goal</label>
                  <input
                    type="text"
                    value={formData.fitnessGoal}
                    onChange={(e) => setFormData({ ...formData, fitnessGoal: e.target.value })}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-orange-500"
                    placeholder="Improve shooting accuracy"
                  />
                </div>

                <div>
                  <label className="block text-white mb-2 font-semibold">Additional Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-orange-500 h-24 resize-none"
                    placeholder="Any special requests or information..."
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setStep(3)}
                  className="flex-1 bg-gray-700 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!formData.clientName || !formData.clientEmail || !formData.clientPhone || submitting}
                  className="flex-1 bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Submitting...' : 'Complete Booking'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
