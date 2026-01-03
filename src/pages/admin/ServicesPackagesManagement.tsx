import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Edit2, Save, X, Plus, Trash2, Dumbbell, Trophy, Target, Zap, Users } from 'lucide-react';

interface TrainingService {
  id: string;
  title: string;
  icon: string;
  price: number;
  duration_unit: string;
  description: string;
  features: string[];
  image_url: string;
  display_order: number;
  is_active: boolean;
}

interface TrainingPackage {
  id: string;
  name: string;
  price: number;
  savings_text: string;
  description: string;
  sessions: number;
  features: string[];
  is_popular: boolean;
  display_order: number;
  is_active: boolean;
}

const ICON_OPTIONS = [
  { name: 'Dumbbell', component: Dumbbell },
  { name: 'Trophy', component: Trophy },
  { name: 'Target', component: Target },
  { name: 'Zap', component: Zap },
  { name: 'Users', component: Users },
];

export default function ServicesPackagesManagement() {
  const [services, setServices] = useState<TrainingService[]>([]);
  const [packages, setPackages] = useState<TrainingPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingService, setEditingService] = useState<string | null>(null);
  const [editingPackage, setEditingPackage] = useState<string | null>(null);
  const [serviceForm, setServiceForm] = useState<Partial<TrainingService>>({});
  const [packageForm, setPackageForm] = useState<Partial<TrainingPackage>>({});
  const [activeTab, setActiveTab] = useState<'services' | 'packages'>('services');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [servicesRes, packagesRes] = await Promise.all([
        supabase.from('training_services').select('*').order('display_order'),
        supabase.from('training_packages').select('*').order('display_order'),
      ]);

      if (servicesRes.data) setServices(servicesRes.data);
      if (packagesRes.data) setPackages(packagesRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditService = (service: TrainingService) => {
    setServiceForm(service);
    setEditingService(service.id);
  };

  const handleEditPackage = (pkg: TrainingPackage) => {
    setPackageForm(pkg);
    setEditingPackage(pkg.id);
  };

  const handleSaveService = async () => {
    if (!editingService) return;

    try {
      await supabase
        .from('training_services')
        .update({
          title: serviceForm.title,
          icon: serviceForm.icon,
          price: serviceForm.price,
          duration_unit: serviceForm.duration_unit,
          description: serviceForm.description,
          features: serviceForm.features,
          image_url: serviceForm.image_url,
          is_active: serviceForm.is_active,
          updated_at: new Date().toISOString(),
        })
        .eq('id', editingService);

      await fetchData();
      setEditingService(null);
      setServiceForm({});
    } catch (error) {
      console.error('Error saving service:', error);
    }
  };

  const handleSavePackage = async () => {
    if (!editingPackage) return;

    try {
      await supabase
        .from('training_packages')
        .update({
          name: packageForm.name,
          price: packageForm.price,
          savings_text: packageForm.savings_text,
          description: packageForm.description,
          sessions: packageForm.sessions,
          features: packageForm.features,
          is_popular: packageForm.is_popular,
          is_active: packageForm.is_active,
          updated_at: new Date().toISOString(),
        })
        .eq('id', editingPackage);

      await fetchData();
      setEditingPackage(null);
      setPackageForm({});
    } catch (error) {
      console.error('Error saving package:', error);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!confirm('Are you sure you want to delete this service?')) return;

    try {
      await supabase.from('training_services').delete().eq('id', id);
      await fetchData();
    } catch (error) {
      console.error('Error deleting service:', error);
    }
  };

  const handleDeletePackage = async (id: string) => {
    if (!confirm('Are you sure you want to delete this package?')) return;

    try {
      await supabase.from('training_packages').delete().eq('id', id);
      await fetchData();
    } catch (error) {
      console.error('Error deleting package:', error);
    }
  };

  const updateServiceFeature = (index: number, value: string) => {
    const features = [...(serviceForm.features || [])];
    features[index] = value;
    setServiceForm({ ...serviceForm, features });
  };

  const addServiceFeature = () => {
    setServiceForm({ ...serviceForm, features: [...(serviceForm.features || []), ''] });
  };

  const removeServiceFeature = (index: number) => {
    const features = [...(serviceForm.features || [])];
    features.splice(index, 1);
    setServiceForm({ ...serviceForm, features });
  };

  const updatePackageFeature = (index: number, value: string) => {
    const features = [...(packageForm.features || [])];
    features[index] = value;
    setPackageForm({ ...packageForm, features });
  };

  const addPackageFeature = () => {
    setPackageForm({ ...packageForm, features: [...(packageForm.features || []), ''] });
  };

  const removePackageFeature = (index: number) => {
    const features = [...(packageForm.features || [])];
    features.splice(index, 1);
    setPackageForm({ ...packageForm, features });
  };

  if (loading) {
    return <div className="text-white">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">Services & Packages</h2>
          <p className="text-gray-400 mt-1">Manage training services and pricing packages</p>
        </div>
      </div>

      <div className="flex space-x-2 border-b border-gray-800">
        <button
          onClick={() => setActiveTab('services')}
          className={`px-6 py-3 font-semibold ${
            activeTab === 'services'
              ? 'text-orange-500 border-b-2 border-orange-500'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Individual Services
        </button>
        <button
          onClick={() => setActiveTab('packages')}
          className={`px-6 py-3 font-semibold ${
            activeTab === 'packages'
              ? 'text-orange-500 border-b-2 border-orange-500'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Training Packages
        </button>
      </div>

      {activeTab === 'services' && (
        <div className="space-y-4">
          {services.map((service) => (
            <div key={service.id} className="bg-gray-900 rounded-lg border border-gray-800 overflow-hidden">
              {editingService === service.id ? (
                <div className="p-6 space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-white text-sm font-semibold mb-2">Service Title</label>
                      <input
                        type="text"
                        value={serviceForm.title || ''}
                        onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
                        className="w-full px-4 py-3 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-white text-sm font-semibold mb-2">Icon</label>
                      <select
                        value={serviceForm.icon || 'Dumbbell'}
                        onChange={(e) => setServiceForm({ ...serviceForm, icon: e.target.value })}
                        className="w-full px-4 py-3 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                      >
                        {ICON_OPTIONS.map((icon) => (
                          <option key={icon.name} value={icon.name}>
                            {icon.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-white text-sm font-semibold mb-2">Price (in cents)</label>
                      <input
                        type="number"
                        value={serviceForm.price || 0}
                        onChange={(e) => setServiceForm({ ...serviceForm, price: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        CHF {((serviceForm.price || 0) / 100).toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <label className="block text-white text-sm font-semibold mb-2">Duration Unit</label>
                      <select
                        value={serviceForm.duration_unit || 'session'}
                        onChange={(e) => setServiceForm({ ...serviceForm, duration_unit: e.target.value })}
                        className="w-full px-4 py-3 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                      >
                        <option value="session">per session</option>
                        <option value="month">per month</option>
                        <option value="week">per week</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-white text-sm font-semibold mb-2">Description</label>
                    <textarea
                      value={serviceForm.description || ''}
                      onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                      className="w-full px-4 py-3 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                      rows={3}
                    />
                  </div>
                  <div>
                    <label className="block text-white text-sm font-semibold mb-2">Image URL</label>
                    <input
                      type="text"
                      value={serviceForm.image_url || ''}
                      onChange={(e) => setServiceForm({ ...serviceForm, image_url: e.target.value })}
                      className="w-full px-4 py-3 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-white text-sm font-semibold mb-2">Features</label>
                    {(serviceForm.features || []).map((feature, index) => (
                      <div key={index} className="flex gap-2 mb-2">
                        <input
                          type="text"
                          value={feature}
                          onChange={(e) => updateServiceFeature(index, e.target.value)}
                          className="flex-1 px-4 py-2 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                        />
                        <button
                          onClick={() => removeServiceFeature(index)}
                          className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={addServiceFeature}
                      className="flex items-center space-x-2 text-orange-500 hover:text-orange-400 text-sm"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Feature</span>
                    </button>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={serviceForm.is_active || false}
                      onChange={(e) => setServiceForm({ ...serviceForm, is_active: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <label className="text-white text-sm">Active</label>
                  </div>
                  <div className="flex justify-end space-x-3 pt-4 border-t border-gray-800">
                    <button
                      onClick={() => {
                        setEditingService(null);
                        setServiceForm({});
                      }}
                      className="flex items-center space-x-2 px-6 py-2 border border-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors"
                    >
                      <X className="h-4 w-4" />
                      <span>Cancel</span>
                    </button>
                    <button
                      onClick={handleSaveService}
                      className="flex items-center space-x-2 px-6 py-2 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600 transition-colors"
                    >
                      <Save className="h-4 w-4" />
                      <span>Save Changes</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-white mb-2">{service.title}</h3>
                      <p className="text-2xl font-bold text-orange-500 mb-2">
                        CHF {(service.price / 100).toFixed(2)}{' '}
                        <span className="text-sm text-gray-400">{service.duration_unit}</span>
                      </p>
                      <p className="text-gray-300 mb-4">{service.description}</p>
                      <div className="space-y-1">
                        {service.features.map((feature, index) => (
                          <div key={index} className="text-sm text-gray-400">
                            • {feature}
                          </div>
                        ))}
                      </div>
                      <div className="mt-4">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            service.is_active
                              ? 'bg-green-900 text-green-300'
                              : 'bg-red-900 text-red-300'
                          }`}
                        >
                          {service.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEditService(service)}
                        className="flex items-center space-x-2 bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors"
                      >
                        <Edit2 className="h-4 w-4" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteService(service.id)}
                        className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {activeTab === 'packages' && (
        <div className="space-y-4">
          {packages.map((pkg) => (
            <div key={pkg.id} className="bg-gray-900 rounded-lg border border-gray-800 overflow-hidden">
              {editingPackage === pkg.id ? (
                <div className="p-6 space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-white text-sm font-semibold mb-2">Package Name</label>
                      <input
                        type="text"
                        value={packageForm.name || ''}
                        onChange={(e) => setPackageForm({ ...packageForm, name: e.target.value })}
                        className="w-full px-4 py-3 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-white text-sm font-semibold mb-2">Price (in cents)</label>
                      <input
                        type="number"
                        value={packageForm.price || 0}
                        onChange={(e) => setPackageForm({ ...packageForm, price: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        CHF {((packageForm.price || 0) / 100).toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <label className="block text-white text-sm font-semibold mb-2">Savings Text</label>
                      <input
                        type="text"
                        value={packageForm.savings_text || ''}
                        onChange={(e) => setPackageForm({ ...packageForm, savings_text: e.target.value })}
                        className="w-full px-4 py-3 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                        placeholder="Save CHF 20"
                      />
                    </div>
                    <div>
                      <label className="block text-white text-sm font-semibold mb-2">Number of Sessions</label>
                      <input
                        type="number"
                        value={packageForm.sessions || 1}
                        onChange={(e) => setPackageForm({ ...packageForm, sessions: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-white text-sm font-semibold mb-2">Description</label>
                    <input
                      type="text"
                      value={packageForm.description || ''}
                      onChange={(e) => setPackageForm({ ...packageForm, description: e.target.value })}
                      className="w-full px-4 py-3 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-white text-sm font-semibold mb-2">Features</label>
                    {(packageForm.features || []).map((feature, index) => (
                      <div key={index} className="flex gap-2 mb-2">
                        <input
                          type="text"
                          value={feature}
                          onChange={(e) => updatePackageFeature(index, e.target.value)}
                          className="flex-1 px-4 py-2 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-orange-500"
                        />
                        <button
                          onClick={() => removePackageFeature(index)}
                          className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={addPackageFeature}
                      className="flex items-center space-x-2 text-orange-500 hover:text-orange-400 text-sm"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Feature</span>
                    </button>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={packageForm.is_popular || false}
                        onChange={(e) => setPackageForm({ ...packageForm, is_popular: e.target.checked })}
                        className="w-4 h-4"
                      />
                      <label className="text-white text-sm">Popular</label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={packageForm.is_active || false}
                        onChange={(e) => setPackageForm({ ...packageForm, is_active: e.target.checked })}
                        className="w-4 h-4"
                      />
                      <label className="text-white text-sm">Active</label>
                    </div>
                  </div>
                  <div className="flex justify-end space-x-3 pt-4 border-t border-gray-800">
                    <button
                      onClick={() => {
                        setEditingPackage(null);
                        setPackageForm({});
                      }}
                      className="flex items-center space-x-2 px-6 py-2 border border-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors"
                    >
                      <X className="h-4 w-4" />
                      <span>Cancel</span>
                    </button>
                    <button
                      onClick={handleSavePackage}
                      className="flex items-center space-x-2 px-6 py-2 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600 transition-colors"
                    >
                      <Save className="h-4 w-4" />
                      <span>Save Changes</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-white mb-2">
                        {pkg.name}
                        {pkg.is_popular && (
                          <span className="ml-2 text-xs bg-orange-500 text-black px-3 py-1 rounded-full font-bold uppercase">
                            Most Popular
                          </span>
                        )}
                      </h3>
                      <p className="text-2xl font-bold text-orange-500 mb-2">
                        CHF {(pkg.price / 100).toFixed(2)}{' '}
                        <span className="text-sm text-green-500">{pkg.savings_text}</span>
                      </p>
                      <p className="text-gray-300 mb-2">{pkg.description}</p>
                      <p className="text-gray-400 mb-4">{pkg.sessions} sessions</p>
                      <div className="space-y-1">
                        {pkg.features.map((feature, index) => (
                          <div key={index} className="text-sm text-gray-400">
                            • {feature}
                          </div>
                        ))}
                      </div>
                      <div className="mt-4">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            pkg.is_active
                              ? 'bg-green-900 text-green-300'
                              : 'bg-red-900 text-red-300'
                          }`}
                        >
                          {pkg.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEditPackage(pkg)}
                        className="flex items-center space-x-2 bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors"
                      >
                        <Edit2 className="h-4 w-4" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeletePackage(pkg.id)}
                        className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
