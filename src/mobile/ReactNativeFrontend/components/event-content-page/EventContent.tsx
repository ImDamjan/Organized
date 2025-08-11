import React, { useState } from "react";
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from "react-native";

interface EventContentProps {
  sadrzaji: Array<{
    tip: string;
    color: string;
    stand: Array<{
      dobavljac: string;
      stavke: Array<{
        imeStavke: string;
        kolicinaStavke: string;
      }>;
    }>;
  }>;
}

const EventContent: React.FC<EventContentProps> = ({ sadrzaji }) => {
  const [selectedContent, setSelectedContent] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const handleContentPress = (content: any) => {
    setSelectedContent(content);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedContent(null);
  };

  if (!sadrzaji || sadrzaji.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sadržaj</Text>
      <View style={styles.contentContainer}>
        {sadrzaji.map((sadrzaj, index) => (
          <TouchableOpacity 
            key={index} 
            style={[styles.tag, { borderColor: "#333333" }]}
            onPress={() => handleContentPress(sadrzaj)}
          >
            <Text style={styles.tagText}>{sadrzaj.tip}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
              <Text style={styles.closeButtonText}>×</Text>
            </TouchableOpacity>
            
            <Text style={styles.modalTitle}>{selectedContent?.tip}</Text>
            
            {/* Privremeno prazno polje za mapu */}
            <View style={styles.mapPlaceholder}>
              <Text style={styles.mapPlaceholderText}>Mapa će biti prikazana ovde</Text>
            </View>
            
            <ScrollView style={styles.suppliersContainer}>
              {selectedContent?.stand.map((stand: any, index: number) => (
                <View key={index} style={styles.supplierItem}>
                  <Text style={styles.supplierName}>{stand.dobavljac}</Text>
                  <View style={styles.itemsContainer}>
                    {stand.stavke.map((stavka: any, idx: number) => (
                      <Text key={idx} style={styles.itemText}>
                        • {stavka.imeStavke} ({stavka.kolicinaStavke})
                      </Text>
                    ))}
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 30,
    
  },
  title: {
    fontSize: 20,
    fontFamily: "Rubik-Semibold",
    marginBottom: 20,
    color: "#333",
    textAlign: "center"
  },
  contentContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  tag: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 22,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    fontFamily: "Rubik",
    fontSize: 15,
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
  closeButton: {
    alignSelf: 'flex-end',
    padding: 5,
  },
  closeButtonText: {
    fontSize: 24,
    color: '#333',
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: "Rubik-Semibold",
    marginBottom: 15,
    textAlign: 'center',
    color: '#333',
  },
  mapPlaceholder: {
    height: 150,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    marginBottom: 15,
  },
  mapPlaceholderText: {
    color: '#666',
    fontFamily: "Rubik",
  },
  suppliersContainer: {
    maxHeight: 300,
  },
  supplierItem: {
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 10,
  },
  supplierName: {
    fontFamily: "Rubik-Medium",
    fontSize: 16,
    marginBottom: 5,
    color: '#333',
  },
  itemsContainer: {
    marginLeft: 10,
  },
  itemText: {
    fontFamily: "Rubik",
    fontSize: 14,
    color: '#555',
    marginBottom: 3,
  },
});

export default EventContent;