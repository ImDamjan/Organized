import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  Modal, 
  StyleSheet, 
  ScrollView,
  ActivityIndicator,
  Alert 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { API_URL } from '../../config';
import { jwtDecode } from 'jwt-decode';

interface TicketType {
  id: string;
  naziv: string;
  cena: number;
  opis: string;
  maxKolicina: number;
  trenutnoRezervisano: number;
  eventId: string;
}

interface CartItem {
  ticketTypeId: string;
  ticketName: string;
  price: number;
  eventId: string;
  eventName: string;
}

interface ParticipateButtonProps {
  eventId: string;
  eventName: string;
  tickets: TicketType[];
  loading: boolean;
  error: string | null;
}

interface JwtPayload {
  // Koristimo standardne claim-ove
  [ClaimTypes.NameIdentifier]: string;
  email: string;
  // dodajte ostale claim-ove ako postoje
}

const ParticipateButton: React.FC<ParticipateButtonProps> = ({ 
  eventId, 
  eventName,
  tickets,
  loading,
  error
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [purchasing, setPurchasing] = useState(false);
  const [hasTicket, setHasTicket] = useState(false);

  const handlePress = async () => {
    // Proveri da li korisnik već ima kartu za ovaj događaj
    try {
      const token = await AsyncStorage.getItem('jwt');
      if (token) {
        const userId = await getUserIdFromToken(token);
        const userTicketsResponse = await axios.get(`${API_URL}/api/ticket/user/${userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        const hasTicketForEvent = userTicketsResponse.data.some((ticket: any) => 
          ticket.eventId === eventId
        );
        
        if (hasTicketForEvent) {
          Alert.alert('Već ste prijavljeni', 'Već imate kartu za ovaj događaj');
          setHasTicket(true);
          return;
        }
      }
    } catch (error) {
      console.log('Greška pri proveri karata:', error);
    }
    
    setModalVisible(true);
  };

  const addToCart = (ticket: TicketType) => {
    // Korisnik može imati samo jednu kartu u korpi
    if (cart.length > 0) {
      Alert.alert('Greška', 'Možete dodati samo jednu kartu u korpu');
      return;
    }

    // Proveri da li je karta već u korpi
    const alreadyInCart = cart.some(item => item.ticketTypeId === ticket.id);
    if (alreadyInCart) {
      Alert.alert('Već u korpi', 'Ova karta je već dodata u korpu');
      return;
    }

    // Proveri dostupnost
    if (ticket.trenutnoRezervisano >= ticket.maxKolicina) {
      Alert.alert('Rasprodato', 'Nažalost, ova karta je rasprodata');
      return;
    }

    const cartItem: CartItem = {
      ticketTypeId: ticket.id,
      ticketName: ticket.naziv,
      price: ticket.cena,
      eventId: eventId,
      eventName: eventName
    };
    setCart([cartItem]); // Samo jedna karta može biti u korpi
    Alert.alert('Dodato u korpu', `Dodali ste kartu: ${ticket.naziv}`);
  };

  const removeFromCart = () => {
    setCart([]);
  };

  const getUserIdFromToken = async (token: string): Promise<string> => {
    try {
      const decoded = jwtDecode<JwtPayload>(token);
      // Koristimo NameIdentifier claim koji sadrži user ID
      return decoded[ClaimTypes.NameIdentifier];
    } catch (error) {
      console.error('Greška pri dekodiranju tokena:', error);
      throw new Error('Nevalidan JWT token');
    }
  };

  const purchaseTickets = async () => {
    if (cart.length === 0) {
      Alert.alert('Korpa je prazna', 'Dodajte kartu u korpu pre kupovine');
      return;
    }

    setPurchasing(true);
    try {
      const token = await AsyncStorage.getItem('jwt');
      if (!token) {
        Alert.alert('Greška', 'Morate biti prijavljeni da biste kupili kartu');
        return;
      }

      // Dobavi user ID iz JWT tokena
      const userId = await getUserIdFromToken(token);

      // Proveri još jednom da li već ima kartu
      try {
        const userTicketsResponse = await axios.get(`${API_URL}/api/ticket/user/${userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        const hasTicketForEvent = userTicketsResponse.data.some((ticket: any) => 
          ticket.eventId === eventId
        );
        
        if (hasTicketForEvent) {
          Alert.alert('Greška', 'Već imate kartu za ovaj događaj');
          setCart([]);
          setHasTicket(true);
          return;
        }
      } catch (error) {
        console.log('Greška pri proveri karata:', error);
      }

      // Kupi kartu
      const cartItem = cart[0];
      
      console.log('Šaljem podatke:', {
        userId: userId,
        eventId: cartItem.eventId,
        ticketTypeId: cartItem.ticketTypeId
      });

      const response = await axios.post(`${API_URL}/api/ticket/register`, {
        userId: userId,
        eventId: cartItem.eventId,
        ticketTypeId: cartItem.ticketTypeId
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log('Odgovor od servera:', response.data);

      Alert.alert('Uspešno', 'Karta je uspešno kupljena!');
      setCart([]);
      setHasTicket(true);
      setModalVisible(false);
      
    } catch (error: any) {
      console.error('Greška pri kupovini:', error);
      console.error('Detalji greške:', error.response?.data);
      
      if (error.response?.status === 400) {
        Alert.alert('Greška', error.response?.data?.message || 'Već ste prijavljeni za ovaj događaj ili nema dovoljno karata');
      } else {
        Alert.alert('Greška', error.response?.data?.message || error.message || 'Došlo je do greške pri kupovini');
      }
    } finally {
      setPurchasing(false);
    }
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + item.price, 0);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={[styles.button, hasTicket && styles.buttonDisabled]}
        onPress={handlePress}
        disabled={hasTicket}
      >
        <Text style={styles.buttonText}>
          {hasTicket ? 'Već ste prijavljeni' : 'Prijavi se'}
        </Text>
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Dostupne karte</Text>
            
            {loading ? (
              <ActivityIndicator size="large" color="#B8651B" />
            ) : error ? (
              <Text style={styles.errorText}>{error}</Text>
            ) : tickets.length === 0 ? (
              <Text style={styles.noTicketsText}>Nema dostupnih karta za ovaj događaj</Text>
            ) : (
              <>
                <ScrollView style={styles.ticketsContainer}>
                  {tickets.map(ticket => (
                    <View key={ticket.id} style={styles.ticketCard}>
                      <Text style={styles.ticketName}>{ticket.naziv}</Text>
                      <Text style={styles.ticketPrice}>{ticket.cena} RSD</Text>
                      <Text style={styles.ticketDescription}>{ticket.opis}</Text>
                      <Text style={styles.ticketAvailability}>
                        Dostupno: {ticket.maxKolicina - ticket.trenutnoRezervisano} / {ticket.maxKolicina}
                      </Text>
                      <TouchableOpacity 
                        style={[
                          styles.selectButton,
                          (ticket.trenutnoRezervisano >= ticket.maxKolicina) && styles.selectButtonDisabled
                        ]}
                        onPress={() => addToCart(ticket)}
                        disabled={ticket.trenutnoRezervisano >= ticket.maxKolicina || cart.length > 0}
                      >
                        <Text style={styles.selectButtonText}>
                          {ticket.trenutnoRezervisano >= ticket.maxKolicina 
                            ? 'Rasprodato' 
                            : cart.length > 0 
                            ? 'Već u korpi' 
                            : 'Dodaj u korpu'
                          }
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>

                {/* Prikaz korpe */}
                {cart.length > 0 && (
                  <View style={styles.cartContainer}>
                    <Text style={styles.cartTitle}>Vaša korpa:</Text>
                    {cart.map((item, index) => (
                      <View key={index} style={styles.cartItem}>
                        <Text style={styles.cartItemText}>
                          {item.ticketName} - {item.price} RSD
                        </Text>
                        <TouchableOpacity 
                          onPress={removeFromCart}
                          style={styles.removeButton}
                        >
                          <Text style={styles.removeButtonText}>✕</Text>
                        </TouchableOpacity>
                      </View>
                    ))}
                    <Text style={styles.totalText}>
                      Ukupno: {getTotalPrice()} RSD
                    </Text>
                    <TouchableOpacity 
                      style={[styles.purchaseButton, purchasing && styles.purchaseButtonDisabled]}
                      onPress={purchaseTickets}
                      disabled={purchasing}
                    >
                      {purchasing ? (
                        <ActivityIndicator color="white" />
                      ) : (
                        <Text style={styles.purchaseButtonText}>Kupi kartu</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                )}
              </>
            )}

            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Zatvori</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// Dodajte ove konstante za claim types
const ClaimTypes = {
  NameIdentifier: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'
};



const styles = StyleSheet.create({
  container: {
    marginTop: 30
  },
  button: {
    backgroundColor: '#B8651B',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#6c757d',
  },
  buttonText: {
    color: 'white',
    fontFamily: 'Rubik-Medium',
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: 'Rubik-SemiBold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  ticketsContainer: {
    marginBottom: 15,
  },
  ticketCard: {
    backgroundColor: '#FAF4EF',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E8D9C5',
  },
  ticketName: {
    fontFamily: 'Rubik-SemiBold',
    fontSize: 16,
    color: '#333',
    marginBottom: 5,
  },
  ticketPrice: {
    fontFamily: 'Rubik-Medium',
    fontSize: 18,
    color: '#B8651B',
    marginBottom: 5,
  },
  ticketDescription: {
    fontFamily: 'Rubik-Regular',
    fontSize: 14,
    color: '#555',
    marginBottom: 5,
  },
  ticketAvailability: {
    fontFamily: 'Rubik-Regular',
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  selectButton: {
    backgroundColor: '#B8651B',
    paddingVertical: 8,
    borderRadius: 5,
    alignItems: 'center',
  },
  selectButtonDisabled: {
    backgroundColor: '#6c757d',
  },
  selectButtonText: {
    color: 'white',
    fontFamily: 'Rubik-Medium',
    fontSize: 14,
  },
  closeButton: {
    backgroundColor: '#E8D9C5',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#333',
    fontFamily: 'Rubik-Medium',
    fontSize: 16,
  },
  errorText: {
    color: 'red',
    fontFamily: 'Rubik',
    textAlign: 'center',
    marginVertical: 20,
  },
  noTicketsText: {
    color: '#666',
    fontFamily: 'Rubik',
    textAlign: 'center',
    marginVertical: 20,
  },
  cartContainer: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  cartTitle: {
    fontFamily: 'Rubik-SemiBold',
    fontSize: 16,
    marginBottom: 10,
    color: '#333',
  },
  cartItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#dee2e6',
  },
  cartItemText: {
    fontFamily: 'Rubik-Regular',
    fontSize: 14,
    color: '#555',
  },
  removeButton: {
    padding: 5,
  },
  removeButtonText: {
    color: '#dc3545',
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalText: {
    fontFamily: 'Rubik-SemiBold',
    fontSize: 16,
    marginTop: 10,
    color: '#333',
    textAlign: 'right',
  },
  purchaseButton: {
    backgroundColor: '#28a745',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },
  purchaseButtonDisabled: {
    backgroundColor: '#6c757d',
  },
  purchaseButtonText: {
    color: 'white',
    fontFamily: 'Rubik-Medium',
    fontSize: 16,
  }
});

export default ParticipateButton;