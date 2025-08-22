// components/event-content-page/ParticipateButton.tsx
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../api/axios';

interface TicketType {
  id: string;
  naziv: string;
  cena: number;
  opis: string;
  maxKolicina: number;
  trenutnoRezervisano: number;
  eventId: string;
}

interface ParticipateButtonProps {
  eventId: string;
  eventName: string;
  tickets: TicketType[];
  loading: boolean;
  error: string | null;
}

type QtyMap = Record<string, number>;
const currency = (n: number) => `${n.toLocaleString('sr-RS')} RSD`;

const ParticipateButton: React.FC<ParticipateButtonProps> = ({
  eventId,
  eventName,
  tickets,
  loading,
  error,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [qty, setQty] = useState<QtyMap>({});
  const [purchasing, setPurchasing] = useState(false);
  const [wallet, setWallet] = useState<number | null>(null);

  // preostalo po tipu (iz props-a)
  const available: Record<string, number> = useMemo(() => {
    const map: Record<string, number> = {};
    tickets.forEach((t) => {
      map[t.id] = Math.max(0, (t.maxKolicina ?? 0) - (t.trenutnoRezervisano ?? 0));
    });
    return map;
  }, [tickets]);

  // ukupna cena korpe
  const total = useMemo(
    () => tickets.reduce((sum, t) => sum + (qty[t.id] || 0) * (t.cena || 0), 0),
    [qty, tickets]
  );

  // možemo li da priuštimo? (ako ne znamo saldo, ne blokiramo UI, ali server će presuditi na /subtract)
  const canAfford = wallet == null ? true : total <= wallet;

  // helperi
  const plus = (t: TicketType) => {
    const curr = qty[t.id] || 0;
    const max = available[t.id] || 0;
    if (curr >= max) return;
    setQty((prev) => ({ ...prev, [t.id]: curr + 1 }));
  };

  const minus = (t: TicketType) => {
    const curr = qty[t.id] || 0;
    if (curr <= 0) return;
    const next = curr - 1;
    setQty((prev) => {
      const copy = { ...prev, [t.id]: next };
      if (next === 0) delete copy[t.id];
      return copy;
    });
  };

  const resetCart = () => setQty({});

  // --- WALLET helpers (server-side authority) ---
  const fetchWallet = async () => {
    // Primarno pokušaj /users/me (wallet ili Wallet); ako padne, pokušaj /users/wallet
    try {
      console.log('[Participate] GET /users/me');
      const res = await api.get('/users/me');
      const w = res?.data?.wallet ?? res?.data?.Wallet;
      console.log('[Participate] wallet from /users/me =', w);
      if (typeof w === 'number') setWallet(w);
      else if (typeof w === 'string') setWallet(parseFloat(w));
      else setWallet(null);
    } catch (e) {
      console.log('[Participate] /users/me failed, try /users/wallet', e);
      try {
        const r = await api.get('/users/wallet');
        const w = r?.data?.wallet ?? r?.data;
        console.log('[Participate] wallet from /users/wallet =', w);
        if (typeof w === 'number') setWallet(w);
        else if (typeof w === 'string') setWallet(parseFloat(w));
        else setWallet(null);
      } catch (e2) {
        console.log('[Participate] wallet fetch failed:', e2);
        setWallet(null);
      }
    }
  };

  const subtractWallet = async (amount: number) => {
    console.log('[Participate] POST /users/wallet/subtract amount =', amount);
    return api.post('/users/wallet/subtract', { amount });
  };

  const addWallet = async (amount: number) => {
    console.log('[Participate] REFUND /users/wallet/add amount =', amount);
    try {
      await api.post('/users/wallet/add', { amount });
    } catch (e) {
      console.log('[Participate] refund failed (non-fatal):', e);
    }
  };

  // otvaranje modala — proveri login i povuci novčanik (informativno)
  const handleOpen = async () => {
    const token = await AsyncStorage.getItem('jwt');
    if (!token) {
      Alert.alert('Prijava potrebna', 'Prijavite se da biste kupovali karte.');
      return;
    }
    await fetchWallet();
    setModalVisible(true);
  };

  // kupovina — sada je server verifikacija obavezna (subtract → purchase → eventualni refund)
  const purchase = async () => {
    if (Object.keys(qty).length === 0 || total <= 0) {
      Alert.alert('Korpa je prazna', 'Dodajte bar jednu kartu.');
      return;
    }

    // validacije količina vs dostupno
    for (const t of tickets) {
      const q = qty[t.id] || 0;
      if (q < 0) {
        Alert.alert('Greška', 'Količina ne može biti negativna.');
        return;
      }
      if (q > (available[t.id] || 0)) {
        Alert.alert('Nema dovoljno', `Nema dovoljno karata za: ${t.naziv}.`);
        return;
      }
    }

    setPurchasing(true);
    try {
      // 1) pokušaj server-side skidanje sredstava (autoritet)
      try {
        await subtractWallet(total);
      } catch (e: any) {
        console.log('[Participate] subtract error:', e?.response?.status, e?.response?.data || e?.message);
        const msg =
          e?.response?.data?.message ||
          (e?.response?.status === 402 ? 'Nedovoljno sredstava u novčaniku.' : null) ||
          'Nedovoljno sredstava u novčanika.';
        Alert.alert('Nedovoljno sredstava', msg);
        setPurchasing(false);
        return;
      }

      // 2) priprema za /api/ticket/purchase
      const items = Object.entries(qty)
        .filter(([_, q]) => q > 0)
        .map(([ticketTypeId, quantity]) => ({
          ticketTypeId,
          eventId,
          quantity,
        }));

      console.log('[Participate] POST /api/ticket/purchase items =', items);
      const res = await api.post('/api/ticket/purchase', { items });

      // 3) uspeh — optimistično osveži UI (dostupno i wallet prikaz)
      Object.entries(qty).forEach(([id, q]) => {
        const tt = tickets.find((x) => x.id === id);
        if (tt) tt.trenutnoRezervisano = (tt.trenutnoRezervisano || 0) + q;
      });
      if (wallet != null) setWallet(Math.max(0, wallet - total));

      const count = res?.data?.ticketIds?.length ?? 0;
      Alert.alert('Uspešno', `Kupljeno ${count} karata za „${eventName}”.`);
      resetCart();
      setModalVisible(false);
    } catch (e: any) {
      console.log('[Participate] purchase error:', e?.response?.status, e?.response?.data || e?.message);
      // 4) ako je kupovina pala, vrati sredstva (best-effort)
      await addWallet(total);
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        'Došlo je do greške pri kupovini.';
      Alert.alert('Greška', msg);
    } finally {
      setPurchasing(false);
    }
  };

  const selectedCount = useMemo(
    () => Object.values(qty).reduce((a, b) => a + b, 0),
    [qty]
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={handleOpen}>
        <Text style={styles.buttonText}>Prijavi se / Kupi karte</Text>
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.headerRow}>
              <Text style={styles.modalTitle}>Karte za „{eventName}”</Text>
              {wallet != null && (
                <View style={styles.walletBadge}>
                  <Text style={styles.walletText}>Novčanik: {currency(wallet)}</Text>
                </View>
              )}
            </View>

            {loading ? (
              <ActivityIndicator size="large" color="#B8651B" style={{ marginVertical: 24 }} />
            ) : error ? (
              <Text>{error}</Text>
            ) : tickets.length === 0 ? (
              <Text>Nema dostupnih karata za ovaj događaj.</Text>
            ) : (
              <>
                <ScrollView style={styles.list} contentContainerStyle={{ paddingBottom: 100 }}>
                  {tickets.map((t) => {
                    const a = available[t.id] || 0;
                    const q = qty[t.id] || 0;
                    const disabledPlus = q >= a;
                    const disabledMinus = q <= 0;
                    const line = (q * (t.cena || 0)) || 0;

                    return (
                      <View key={t.id} style={styles.ticketCard}>
                        <View style={styles.ticketHead}>
                          <Text style={styles.ticketName}>{t.naziv}</Text>
                          <Text style={styles.ticketPrice}>{currency(t.cena)}</Text>
                        </View>
                        {t.opis ? <Text style={styles.ticketDesc}>{t.opis}</Text> : null}
                        <View style={styles.metaRow}>
                          <View style={styles.badge}>
                            <Text style={styles.badgeText}>Dostupno: {a}</Text>
                          </View>
                          {q > 0 && <Text style={styles.lineTotal}>Stavka: {currency(line)}</Text>}
                        </View>

                        <View style={styles.stepperRow}>
                          <TouchableOpacity
                            style={[styles.stepperBtn, disabledMinus && styles.stepperBtnDisabled]}
                            onPress={() => minus(t)}
                            disabled={disabledMinus}
                          >
                            <Text style={styles.stepperTxt}>–</Text>
                          </TouchableOpacity>
                          <Text style={styles.qtyText}>{q}</Text>
                          <TouchableOpacity
                            style={[styles.stepperBtn, disabledPlus && styles.stepperBtnDisabled]}
                            onPress={() => plus(t)}
                            disabled={disabledPlus}
                          >
                            <Text style={styles.stepperTxt}>+</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    );
                  })}
                </ScrollView>

                {/* sticky footer */}
                <View style={styles.footer}>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryText}>
                      Izabrano: {selectedCount} • Ukupno: {currency(total)}
                    </Text>
                    {!canAfford && <Text style={styles.notEnoughText}>Nedovoljno sredstava</Text>}
                  </View>
                  <View style={styles.footerBtns}>
                    <TouchableOpacity
                      style={styles.secondaryBtn}
                      onPress={() => {
                        resetCart();
                        setModalVisible(false);
                      }}
                    >
                      <Text style={styles.secondaryTxt}>Zatvori</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.primaryBtn,
                        (purchasing || total <= 0) && styles.primaryBtnDisabled,
                      ]}
                      onPress={purchase}
                      disabled={purchasing || total <= 0}
                    >
                      {purchasing ? (
                        <ActivityIndicator color="white" />
                      ) : (
                        <Text style={styles.primaryTxt}>Kupi</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginTop: 30 },
  button: {
    backgroundColor: '#B8651B',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: { color: 'white', fontFamily: 'Rubik-Medium', fontSize: 16 },

  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalCard: {
    maxHeight: '85%',
    backgroundColor: 'white',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 0,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  modalTitle: { fontSize: 18, fontFamily: 'Rubik-SemiBold', color: '#333' },
  walletBadge: {
    backgroundColor: '#FAF4EF',
    borderColor: '#E8D9C5',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  walletText: { fontFamily: 'Rubik-Medium', color: '#333' },

  list: { marginTop: 6 },

  ticketCard: {
    backgroundColor: '#FAF4EF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E8D9C5',
  },
  ticketHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ticketName: { fontFamily: 'Rubik-SemiBold', fontSize: 16, color: '#333' },
  ticketPrice: { fontFamily: 'Rubik-Medium', fontSize: 16, color: '#B8651B' },
  ticketDesc: { fontFamily: 'Rubik-Regular', fontSize: 14, color: '#555', marginTop: 4 },
  metaRow: { marginTop: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: {
    backgroundColor: '#fff',
    borderColor: '#E8D9C5',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: { fontFamily: 'Rubik-Regular', color: '#555' },
  lineTotal: { fontFamily: 'Rubik-Medium', color: '#333' },

  stepperRow: { marginTop: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 12 },
  stepperBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#B8651B',
  },
  stepperBtnDisabled: { backgroundColor: '#C9A98C' },
  stepperTxt: { color: 'white', fontSize: 20, fontFamily: 'Rubik-Bold' },
  qtyText: { minWidth: 24, textAlign: 'center', fontFamily: 'Rubik-Medium', fontSize: 16, color: '#333' },

  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  summaryText: { fontFamily: 'Rubik-SemiBold', fontSize: 16, color: '#333' },
  notEnoughText: { fontFamily: 'Rubik-Medium', color: '#C0392B' },
  footerBtns: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  secondaryBtn: { flex: 1, backgroundColor: '#E8D9C5', paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  secondaryTxt: { color: '#333', fontFamily: 'Rubik-Medium', fontSize: 16 },
  primaryBtn: { flex: 1, backgroundColor: '#28a745', paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  primaryBtnDisabled: { backgroundColor: '#6c757d' },
  primaryTxt: { color: 'white', fontFamily: 'Rubik-Medium', fontSize: 16 },
});

export default ParticipateButton;
