import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";

type RasporedAktivnost = {
  datum: Date;
  vreme: Date;
  aktivnost: string;
};

type Props = {
  schedule: RasporedAktivnost[];
  setSchedule: React.Dispatch<React.SetStateAction<RasporedAktivnost[]>>;
  eventStart: Date;
  eventEnd: Date;
};

const ScheduleList = ({
  schedule,
  setSchedule,
  eventStart,
  eventEnd,
}: Props) => {
  const [aktivnost, setAktivnost] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState<Date>(new Date());
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<RasporedAktivnost | null>(null);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showNewDatePicker, setShowNewDatePicker] = useState(false);
  const [showNewTimePicker, setShowNewTimePicker] = useState(false);
  const [isDateSelected, setIsDateSelected] = useState(false);
  const [isTimeSelected, setIsTimeSelected] = useState(false);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('sr-RS');
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleAdd = () => {
    if (!aktivnost || !isDateSelected || !isTimeSelected) {
      Alert.alert("Greška", "Molimo popunite sva polja.");
      return;
    }

    const combinedDateTime = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate(),
      selectedTime.getHours(),
      selectedTime.getMinutes()
    );

    setSchedule((prev) => [
      ...prev,
      {
        datum: selectedDate,
        vreme: combinedDateTime,
        aktivnost,
      },
    ]);

    // Reset form
    setAktivnost("");
    setSelectedDate(new Date());
    setSelectedTime(new Date());
    setIsDateSelected(false);
    setIsTimeSelected(false);
  };

  const handleEdit = (index: number) => {
    setSelectedActivity({ ...schedule[index] });
    setEditIndex(index);
    setEditModalVisible(true);
  };

  const handleUpdate = () => {
    if (!selectedActivity?.aktivnost) {
      Alert.alert("Greška", "Aktivnost ne može biti prazna");
      return;
    }

    if (selectedActivity && editIndex !== null) {
      const updated = [...schedule];
      updated[editIndex] = selectedActivity;
      setSchedule(updated);
      setEditModalVisible(false);
    }
  };

  const handleDeleteConfirm = () => {
    Alert.alert("Brisanje", "Da li želite da obrišete ovu aktivnost?", [
      { text: "Otkaži", style: "cancel" },
      {
        text: "Obriši",
        style: "destructive",
        onPress: () => {
          if (editIndex !== null) {
            const updated = [...schedule];
            updated.splice(editIndex, 1);
            setSchedule(updated);
            setEditModalVisible(false);
          }
        },
      },
    ]);
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (event.type === 'set' && selectedDate && selectedActivity) {
      setSelectedActivity({
        ...selectedActivity,
        datum: selectedDate,
      });
    }
  };

  const onTimeChange = (event: any, selectedDate?: Date) => {
    setShowTimePicker(false);
    if (event.type === 'set' && selectedDate && selectedActivity) {
      setSelectedActivity({
        ...selectedActivity,
        vreme: selectedDate,
      });
    }
  };

  const onNewDateChange = (event: any, selectedDate?: Date) => {
    setShowNewDatePicker(false);
    if (event.type === 'set' && selectedDate) {
      setSelectedDate(selectedDate);
      setIsDateSelected(true);
    }
  };

  const onNewTimeChange = (event: any, selectedDate?: Date) => {
    setShowNewTimePicker(false);
    if (event.type === 'set' && selectedDate) {
      setSelectedTime(selectedDate);
      setIsTimeSelected(true);
    }
  };

  const areDatesSet = eventStart && eventEnd;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Raspored aktivnosti</Text>

      {schedule.map((item, index) => (
        <TouchableOpacity
          key={index}
          style={styles.itemRow}
          onPress={() => areDatesSet ? handleEdit(index) : null}
          activeOpacity={0.7}
        >
          <Text style={styles.itemText}>
            {formatDate(item.datum)} • {formatTime(item.vreme)} • {item.aktivnost}
          </Text>
        </TouchableOpacity>
      ))}

      {!areDatesSet && (
        <Text style={styles.warningText}>
          Postavite datume događaja pre dodavanja aktivnosti!
        </Text>
      )}

      {areDatesSet && (
        <>
          <View style={styles.inputRow}>
            <Text style={styles.label}>Datum</Text>
            <TouchableOpacity
              style={[styles.dateInput, !isDateSelected && styles.placeholderInput]}
              onPress={() => setShowNewDatePicker(true)}
            >
              <Text style={!isDateSelected ? styles.placeholderText : {}}>
                {isDateSelected ? formatDate(selectedDate) : "Datum..."}
              </Text>
            </TouchableOpacity>

            <Text style={styles.label}>Vreme</Text>
            <TouchableOpacity
              style={[styles.dateInput, !isTimeSelected && styles.placeholderInput]}
              onPress={() => setShowNewTimePicker(true)}
            >
              <Text style={!isTimeSelected ? styles.placeholderText : {}}>
                {isTimeSelected ? formatTime(selectedTime) : "Vreme..."}
              </Text>
            </TouchableOpacity>

            <Text style={styles.label}>Aktivnost</Text>
            <TextInput
              style={styles.input}
              placeholder="Aktivnost..."
              placeholderTextColor="#999"
              value={aktivnost}
              onChangeText={setAktivnost}
            />
          </View>

          <TouchableOpacity
            style={styles.addButton}
            onPress={handleAdd}
          >
            <Text style={styles.addButtonText}>Dodaj aktivnost</Text>
          </TouchableOpacity>
        </>
      )}

      {selectedActivity && (
        <Modal
          visible={editModalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setEditModalVisible(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Izmeni aktivnost</Text>
              
              <Text style={styles.label}>Datum</Text>
              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => setShowDatePicker(true)}
              >
                <Text>{formatDate(selectedActivity.datum)}</Text>
              </TouchableOpacity>
              
              <Text style={styles.label}>Vreme</Text>
              <TouchableOpacity
                style={styles.dateInput}
                onPress={() => setShowTimePicker(true)}
              >
                <Text>{formatTime(selectedActivity.vreme)}</Text>
              </TouchableOpacity>
              
              <Text style={styles.label}>Aktivnost</Text>
              <TextInput
                style={styles.modalInput}
                value={selectedActivity.aktivnost}
                onChangeText={(text) => setSelectedActivity({
                  ...selectedActivity, 
                  aktivnost: text
                })}
                placeholder="Aktivnost..."
              />
              
              <View style={styles.modalButtonRow}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setEditModalVisible(false)}
                >
                  <Text style={styles.buttonText}>Otkaži</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.modalButton, styles.deleteButton]}
                  onPress={handleDeleteConfirm}
                >
                  <Text style={styles.buttonText}>Obriši</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.modalButton, styles.updateButton]}
                  onPress={handleUpdate}
                >
                  <Text style={styles.buttonText}>Sačuvaj</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {showDatePicker && (
        <DateTimePicker
          value={selectedActivity?.datum || new Date()}
          mode="date"
          display="default"
          onChange={onDateChange}
          minimumDate={eventStart}
          maximumDate={eventEnd}
        />
      )}

      {showTimePicker && (
        <DateTimePicker
          value={selectedActivity?.vreme || new Date()}
          mode="time"
          display="default"
          onChange={onTimeChange}
        />
      )}

      {showNewDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          onChange={onNewDateChange}
          minimumDate={eventStart}
          maximumDate={eventEnd}
        />
      )}

      {showNewTimePicker && (
        <DateTimePicker
          value={selectedTime}
          mode="time"
          display="default"
          onChange={onNewTimeChange}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    marginBottom: 40,
    borderWidth: 1,
    borderRadius: 10,
    padding: 20,
    borderColor: "#ccc"
  },
  title: {
    color: "#333333",
    fontSize: 20,
    fontFamily: "Rubik-Semibold",
    marginBottom: 10,
    textAlign: "center",
  },
  warningText: {
    color: "#B10606",
    textAlign: "center",
    marginBottom: 10,
    fontFamily: "Rubik-Medium",
  },
  label: {
    fontWeight: "600",
    fontFamily: "Rubik",
  },
  itemRow: {
    flexDirection: "row", 
    marginBottom: 8,
    backgroundColor: "#F2F2F2",
    padding: 8,
    borderRadius: 6,
    alignItems: "center",
  },
  itemText: {
    fontFamily: "Rubik",
    fontSize: 14,
  },
  inputRow: {
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 6,
    padding: 10,
    marginBottom: 8,
    fontFamily: "Rubik",
  },
  dateInput: {
    borderWidth: 1,
    borderColor: '#aaa',
    borderRadius: 6,
    padding: 10,
    marginBottom: 8,  
    fontFamily: 'Rubik'
  },
  addButton: {
    backgroundColor: "#B8651B",
    padding: 12,
    borderRadius: 8,
    marginTop: 15,
    alignItems: "center",
  },
  disabledButton: {
    backgroundColor: "#cccccc",
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Rubik-Medium",
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    width: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    fontFamily: 'Rubik-Semibold',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#aaa',
    borderRadius: 6,
    padding: 10,
    marginBottom: 20,
    fontFamily: 'Rubik',
  },
  modalButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  modalButton: {
    padding: 10,
    borderRadius: 5,
    minWidth: 80,
    alignItems: 'center',
  },
  updateButton: {
    backgroundColor: '#B8651B',
  },
  deleteButton: {
    backgroundColor: '#B10606',
  },
  cancelButton: {
    backgroundColor: '#333',
  },
  buttonText: {
    color: 'white',
    fontFamily: 'Rubik-Medium',
  },
  placeholderInput: {
    borderColor: '#aaa',
  },
  placeholderText: {
    color: '#999',
  },
});

export default ScheduleList;