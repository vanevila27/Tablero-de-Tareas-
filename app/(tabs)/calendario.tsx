import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, ScrollView } from 'react-native';
import { Calendar } from 'react-native-calendars';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

export default function CalendarioScreen() {
  const [marcados, setMarcados] = useState<any>({});
  const [eventosDelDia, setEventosDelDia] = useState<any[]>([]);
  const [fechaSeleccionada, setFechaSeleccionada] = useState('');

  useFocusEffect(
    React.useCallback(() => {
      cargarDatosCalendario();
    }, [])
  );

  const cargarDatosCalendario = async () => {
    try {
      // 1. Cargamos tareas y proyectos
      const tareasData = await AsyncStorage.getItem('@mis_tareas');
      const proyectosData = await AsyncStorage.getItem('@mis_proyectos');
      
      const tareas = tareasData ? JSON.parse(tareasData) : [];
      const proyectos = proyectosData ? JSON.parse(proyectosData) : [];

      const nuevoMarcado: any = {};

      const getColorPrioridad = (p: string) => {
        if (p === 'Alta') return '#ff4d4d';
        if (p === 'Media') return '#ffa500';
        return '#2ecc71';
      };

      // 2. Procesamos tareas para el calendario
      tareas.forEach((t: any) => {
        if (t.fecha) {
          nuevoMarcado[t.fecha] = {
            marked: true,
            dotColor: getColorPrioridad(t.prioridad),
          };
        }
      });

      // 3. Procesamos proyectos para el calendario (si coinciden, priorizamos o combinamos)
      proyectos.forEach((p: any) => {
        if (p.fecha) {
          nuevoMarcado[p.fecha] = {
            marked: true,
            dotColor: getColorPrioridad(p.prioridad),
          };
        }
      });

      setMarcados(nuevoMarcado);

      // Si ya había una fecha seleccionada, refrescamos sus eventos
      if (fechaSeleccionada) {
        filtrarEventos(fechaSeleccionada, tareas, proyectos);
      }
    } catch (error) {
      console.error("Error al sincronizar el calendario:", error);
    }
  };

  const filtrarEventos = (fechaStr: string, tareasList?: any[], proyectosList?: any[]) => {
    setFechaSeleccionada(fechaStr);
    
    AsyncStorage.getItem('@mis_tareas').then(tData => {
      AsyncStorage.getItem('@mis_proyectos').then(pData => {
        const tareas = tData ? JSON.parse(tData) : [];
        const proyectos = pData ? JSON.parse(pData) : [];

        const tareasFiltradas = tareas.filter((t: any) => t.fecha === fechaStr).map((t: any) => ({ ...t, tipo: 'Tarea' }));
        const proyectosFiltrados = proyectos.filter((p: any) => p.fecha === fechaStr).map((p: any) => ({ ...p, tipo: 'Proyecto', texto: p.nombre }));

        setEventosDelDia([...tareasFiltradas, ...proyectosFiltrados]);
      });
    });
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.titulo}>Calendario de Actividades</Text>

      <View style={styles.calendarCard}>
        <Calendar
          theme={{
            todayTextColor: '#00828C',
            arrowColor: '#00828C',
            activeDayBackgroundColor: '#00828C',
            selectedDayTextColor: '#ffffff',
          }}
          markedDates={{
            ...marcados,
            [fechaSeleccionada]: {
              ...(marcados[fechaSeleccionada] || {}),
              selected: true,
              selectedColor: '#00828C',
            }
          }}
          onDayPress={(day) => filtrarEventos(day.dateString)}
        />
      </View>

      {/* Sección de eventos del día seleccionado */}
      <View style={styles.eventosContainer}>
        <Text style={styles.subtitulo}>
          {fechaSeleccionada ? `Eventos para el ${fechaSeleccionada}` : 'Selecciona una fecha en el calendario'}
        </Text>

        {eventosDelDia.length > 0 ? (
          eventosDelDia.map((item, index) => (
            <View key={index} style={styles.eventoItem}>
              <View style={styles.eventoHeader}>
                <Text style={styles.tipoBadge}>{item.tipo}</Text>
                <Text style={[styles.prioridadBadge, { color: item.prioridad === 'Alta' ? '#ff4d4d' : item.prioridad === 'Media' ? '#ffa500' : '#2ecc71' }]}>
                  {item.prioridad}
                </Text>
              </View>
              <Text style={styles.eventoTexto}>{item.texto || item.nombre}</Text>
            </View>
          ))
        ) : (
          fechaSeleccionada !== '' && (
            <Text style={styles.vacio}>No hay tareas ni proyectos para esta fecha.</Text>
          )
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60, backgroundColor: '#f8f9fa' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#00828C', marginBottom: 15 },
  calendarCard: { backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#eee', marginBottom: 20, elevation: 2 },
  eventosContainer: { marginBottom: 40 },
  subtitulo: { fontSize: 16, fontWeight: 'bold', color: '#444', marginBottom: 10 },
  eventoItem: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 8, borderWidth: 1, borderColor: '#eee' },
  eventoHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  tipoBadge: { fontSize: 11, backgroundColor: '#e0f2f1', color: '#00828C', fontWeight: 'bold', paddingHorizontal: 6, paddingVertical: 1, borderRadius: 4, overflow: 'hidden' },
  prioridadBadge: { fontSize: 11, fontWeight: 'bold' },
  eventoTexto: { fontSize: 15, color: '#333', fontWeight: '500' },
  vacio: { color: '#888', fontStyle: 'italic', marginTop: 5 }
});