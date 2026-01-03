import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface ClassSchedule {
  id: string;
  category_id: string;
  title: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  instructor_name: string | null;
  capacity: number;
  is_active: boolean;
  category?: Category;
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function ScheduleManagement() {
  const [schedules, setSchedules] = useState<ClassSchedule[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<ClassSchedule | null>(null);
  const [formData, setFormData] = useState({
    category_id: '',
    title: '',
    day_of_week: 0,
    start_time: '',
    end_time: '',
    instructor_name: '',
    capacity: 20,
    is_active: true,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const { data: categoriesData } = await supabase
        .from('class_categories')
        .select('*')
        .order('name');

      const { data: schedulesData } = await supabase
        .from('class_schedules')
        .select(`
          *,
          category:class_categories(id, name, slug)
        `)
        .order('day_of_week')
        .order('start_time');

      if (categoriesData) setCategories(categoriesData);
      if (schedulesData) setSchedules(schedulesData as ClassSchedule[]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingSchedule) {
        const { error } = await supabase
          .from('class_schedules')
          .update(formData)
          .eq('id', editingSchedule.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('class_schedules')
          .insert([formData]);

        if (error) throw error;
      }

      setShowModal(false);
      setEditingSchedule(null);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error saving schedule:', error);
    }
  };

  const handleEdit = (schedule: ClassSchedule) => {
    setEditingSchedule(schedule);
    setFormData({
      category_id: schedule.category_id,
      title: schedule.title,
      day_of_week: schedule.day_of_week,
      start_time: schedule.start_time,
      end_time: schedule.end_time,
      instructor_name: schedule.instructor_name || '',
      capacity: schedule.capacity,
      is_active: schedule.is_active,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this class?')) return;

    try {
      const { error } = await supabase
        .from('class_schedules')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchData();
    } catch (error) {
      console.error('Error deleting schedule:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      category_id: '',
      title: '',
      day_of_week: 0,
      start_time: '',
      end_time: '',
      instructor_name: '',
      capacity: 20,
      is_active: true,
    });
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingSchedule(null);
    resetForm();
  };

  if (loading) {
    return <div className="text-white">Loading...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Class Schedule Management</h2>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center space-x-2 bg-premium-gold-500 text-black px-4 py-2 rounded-lg hover:bg-premium-gold-400 transition-colors font-semibold"
        >
          <Plus className="h-5 w-5" />
          <span>Add Class</span>
        </button>
      </div>

      <div className="bg-gray-900 rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-800">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Day
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Category
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Title
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Time
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Instructor
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Capacity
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
            {schedules.map((schedule) => (
              <tr key={schedule.id} className="hover:bg-gray-800">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                  {DAYS[schedule.day_of_week]}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                  {schedule.category?.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-white font-semibold">
                  {schedule.title}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                  {schedule.start_time} - {schedule.end_time}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                  {schedule.instructor_name || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                  {schedule.capacity}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      schedule.is_active
                        ? 'bg-green-500 bg-opacity-20 text-green-500'
                        : 'bg-red-500 bg-opacity-20 text-red-500'
                    }`}
                  >
                    {schedule.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                  <button
                    onClick={() => handleEdit(schedule)}
                    className="text-premium-gold-500 hover:text-premium-gold-400 mr-3"
                  >
                    <Edit2 className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(schedule.id)}
                    className="text-red-500 hover:text-red-400"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-gray-800">
              <h3 className="text-xl font-bold text-white">
                {editingSchedule ? 'Edit Class' : 'Add New Class'}
              </h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-white">
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-white text-sm font-semibold mb-2">
                    Category
                  </label>
                  <select
                    value={formData.category_id}
                    onChange={(e) =>
                      setFormData({ ...formData, category_id: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-premium-gold-500"
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-white text-sm font-semibold mb-2">
                    Class Title
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-premium-gold-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-white text-sm font-semibold mb-2">
                    Day of Week
                  </label>
                  <select
                    value={formData.day_of_week ?? 0}
                    onChange={(e) =>
                      setFormData({ ...formData, day_of_week: parseInt(e.target.value) || 0 })
                    }
                    className="w-full px-4 py-2 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-premium-gold-500"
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
                  <label className="block text-white text-sm font-semibold mb-2">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={formData.start_time}
                    onChange={(e) =>
                      setFormData({ ...formData, start_time: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-premium-gold-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-white text-sm font-semibold mb-2">
                    End Time
                  </label>
                  <input
                    type="time"
                    value={formData.end_time}
                    onChange={(e) =>
                      setFormData({ ...formData, end_time: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-premium-gold-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-white text-sm font-semibold mb-2">
                    Instructor Name
                  </label>
                  <input
                    type="text"
                    value={formData.instructor_name}
                    onChange={(e) =>
                      setFormData({ ...formData, instructor_name: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-premium-gold-500"
                  />
                </div>

                <div>
                  <label className="block text-white text-sm font-semibold mb-2">
                    Capacity
                  </label>
                  <input
                    type="number"
                    value={formData.capacity ?? ""}
                    onChange={(e) =>
                      setFormData({ ...formData, capacity: e.target.value === '' ? 1 : parseInt(e.target.value) || 1 })
                    }
                    className="w-full px-4 py-2 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-premium-gold-500"
                    min="1"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formData.is_active}
                  onChange={(e) =>
                    setFormData({ ...formData, is_active: e.target.checked })
                  }
                  className="h-4 w-4 text-premium-gold-500 focus:ring-premium-gold-500 border-gray-700 rounded"
                />
                <label htmlFor="is_active" className="ml-2 text-white text-sm">
                  Active
                </label>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-6 py-2 border border-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-premium-gold-500 text-black font-semibold rounded-lg hover:bg-premium-gold-400 transition-colors"
                >
                  {editingSchedule ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
