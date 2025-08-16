import React, { useState, useEffect } from 'react';
import './App.css';
import { Calendar, Users, Building2, MapPin, Plus, Edit, Trash2, Save, X, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Badge } from './components/ui/badge';

function App() {
  const [activeTab, setActiveTab] = useState('personel');
  const [personelList, setPersonelList] = useState([]);
  const [firmalar, setFirmalar] = useState([]);
  const [servisNoktalari, setServisNoktalari] = useState([]);
  const [servisList, setServisList] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Toast notification state for better user feedback
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });

  const API_BASE = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

  // Show notification function
  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => setNotification({ show: false, type: '', message: '' }), 3000);
  };

  // Fetch functions
  const fetchPersonel = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/personel`);
      const data = await response.json();
      setPersonelList(data);
    } catch (error) {
      console.error('Personel verisi alınamadı:', error);
    }
  };

  const fetchFirmalar = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/firmalar`);
      const data = await response.json();
      setFirmalar(data);
    } catch (error) {
      console.error('Firma verisi alınamadı:', error);
    }
  };

  const fetchServisNoktalari = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/servis-noktalari`);
      const data = await response.json();
      setServisNoktalari(data);
    } catch (error) {
      console.error('Servis noktaları verisi alınamadı:', error);
    }
  };

  const fetchServis = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/servis`);
      const data = await response.json();
      setServisList(data);
    } catch (error) {
      console.error('Servis verisi alınamadı:', error);
    }
  };

  useEffect(() => {
    fetchPersonel();
    fetchFirmalar();
    fetchServisNoktalari();
    fetchServis();
  }, []);

  // CRUD operations
  const handleSavePersonel = async (formData) => {
    setLoading(true);
    try {
      const url = editingItem 
        ? `${API_BASE}/api/personel/${editingItem.id}`
        : `${API_BASE}/api/personel`;
      
      const method = editingItem ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchPersonel();
        setEditingItem(null);
        setIsDialogOpen(false);
        showNotification('success', 'Personel başarıyla kaydedildi!');
      } else {
        showNotification('error', 'Personel kaydedilirken hata oluştu.');
      }
    } catch (error) {
      console.error('Personel kaydedilemedi:', error);
    }
    setLoading(false);
  };

  const handleSaveFirma = async (formData) => {
    setLoading(true);
    try {
      const url = editingItem 
        ? `${API_BASE}/api/firmalar/${editingItem.id}`
        : `${API_BASE}/api/firmalar`;
      
      const method = editingItem ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchFirmalar();
        setEditingItem(null);
        setIsDialogOpen(false);
        showNotification('success', 'Firma başarıyla kaydedildi!');
      } else {
        showNotification('error', 'Firma kaydedilirken hata oluştu.');
      }
    } catch (error) {
      console.error('Firma kaydedilemedi:', error);
    }
    setLoading(false);
  };

  const handleSaveServisNoktasi = async (formData) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/servis-noktalari`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchServisNoktalari();
        setEditingItem(null);
        setIsDialogOpen(false);
        showNotification('success', 'Servis noktası başarıyla eklendi!');
      } else {
        showNotification('error', 'Servis noktası eklenirken hata oluştu.');
      }
    } catch (error) {
      console.error('Servis noktası kaydedilemedi:', error);
    }
    setLoading(false);
  };

  const handleDelete = async (type, id) => {
    if (window.confirm('Silmek istediğinizden emin misiniz?')) {
      try {
        const endpoints = {
          personel: `/api/personel/${id}`,
          firma: `/api/firmalar/${id}`,
          servisNoktasi: `/api/servis-noktalari/${id}`
        };

        const response = await fetch(`${API_BASE}${endpoints[type]}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          if (type === 'personel') await fetchPersonel();
          if (type === 'firma') await fetchFirmalar();
          if (type === 'servisNoktasi') await fetchServisNoktalari();
          showNotification('success', 'Silme işlemi başarılı!');
        } else {
          showNotification('error', 'Silme işlemi başarısız!');
        }
      } catch (error) {
        console.error('Silme işlemi başarısız:', error);
      }
    }
  };

  // Form components
  const PersonelForm = ({ personel, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
      ad: personel?.ad || '',
      soyad: personel?.soyad || '',
      telefon: personel?.telefon || '',
      yas: personel?.yas || '',
      servis_noktasi_id: personel?.servis_noktasi_id || '',
      firma_id: personel?.firma_id || '',
      tarih: personel?.tarih || new Date().toISOString().split('T')[0]
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      onSave({
        ...formData,
        yas: parseInt(formData.yas)
      });
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="ad">Ad</Label>
            <Input
              id="ad"
              value={formData.ad}
              onChange={(e) => setFormData({...formData, ad: e.target.value})}
              required
            />
          </div>
          <div>
            <Label htmlFor="soyad">Soyad</Label>
            <Input
              id="soyad"
              value={formData.soyad}
              onChange={(e) => setFormData({...formData, soyad: e.target.value})}
              required
            />
          </div>
        </div>
        <div>
          <Label htmlFor="telefon">Telefon</Label>
          <Input
            id="telefon"
            value={formData.telefon}
            onChange={(e) => setFormData({...formData, telefon: e.target.value})}
            required
          />
        </div>
        <div>
          <Label htmlFor="yas">Yaş</Label>
          <Input
            id="yas"
            type="number"
            value={formData.yas}
            onChange={(e) => setFormData({...formData, yas: e.target.value})}
            required
          />
        </div>
        <div>
          <Label htmlFor="servis_noktasi">Servis Noktası</Label>
          <Select value={formData.servis_noktasi_id} onValueChange={(value) => setFormData({...formData, servis_noktasi_id: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Servis noktası seçin" />
            </SelectTrigger>
            <SelectContent>
              {servisNoktalari.map(nokta => (
                <SelectItem key={nokta.id} value={nokta.id}>
                  {nokta.ad}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="firma">Firma</Label>
          <Select value={formData.firma_id} onValueChange={(value) => setFormData({...formData, firma_id: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Firma seçin" />
            </SelectTrigger>
            <SelectContent>
              {firmalar.map(firma => (
                <SelectItem key={firma.id} value={firma.id}>
                  {firma.ad}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="tarih">Tarih</Label>
          <Input
            id="tarih"
            type="date"
            value={formData.tarih}
            onChange={(e) => setFormData({...formData, tarih: e.target.value})}
            required
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" disabled={loading}>
            <Save className="w-4 h-4 mr-2" />
            {loading ? 'Kaydediliyor...' : 'Kaydet'}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            <X className="w-4 h-4 mr-2" />
            İptal
          </Button>
        </div>
      </form>
    );
  };

  const FirmaForm = ({ firma, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
      ad: firma?.ad || '',
      gunluk_personel_talebi: firma?.gunluk_personel_talebi || '',
      atama_tarihi: firma?.atama_tarihi || new Date().toISOString().split('T')[0]
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      onSave({
        ...formData,
        gunluk_personel_talebi: parseInt(formData.gunluk_personel_talebi)
      });
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="firma_ad">Firma Adı</Label>
          <Input
            id="firma_ad"
            value={formData.ad}
            onChange={(e) => setFormData({...formData, ad: e.target.value})}
            required
          />
        </div>
        <div>
          <Label htmlFor="personel_talebi">Günlük Personel Talebi</Label>
          <Input
            id="personel_talebi"
            type="number"
            value={formData.gunluk_personel_talebi}
            onChange={(e) => setFormData({...formData, gunluk_personel_talebi: e.target.value})}
            required
          />
        </div>
        <div>
          <Label htmlFor="atama_tarihi">Atama Tarihi</Label>
          <Input
            id="atama_tarihi"
            type="date"
            value={formData.atama_tarihi}
            onChange={(e) => setFormData({...formData, atama_tarihi: e.target.value})}
            required
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" disabled={loading}>
            <Save className="w-4 h-4 mr-2" />
            {loading ? 'Kaydediliyor...' : 'Kaydet'}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            <X className="w-4 h-4 mr-2" />
            İptal
          </Button>
        </div>
      </form>
    );
  };

  const ServisNoktasiForm = ({ onSave, onCancel }) => {
    const [formData, setFormData] = useState({
      ad: '',
      koordinat: ''
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      onSave(formData);
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="nokta_ad">Servis Noktası Adı</Label>
          <Input
            id="nokta_ad"
            value={formData.ad}
            onChange={(e) => setFormData({...formData, ad: e.target.value})}
            placeholder="Örn: Gebze Merkez"
            required
          />
        </div>
        <div>
          <Label htmlFor="koordinat">Koordinat (opsiyonel)</Label>
          <Input
            id="koordinat"
            value={formData.koordinat}
            onChange={(e) => setFormData({...formData, koordinat: e.target.value})}
            placeholder="Örn: 40.7831, 29.4285"
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" disabled={loading}>
            <Save className="w-4 h-4 mr-2" />
            {loading ? 'Kaydediliyor...' : 'Kaydet'}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            <X className="w-4 h-4 mr-2" />
            İptal
          </Button>
        </div>
      </form>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-2">Personel Takip Sistemi</h1>
          <p className="text-slate-600">Çalışanları, firmaları ve servis güzergahlarını yönetin</p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 mb-8 bg-white rounded-lg p-2 shadow-sm">
          {[
            { id: 'personel', label: 'Çalışanlar', icon: Users },
            { id: 'firmalar', label: 'Firmalar', icon: Building2 },
            { id: 'servis', label: 'Servis', icon: MapPin }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center px-4 py-2 rounded-md transition-all ${
                activeTab === id
                  ? 'bg-blue-500 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4 mr-2" />
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'personel' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold text-slate-800">Çalışanlar</h2>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={() => setEditingItem(null)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Yeni Çalışan
                  </Button>
                </DialogTrigger>
                <DialogContent aria-describedby="personel-form-description">
                  <DialogHeader>
                    <DialogTitle>
                      {editingItem ? 'Çalışan Düzenle' : 'Yeni Çalışan Ekle'}
                    </DialogTitle>
                    <DialogDescription id="personel-form-description">
                      {editingItem ? 'Çalışan bilgilerini güncelleyin.' : 'Yeni çalışan bilgilerini girin.'}
                    </DialogDescription>
                  </DialogHeader>
                  <PersonelForm
                    personel={editingItem}
                    onSave={handleSavePersonel}
                    onCancel={() => setIsDialogOpen(false)}
                  />
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {personelList.map(person => (
                <Card key={person.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{person.ad} {person.soyad}</CardTitle>
                        <CardDescription>Yaş: {person.yas}</CardDescription>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingItem(person);
                            setIsDialogOpen(true);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete('personel', person.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <p><strong>Telefon:</strong> {person.telefon}</p>
                      <p><strong>Servis Noktası:</strong> {person.servis_noktasi || 'Belirtilmemiş'}</p>
                      <p><strong>Firma:</strong> {person.firma_adi || 'Atanmamış'}</p>
                      <div className="flex justify-between items-center mt-3">
                        <Badge variant="outline">
                          <Calendar className="w-3 h-3 mr-1" />
                          {person.tarih}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'firmalar' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold text-slate-800">Firmalar</h2>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={() => setEditingItem(null)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Yeni Firma
                  </Button>
                </DialogTrigger>
                <DialogContent aria-describedby="firma-form-description">
                  <DialogHeader>
                    <DialogTitle>
                      {editingItem ? 'Firma Düzenle' : 'Yeni Firma Ekle'}
                    </DialogTitle>
                    <DialogDescription id="firma-form-description">
                      {editingItem ? 'Firma bilgilerini güncelleyin.' : 'Yeni firma bilgilerini girin.'}
                    </DialogDescription>
                  </DialogHeader>
                  <FirmaForm
                    firma={editingItem}
                    onSave={handleSaveFirma}
                    onCancel={() => setIsDialogOpen(false)}
                  />
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {firmalar.map(firma => (
                <Card key={firma.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">{firma.ad}</CardTitle>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingItem(firma);
                            setIsDialogOpen(true);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete('firma', firma.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <p><strong>Günlük Personel Talebi:</strong> {firma.gunluk_personel_talebi} kişi</p>
                      <p><strong>Atama Tarihi:</strong> {firma.atama_tarihi}</p>
                      <div className="mt-3">
                        <Badge variant="secondary">
                          {personelList.filter(p => p.firma_id === firma.id).length} çalışan atandı
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Servis Noktaları Yönetimi */}
            <div className="mt-12">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-slate-800">Servis Noktaları</h3>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline">
                      <Plus className="w-4 h-4 mr-2" />
                      Servis Noktası Ekle
                    </Button>
                  </DialogTrigger>
                  <DialogContent aria-describedby="servis-noktasi-form-description">
                    <DialogHeader>
                      <DialogTitle>Yeni Servis Noktası Ekle</DialogTitle>
                      <DialogDescription id="servis-noktasi-form-description">
                        Yeni servis noktası bilgilerini girin.
                      </DialogDescription>
                    </DialogHeader>
                    <ServisNoktasiForm
                      onSave={handleSaveServisNoktasi}
                      onCancel={() => setIsDialogOpen(false)}
                    />
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {servisNoktalari.map(nokta => (
                  <Card key={nokta.id} className="hover:shadow-sm transition-shadow">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-sm">{nokta.ad}</CardTitle>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete('servisNoktasi', nokta.id)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-slate-600">
                        {nokta.koordinat || 'Koordinat belirtilmemiş'}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'servis' && (
          <div>
            <h2 className="text-2xl font-semibold text-slate-800 mb-6">Servis Güzergahları</h2>
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg">Güzergah Bilgisi</CardTitle>
                <CardDescription>
                  Google Maps entegrasyonu için API key gereklidir. 
                  Şu anda sadece temel liste görünümü mevcuttur.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                    <h4 className="font-medium text-amber-800 mb-2">Bugünün Çalışanları</h4>
                    <div className="space-y-2">
                      {personelList
                        .filter(p => p.tarih === new Date().toISOString().split('T')[0])
                        .map(person => (
                          <div key={person.id} className="flex justify-between items-center text-sm">
                            <span>{person.ad} {person.soyad}</span>
                            <div className="flex gap-2">
                              <Badge variant="outline">{person.servis_noktasi || 'Nokta yok'}</Badge>
                              <Badge>{person.firma_adi || 'Firma yok'}</Badge>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                  
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-medium text-blue-800 mb-2">Servis Güzergahı (Placeholder)</h4>
                    <p className="text-sm text-blue-700">
                      Google Maps API key eklendikten sonra burada interaktif harita görünümü olacak.
                    </p>
                    <ul className="mt-2 text-sm text-blue-600">
                      {servisNoktalari.map(nokta => (
                        <li key={nokta.id} className="flex items-center gap-2 mt-1">
                          <MapPin className="w-3 h-3" />
                          {nokta.ad} {nokta.koordinat && `(${nokta.koordinat})`}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Notification Toast */}
      {notification.show && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg transition-all duration-300 ${
          notification.type === 'success' 
            ? 'bg-green-500 text-white' 
            : 'bg-red-500 text-white'
        }`}>
          {notification.type === 'success' ? (
            <CheckCircle className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
          <span className="text-sm font-medium">{notification.message}</span>
        </div>
      )}
    </div>
  );
}

export default App;