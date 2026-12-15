import { useState, useEffect } from 'react';
import { Switch, Alert } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import {
  useProfile,
} from '../../hooks/useFitTrack';
import {
  profilKaydet,
} from '../../services/firestoreService';
import {
  hatirlaticiAyarla,
  hatirlaticiIptal,
  testBildirimi,
} from '../../services/notificationService';
import {
  Sayfa,
  Baslik,
  Yazi,
  Kart,
  Alan,
  Buton,
  Yukleniyor,
} from '../../components/UI';
import { COLORS } from '../../constants/theme';

export default function Profil() {
  const { user } = useAuth();
  const {
    data: profile,
    loading,
    error,
  } = useProfile();
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('8000');
  const [reminder, setReminder] = useState(false);
  const [hour, setHour] = useState('18');
  const [minute, setMinute] = useState('0');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(
        profile.name || user?.displayName || ''
      );
      setGoal(
        String(profile.dailyGoal || 8000)
      );
      setReminder(
        Boolean(profile.reminderEnabled)
      );
      setHour(
        String(profile.reminderHour ?? 18)
      );
      setMinute(
        String(profile.reminderMinute ?? 0)
      );
    } else if (user && !loading) {
      setName(user.displayName || '');
    }
  }, [profile, user, loading]);

  async function kaydet() {
    if (saving) return;
    const dailyGoal = Number(goal.trim());
    const reminderHour = Number(hour.trim());
    const reminderMinute = Number(minute.trim());

    if (!name.trim()) {
      Alert.alert('Adınızı giriniz.');
      return;
    }
    if (
      !Number.isInteger(dailyGoal) ||
      dailyGoal < 500 ||
      dailyGoal > 100000
    ) {
      Alert.alert(
        'Hedef 500 ile 100.000 arasında tam sayı olmalıdır.'
      );
      return;
    }
    if (
      reminder &&
      (!Number.isInteger(reminderHour) ||
        reminderHour < 0 ||
        reminderHour > 23 ||
        !Number.isInteger(reminderMinute) ||
        reminderMinute < 0 ||
        reminderMinute > 59)
    ) {
      Alert.alert(
        'Saat 0-23, dakika 0-59 aralığında olmalıdır.'
      );
      return;
    }

    setSaving(true);
    let enabled = reminder;
    let notificationWarning = false;

    if (reminder) {
      try {
        const ok = await hatirlaticiAyarla(
          user.uid,
          reminderHour,
          reminderMinute
        );
        if (!ok) {
          enabled = false;
          setReminder(false);
          notificationWarning = true;
        }
      } catch (err) {
        console.log(
          'Hatırlatıcı ayarlanamadı:',
          err.message
        );
        enabled = false;
        setReminder(false);
        notificationWarning = true;
      }
    } else {
      try {
        await hatirlaticiIptal(user.uid);
      } catch (err) {
        console.log(
          'Hatırlatıcı iptal edilemedi:',
          err.message
        );
      }
    }

    try {
      await profilKaydet(user.uid, {
        name: name.trim(),
        dailyGoal,
        reminderEnabled: enabled,
        reminderHour: Number.isInteger(reminderHour)
          ? reminderHour
          : 18,
        reminderMinute: Number.isInteger(reminderMinute)
          ? reminderMinute
          : 0,
      });
      Alert.alert(
        'Kaydedildi',
        notificationWarning
          ? 'Profil kaydedildi; bildirim izni verilmediği için hatırlatıcı kapalı bırakıldı.'
          : 'Profil ve hedef ayarları güncellendi.'
      );
    } catch (err) {
      console.log(err);
      Alert.alert('Profil kaydedilemedi.');
    } finally {
      setSaving(false);
    }
  }

  async function testEt() {
    try {
      const ok = await testBildirimi();
      Alert.alert(
        ok ? 'Bildirim planlandı' : 'İzin gerekli',
        ok
          ? '5 saniye içinde bildirim gelecektir.'
          : 'Bildirim izni verilmedi.'
      );
    } catch {
      Alert.alert('Bildirim gönderilemedi.');
    }
  }

  function cikisYap() {
    Alert.alert(
      'Çıkış Yap',
      'Oturumunuz kapatılacaktır.',
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Çıkış Yap',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(auth);
            } catch {
              Alert.alert('Çıkış yapılamadı.');
            }
          },
        },
      ]
    );
  }

  if (loading) return <Yukleniyor />;

  return (
    <Sayfa>
      <Baslik>Profilim</Baslik>
      {error && (
        <Yazi style={{ color: COLORS.danger }}>
          Profil bilgileri yüklenemedi.
        </Yazi>
      )}
      <Kart>
        <Yazi bold>E-posta: {user?.email}</Yazi>
        <Alan
          etiket="Adınız"
          value={name}
          onChangeText={setName}
          editable={!saving}
        />
        <Alan
          etiket="Günlük adım hedefi"
          value={goal}
          onChangeText={setGoal}
          keyboardType="number-pad"
          editable={!saving}
        />
        <Yazi bold>Günlük hareket hatırlatıcısı</Yazi>
        <Switch
          value={reminder}
          onValueChange={setReminder}
          disabled={saving}
        />
        {reminder && (
          <>
            <Alan
              etiket="Saat (0-23)"
              value={hour}
              onChangeText={setHour}
              keyboardType="number-pad"
              editable={!saving}
            />
            <Alan
              etiket="Dakika (0-59)"
              value={minute}
              onChangeText={setMinute}
              keyboardType="number-pad"
              editable={!saving}
            />
          </>
        )}
        <Buton
          baslik={
            saving ? 'Kaydediliyor...' : 'Kaydet'
          }
          onPress={kaydet}
          disabled={saving}
        />
        <Buton
          baslik="Test Bildirimi Gönder (5 sn)"
          renk={COLORS.blue}
          metinRengi={COLORS.text}
          onPress={testEt}
          disabled={saving}
        />
      </Kart>
      <Buton
        baslik="Çıkış Yap"
        renk={COLORS.rose}
        metinRengi={COLORS.danger}
        onPress={cikisYap}
        disabled={saving}
      />
    </Sayfa>
  );
}
