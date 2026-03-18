import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Switch } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useAppContext } from '../context/AppContext';

export default function AdminScreen() {
    const {
        services,
        updateServicePrice,
        addService,
        deleteService,
        appointments,
        updateAppointmentStatus,
        businessHours,
        toggleDayClosed,
        updateBusinessHours,
        blockedDates,
        blockDate,
        unblockDate,
    } = useAppContext();

    const [activeTab, setActiveTab] = useState('dashboard');
    const [editingService, setEditingService] = useState(null);
    const [showAddService, setShowAddService] = useState(false);
    const [newService, setNewService] = useState({
        categoryIndex: 0,
        name: '',
        price: ''
    });

    const formatPrice = (price) => {
        return `₦${parseInt(price).toLocaleString()}`;
    };

    const renderDashboard = () => {
        const today = new Date().toISOString().split('T')[0];
        const todayAppointments = appointments.filter(a => a.date === today);
        const pendingAppointments = appointments.filter(a => a.status === 'pending');

        return (
            <View>
                <Text style={styles.sectionTitle}>📊 Today's Overview</Text>

                <View style={styles.statsGrid}>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>{todayAppointments.length}</Text>
                        <Text style={styles.statLabel}>Today's Appointments</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>{pendingAppointments.length}</Text>
                        <Text style={styles.statLabel}>Pending</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>
                            {services.reduce((sum, cat) => sum + cat.items.length, 0)}
                        </Text>
                        <Text style={styles.statLabel}>Active Services</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>{appointments.length}</Text>
                        <Text style={styles.statLabel}>Total Bookings</Text>
                    </View>
                </View>

                {appointments.length > 0 && (
                    <>
                        <Text style={styles.sectionTitle}>📋 Recent Appointments</Text>
                        {appointments.slice(0, 5).map(apt => (
                            <View key={apt.id} style={styles.appointmentCard}>
                                <View style={styles.appointmentHeader}>
                                    <Text style={styles.customerName}>{apt.customer}</Text>
                                    <View style={[styles.statusBadge, {
                                        backgroundColor: apt.status === 'confirmed' ? '#4CAF50' :
                                            apt.status === 'pending' ? '#FFA500' : '#f44336'
                                    }]}>
                                        <Text style={styles.statusText}>{apt.status}</Text>
                                    </View>
                                </View>
                                <Text style={styles.appointmentDetails}>{apt.service} - {apt.time}</Text>
                                <Text style={styles.appointmentPrice}>{formatPrice(apt.price)}</Text>
                            </View>
                        ))}
                    </>
                )}

                {appointments.length === 0 && (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyText}>No appointments yet</Text>
                        <Text style={styles.emptySubText}>Bookings will appear here</Text>
                    </View>
                )}
            </View>
        );
    };

    const renderAppointments = () => {
        const markedDates = {};
        appointments.forEach(apt => {
            if (!markedDates[apt.date]) {
                markedDates[apt.date] = { marked: true, dotColor: '#FF1493' };
            }
        });

        return (
            <View>
                <Text style={styles.sectionTitle}>📅 All Appointments</Text>

                <Calendar
                    onDayPress={(day) => {
                        const dayAppointments = appointments.filter(a => a.date === day.dateString);
                        if (dayAppointments.length > 0) {
                            Alert.alert(
                                `Appointments for ${day.dateString}`,
                                dayAppointments.map(a => `${a.time} - ${a.customer} (${a.service})`).join('\n')
                            );
                        } else {
                            Alert.alert('No Appointments', 'This day has no bookings');
                        }
                    }}
                    markedDates={markedDates}
                    theme={{
                        todayTextColor: '#FF1493',
                        arrowColor: '#FF1493',
                    }}
                />

                {appointments.length > 0 ? (
                    appointments.map(apt => (
                        <View key={apt.id} style={styles.appointmentCard}>
                            <View style={styles.appointmentHeader}>
                                <View>
                                    <Text style={styles.customerName}>{apt.customer}</Text>
                                    <Text style={styles.appointmentDetails}>{apt.service}</Text>
                                </View>
                                <View style={[styles.statusBadge, {
                                    backgroundColor: apt.status === 'confirmed' ? '#4CAF50' :
                                        apt.status === 'pending' ? '#FFA500' : '#f44336'
                                }]}>
                                    <Text style={styles.statusText}>{apt.status}</Text>
                                </View>
                            </View>
                            <View style={styles.appointmentRow}>
                                <Text style={styles.appointmentDateTime}>📅 {apt.date} at {apt.time}</Text>
                                <Text style={styles.appointmentPrice}>{formatPrice(apt.price)}</Text>
                            </View>
                            <View style={styles.actionButtons}>
                                <TouchableOpacity
                                    style={[styles.actionButton, styles.confirmButton]}
                                    onPress={() => updateAppointmentStatus(apt.id, 'confirmed')}
                                >
                                    <Text style={styles.actionButtonText}>✓ Confirm</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.actionButton, styles.pendingButton]}
                                    onPress={() => updateAppointmentStatus(apt.id, 'pending')}
                                >
                                    <Text style={styles.actionButtonText}>⏳ Pending</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.actionButton, styles.cancelButton]}
                                    onPress={() => updateAppointmentStatus(apt.id, 'cancelled')}
                                >
                                    <Text style={styles.actionButtonText}>✗ Cancel</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                ) : (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyText}>No appointments yet</Text>
                        <Text style={styles.emptySubText}>Bookings will appear here</Text>
                    </View>
                )}
            </View>
        );
    };

    const renderServices = () => (
        <View>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>💰 Manage Services & Prices</Text>
                <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => setShowAddService(!showAddService)}
                >
                    <Text style={styles.addButtonText}>+ Add Service</Text>
                </TouchableOpacity>
            </View>

            {showAddService && (
                <View style={styles.addServiceForm}>
                    <Text style={styles.formLabel}>Category</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
                        {services.map((cat, idx) => (
                            <TouchableOpacity
                                key={idx}
                                style={[styles.categoryButton, newService.categoryIndex === idx && styles.selectedCategory]}
                                onPress={() => setNewService({ ...newService, categoryIndex: idx })}
                            >
                                <Text style={[styles.categoryButtonText, newService.categoryIndex === idx && styles.selectedCategoryText]}>
                                    {cat.category}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    <Text style={styles.formLabel}>Service Name</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g., Box Braids"
                        value={newService.name}
                        onChangeText={(text) => setNewService({ ...newService, name: text })}
                    />

                    <Text style={styles.formLabel}>Price (₦)</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="35000"
                        keyboardType="numeric"
                        value={newService.price}
                        onChangeText={(text) => setNewService({ ...newService, price: text })}
                    />

                    <TouchableOpacity
                        style={styles.saveButton}
                        onPress={() => {
                            if (newService.name && newService.price) {
                                addService(newService.categoryIndex, {
                                    name: newService.name,
                                    price: newService.price
                                });
                                setNewService({ categoryIndex: 0, name: '', price: '' });
                                setShowAddService(false);
                                Alert.alert('Success', 'Service added successfully');
                            } else {
                                Alert.alert('Error', 'Please fill all fields');
                            }
                        }}
                    >
                        <Text style={styles.saveButtonText}>Save Service</Text>
                    </TouchableOpacity>
                </View>
            )}

            {services.map((category, categoryIndex) => (
                <View key={categoryIndex}>
                    <Text style={styles.categoryHeader}>{category.category}</Text>
                    {category.items.map(service => (
                        <View key={service.id} style={styles.serviceCard}>
                            <View style={styles.serviceHeader}>
                                <Text style={styles.serviceName}>{service.name}</Text>
                                <TouchableOpacity onPress={() => {
                                    Alert.alert(
                                        'Delete Service',
                                        'Are you sure?',
                                        [
                                            { text: 'Cancel', style: 'cancel' },
                                            {
                                                text: 'Delete',
                                                onPress: () => deleteService(categoryIndex, service.id),
                                                style: 'destructive'
                                            }
                                        ]
                                    );
                                }}>
                                    <Text style={styles.deleteText}>🗑️</Text>
                                </TouchableOpacity>
                            </View>
                            <View style={styles.serviceRow}>
                                {editingService === service.id ? (
                                    <>
                                        <TextInput
                                            style={styles.priceInput}
                                            value={service.price}
                                            onChangeText={(text) => {
                                                updateServicePrice(categoryIndex, service.id, text);
                                            }}
                                            keyboardType="numeric"
                                        />
                                        <TouchableOpacity onPress={() => setEditingService(null)}>
                                            <Text style={styles.saveIcon}>✓</Text>
                                        </TouchableOpacity>
                                    </>
                                ) : (
                                    <>
                                        <Text style={styles.servicePrice}>{formatPrice(service.price)}</Text>
                                        <TouchableOpacity onPress={() => setEditingService(service.id)}>
                                            <Text style={styles.editIcon}>✎</Text>
                                        </TouchableOpacity>
                                    </>
                                )}
                            </View>
                        </View>
                    ))}
                </View>
            ))}
        </View>
    );

    const renderBusinessHours = () => {
        const markedBlockedDates = {};
        Object.keys(blockedDates).forEach(date => {
            markedBlockedDates[date] = {
                selected: true,
                selectedColor: '#f44336',
            };
        });

        return (
            <View>
                <Text style={styles.sectionTitle}>⏰ Business Hours</Text>

                {Object.entries(businessHours).map(([day, hours]) => (
                    <View key={day} style={styles.hoursCard}>
                        <View style={styles.hoursHeader}>
                            <Text style={styles.dayName}>{day.charAt(0).toUpperCase() + day.slice(1)}</Text>
                            <Switch
                                value={!hours.closed}
                                onValueChange={() => toggleDayClosed(day)}
                                trackColor={{ false: '#f0f0f0', true: '#FF1493' }}
                            />
                        </View>
                        {!hours.closed ? (
                            <View style={styles.hoursRow}>
                                <Text style={styles.hoursLabel}>Open:</Text>
                                <TextInput
                                    style={styles.hoursInput}
                                    value={hours.open}
                                    onChangeText={(text) => updateBusinessHours(day, { ...hours, open: text })}
                                />
                                <Text style={styles.hoursLabel}>Close:</Text>
                                <TextInput
                                    style={styles.hoursInput}
                                    value={hours.close}
                                    onChangeText={(text) => updateBusinessHours(day, { ...hours, close: text })}
                                />
                            </View>
                        ) : (
                            <Text style={styles.closedText}>Closed</Text>
                        )}
                    </View>
                ))}

                <Text style={[styles.sectionTitle, { marginTop: 20 }]}>🚫 Blocked Dates</Text>
                <Calendar
                    onDayPress={(day) => {
                        if (blockedDates[day.dateString]) {
                            Alert.alert(
                                'Unblock Date?',
                                `Reason: ${blockedDates[day.dateString].reason}`,
                                [
                                    { text: 'Cancel', style: 'cancel' },
                                    { text: 'Unblock', onPress: () => unblockDate(day.dateString) }
                                ]
                            );
                        } else {
                            Alert.prompt(
                                'Block Date',
                                'Reason for blocking? (e.g., Vacation, Holiday)',
                                [
                                    { text: 'Cancel', style: 'cancel' },
                                    {
                                        text: 'Block',
                                        onPress: (reason) => {
                                            if (reason) blockDate(day.dateString, reason);
                                        }
                                    }
                                ],
                                'plain-text'
                            );
                        }
                    }}
                    markedDates={markedBlockedDates}
                    theme={{
                        todayTextColor: '#FF1493',
                        arrowColor: '#FF1493',
                    }}
                />
                <Text style={styles.hint}>Tap a date to block/unblock</Text>
            </View>
        );
    };

    const renderSettings = () => (
        <View>
            <Text style={styles.sectionTitle}>⚙️ Settings</Text>

            <View style={styles.settingsCard}>
                <Text style={styles.settingsLabel}>Deposit Amount (₦)</Text>
                <TextInput
                    style={styles.settingsInput}
                    placeholder="5000"
                    keyboardType="numeric"
                    defaultValue="5000"
                />
            </View>

            <View style={styles.settingsCard}>
                <Text style={styles.settingsLabel}>WhatsApp Business Number</Text>
                <TextInput
                    style={styles.settingsInput}
                    placeholder="+234 803 123 4567"
                    keyboardType="phone-pad"
                />
            </View>

            <View style={styles.settingsCard}>
                <Text style={styles.settingsLabel}>Business Address</Text>
                <TextInput
                    style={styles.settingsInput}
                    placeholder="Lekki Phase 1, Lagos"
                    defaultValue="Lekki Phase 1, Lagos"
                />
            </View>

            <TouchableOpacity
                style={styles.exportButton}
                onPress={() => {
                    if (appointments.length > 0) {
                        const data = appointments.map(a =>
                            `${a.date},${a.time},${a.customer},${a.service},₦${a.price},${a.status}`
                        ).join('\n');
                        Alert.alert('Export', `${appointments.length} appointments ready for export`);
                    } else {
                        Alert.alert('No Data', 'No appointments to export');
                    }
                }}
            >
                <Text style={styles.exportButtonText}>📊 Export Appointments</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>👑 Lily's Admin Panel</Text>
            </View>

            <View style={styles.tabBar}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'dashboard' && styles.activeTab]}
                    onPress={() => setActiveTab('dashboard')}
                >
                    <Text style={[styles.tabText, activeTab === 'dashboard' && styles.activeTabText]}>📊</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'appointments' && styles.activeTab]}
                    onPress={() => setActiveTab('appointments')}
                >
                    <Text style={[styles.tabText, activeTab === 'appointments' && styles.activeTabText]}>📅</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'services' && styles.activeTab]}
                    onPress={() => setActiveTab('services')}
                >
                    <Text style={[styles.tabText, activeTab === 'services' && styles.activeTabText]}>💰</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'hours' && styles.activeTab]}
                    onPress={() => setActiveTab('hours')}
                >
                    <Text style={[styles.tabText, activeTab === 'hours' && styles.activeTabText]}>⏰</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'settings' && styles.activeTab]}
                    onPress={() => setActiveTab('settings')}
                >
                    <Text style={[styles.tabText, activeTab === 'settings' && styles.activeTabText]}>⚙️</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content}>
                {activeTab === 'dashboard' && renderDashboard()}
                {activeTab === 'appointments' && renderAppointments()}
                {activeTab === 'services' && renderServices()}
                {activeTab === 'hours' && renderBusinessHours()}
                {activeTab === 'settings' && renderSettings()}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        backgroundColor: '#FF1493',
        padding: 20,
        paddingTop: 40,
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
    },
    tabBar: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 5,
    },
    activeTab: {
        borderBottomWidth: 2,
        borderBottomColor: '#FF1493',
    },
    tabText: {
        fontSize: 20,
    },
    activeTabText: {
        color: '#FF1493',
    },
    content: {
        flex: 1,
        padding: 15,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 15,
        marginTop: 10,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    statCard: {
        width: '48%',
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    statNumber: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FF1493',
    },
    statLabel: {
        fontSize: 12,
        color: '#666',
        marginTop: 5,
    },
    appointmentCard: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    appointmentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    customerName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 12,
    },
    statusText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '600',
    },
    appointmentDetails: {
        fontSize: 14,
        color: '#666',
        marginBottom: 5,
    },
    appointmentRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    appointmentDateTime: {
        fontSize: 13,
        color: '#999',
    },
    appointmentPrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FF1493',
    },
    actionButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    actionButton: {
        flex: 1,
        paddingVertical: 8,
        borderRadius: 5,
        alignItems: 'center',
        marginHorizontal: 2,
    },
    confirmButton: {
        backgroundColor: '#4CAF50',
    },
    pendingButton: {
        backgroundColor: '#FFA500',
    },
    cancelButton: {
        backgroundColor: '#f44336',
    },
    actionButtonText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#999',
        marginBottom: 5,
    },
    emptySubText: {
        fontSize: 14,
        color: '#ccc',
    },
    addButton: {
        backgroundColor: '#FF1493',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 5,
    },
    addButtonText: {
        color: '#fff',
        fontWeight: '600',
    },
    addServiceForm: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 10,
        marginBottom: 15,
    },
    formLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginBottom: 5,
        marginTop: 10,
    },
    categoryScroll: {
        flexDirection: 'row',
        marginBottom: 10,
    },
    categoryButton: {
        backgroundColor: '#f8f8f8',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 5,
        marginRight: 8,
    },
    selectedCategory: {
        backgroundColor: '#FF1493',
    },
    categoryButtonText: {
        fontSize: 12,
        color: '#333',
    },
    selectedCategoryText: {
        color: '#fff',
    },
    input: {
        borderWidth: 1,
        borderColor: '#f0f0f0',
        borderRadius: 5,
        padding: 10,
        fontSize: 14,
    },
    saveButton: {
        backgroundColor: '#4CAF50',
        padding: 12,
        borderRadius: 5,
        alignItems: 'center',
        marginTop: 15,
    },
    saveButtonText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    categoryHeader: {
        fontSize: 18,
        fontWeight: '600',
        color: '#FF1493',
        marginTop: 15,
        marginBottom: 8,
    },
    serviceCard: {
        backgroundColor: '#fff',
        padding: 12,
        borderRadius: 8,
        marginBottom: 8,
    },
    serviceHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 5,
    },
    serviceName: {
        fontSize: 16,
        color: '#333',
    },
    deleteText: {
        fontSize: 18,
    },
    serviceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    servicePrice: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FF1493',
    },
    editIcon: {
        fontSize: 18,
        color: '#999',
    },
    priceInput: {
        borderWidth: 1,
        borderColor: '#FF1493',
        borderRadius: 5,
        padding: 5,
        width: 100,
    },
    saveIcon: {
        fontSize: 20,
        color: '#4CAF50',
        marginLeft: 10,
    },
    hoursCard: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 8,
        marginBottom: 8,
    },
    hoursHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    dayName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
    },
    hoursRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    hoursLabel: {
        fontSize: 14,
        color: '#666',
        marginRight: 5,
    },
    hoursInput: {
        borderWidth: 1,
        borderColor: '#f0f0f0',
        borderRadius: 5,
        padding: 5,
        width: 70,
        marginRight: 10,
    },
    closedText: {
        fontSize: 14,
        color: '#f44336',
        fontStyle: 'italic',
    },
    hint: {
        fontSize: 12,
        color: '#999',
        fontStyle: 'italic',
        marginTop: 5,
        textAlign: 'center',
    },
    settingsCard: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 8,
        marginBottom: 10,
    },
    settingsLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginBottom: 10,
    },
    settingsInput: {
        borderWidth: 1,
        borderColor: '#f0f0f0',
        borderRadius: 5,
        padding: 10,
        fontSize: 14,
    },
    exportButton: {
        backgroundColor: '#4CAF50',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 30,
    },
    exportButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
