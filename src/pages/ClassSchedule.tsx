import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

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
  category?: Category;
}

const DAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

export default function ClassSchedule() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [schedules, setSchedules] = useState<ClassSchedule[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);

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
        .eq('is_active', true)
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

  const filteredSchedules = selectedCategory === 'all'
    ? schedules
    : schedules.filter(schedule => schedule.category?.slug === selectedCategory);

  const getSchedulesForDay = (dayIndex: number) => {
    return filteredSchedules.filter(schedule => schedule.day_of_week === dayIndex);
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes}${ampm}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-premium-gold-500 text-xl">Loading schedule...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="inline-block bg-premium-gold-500 text-black text-sm font-bold px-4 py-2 rounded-full mb-4">
            Schedule
          </span>
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
            Our Class Schedule
          </h1>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Choose a plan that fits your goals, schedule, and lifestyle
            we've got an option for you.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <div className="lg:w-48 flex-shrink-0">
            <div className="bg-white rounded-lg overflow-hidden">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`w-full text-left px-6 py-4 font-bold uppercase text-sm transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-premium-gold-500 text-black'
                    : 'bg-white text-black hover:bg-gray-100'
                }`}
              >
                ALL
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.slug)}
                  className={`w-full text-left px-6 py-4 font-bold uppercase text-sm transition-colors border-t border-gray-200 ${
                    selectedCategory === category.slug
                      ? 'bg-premium-gold-500 text-black'
                      : 'bg-white text-black hover:bg-gray-100'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-x-auto">
            <div className="min-w-max">
              <div className="grid grid-cols-7 gap-1">
                {DAYS.map((day) => (
                  <div
                    key={day}
                    className="bg-premium-gold-500 text-black font-bold text-center py-4 px-2 text-sm"
                  >
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1 mt-1">
                {DAYS.map((_, dayIndex) => {
                  const daySchedules = getSchedulesForDay(dayIndex);
                  return (
                    <div key={dayIndex} className="space-y-1 min-h-[400px]">
                      {daySchedules.map((schedule) => (
                        <div
                          key={schedule.id}
                          className="bg-black border-2 border-premium-gold-500 p-3 rounded transition-all hover:bg-gray-900 cursor-pointer"
                        >
                          <div className="text-premium-gold-500 font-bold text-xs mb-1">
                            {schedule.title}
                          </div>
                          <div className="text-white text-xs">
                            {formatTime(schedule.start_time)}-{formatTime(schedule.end_time)}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center">
          <p className="text-gray-400 text-sm">
            Click on any class to book your spot
          </p>
        </div>
      </div>
    </div>
  );
}
