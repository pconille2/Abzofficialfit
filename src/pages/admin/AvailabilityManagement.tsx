import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Edit2, Trash2, Clock, Calendar, X } from 'lucide-react';

interface AvailabilitySlot {
  id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface BlackoutDate {
  id: string;
  start_date: string;
  end_date: string;
  reason: string;
  created_at: string;
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function AvailabilityManagement() {
  const [availability, setAvailability] = useState<AvailabilitySlot[]>([]);
  const [blackoutDates, setBlackoutDates] = useState<BlackoutDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
  const [showBlackoutModal, setShowBlackoutModal] = useState(false);
  const [editingSlot, setEditingSlot] = useState<AvailabilitySlot | null>(null);
  const [editingBlackout, setEditingBlackout] = useState<BlackoutDate | null>(null);

  const [availabilityForm, setAvailabilityForm] = useState({
    day_of_week: 1,
    start_time: '08:00',
    end_time: '17:00',
    is_active: true,
  });

  const [blackoutForm, setBlackoutForm] = useState({
    start_date: '',
    end_date: '',
    reason: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [availabilityData, blackoutData] = await Promise.all([
        supabase.from('availability_schedule').select('*').order('day_of_week').order('start_time'),
        supabase.from('blackout_dates').select('*').order('start_date', { ascending: false }),
      ]);

      if (availabilityData.data) setAvailability(availabilityData.data);
      if (blackoutData.data) setBlackoutDates(blackoutData.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAvailabilitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingSlot) {
        const { error } = await supabase
          .from('availability_schedule')
          .update(availabilityForm)
          .eq('id', editingSlot.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from('availability_schedule').insert([availabilityForm]);

        if (error) throw error;
      }

      setShowAvailabilityModal(false);
      setEditingSlot(null);
      resetAvailabilityForm();
      loadData();
    } catch (error) {
      console.error('Error saving availability:', error);
    }
  };

  const handleBlackoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingBlackout) {
        const { error } = await supabase
          .from('blackout_dates')
          .update(blackoutForm)
          .eq('id', editingBlackout.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from('blackout_dates').insert([blackoutForm]);

        if (error) throw error;
      }

      setShowBlackoutModal(false);
      setEditingBlackout(null);
      resetBlackoutForm();
      loadData();
    } catch (error) {
      console.error('Error saving blackout date:', error);
    }
  };

  const handleEditAvailability = (slot: AvailabilitySlot) => {
    setEditingSlot(slot);
    setAvailabilityForm({
      day_of_week: slot.day_of_week,
      start_time: slot.start_time,
      end_time: slot.end_time,
      is_active: slot.is_active,
    });
    setShowAvailabilityModal(true);
  };

  const handleEditBlackout = (blackout: BlackoutDate) => {
    setEditingBlackout(blackout);
    setBlackoutForm({
      start_date: blackout.start_date,
      end_date: blackout.end_date,
      reason: blackout.reason,
    });
    setShowBlackoutModal(true);
  };

  const handleDeleteAvailability = async (id: string) => {
    if (!confirm('Are you sure you want to delete this availability slot?')) return;

    try {
      const { error } = await supabase.from('availability_schedule').delete().eq('id', id);

      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Error deleting availability:', error);
    }
  };

  const handleDeleteBlackout = async (id: string) => {
    if (!confirm('Are you sure you want to delete this blackout date?')) return;

    try {
      const { error } = await supabase.from('blackout_dates').delete().eq('id', id);

      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Error deleting blackout date:', error);
    }
  };

  const resetAvailabilityForm = () => {
    setAvailabilityForm({
      day_of_week: 1,
      start_time: '08:00',
      end_time: '17:00',
      is_active: true,
    });
  };

  const resetBlackoutForm = () => {
    setBlackoutForm({
      start_date: '',
      end_date: '',
      reason: '',
    });
  };

  const closeAvailabilityModal = () => {
    setShowAvailabilityModal(false);
    setEditingSlot(null);
    resetAvailabilityForm();
  };

  const closeBlackoutModal = () => {
    setShowBlackoutModal(false);
    setEditingBlackout(null);
    resetBlackoutForm();
  };

  if (loading) {
    return <div className="text-white">Loading...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Clock className="w-6 h-6" />
              Weekly Availability
            </h2>
            <p className="text-gray-400 mt-1">Set your available hours for each day</p>
          </div>
          <button
            onClick={() => setShowAvailabilityModal(true)}
            className="flex items-center space-x-2 bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors font-semibold"
          >
            <Plus className="h-5 w-5" />
            <span>Add Time Slot</span>
          </button>
        </div>

        <div className="bg-white/5 backdrop-blur-sm rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-800/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Day
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Start Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  End Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {availability.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                    No availability slots configured. Add your first time slot to get started.
                  </td>
                </tr>
              ) : (
                availability.map((slot) => (
                  <tr key={slot.id} className="hover:bg-white/5">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-white font-semibold">
                      {DAYS[slot.day_of_week]}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                      {slot.start_time}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                      {slot.end_time}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          slot.is_active
                            ? 'bg-green-500 bg-opacity-20 text-green-500'
                            : 'bg-red-500 bg-opacity-20 text-red-500'
                        }`}
                      >
                        {slot.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                      <button
                        onClick={() => handleEditAvailability(slot)}
                        className="text-orange-500 hover:text-orange-400 mr-3"
                      >
                        <Edit2 className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => handleDeleteAvailability(slot.id)}
                        className="text-red-500 hover:text-red-400"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Calendar className="w-6 h-6" />
              Blackout Dates
            </h2>
            <p className="text-gray-400 mt-1">Block specific dates when you're unavailable</p>
          </div>
          <button
            onClick={() => setShowBlackoutModal(true)}
            className="flex items-center space-x-2 bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors font-semibold"
          >
            <Plus className="h-5 w-5" />
            <span>Add Blackout Date</span>
          </button>
        </div>

        <div className="bg-white/5 backdrop-blur-sm rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-800/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Start Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  End Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Reason
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {blackoutDates.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-400">
                    No blackout dates configured.
                  </td>
                </tr>
              ) : (
                blackoutDates.map((blackout) => (
                  <tr key={blackout.id} className="hover:bg-white/5">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                      {new Date(blackout.start_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                      {new Date(blackout.end_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">{blackout.reason || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                      <button
                        onClick={() => handleEditBlackout(blackout)}
                        className="text-orange-500 hover:text-orange-400 mr-3"
                      >
                        <Edit2 className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => handleDeleteBlackout(blackout.id)}
                        className="text-red-500 hover:text-red-400"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAvailabilityModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-lg max-w-md w-full">
            <div className="flex justify-between items-center p-6 border-b border-gray-800">
              <h3 className="text-xl font-bold text-white">
                {editingSlot ? 'Edit Time Slot' : 'Add Time Slot'}
              </h3>
              <button onClick={closeAvailabilityModal} className="text-gray-400 hover:text-white">
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleAvailabilitySubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-white text-sm font-semibold mb-2">Day of Week</label>
                <select
                  value={availabilityForm.day_of_week}
                  onChange={(e) =>
                    setAvailabilityForm({
                      ...availabilityForm,
                      day_of_week: parseInt(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                  required
                >
                  {DAYS.map((day, index) => (
                    <option key={index} value={index}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-white text-sm font-semibold mb-2">Start Time</label>
                <input
                  type="time"
                  value={availabilityForm.start_time}
                  onChange={(e) =>
                    setAvailabilityForm({ ...availabilityForm, start_time: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div>
                <label className="block text-white text-sm font-semibold mb-2">End Time</label>
                <input
                  type="time"
                  value={availabilityForm.end_time}
                  onChange={(e) =>
                    setAvailabilityForm({ ...availabilityForm, end_time: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is_active_slot"
                  checked={availabilityForm.is_active}
                  onChange={(e) =>
                    setAvailabilityForm({ ...availabilityForm, is_active: e.target.checked })
                  }
                  className="h-4 w-4 text-orange-500 focus:ring-orange-500 border-gray-700 rounded"
                />
                <label htmlFor="is_active_slot" className="ml-2 text-white text-sm">
                  Active
                </label>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={closeAvailabilityModal}
                  className="px-6 py-2 border border-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600 transition-colors"
                >
                  {editingSlot ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showBlackoutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-lg max-w-md w-full">
            <div className="flex justify-between items-center p-6 border-b border-gray-800">
              <h3 className="text-xl font-bold text-white">
                {editingBlackout ? 'Edit Blackout Date' : 'Add Blackout Date'}
              </h3>
              <button onClick={closeBlackoutModal} className="text-gray-400 hover:text-white">
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleBlackoutSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-white text-sm font-semibold mb-2">Start Date</label>
                <input
                  type="date"
                  value={blackoutForm.start_date}
                  onChange={(e) =>
                    setBlackoutForm({ ...blackoutForm, start_date: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div>
                <label className="block text-white text-sm font-semibold mb-2">End Date</label>
                <input
                  type="date"
                  value={blackoutForm.end_date}
                  onChange={(e) => setBlackoutForm({ ...blackoutForm, end_date: e.target.value })}
                  className="w-full px-4 py-2 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div>
                <label className="block text-white text-sm font-semibold mb-2">
                  Reason (Optional)
                </label>
                <input
                  type="text"
                  value={blackoutForm.reason}
                  onChange={(e) => setBlackoutForm({ ...blackoutForm, reason: e.target.value })}
                  className="w-full px-4 py-2 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                  placeholder="e.g., Vacation, Holiday"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={closeBlackoutModal}
                  className="px-6 py-2 border border-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600 transition-colors"
                >
                  {editingBlackout ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
