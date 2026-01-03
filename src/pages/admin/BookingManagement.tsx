import { useState, useEffect } from 'react';
import { Calendar, Clock, User, Mail, Phone, MapPin, DollarSign, Search, Eye } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import AvailabilityManagement from './AvailabilityManagement';

interface Booking {
  id: string;
  session_type_id: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  fitness_goal: string;
  location_type: string;
  notes: string;
  scheduled_datetime: string;
  duration_minutes: number;
  status: string;
  payment_status: string;
  amount_cents: number;
  created_at: string;
  session_types: {
    name: string;
  };
  pricing_tiers: {
    name: string;
  };
}

interface BookingManagementProps {
  onNavigate: (page: string) => void;
}

export default function BookingManagement({ onNavigate }: BookingManagementProps) {
  const [activeView, setActiveView] = useState<'bookings' | 'availability'>('bookings');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    loadBookings();
  }, []);

  useEffect(() => {
    filterBookings();
  }, [bookings, searchTerm, statusFilter, paymentFilter]);

  const loadBookings = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        session_types (name),
        pricing_tiers (name)
      `)
      .order('scheduled_datetime', { ascending: false });

    if (data) {
      setBookings(data as Booking[]);
    }
    if (error) {
      console.error('Error loading bookings:', error);
    }
    setLoading(false);
  };

  const filterBookings = () => {
    let filtered = [...bookings];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(b =>
        b.client_name.toLowerCase().includes(term) ||
        b.client_email.toLowerCase().includes(term) ||
        b.client_phone.includes(term)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(b => b.status === statusFilter);
    }

    if (paymentFilter !== 'all') {
      filtered = filtered.filter(b => b.payment_status === paymentFilter);
    }

    setFilteredBookings(filtered);
  };

  const updateBookingStatus = async (bookingId: string, status: string) => {
    const { error } = await supabase
      .from('bookings')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', bookingId);

    if (!error) {
      loadBookings();
      if (selectedBooking?.id === bookingId) {
        setSelectedBooking({ ...selectedBooking, status });
      }
    }
  };

  const updatePaymentStatus = async (bookingId: string, paymentStatus: string) => {
    const { error } = await supabase
      .from('bookings')
      .update({ payment_status: paymentStatus, updated_at: new Date().toISOString() })
      .eq('id', bookingId);

    if (!error) {
      loadBookings();
      if (selectedBooking?.id === bookingId) {
        setSelectedBooking({ ...selectedBooking, payment_status: paymentStatus });
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'text-green-500 bg-green-500/10';
      case 'completed': return 'text-blue-500 bg-blue-500/10';
      case 'cancelled': return 'text-red-500 bg-red-500/10';
      default: return 'text-yellow-500 bg-yellow-500/10';
    }
  };

  const getPaymentColor = (status: string) => {
    switch (status) {
      case 'paid': return 'text-green-500 bg-green-500/10';
      case 'refunded': return 'text-red-500 bg-red-500/10';
      default: return 'text-yellow-500 bg-yellow-500/10';
    }
  };

  const formatDateTime = (datetime: string) => {
    const date = new Date(datetime);
    return {
      date: date.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' }),
      time: date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };
  };

  if (showDetails && selectedBooking) {
    const dt = formatDateTime(selectedBooking.scheduled_datetime);
    return (
      <div className="p-8">
        <button
          onClick={() => setShowDetails(false)}
          className="text-gray-400 hover:text-white mb-6 flex items-center gap-2"
        >
          ← Back to Bookings
        </button>

        <div className="bg-white/5 backdrop-blur-sm rounded-lg p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">Booking Details</h2>
              <p className="text-gray-400">Created {new Date(selectedBooking.created_at).toLocaleDateString()}</p>
            </div>
            <div className="flex gap-2">
              <span className={`px-4 py-2 rounded-lg font-semibold ${getStatusColor(selectedBooking.status)}`}>
                {selectedBooking.status.charAt(0).toUpperCase() + selectedBooking.status.slice(1)}
              </span>
              <span className={`px-4 py-2 rounded-lg font-semibold ${getPaymentColor(selectedBooking.payment_status)}`}>
                {selectedBooking.payment_status.charAt(0).toUpperCase() + selectedBooking.payment_status.slice(1)}
              </span>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-xl font-semibold text-white mb-4">Session Information</h3>
              <div className="space-y-3 text-gray-300">
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-orange-500 mt-1" />
                  <div>
                    <div className="text-sm text-gray-400">Date</div>
                    <div className="font-semibold">{dt.date}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-orange-500 mt-1" />
                  <div>
                    <div className="text-sm text-gray-400">Time</div>
                    <div className="font-semibold">{dt.time} ({selectedBooking.duration_minutes} min)</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-orange-500 mt-1" />
                  <div>
                    <div className="text-sm text-gray-400">Location</div>
                    <div className="font-semibold">{selectedBooking.location_type === 'gym' ? 'At Gym' : 'Client Location'}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <DollarSign className="w-5 h-5 text-orange-500 mt-1" />
                  <div>
                    <div className="text-sm text-gray-400">Amount</div>
                    <div className="font-semibold">${(selectedBooking.amount_cents / 100).toFixed(2)}</div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-white mb-4">Client Information</h3>
              <div className="space-y-3 text-gray-300">
                <div className="flex items-start gap-3">
                  <User className="w-5 h-5 text-orange-500 mt-1" />
                  <div>
                    <div className="text-sm text-gray-400">Name</div>
                    <div className="font-semibold">{selectedBooking.client_name}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-orange-500 mt-1" />
                  <div>
                    <div className="text-sm text-gray-400">Email</div>
                    <div className="font-semibold">{selectedBooking.client_email}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-orange-500 mt-1" />
                  <div>
                    <div className="text-sm text-gray-400">Phone</div>
                    <div className="font-semibold">{selectedBooking.client_phone}</div>
                  </div>
                </div>
                {selectedBooking.fitness_goal && (
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 mt-1" />
                    <div>
                      <div className="text-sm text-gray-400">Fitness Goal</div>
                      <div className="font-semibold">{selectedBooking.fitness_goal}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {selectedBooking.notes && (
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-white mb-4">Additional Notes</h3>
              <p className="text-gray-300 bg-gray-800/50 rounded-lg p-4">{selectedBooking.notes}</p>
            </div>
          )}

          <div className="border-t border-gray-700 pt-6">
            <h3 className="text-xl font-semibold text-white mb-4">Actions</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-300 mb-2">Update Booking Status</label>
                <select
                  value={selectedBooking.status}
                  onChange={(e) => updateBookingStatus(selectedBooking.id, e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-orange-500"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-300 mb-2">Update Payment Status</label>
                <select
                  value={selectedBooking.payment_status}
                  onChange={(e) => updatePaymentStatus(selectedBooking.id, e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-orange-500"
                >
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeView === 'availability') {
    return (
      <div className="p-8">
        <div className="mb-6">
          <button
            onClick={() => setActiveView('bookings')}
            className="text-gray-400 hover:text-white mb-4 flex items-center gap-2"
          >
            ← Back to Bookings
          </button>
          <h1 className="text-3xl font-bold text-white mb-2">Availability Settings</h1>
          <p className="text-gray-400">Manage your schedule and blackout dates</p>
        </div>
        <AvailabilityManagement />
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Booking Management</h1>
            <p className="text-gray-400">View and manage all client bookings</p>
          </div>
          <button
            onClick={() => setActiveView('availability')}
            className="flex items-center space-x-2 bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors font-semibold"
          >
            <Clock className="h-5 w-5" />
            <span>Manage Availability</span>
          </button>
        </div>
      </div>

      <div className="bg-white/5 backdrop-blur-sm rounded-lg p-6 mb-6">
        <div className="grid md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, email, or phone..."
                className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-orange-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-orange-500"
            >
              <option value="all">All Payment Status</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center text-gray-400 py-12">Loading bookings...</div>
      ) : filteredBookings.length === 0 ? (
        <div className="bg-white/5 backdrop-blur-sm rounded-lg p-12 text-center">
          <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">No bookings found</p>
        </div>
      ) : (
        <div className="bg-white/5 backdrop-blur-sm rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-800/50">
                <tr>
                  <th className="text-left px-6 py-4 text-gray-300 font-semibold">Client</th>
                  <th className="text-left px-6 py-4 text-gray-300 font-semibold">Session</th>
                  <th className="text-left px-6 py-4 text-gray-300 font-semibold">Date & Time</th>
                  <th className="text-left px-6 py-4 text-gray-300 font-semibold">Amount</th>
                  <th className="text-left px-6 py-4 text-gray-300 font-semibold">Status</th>
                  <th className="text-left px-6 py-4 text-gray-300 font-semibold">Payment</th>
                  <th className="text-left px-6 py-4 text-gray-300 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {filteredBookings.map((booking) => {
                  const dt = formatDateTime(booking.scheduled_datetime);
                  return (
                    <tr key={booking.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4">
                        <div className="text-white font-semibold">{booking.client_name}</div>
                        <div className="text-sm text-gray-400">{booking.client_email}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-white">{booking.session_types.name}</div>
                        <div className="text-sm text-gray-400">{booking.pricing_tiers.name}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-white">{dt.date}</div>
                        <div className="text-sm text-gray-400">{dt.time}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-white font-semibold">
                          ${(booking.amount_cents / 100).toFixed(2)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-lg text-sm font-semibold ${getStatusColor(booking.status)}`}>
                          {booking.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-lg text-sm font-semibold ${getPaymentColor(booking.payment_status)}`}>
                          {booking.payment_status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => {
                            setSelectedBooking(booking);
                            setShowDetails(true);
                          }}
                          className="text-orange-500 hover:text-orange-400 flex items-center gap-1"
                        >
                          <Eye className="w-4 h-4" />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
