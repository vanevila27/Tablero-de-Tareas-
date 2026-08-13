import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';

export default function InicioScreen() {
  const [totalTareas, setTotalTareas] = useState(0);
  const [totalProyectos, setTotalProyectos] = useState(0);
  const [totalNotas, setTotalNotas] = useState(0);
  const [ultimasTareas, setUltimasTareas] = useState<any[]>([]);

  useFocusEffect(
    React.useCallback(() => {
      cargarResumen();
    }, [])
  );

  const cargarResumen = async () => {
    try {
      const tareasData = await AsyncStorage.getItem('@mis_tareas');
      const proyectosData = await AsyncStorage.getItem('@mis_proyectos');
      const notasData = await AsyncStorage.getItem('@mis_notas');

      const tareas = tareasData ? JSON.parse(tareasData) : [];
      const proyectos = proyectosData ? JSON.parse(proyectosData) : [];
      const notas = notasData ? JSON.parse(notasData) : [];

      const pendientes = tareas.filter((t: any) => !t.completada).length;
      setTotalTareas(pendientes);
      setTotalProyectos(proyectos.length);
      setTotalNotas(notas.length);

      setUltimasTareas(tareas.slice(0, 3));
    } catch (error) {
      console.error("Error al cargar resumen:", error);
    }
  };

  const getColorPrioridad = (p: string) => {
    if (p === 'Alta') return '#ff4d4d';
    if (p === 'Media') return '#ffa500';
    return '#2ecc71';
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      <View style={styles.headerContainer}>
        <View style={styles.logoBox}>
          <Text style={styles.logoText}>VV</Text>
        </View>
        <Text style={styles.titulo}>SISTEMA DE GESTION</Text>
        <Text style={styles.subtitulo}>Mi Agenda ♪</Text>
      </View>

      <View style={styles.gridContainer}>
        <TouchableOpacity style={styles.card} onPress={() => router.push('/tareas')}>
          <View style={styles.cardHeader}>
            <Ionicons name="checkbox-outline" size={24} color="#00828C" />
            <Text style={styles.cardNumber}>{totalTareas}</Text>
          </View>
          <Text style={styles.cardTitle}>Tareas Pendientes</Text>
          <Text style={styles.cardLink}>Ver detalle →</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.card} onPress={() => router.push('/proyectos')}>
          <View style={styles.cardHeader}>
            <Ionicons name="folder-outline" size={24} color="#00828C" />
            <Text style={styles.cardNumber}>{totalProyectos}</Text>
          </View>
          <Text style={styles.cardTitle}>Proyectos Activos</Text>
          <Text style={styles.cardLink}>Ver detalle →</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.card} onPress={() => router.push('/calendario')}>
          <View style={styles.cardHeader}>
            <Ionicons name="calendar-outline" size={24} color="#00828C" />
          </View>
          <Text style={styles.cardTitle}>Calendario</Text>
          <Text style={styles.cardLink}>Ver fechas →</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.card} onPress={() => router.push('/notas')}>
          <View style={styles.cardHeader}>
            <Ionicons name="document-text-outline" size={24} color="#00828C" />
            <Text style={styles.cardNumber}>{totalNotas}</Text>
          </View>
          <Text style={styles.cardTitle}>Notas Rápidas</Text>
          <Text style={styles.cardLink}>Ver notas →</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Últimas Tareas Agregadas</Text>

        {ultimasTareas.length > 0 ? (
          ultimasTareas.map((item) => (
            <View key={item.id} style={styles.tareaItem}>
              <View style={[styles.dot, { backgroundColor: getColorPrioridad(item.prioridad) }]} />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={[styles.tareaTexto, item.completada && { textDecorationLine: 'line-through', color: '#888' }]}>
                  {item.texto}
                </Text>
                <Text style={styles.tareaFecha}>
                  {item.fecha} {item.hora ? `• ${item.hora}` : ''}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.vacioContainer}>
            <Text style={styles.vacioTexto}>Aún no hay tareas registradas.</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa', paddingHorizontal: 20, paddingTop: 50 },
  headerContainer: { alignItems: 'center', marginBottom: 20 },
  logoBox: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#00828C', justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  logoText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  titulo: { fontSize: 22, fontWeight: 'bold', color: '#00828C', letterSpacing: 0.5 },
  subtitulo: { fontSize: 13, color: '#666', marginTop: 2 },

  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, marginBottom: 20 },
  card: { backgroundColor: '#fff', width: '48%', padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#eee', elevation: 1 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardNumber: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  cardTitle: { fontSize: 14, fontWeight: 'bold', color: '#444', marginBottom: 4 },
  cardLink: { fontSize: 12, color: '#00828C', fontWeight: '600' },

  sectionContainer: { marginTop: 10 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 10 },
  tareaItem: { backgroundColor: '#fff', padding: 12, borderRadius: 8, flexDirection: 'row', alignItems: 'center', marginBottom: 8, borderWidth: 1, borderColor: '#eee' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  tareaTexto: { fontSize: 14, fontWeight: '600', color: '#333' },
  tareaFecha: { fontSize: 11, color: '#888', marginTop: 2 },
  vacioContainer: { backgroundColor: '#fff', padding: 15, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: '#eee' },
  vacioTexto: { color: '#888', fontSize: 13 }
});