import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Edit2, Save, X, Plus, Trash2, FileText } from 'lucide-react';

interface SiteContent {
  id: string;
  section: string;
  key: string;
  value: string | null;
  type: string;
  updated_at: string;
}

interface ContentSection {
  title: string;
  description: string;
  items: { key: string; label: string; type: string; placeholder?: string; multiline?: boolean }[];
}

const CONTENT_STRUCTURE: Record<string, ContentSection> = {
  hero: {
    title: 'Hero Section (Homepage)',
    description: 'Main homepage banner content - Note: Hero displays hardcoded Elite Boxing & Strength Training',
    items: [
      { key: 'subtitle', label: 'Subtitle', type: 'text', placeholder: 'Abz – Specialized coaching in boxing, strength...', multiline: true },
      { key: 'primary_cta', label: 'Primary Button Text', type: 'text', placeholder: 'Book Now' },
      { key: 'secondary_cta', label: 'Secondary Button Text', type: 'text', placeholder: 'Free Consultation' },
      { key: 'background_image', label: 'Background Image URL', type: 'image' },
    ],
  },
  about_home: {
    title: 'About Section (Homepage)',
    description: 'Introduction section on homepage',
    items: [
      { key: 'section_title', label: 'Section Title', type: 'text', placeholder: 'Meet' },
      { key: 'description', label: 'Description', type: 'text', multiline: true },
      { key: 'card1_title', label: 'Card 1 Title', type: 'text', placeholder: 'Certified Pro' },
      { key: 'card1_text', label: 'Card 1 Text', type: 'text', multiline: true },
      { key: 'card2_title', label: 'Card 2 Title', type: 'text', placeholder: 'Boxing Expert' },
      { key: 'card2_text', label: 'Card 2 Text', type: 'text', multiline: true },
      { key: 'card3_title', label: 'Card 3 Title', type: 'text', placeholder: 'Athletic Conditioning' },
      { key: 'card3_text', label: 'Card 3 Text', type: 'text', multiline: true },
    ],
  },
  services_home: {
    title: 'Services Section (Homepage)',
    description: 'Services preview on homepage',
    items: [
      { key: 'section_title', label: 'Section Title', type: 'text', placeholder: 'Training' },
      { key: 'section_subtitle', label: 'Section Subtitle', type: 'text', placeholder: 'Elite programs designed to unlock your full potential' },
    ],
  },
  testimonials_home: {
    title: 'Success Stories Section (Homepage)',
    description: 'Testimonials preview on homepage',
    items: [
      { key: 'section_title', label: 'Section Title', type: 'text', placeholder: 'Success' },
      { key: 'section_subtitle', label: 'Section Subtitle', type: 'text', placeholder: 'Real transformations from real people' },
    ],
  },
  cta_home: {
    title: 'Call-to-Action Section (Homepage)',
    description: 'Final CTA section on homepage',
    items: [
      { key: 'main_title', label: 'Main Title', type: 'text', placeholder: 'Ready To Transform?' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', placeholder: 'Stop waiting. Start your journey to a stronger, healthier you today.' },
      { key: 'primary_button', label: 'Primary Button Text', type: 'text', placeholder: 'Book Your Session' },
      { key: 'secondary_button', label: 'Secondary Button Text', type: 'text', placeholder: 'View Packages' },
    ],
  },
  about_page: {
    title: 'About Page - Hero',
    description: 'About page main content',
    items: [
      { key: 'badge_text', label: 'Badge Text', type: 'text', placeholder: 'About Abz' },
      { key: 'title_line1', label: 'Title Line 1', type: 'text', placeholder: 'From The' },
      { key: 'title_line2', label: 'Title Line 2', type: 'text', placeholder: 'To The' },
      { key: 'title_line3', label: 'Title Line 3', type: 'text', placeholder: 'To Your' },
      { key: 'intro_paragraph1', label: 'Introduction Paragraph 1', type: 'text', multiline: true, placeholder: "I'm ABZ, a certified personal trainer..." },
      { key: 'intro_paragraph2', label: 'Introduction Paragraph 2', type: 'text', multiline: true, placeholder: 'Now, I channel that experience...' },
      { key: 'years_experience', label: 'Years of Experience', type: 'text', placeholder: '8+' },
      { key: 'cta_button', label: 'CTA Button Text', type: 'text', placeholder: 'Train With Me' },
    ],
  },
  about_philosophy: {
    title: 'About Page - Philosophy Section',
    description: 'Training philosophy section',
    items: [
      { key: 'section_title', label: 'Section Title', type: 'text', placeholder: 'My' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', multiline: true },
      { key: 'card1_title', label: 'Philosophy 1 Title', type: 'text', placeholder: 'Goal-Driven Approach' },
      { key: 'card1_text', label: 'Philosophy 1 Text', type: 'text', multiline: true },
      { key: 'card2_title', label: 'Philosophy 2 Title', type: 'text', placeholder: 'High-Intensity Training' },
      { key: 'card2_text', label: 'Philosophy 2 Text', type: 'text', multiline: true },
      { key: 'card3_title', label: 'Philosophy 3 Title', type: 'text', placeholder: 'Championship Mindset' },
      { key: 'card3_text', label: 'Philosophy 3 Text', type: 'text', multiline: true },
    ],
  },
  about_background: {
    title: 'About Page - Athletic Background',
    description: 'Boxing and football background sections',
    items: [
      { key: 'section_title', label: 'Section Title', type: 'text', placeholder: 'Athletic' },
      { key: 'boxing_title', label: 'Boxing Section Title', type: 'text', placeholder: 'Boxing' },
      { key: 'boxing_description', label: 'Boxing Description', type: 'text', multiline: true },
      { key: 'football_title', label: 'Football Section Title', type: 'text', placeholder: 'Football' },
      { key: 'football_description', label: 'Football Description', type: 'text', multiline: true },
    ],
  },
  about_final_cta: {
    title: 'About Page - Final CTA',
    description: 'Bottom call-to-action on about page',
    items: [
      { key: 'title', label: 'Title', type: 'text', placeholder: 'Ready To' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', multiline: true },
      { key: 'button_text', label: 'Button Text', type: 'text', placeholder: 'Book Free Consultation' },
    ],
  },
  services_page: {
    title: 'Services Page - Hero',
    description: 'Services page header',
    items: [
      { key: 'badge_text', label: 'Badge Text', type: 'text', placeholder: 'Elite Training Programs' },
      { key: 'main_title', label: 'Main Title', type: 'text', placeholder: 'Training Services' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', multiline: true },
    ],
  },
  services_packages: {
    title: 'Services Page - Packages Section',
    description: 'Training packages section titles',
    items: [
      { key: 'section_title', label: 'Section Title', type: 'text', placeholder: 'Training Packages' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', placeholder: 'Save more with bundled training packages' },
    ],
  },
  certifications: {
    title: 'Certifications',
    description: 'Professional certifications and credentials',
    items: [
      { key: 'cert1_title', label: 'Certification 1 Title', type: 'text' },
      { key: 'cert1_org', label: 'Certification 1 Organization', type: 'text' },
      { key: 'cert1_year', label: 'Certification 1 Year', type: 'text' },
      { key: 'cert2_title', label: 'Certification 2 Title', type: 'text' },
      { key: 'cert2_org', label: 'Certification 2 Organization', type: 'text' },
      { key: 'cert2_year', label: 'Certification 2 Year', type: 'text' },
      { key: 'cert3_title', label: 'Certification 3 Title', type: 'text' },
      { key: 'cert3_org', label: 'Certification 3 Organization', type: 'text' },
      { key: 'cert3_year', label: 'Certification 3 Year', type: 'text' },
      { key: 'cert4_title', label: 'Certification 4 Title', type: 'text' },
      { key: 'cert4_org', label: 'Certification 4 Organization', type: 'text' },
      { key: 'cert4_year', label: 'Certification 4 Year', type: 'text' },
    ],
  },
  contact: {
    title: 'Contact Information',
    description: 'Business contact details',
    items: [
      { key: 'phone', label: 'Phone Number', type: 'text' },
      { key: 'email', label: 'Email Address', type: 'text' },
      { key: 'address', label: 'Address', type: 'text', multiline: true },
      { key: 'hours', label: 'Business Hours', type: 'text', multiline: true },
      { key: 'social_instagram', label: 'Instagram URL', type: 'text' },
      { key: 'social_facebook', label: 'Facebook URL', type: 'text' },
      { key: 'social_youtube', label: 'YouTube URL', type: 'text' },
    ],
  },
  testimonials: {
    title: 'Testimonials Stats',
    description: 'Statistics displayed on testimonials page',
    items: [
      { key: 'stat1_number', label: 'Stat 1 Number', type: 'text', placeholder: '300+' },
      { key: 'stat1_label', label: 'Stat 1 Label', type: 'text', placeholder: 'Transformations' },
      { key: 'stat2_number', label: 'Stat 2 Number', type: 'text', placeholder: '8+' },
      { key: 'stat2_label', label: 'Stat 2 Label', type: 'text', placeholder: 'Years Experience' },
      { key: 'stat3_number', label: 'Stat 3 Number', type: 'text', placeholder: '95%' },
      { key: 'stat3_label', label: 'Stat 3 Label', type: 'text', placeholder: 'Client Success Rate' },
      { key: 'stat4_number', label: 'Stat 4 Number', type: 'text', placeholder: '4.9/5' },
      { key: 'stat4_label', label: 'Stat 4 Label', type: 'text', placeholder: 'Average Rating' },
    ],
  },
};

export default function ContentManagement() {
  const { user } = useAuth();
  const [contents, setContents] = useState<SiteContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      const { data } = await supabase.from('site_content').select('*').order('section').order('key');

      if (data) setContents(data);
    } catch (error) {
      console.error('Error fetching content:', error);
    } finally {
      setLoading(false);
    }
  };

  const getContentValue = (section: string, key: string): string => {
    const content = contents.find((c) => c.section === section && c.key === key);
    return content?.value || '';
  };

  const sectionExists = (section: string): boolean => {
    return contents.some((c) => c.section === section);
  };

  const handleEdit = (section: string) => {
    const sectionData = CONTENT_STRUCTURE[section];
    if (!sectionData) return;

    const values: Record<string, string> = {};
    sectionData.items.forEach((item) => {
      values[item.key] = getContentValue(section, item.key);
    });

    setEditValues(values);
    setEditingSection(section);
  };

  const handleSave = async () => {
    if (!editingSection) return;

    setSaving(true);
    try {
      const updates = Object.entries(editValues).map(([key, value]) => ({
        section: editingSection,
        key,
        value,
        type: CONTENT_STRUCTURE[editingSection].items.find((i) => i.key === key)?.type || 'text',
      }));

      for (const update of updates) {
        const existing = contents.find((c) => c.section === update.section && c.key === update.key);

        if (existing) {
          const { error } = await supabase
            .from('site_content')
            .update({
              value: update.value,
              updated_at: new Date().toISOString(),
              updated_by: user?.id
            })
            .eq('id', existing.id);

          if (error) {
            console.error('Error updating content:', error);
            alert(`Failed to update ${update.key}: ${error.message}`);
            return;
          }
        } else {
          const { error } = await supabase.from('site_content').insert([{
            ...update,
            updated_by: user?.id
          }]);

          if (error) {
            console.error('Error inserting content:', error);
            alert(`Failed to insert ${update.key}: ${error.message}`);
            return;
          }
        }
      }

      await fetchContent();
      setEditingSection(null);
      setEditValues({});
      alert('Content saved successfully!');
    } catch (error) {
      console.error('Error saving content:', error);
      alert('An unexpected error occurred while saving content');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditingSection(null);
    setEditValues({});
  };

  const initializeSection = async (section: string) => {
    const sectionData = CONTENT_STRUCTURE[section];
    if (!sectionData) return;

    try {
      const inserts = sectionData.items.map((item) => ({
        section,
        key: item.key,
        value: item.placeholder || '',
        type: item.type,
        updated_by: user?.id
      }));

      const { error } = await supabase.from('site_content').insert(inserts);

      if (error) {
        console.error('Error initializing section:', error);
        alert(`Failed to initialize section: ${error.message}`);
        return;
      }

      await fetchContent();
      alert('Section initialized successfully!');
    } catch (error) {
      console.error('Error initializing section:', error);
      alert('An unexpected error occurred while initializing section');
    }
  };

  if (loading) {
    return <div className="text-white">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">Website Content Management</h2>
          <p className="text-gray-400 mt-1">Edit all website content from one place</p>
        </div>
      </div>

      {Object.entries(CONTENT_STRUCTURE).map(([sectionKey, section]) => {
        const hasContent = sectionExists(sectionKey);
        const isEditing = editingSection === sectionKey;

        return (
          <div key={sectionKey} className="bg-gray-900 rounded-lg border border-gray-800 overflow-hidden">
            <div className="bg-gray-800 px-6 py-4 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-orange-500" />
                  {section.title}
                </h3>
                <p className="text-sm text-gray-400 mt-1">{section.description}</p>
              </div>
              <div className="flex items-center gap-2">
                {!hasContent && (
                  <button
                    onClick={() => initializeSection(sectionKey)}
                    className="flex items-center space-x-2 bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors text-sm"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Initialize</span>
                  </button>
                )}
                {hasContent && !isEditing && (
                  <button
                    onClick={() => handleEdit(sectionKey)}
                    className="flex items-center space-x-2 bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors"
                  >
                    <Edit2 className="h-4 w-4" />
                    <span>Edit</span>
                  </button>
                )}
              </div>
            </div>

            <div className="p-6">
              {!hasContent ? (
                <div className="text-center py-8 text-gray-500">
                  <p>No content configured. Click "Initialize" to set up this section.</p>
                </div>
              ) : isEditing ? (
                <div className="space-y-4">
                  {section.items.map((item) => (
                    <div key={item.key}>
                      <label className="block text-white text-sm font-semibold mb-2">{item.label}</label>
                      {item.multiline ? (
                        <textarea
                          value={editValues[item.key] || ''}
                          onChange={(e) => setEditValues({ ...editValues, [item.key]: e.target.value })}
                          className="w-full px-4 py-3 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                          rows={3}
                          placeholder={item.placeholder}
                        />
                      ) : (
                        <input
                          type="text"
                          value={editValues[item.key] || ''}
                          onChange={(e) => setEditValues({ ...editValues, [item.key]: e.target.value })}
                          className="w-full px-4 py-3 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                          placeholder={item.placeholder}
                        />
                      )}
                    </div>
                  ))}
                  <div className="flex justify-end space-x-3 pt-4 border-t border-gray-800">
                    <button
                      onClick={handleCancel}
                      className="flex items-center space-x-2 px-6 py-2 border border-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors"
                    >
                      <X className="h-4 w-4" />
                      <span>Cancel</span>
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="flex items-center space-x-2 px-6 py-2 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50"
                    >
                      <Save className="h-4 w-4" />
                      <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {section.items.map((item) => {
                    const value = getContentValue(sectionKey, item.key);
                    return (
                      <div key={item.key} className="bg-black rounded-lg p-4 border border-gray-800">
                        <div className="text-sm font-semibold text-gray-400 mb-1">{item.label}</div>
                        <div className="text-white">
                          {value ? (
                            <span className={item.multiline ? '' : 'truncate block'}>
                              {value.length > 100 ? value.substring(0, 100) + '...' : value}
                            </span>
                          ) : (
                            <span className="text-gray-600 italic">Not set</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
