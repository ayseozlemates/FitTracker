import { useState, useEffect, useRef } from 'react';
import {
  Accelerometer,
  Pedometer,
} from 'expo-sensors';
import * as Location from 'expo-location';
import {
  Sayfa,
  Baslik,
  Yazi,
  Kart,
  Buton,
} from '../../components/UI';
import { COLORS } from '../../constants/theme';

export default function Sensorler() {
  const [acc, setAcc] = useState({
    x: 0,
    y: 0,
    z: 0,
  });
  const [accOn, setAccOn] = useState(false);
  const [steps, setSteps] = useState(0);
  const [stepStatus, setStepStatus] = useState(
    'Kontrol edilmedi'
  );
  const [location, setLocation] = useState(null);
  const [locStatus, setLocStatus] = useState(
    'Konum henüz alınmadı'
  );
  const accSub = useRef(null);
  const stepSub = useRef(null);

  function ivmeBaslat() {
    if (accSub.current) return;
    Accelerometer.setUpdateInterval(300);
    accSub.current = Accelerometer.addListener(
      setAcc
    );
    setAccOn(true);
  }

  function ivmeDurdur() {
    accSub.current?.remove();
    accSub.current = null;
    setAccOn(false);
  }

  async function adimBaslat() {
    if (stepSub.current) return;
    try {
      const available =
        await Pedometer.isAvailableAsync();
      if (!available) {
        setStepStatus(
          'Bu cihazda adım sayar yok'
        );
        return;
      }
      const permission =
        await Pedometer.requestPermissionsAsync();
      if (!permission.granted) {
        setStepStatus('İzin verilmedi');
        return;
      }
      stepSub.current = Pedometer.watchStepCount(
        result => {
          setSteps(old => old + result.steps);
        }
      );
      setStepStatus('Dinleniyor');
    } catch (error) {
      setStepStatus('Sensör hatası');
    }
  }

  function adimDurdur() {
    stepSub.current?.remove();
    stepSub.current = null;
    setStepStatus('Durduruldu');
  }

  async function konumAl() {
    setLocStatus('Konum alınıyor...');
    try {
      const permission =
        await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        setLocStatus('Konum izni verilmedi.');
        return;
      }
      const enabled =
        await Location.hasServicesEnabledAsync();
      if (!enabled) {
        setLocStatus('Konum servisi kapalı.');
        return;
      }
      const position =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
      setLocation(position.coords);
      setLocStatus('Güncel konum alındı');
    } catch (error) {
      setLocStatus(
        'Konum alınamadı. Açık alanda tekrar deneyiniz.'
      );
    }
  }

  useEffect(() => {
    return () => {
      accSub.current?.remove();
      stepSub.current?.remove();
    };
  }, []);

  return (
    <Sayfa>
      <Baslik>Cihaz sensörleri</Baslik>
      <Kart style={{ backgroundColor: COLORS.lavender }}>
        <Yazi bold>İvmeölçer (Accelerometer)</Yazi>
        <Yazi>
          X: {acc.x.toFixed(2)} · Y: {acc.y.toFixed(2)}
          {' · Z: '}{acc.z.toFixed(2)}
        </Yazi>
        <Buton
          baslik={
            accOn
              ? 'İvmeölçeri Durdur'
              : 'İvmeölçeri Başlat'
          }
          onPress={accOn ? ivmeDurdur : ivmeBaslat}
        />
      </Kart>
      <Kart style={{ backgroundColor: COLORS.blue }}>
        <Yazi bold>Adım Sayar (Pedometer)</Yazi>
        <Yazi>Durum: {stepStatus}</Yazi>
        <Yazi bold style={{ fontSize: 28 }}>
          {steps} adım
        </Yazi>
        <Buton
          baslik="Adım Sayarı Başlat"
          onPress={adimBaslat}
        />
        <Buton
          baslik="Adım Sayarı Durdur"
          renk={COLORS.lavender}
          metinRengi={COLORS.text}
          onPress={adimDurdur}
        />
      </Kart>
      <Kart style={{ backgroundColor: COLORS.peach }}>
        <Yazi bold>Konum (GPS)</Yazi>
        <Yazi>{locStatus}</Yazi>
        {location && (
          <>
            <Yazi>
              Enlem: {location.latitude.toFixed(5)}
            </Yazi>
            <Yazi>
              Boylam: {location.longitude.toFixed(5)}
            </Yazi>
            <Yazi>
              Doğruluk: ±{
                Math.round(location.accuracy || 0)
              } m
            </Yazi>
          </>
        )}
        <Buton
          baslik="Konum Al"
          onPress={konumAl}
        />
      </Kart>
    </Sayfa>
  );
}