import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useAppContext } from '../context/AppContext';

export default function BookingScreen({ route, navigation }) {
    const { addAppointment } = useAppContext();

    // Get selected services from navigation params
    const { selectedServices, totalPrice } = route.params || {
        selectedServices: [],
        totalPrice: 0
    };

    const [selectedDate, setSelectedDate] = useState('');
    const [selectedTime, setSelectedTime] = useState('');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [bookedSlots, setBookedSlots] = useState({});

    const timeSlots = [
        '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
        '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'
    ];

    const isTimeBooked = (time) => {
        if (!selectedDate) return false;
        return bookedSlots[selectedDate]?.includes(time);
    };

    const getMarkedDates = () => {
        let markedDates = {};
        Object.keys(bookedSlots).forEach(date => {
            markedDates[date] = {
                marked: true,
                dotColor: '#FF1493',
                disabled: true,
                disableTouchEvent: true
            };
        });
        if (selectedDate) {
            markedDates[selectedDate] = {
                ...markedDates[selectedDate],
                selected: true,
                selectedColor: '#FF1493'
            };
        }
        return markedDates;
    };

    const handleBooking = () => {
        if (!selectedDate || !selectedTime || !name || !phone) {
            Alert.alert('Error', 'Please fill all fields');
            return;
        }

        if (selectedServices.length === 0) {
            Alert.alert('Error', 'No services selected');
            return;
        }

        // Format services for display
        const servicesList = selectedServices.map(s => s.name).join(', ');
        const totalAmount = totalPrice;

        // Create appointment object
        const newAppointment = {
            customer: name,
            service: servicesList,
            date: selectedDate,
            time: selectedTime,
            price: totalAmount.toString(),
            phone: phone,
            status: 'pending',
            notes: `Services: ${selectedServices.map(s => s.name).join(', ')}`
        };

        // Add to context
        addAppointment(newAppointment);

        // Update booked slots
        setBookedSlots({
            ...bookedSlots,
            [selectedDate]: [...(bookedSlots[selectedDate] || []), selectedTime]
        });

        // Show success message
        Alert.alert(
            '✅ Booking Confirmed!',
            `Services: ${servicesList}\nTotal: ₦${totalAmount.toLocaleString()}\nDate: ${selectedDate}\nTime: ${selectedTime}\n\nThank you for booking with Lily's Beauty Hub!`,
            [{ text: 'OK', onPress: () => navigation.navigate('Services') }]
        );
    };

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.header}>📅 Complete Booking</Text>

            {/* Selected Services Summary */}
            <View style={styles.servicesSummary}>
                <Text style={styles.summaryTitle}>Selected Services:</Text>
                {selectedServices.map((service, index) => (
                    <View key={index} style={styles.summaryRow}>
                        <Text style={styles.summaryService}>{service.name}</Text>
                        <Text style={styles.summaryPrice}>{formatPrice(service.price)}</Text>
                    </View>
                ))}
                <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Total:</Text>
                    <Text style={styles.totalAmount}>{formatPrice(totalPrice)}</Text>
                </View>
            </View>

            <Text style={styles.label}>📅 Select Date</Text>
            <Calendar
                onDayPress={(day) => setSelectedDate(day.dateString)}
                markedDates={getMarkedDates()}
                theme={{
                    todayTextColor: '#FF1493',
                    arrowColor: '#FF1493',
                    selectedDayBackgroundColor: '#FF1493',
                }}
                minDate={new Date().toDateString()}
            />

            {selectedDate && (
                <>
                    <Text style={[styles.label, { marginTop: 20 }]}>⏰ Select Time</Text>
                    <View style={styles.timeGrid}>
                        {timeSlots.map((time, index) => {
                            const booked = isTimeBooked(time);
                            return (
                                <TouchableOpacity
                                    key={index}
                                    style={[
                                        styles.timeSlot,
                                        selectedTime === time && !booked && styles.selectedTime,
                                        booked && styles.bookedTime
                                    ]}
                                    onPress={() => !booked && setSelectedTime(time)}
                                    disabled={booked}
                                >
                                    <Text style={[
                                        styles.timeText,
                                        selectedTime === time && !booked && styles.selectedTimeText,
                                        booked && styles.bookedTimeText
                                    ]}>
                                        {time}
                                    </Text>
                                    {booked && <Text style={styles.bookedLabel}>Booked</Text>}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </>
            )}

            <Text style={styles.label}>👤 Your Name</Text>
            <TextInput
                style={styles.input}
                placeholder="Enter your full name"
                value={name}
                onChangeText={setName}
            />

            <Text style={styles.label}>📞 Phone Number</Text>
            <TextInput
                style={styles.input}
                placeholder="0803 123 4567"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
            />

            <TouchableOpacity style={styles.bookButton} onPress={handleBooking}>
                <Text style={styles.bookButtonText}>✅ Confirm Booking</Text>
            </TouchableOpacity>

            <View style={styles.infoCard}>
                <Text style={styles.infoTitle}>ℹ️ Important Info</Text>
                <Text style={styles.infoText}>• Deposit: ₦5,000 required</Text>
                <Text style={styles.infoText}>• Balance payable at appointment</Text>
                <Text style={styles.infoText}>• Cancellation: 24hrs notice</Text>
            </View>
        </ScrollView>
    );
}

const formatPrice = (price) => {
    return `₦${parseInt(price).toLocaleString()}`;
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        padding: 20,
    },
    header: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FF1493',
        marginBottom: 20,
    },
    servicesSummary: {
        backgroundColor: '#fff0f5',
        padding: 15,
        borderRadius: 8,
        marginBottom: 20,
    },
    summaryTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 5,
    },
    summaryService: {
        fontSize: 14,
        color: '#666',
    },
    summaryPrice: {
        fontSize: 14,
        fontWeight: '500',
        color: '#FF1493',
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderTopWidth: 1,
        borderTopColor: '#FF1493',
        marginTop: 10,
        paddingTop: 10,
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    totalAmount: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FF1493',
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 10,
        marginTop: 10,
    },
    timeGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 20,
    },
    timeSlot: {
        backgroundColor: '#f8f8f8',
        paddingVertical: 12,
        paddingHorizontal: 15,
        borderRadius: 8,
        marginRight: 10,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#f0f0f0',
        minWidth: 90,
        alignItems: 'center',
    },
    selectedTime: {
        backgroundColor: '#FF1493',
        borderColor: '#FF1493',
    },
    bookedTime: {
        backgroundColor: '#ffebee',
        borderColor: '#ffcdd2',
        opacity: 0.7,
    },
    timeText: {
        fontSize: 14,
        color: '#333',
    },
    selectedTimeText: {
        color: '#fff',
        fontWeight: '600',
    },
    bookedTimeText: {
        color: '#f44336',
        textDecorationLine: 'line-through',
    },
    bookedLabel: {
        fontSize: 10,
        color: '#f44336',
        fontWeight: 'bold',
        marginTop: 2,
    },
    input: {
        backgroundColor: '#f8f8f8',
        padding: 15,
        borderRadius: 8,
        fontSize: 16,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    bookButton: {
        backgroundColor: '#FF1493',
        padding: 18,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 20,
    },
    bookButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    infoCard: {
        backgroundColor: '#fff0f5',
        padding: 15,
        borderRadius: 8,
        marginBottom: 30,
    },
    infoTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FF1493',
        marginBottom: 10,
    },
    infoText: {
        fontSize: 14,
        color: '#666',
        marginBottom: 5,
    },
});
