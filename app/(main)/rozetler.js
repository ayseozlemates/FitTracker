import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  useBadges,
} from '../../hooks/useFitTrack';
import { BADGES } from '../../constants/badges';
import {
  Sayfa,
  Baslik,
  Yazi,
  Kart,
  Yukleniyor,
} from '../../components/UI';
import { COLORS } from '../../constants/theme';

export default function Rozetler() {
  const {
    data: earned,
    loading,
    error,
  } = useBadges();
  const earnedIds = earned.map(item => item.id);
  const earnedMap = Object.fromEntries(
    earned.map(item => [item.id, item])
  );

  if (loading) return <Yukleniyor />;

  return (
    <Sayfa>
      <Baslik>Rozetlerim</Baslik>
      {error && (
        <Yazi style={{ color: COLORS.danger }}>
          Rozetler yüklenemedi.
        </Yazi>
      )}
      <Yazi bold>
        {earned.length} / {BADGES.length} rozet
        kazanıldı
      </Yazi>
      {BADGES.map(badge => {
        const open = earnedIds.includes(badge.id);
        const date =
          earnedMap[badge.id]?.earnedAt?.toDate
            ? earnedMap[badge.id].earnedAt
                .toDate()
                .toLocaleDateString('tr-TR')
            : null;
        return (
          <Kart
            key={badge.id}
            style={{
              backgroundColor: open
                ? COLORS.rose
                : COLORS.lavender,
            }}
          >
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
            }}>
              <Ionicons
                name={badge.icon}
                size={34}
                color={
                  open
                    ? COLORS.accent
                    : COLORS.muted
                }
              />
              <View style={{ flex: 1 }}>
                <Yazi bold style={{ fontSize: 19 }}>
                  {badge.name}
                </Yazi>
                <Yazi>{badge.description}</Yazi>
                <Yazi bold style={{
                  color: open
                    ? COLORS.success
                    : COLORS.muted,
                }}>
                  {open
                    ? date
                      ? `Kazanıldı · ${date}`
                      : 'Kazanıldı'
                    : 'Henüz kazanılmadı'}
                </Yazi>
              </View>
            </View>
          </Kart>
        );
      })}
    </Sayfa>
  );
}