import { useEffect, useState, useCallback, useRef } from 'react';
import { View, Text, TouchableOpacity, Linking, StyleSheet, ScrollView } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from '@/components/LinearGradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '@/context/AuthContext';
import {
  fetchCafeDetailsWithCard,
  subscribeToCustomerCafeUpdates,
} from '@/services/cafePassApi';
import { AnimatedView as MotiView } from '@/components/ui/AnimatedView';
import { ChevronLeft, QrCode, MapPin, Camera, Phone } from '@/components/Icon';
import { CafeHeader } from '@/components/CafeHeader';
import { CafePassLogo } from '@/components/CafePassLogo';
import { ConfettiBurst } from '@/components/ui/ConfettiBurst';
import { PunchCard } from '@/components/cards/PunchCard';
import { QRModal } from '@/components/modals/QRModal';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';


export default function CafeCardScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const { session } = useAuthStore();
  const router = useRouter();

  const [card, setCard] = useState<any>(null);
  const [cafeDetails, setCafeDetails] = useState<any>(null);
  const [rewardsAvailable, setRewardsAvailable] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isQRModalVisible, setIsQRModalVisible] = useState(false);
  const [animatingPunch, setAnimatingPunch] = useState<{ active: boolean, targetPunches: number } | null>(null);

  const animatingRef = useRef(false);

  const punchCardContainerRef = useRef<View>(null);
  const slotRefs = useRef<Record<number, View | null>>({});
  const [slotCoordinates, setSlotCoordinates] = useState<Record<number, { x: number; y: number }>>({});

  const measureSlotLayout = (
    index: number,
    onDone?: () => void
  ) => {
    const slotEl = slotRefs.current[index] as any;
    const containerEl = punchCardContainerRef.current;
    if (slotEl && containerEl && typeof slotEl.measureLayout === 'function') {
      slotEl.measureLayout(
        containerEl,
        (left: number, top: number, slotWidth: number, height: number) => {
          setSlotCoordinates((prev) => ({
            ...prev,
            [index]: { x: left + slotWidth / 2, y: top + height / 2 },
          }));
          onDone?.();
        },
        () => {
          onDone?.();
        }
      );
    } else {
      onDone?.();
    }
  };

  const measureSlot = (index: number) => {
    measureSlotLayout(index);
  };

  const cardRef = useRef<any>(null);
  useEffect(() => {
    cardRef.current = card;
  }, [card]);

  const userId = session?.user?.id;

  const fetchCardDetails = useCallback(async () => {
    if (!userId || !id) return;

    const result = await fetchCafeDetailsWithCard(id, userId);
    if (result) {
      setCafeDetails(result.cafeDetails);

      if (result.activeCard) {
        setCard((prev: any) => {
          const max = result.cafeDetails.max_punches || prev?.cafes?.max_punches || 10;
          if (prev && prev.punch_count >= max && result.activeCard.punch_count === 0) {
            return prev;
          }
          return result.activeCard;
        });
      }

      setRewardsAvailable(result.rewardsCount);
    }
  }, [id, userId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchCardDetails();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchCardDetails]);


  const handleOpenQR = () => {
    setIsQRModalVisible(true);
  };

  const maxPunches = cafeDetails?.max_punches || 10;

  useEffect(() => {
    if (!userId || !id) return;

    return subscribeToCustomerCafeUpdates(
      userId,
      id,
      (payload: any) => {
        const eventType = payload?.eventType;
        const newRecord = payload?.new;
        const oldRecord = payload?.old;

        if (!newRecord || newRecord.cafe_id !== id || eventType === 'DELETE') return;

        const existingCard = cardRef.current;
        const isSameCard = Boolean(existingCard && existingCard.id === newRecord.id);

        // Ignore updates to old completed cards so they never replay the stamp effect
        if (!isSameCard && newRecord.is_completed) {
          return;
        }

        // When old.punch_count is available, ensure punch_count actually increased
        const oldRowPunchCount = typeof oldRecord?.punch_count === 'number' ? oldRecord.punch_count : null;
        if (eventType === 'UPDATE' && oldRowPunchCount !== null && newRecord.punch_count <= oldRowPunchCount) {
          if (!animatingRef.current && (isSameCard || !existingCard)) {
            setCard((prev: any) => ({
              ...newRecord,
              cafes: prev?.cafes,
            }));
          }
          return;
        }

        const currentPunches = isSameCard ? (existingCard?.punch_count || 0) : 0;
        const newPunches = newRecord.punch_count ?? 0;

        const isActualPunch =
          (eventType === 'INSERT' && !newRecord.is_completed && newPunches > 0) ||
          (eventType === 'UPDATE' && isSameCard && newPunches > currentPunches);

        if (isActualPunch) {
          if (!existingCard || !isSameCard) {
            setCard((prev: any) => ({
              ...newRecord,
              punch_count: currentPunches,
              cafes: prev?.cafes,
            }));
          }
          animatingRef.current = true;

          const targetIndex = newPunches - 1;
          const startAnimation = () => {
            setAnimatingPunch({ active: true, targetPunches: newPunches });
            setIsQRModalVisible(false);
          };

          measureSlotLayout(targetIndex, startAnimation);
        } else if (!newRecord.is_completed && !animatingRef.current) {
          if (!(existingCard?.punch_count >= maxPunches && newPunches === 0)) {
            setCard((prev: any) => ({
              ...newRecord,
              cafes: prev?.cafes,
            }));
          }
        }
      },
      (payload: any) => {
        const { eventType, new: newRec } = payload;
        if (newRec && newRec.cafe_id === id) {
          if (eventType === 'INSERT' && newRec.status === 'AVAILABLE') {
            setRewardsAvailable((prev) => prev + 1);
          } else if (eventType === 'UPDATE' && newRec.status !== 'AVAILABLE') {
            setRewardsAvailable((prev) => Math.max(0, prev - 1));
          }
          setIsQRModalVisible(false);
        }
      }
    );
  }, [id, userId, maxPunches]);

  const handleStampHit = () => {
    if (animatingPunch) {
      setCard((prev: any) => ({
        ...(prev || {}),
        punch_count: animatingPunch.targetPunches,
      }));
    }
  };

  const handleAnimationComplete = () => {
    animatingRef.current = false;
    const maxPunches = cafeDetails?.max_punches || card?.cafes?.max_punches || 10;
    const isCompleted = animatingPunch?.targetPunches && animatingPunch.targetPunches >= maxPunches;

    setAnimatingPunch(null);

    if (isCompleted) {
      setShowConfetti(true);
    }
  };

  return (
    <View style={styles.container}>
      {cafeDetails?.image_url && (
        <Image
          source={{ uri: cafeDetails.image_url }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
        />
      )}
      <LinearGradient
        colors={[Colors.dark.overlay, Colors.dark.gradientDark, Colors.dark.hex_1c0f0a]}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.topHeader}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <ChevronLeft size={24} color="white" />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer} pointerEvents="none">
            <CafePassLogo size={24} />
            <Text style={styles.headerTitleText}>CafePass</Text>
          </View>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <MotiView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ delay: 200 }}
            style={styles.contentWrapper}
          >
            {cafeDetails && (
              <View style={styles.cafeHeaderWrapper}>
                <CafeHeader
                  variant="large"
                  cafeName={cafeDetails.name}
                  branchName={cafeDetails.branch_name}
                  logoUrl={cafeDetails.logo_url}
                />
              </View>
            )}

            {(card || cafeDetails) && (
              <PunchCard
                punchCardContainerRef={punchCardContainerRef}
                cafeDetails={cafeDetails}
                card={card}
                rewardsAvailable={rewardsAvailable}
                slotRefs={slotRefs}
                measureSlot={measureSlot}
                animatingPunch={animatingPunch}
                slotCoordinates={slotCoordinates}
                handleStampHit={handleStampHit}
                handleAnimationComplete={handleAnimationComplete}
              />
            )}

            <TouchableOpacity
              onPress={handleOpenQR}
              style={styles.showQRButton}
            >
              <View style={styles.showQRInner}>
                <QrCode size={18} color="white" />
                <Text style={styles.showQRText}>Show QR to Scan</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.actionLinksRow}>
              {cafeDetails?.location && (
                <TouchableOpacity
                  onPress={() => Linking.openURL(`https://maps.google.com/?q=${encodeURIComponent(cafeDetails.location)}`)}
                  style={styles.actionLinkBtn}
                >
                  <MapPin size={24} color={Colors.dark.primary} />
                </TouchableOpacity>
              )}
              {cafeDetails?.instagram_url && (
                <TouchableOpacity
                  onPress={() => Linking.openURL(cafeDetails.instagram_url)}
                  style={styles.actionLinkBtn}
                >
                  <Camera size={24} color={Colors.dark.hex_e1306c} />
                </TouchableOpacity>
              )}
              {cafeDetails?.mobile_number && (
                <TouchableOpacity
                  onPress={() => Linking.openURL(`tel:${cafeDetails.mobile_number}`)}
                  style={styles.actionLinkBtn}
                >
                  <Phone size={24} color={Colors.dark.hex_34d399} />
                </TouchableOpacity>
              )}
            </View>
          </MotiView>
        </ScrollView>

        <QRModal
          isVisible={isQRModalVisible}
          onClose={() => setIsQRModalVisible(false)}
          cafeId={id}
          cafeLogo={cafeDetails?.logo_url}
        />
        <ConfettiBurst visible={showConfetti} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  topHeader: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    zIndex: 10,
  },
  backButton: {
    width: 48,
    height: 48,
    backgroundColor: Colors.dark.shadowLight,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.dark.badge,
  },
  headerTitleContainer: {
    position: 'absolute',
    left: 0, right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  headerTitleText: {
    fontFamily: Typography.sans,
    fontSize: 14,
    color: Colors.dark.textPrimary,
    textTransform: 'uppercase',
    letterSpacing: 2,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 32,
  },
  contentWrapper: {
    width: '100%',
    alignItems: 'center',
    flexGrow: 1,
    justifyContent: 'center',
  },
  cafeHeaderWrapper: {
    marginBottom: 24,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },

  showQRButton: {
    marginTop: 24,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.dark.badge,
    overflow: 'hidden',
    backgroundColor: Colors.dark.badge,
  },
  showQRInner: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  showQRText: {
    color: Colors.dark.text,
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 8,
  },
  actionLinksRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    marginTop: 40,
  },
  actionLinkBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.dark.overlay,
    borderWidth: 2,
    borderColor: Colors.dark.badge,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
