import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useAppContext } from '../context/AppContext';

export default function ServicesScreen({ navigation }) {
    const { services } = useAppContext();
    const [selectedServices, setSelectedServices] = useState([]);

    const toggleService = (categoryIndex, item) => {
        const serviceWithCategory = { ...item, categoryIndex };
        const exists = selectedServices.find(s => s.id === item.id);
        if (exists) {
            setSelectedServices(selectedServices.filter(s => s.id !== item.id));
        } else {
            setSelectedServices([...selectedServices, serviceWithCategory]);
        }
    };

    const getTotalPrice = () => {
        return selectedServices.reduce((sum, service) => {
            return sum + parseInt(service.price);
        }, 0);
    };

    const proceedToBooking = () => {
        if (selectedServices.length === 0) {
            alert('Please select at least one service');
            return;
        }
        navigation.navigate('Booking', {
            selectedServices: selectedServices,
            totalPrice: getTotalPrice()
        });
    };

    const formatPrice = (price) => {
        return `₦${parseInt(price).toLocaleString()}`;
    };

    return (
        <View style={styles.container}>
            <ScrollView style={styles.scrollView}>
                <Text style={styles.header}>Our Services</Text>
                <Text style={styles.subHeader}>Tap to select multiple services</Text>

                {services.map((category, categoryIndex) => (
                    <View key={categoryIndex} style={styles.categoryContainer}>
                        <Text style={styles.categoryTitle}>{category.category}</Text>
                        {category.items.map((item) => {
                            const isSelected = selectedServices.find(s => s.id === item.id);
                            return (
                                <TouchableOpacity
                                    key={item.id}
                                    style={[styles.serviceCard, isSelected && styles.selectedCard]}
                                    onPress={() => toggleService(categoryIndex, item)}
                                >
                                    <View style={styles.serviceInfo}>
                                        <Text style={[styles.serviceName, isSelected && styles.selectedText]}>
                                            {item.name}
                                        </Text>
                                        <Text style={[styles.servicePrice, isSelected && styles.selectedText]}>
                                            {formatPrice(item.price)}
                                        </Text>
                                    </View>
                                    {isSelected && (
                                        <View style={styles.checkmark}>
                                            <Text style={styles.checkmarkText}>✓</Text>
                                        </View>
                                    )}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                ))}

                <View style={styles.bottomPadding} />
            </ScrollView>

            {selectedServices.length > 0 && (
                <View style={styles.bottomBar}>
                    <View style={styles.summary}>
                        <Text style={styles.summaryText}>
                            {selectedServices.length} service{selectedServices.length > 1 ? 's' : ''} selected
                        </Text>
                        <Text style={styles.totalPrice}>Total: {formatPrice(getTotalPrice())}</Text>
                    </View>
                    <TouchableOpacity style={styles.bookButton} onPress={proceedToBooking}>
                        <Text style={styles.bookButtonText}>Proceed to Booking →</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    scrollView: {
        flex: 1,
        padding: 20,
    },
    header: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FF1493',
        marginBottom: 5,
    },
    subHeader: {
        fontSize: 14,
        color: '#666',
        marginBottom: 20,
        fontStyle: 'italic',
    },
    categoryContainer: {
        marginBottom: 20,
    },
    categoryTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
        marginBottom: 10,
        backgroundColor: '#f8f8f8',
        padding: 8,
        borderRadius: 5,
    },
    serviceCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    selectedCard: {
        backgroundColor: '#fff0f5',
        borderLeftWidth: 3,
        borderLeftColor: '#FF1493',
    },
    serviceInfo: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    serviceName: {
        fontSize: 16,
        color: '#333',
    },
    servicePrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FF1493',
    },
    selectedText: {
        color: '#FF1493',
        fontWeight: '600',
    },
    checkmark: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#FF1493',
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 10,
    },
    checkmarkText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    bottomBar: {
        backgroundColor: '#fff',
        borderTopWidth: 2,
        borderTopColor: '#FF1493',
        padding: 15,
        paddingBottom: 25,
    },
    summary: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    summaryText: {
        fontSize: 14,
        color: '#666',
    },
    totalPrice: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FF1493',
    },
    bookButton: {
        backgroundColor: '#FF1493',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
    },
    bookButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    bottomPadding: {
        height: 20,
    },
});
