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

interface TicketType {
  id: string;
  naziv: string;  // Promenjeno iz Naziv u naziv
  cena: number;   // Promenjeno iz Cena u cena
  opis: string;
  maxKolicina: number;  // Promenjeno iz MaxKolicina
  trenutnoRezervisano: number;  // Promenjeno iz TrenutnoRezervisano
  eventId: string;
}

interface ParticipateButtonProps {
  eventId: string;
  tickets: TicketType[];
  loading: boolean;
  error: string | null;
}

const ParticipateButton: React.FC<ParticipateButtonProps> = ({ 
  eventId, 
  tickets,
  loading,
  error
}) => {
  const [modalVisible, setModalVisible] = useState(false);

  const handlePress = () => {
    setModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.button} 
        onPress={handlePress}
      >
        <Text style={styles.buttonText}>Prijavi se</Text>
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
                      style={styles.selectButton}
                      onPress={() => {
                        Alert.alert(`Izabrali ste kartu: ${ticket.naziv}`);
                      }}
                    >
                      <Text style={styles.selectButtonText}>Izaberi</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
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
});

export default ParticipateButton;