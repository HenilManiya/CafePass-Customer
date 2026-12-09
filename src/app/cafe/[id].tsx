import { useEffect, useState, useCallback, useRef } from 'react';
import { View, Text, TouchableOpacity, Linking, StyleSheet, ScrollView, Modal, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from '@/components/LinearGradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '@/context/AuthContext';
import { useUnreadNotifications } from '@/hooks/useUnreadNotifications';
import {
  ActiveScheme,
  fetchCafeDetailsWithCard,
  subscribeToCustomerCafeUpdates,
} from '@/services/cafePassApi';
import { AnimatedView as MotiView } from '@/components/ui/AnimatedView';
import { Bell, ChevronLeft, QrCode, MapPin, Camera, Phone, X } from '@/components/Icon';
import { CafeHeader } from '@/components/CafeHeader';
import { CafePassLogo } from '@/components/CafePassLogo';
import { ConfettiBurst } from '@/components/ui/ConfettiBurst';
import { PunchCard } from '@/components/cards/PunchCard';
import { CalendarStampCard, CalendarStamp } from '@/components/cards/CalendarStampCard';
import { QRModal } from '@/components/modals/QRModal';
import { DialogModal, DialogState, defaultDialogState } from '@/components/modals/DialogModal';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';


export default function CafeCardScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const { session } = useAuthStore();
  const { unreadCount } = useUnreadNotifications(id);
  const router = useRouter();

  const [card, setCard] = useState<any>(null);
  const [cafeDetails, setCafeDetails] = useState<any>(null);
  const [rewardsAvailable, setRewardsAvailable] = useState(0);
  const [calendarStamps, setCalendarStamps] = useState<CalendarStamp[]>([]);
  const [activeSchemes, setActiveSchemes] = useState<ActiveScheme[]>([]);
  const [promosModalVisible, setPromosModalVisible] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isQRModalVisible, setIsQRModalVisible] = useState(false);
  const [dialog, setDialog] = useState<DialogState>(defaultDialogState);
  const [animatingPunch, setAnimatingPunch] = useState<{ active: boolean, targetPunches: number } | null>(null);
  const [animatingCalendarStamp, setAnimatingCalendarStamp] = useState<{ active: boolean; stampDate: string; stamp: CalendarStamp } | null>(null);

  const animatingRef = useRef(false);
  const calendarAnimatingRef = useRef(false);

  const punchCardContainerRef = useRef<View>(null);
  const slotRefs = useRef<Record<number, View | null>>({});
  const [slotCoordinates, setSlotCoordinates] = useState<Record<number, { x: number; y: number }>>({});

  const calendarContainerRef = useRef<View>(null);
  const dayCellRefs = useRef<Record<string, View | null>>({});
  const [dayCoordinates, setDayCoordinates] = useState<Record<string, { x: number; y: number }>>({});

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

  const measureDayCellLayout = (dateKey: string, onDone?: () => void) => {
    const cellEl = dayCellRefs.current[dateKey] as any;
    const containerEl = calendarContainerRef.current;
    if (cellEl && containerEl && typeof cellEl.measureLayout === 'function') {
      cellEl.measureLayout(
        containerEl,
        (left: number, top: number, width: number, height: number) => {
          setDayCoordinates((prev) => ({
            ...prev,
            [dateKey]: { x: left + width / 2, y: top + height / 2 },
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

  const measureDayCell = (dateKey: string) => {
    measureDayCellLayout(dateKey);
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
      setCalendarStamps(result.calendarStamps);
      setActiveSchemes(result.activeSchemes ?? []);
    }
  }, [id, userId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchCardDetails();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchCardDetails]);


  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const isTodayAlreadyStamped =
    cafeDetails?.stamp_mode === 'calendar' &&
    calendarStamps.some((s) => s.stamp_date?.slice(0, 10) === todayKey);

  const hasUnclaimedScheme = activeSchemes.some((s) => !s.claimed);

  const handleOpenQR = () => {
    if (isTodayAlreadyStamped && !hasUnclaimedScheme) {
      setDialog({
        visible: true,
        type: 'info',
        title: "Today's Stamp Collected",
        message: "You have already collected today's calendar stamp for this cafe. Please come back tomorrow!",
      });
      return;
    }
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
      },
      (payload: any) => {
        const { eventType, new: newRec, old: oldRec } = payload;
        if ((eventType === 'INSERT' || eventType === 'UPDATE') && newRec?.cafe_id === id && newRec?.stamp_date) {
          const dateKey = String(newRec.stamp_date).slice(0, 10);
          if (!calendarAnimatingRef.current) {
            calendarAnimatingRef.current = true;
            measureDayCellLayout(dateKey, () => {
              setAnimatingCalendarStamp({ active: true, stampDate: dateKey, stamp: newRec });
              setIsQRModalVisible(false);
            });
          }
        } else if (eventType === 'DELETE' && oldRec?.id) {
          setCalendarStamps((prev) => prev.filter((s) => s.id !== oldRec.id));
        }
      },
      (payload: any) => {
        const newClaim = payload?.new;
        if (newClaim?.cafe_id === id && newClaim?.scheme_id) {
          setActiveSchemes((prev) =>
            prev.map((s) => (s.id === newClaim.scheme_id ? { ...s, claimed: true } : s))
          );
          setIsQRModalVisible(false);
          setShowConfetti(true);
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

  const handleCalendarStampHit = () => {
    if (animatingCalendarStamp?.stamp) {
      const incoming = animatingCalendarStamp.stamp;
      setCalendarStamps((prev) =>
        prev.some((s) => s.stamp_date?.slice(0, 10) === incoming.stamp_date?.slice(0, 10))
          ? prev
          : [...prev, incoming]
      );
    }
  };

  const handleCalendarAnimationComplete = () => {
    calendarAnimatingRef.current = false;
    setAnimatingCalendarStamp(null);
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
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/');
              }
            }}
            style={styles.backButton}
          >
            <ChevronLeft size={24} color="white" />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer} pointerEvents="none">
            <CafePassLogo size={24} />
            <Text style={styles.headerTitleText}>CafePass</Text>
          </View>
          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: '/notifications',
                params: { cafeId: id, cafeName: cafeDetails?.name || '' },
              })
            }
            style={styles.backButton}
          >
            <Bell size={20} color={Colors.dark.primary} />
            {unreadCount > 0 && (
              <View style={styles.bellBadge}>
                <Text style={styles.bellBadgeText}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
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

            {activeSchemes.length === 1 && (
              <View style={styles.schemesContainer}>
                <View
                  style={[
                    styles.schemeCard,
                    activeSchemes[0].claimed && styles.schemeCardClaimed,
                  ]}
                >
                  <View style={styles.schemeTextCol}>
                    <Text style={styles.schemeEyebrow}>1-TIME CAFE PROMO</Text>
                    <Text style={styles.schemeTitle}>{activeSchemes[0].title}</Text>
                    <Text style={styles.schemeExpiry}>
                      Valid until{' '}
                      {new Date(activeSchemes[0].expires_at).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.schemeStatusBadge,
                      activeSchemes[0].claimed
                        ? styles.schemeStatusClaimed
                        : styles.schemeStatusAvailable,
                    ]}
                  >
                    <Text
                      style={[
                        styles.schemeStatusText,
                        activeSchemes[0].claimed
                          ? styles.schemeStatusTextClaimed
                          : styles.schemeStatusTextAvailable,
                      ]}
                    >
                      {activeSchemes[0].claimed ? 'Claimed ✓' : 'Available'}
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {activeSchemes.length > 1 && (() => {
              const availableCount = activeSchemes.filter((s) => !s.claimed).length;
              const claimedCount = activeSchemes.length - availableCount;
              return (
                <View style={styles.schemesContainer}>
                  <TouchableOpacity
                    onPress={() => setPromosModalVisible(true)}
                    activeOpacity={0.85}
                    style={[
                      styles.schemeCard,
                      availableCount === 0 && styles.schemeCardClaimed,
                    ]}
                  >
                    <View style={styles.schemeTextCol}>
                      <Text style={styles.schemeEyebrow}>1-TIME CAFE PROMOS</Text>
                      <Text style={styles.schemeTitle}>
                        {availableCount > 0
                          ? `${availableCount} Promo${availableCount > 1 ? 's' : ''} Available`
                          : 'All Promos Claimed'}
                      </Text>
                      <Text style={styles.schemeExpiry}>
                        {activeSchemes.length} active · {claimedCount} claimed
                      </Text>
                    </View>
                    <View style={[styles.schemeStatusBadge, styles.schemeStatusAvailable]}>
                      <Text style={[styles.schemeStatusText, styles.schemeStatusTextAvailable]}>
                        View All
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>
              );
            })()}

            {(card || cafeDetails) && (
              cafeDetails?.stamp_mode === 'calendar' ? (
                <CalendarStampCard
                  calendarContainerRef={calendarContainerRef}
                  cafeDetails={cafeDetails}
                  card={card}
                  calendarStamps={calendarStamps}
                  rewardsAvailable={rewardsAvailable}
                  dayCellRefs={dayCellRefs}
                  measureDayCell={measureDayCell}
                  dayCoordinates={dayCoordinates}
                  animatingCalendarStamp={animatingCalendarStamp}
                  handleStampHit={handleCalendarStampHit}
                  handleAnimationComplete={handleCalendarAnimationComplete}
                />
              ) : (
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
              )
            )}

            <TouchableOpacity
              onPress={handleOpenQR}
              style={[styles.showQRButton, isTodayAlreadyStamped && styles.showQRButtonDisabled]}
              accessibilityState={{ disabled: isTodayAlreadyStamped }}
            >
              <View style={styles.showQRInner}>
                <QrCode size={18} color={isTodayAlreadyStamped ? Colors.dark.muted : 'white'} />
                <Text style={[styles.showQRText, isTodayAlreadyStamped && styles.showQRTextDisabled]}>
                  {isTodayAlreadyStamped ? "Today's Stamp Collected" : 'Show QR to Scan'}
                </Text>
              </View>
            </TouchableOpacity>

            <View style={styles.actionLinksRow}>
              {cafeDetails?.location && (
                <TouchableOpacity
                  onPress={() => {
                    const loc = cafeDetails.location.trim();
                    const url = /^https?:\/\//i.test(loc)
                      ? loc
                      : `https://maps.google.com/?q=${encodeURIComponent(loc)}`;
                    void Linking.openURL(url);
                  }}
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

        <Modal
          visible={promosModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setPromosModalVisible(false)}
        >
          <Pressable
            style={styles.promosModalBackdrop}
            onPress={() => setPromosModalVisible(false)}
          >
            <Pressable style={styles.promosModalCard} onPress={() => {}}>
              <View style={styles.promosModalHeader}>
                <Text style={styles.promosModalTitle}>1-Time Cafe Promos</Text>
                <TouchableOpacity onPress={() => setPromosModalVisible(false)}>
                  <X size={20} color={Colors.dark.muted} />
                </TouchableOpacity>
              </View>
              <ScrollView
                style={styles.promosModalList}
                contentContainerStyle={{ gap: 10 }}
                showsVerticalScrollIndicator={false}
              >
                {activeSchemes.map((scheme) => (
                  <View
                    key={scheme.id}
                    style={[
                      styles.schemeCard,
                      scheme.claimed && styles.schemeCardClaimed,
                    ]}
                  >
                    <View style={styles.schemeTextCol}>
                      <Text style={styles.schemeTitle}>{scheme.title}</Text>
                      <Text style={styles.schemeExpiry}>
                        Valid until{' '}
                        {new Date(scheme.expires_at).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.schemeStatusBadge,
                        scheme.claimed
                          ? styles.schemeStatusClaimed
                          : styles.schemeStatusAvailable,
                      ]}
                    >
                      <Text
                        style={[
                          styles.schemeStatusText,
                          scheme.claimed
                            ? styles.schemeStatusTextClaimed
                            : styles.schemeStatusTextAvailable,
                        ]}
                      >
                        {scheme.claimed ? 'Claimed ✓' : 'Available'}
                      </Text>
                    </View>
                  </View>
                ))}
              </ScrollView>
            </Pressable>
          </Pressable>
        </Modal>

        <ConfettiBurst visible={showConfetti} />
        <DialogModal dialog={dialog} setDialog={setDialog} />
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
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    position: 'relative',
  },
  bellBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.dark.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: Colors.dark.background,
  },
  bellBadgeText: {
    color: Colors.dark.dark,
    fontSize: 9,
    fontWeight: 'bold',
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
    justifyContent: 'flex-start',
    paddingHorizontal: 16,
    paddingTop: 28,
    paddingBottom: 32,
  },
  contentWrapper: {
    width: '100%',
    alignItems: 'center',
  },
  cafeHeaderWrapper: {
    marginBottom: 20,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },

  showQRButton: {
    marginTop: 0,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.dark.badge,
    overflow: 'hidden',
    backgroundColor: Colors.dark.badge,
  },
  showQRButtonDisabled: {
    opacity: 0.48,
    borderColor: Colors.dark.borderSubtle,
    backgroundColor: Colors.dark.shadowLight,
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
  showQRTextDisabled: {
    color: Colors.dark.muted,
  },
  actionLinksRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    marginTop: 24,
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
  schemesContainer: {
    width: '100%',
    gap: 10,
    marginBottom: 16,
  },
  schemeCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: Colors.dark.overlay,
    borderWidth: 1,
    borderColor: Colors.dark.primary,
  },
  schemeCardClaimed: {
    borderColor: Colors.dark.borderSubtle,
    opacity: 0.72,
  },
  schemeTextCol: {
    flex: 1,
    gap: 2,
  },
  schemeEyebrow: {
    color: Colors.dark.primary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  schemeTitle: {
    color: Colors.dark.text,
    fontSize: 15,
    fontWeight: '700',
  },
  schemeExpiry: {
    color: Colors.dark.muted,
    fontSize: 12,
  },
  schemeStatusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  schemeStatusAvailable: {
    backgroundColor: Colors.dark.badge,
    borderColor: Colors.dark.primary,
  },
  schemeStatusClaimed: {
    backgroundColor: Colors.dark.shadowLight,
    borderColor: Colors.dark.borderSubtle,
  },
  schemeStatusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  schemeStatusTextAvailable: {
    color: Colors.dark.primary,
  },
  schemeStatusTextClaimed: {
    color: Colors.dark.muted,
  },
  promosModalBackdrop: {
    flex: 1,
    backgroundColor: Colors.dark.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 14,
  },
  promosModalCard: {
    width: '100%',
    maxWidth: 460,
    height: '80%',
    backgroundColor: Colors.dark.background,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  promosModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  promosModalTitle: {
    color: Colors.dark.text,
    fontSize: 18,
    fontFamily: Typography.serif,
    fontWeight: 'bold',
  },
  promosModalList: {
    flex: 1,
  },
});
