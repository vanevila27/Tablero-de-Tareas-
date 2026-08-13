import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function ProyectosScreen() {
  const [nombre, setNombre] = useState('');
  const [prioridad, setPrioridad] = useState<'Alta' | 'Media' | 'Baja'>('Media');
  const [fecha, setFecha] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [proyectos, setProyectos] = useState<any[]>([]);

  useEffect(() => { cargarProyectos(); }, []);

  const cargarProyectos = async () => {
    const data = await AsyncStorage.getItem('@mis_proyectos');
    if (data) setProyectos(JSON.parse(data));
  };

  const agregarProyecto = async () => {
    if (!nombre) return Alert.alert("Error", "Ponle un nombre al proyecto");
    
    const nuevoProyecto = {
      id: Date.now().toString(),
      nombre,
      prioridad,
      fecha: fecha.toISOString().split('T')[0],
    };

    const nuevos = [...proyectos, nuevoProyecto];
    setProyectos(nuevos);
    await AsyncStorage.setItem('@mis_proyectos', JSON.stringify(nuevos));
    setNombre('');
  };

  const eliminarProyecto = async (id: string) => {
    const nuevos = proyectos.filter(p => p.id !== id);
    setProyectos(nuevos);
    await AsyncStorage.setItem('@mis_proyectos', JSON.stringify(nuevos));
  };

  // Función de cálculo de tiempo
  const calcularTiempoRestante = (fechaStr: string) => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const [año, mes, dia] = fechaStr.split('-').map(Number);
    const fechaVencimiento = new Date(año, mes - 1, dia);
    fechaVencimiento.setHours(0, 0, 0, 0);

    const diferencia = fechaVencimiento.getTime() - hoy.getTime();
    const dias = Math.round(diferencia / (1000 * 3600 * 24));

    if (dias < 0) return { texto: 'Vencido', color: '#ff4d4d' };
    if (dias === 0) return { texto: '¡Es hoy!', color: '#ff4d4d' };
    return { texto: `Faltan ${dias} ${dias === 1 ? 'día' : 'días'}`, color: '#666' };
  };

  const getColorPrioridad = (p: string) => {
    if (p === 'Alta') return '#ff4d4d';
    if (p === 'Media') return '#ffa500';
    return '#2ecc71';
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Mis Proyectos</Text>

      <TextInput style={styles.input} placeholder="Nombre del proyecto..." value={nombre} onChangeText={setNombre} />
      
      <View style={styles.row}>
        <Text style={styles.labelRow}>Prioridad:</Text>
        {(['Alta', 'Media', 'Baja'] as const).map(p => (
          <TouchableOpacity key={p} onPress={() => setPrioridad(p)} style={[styles.chip, prioridad === p && { backgroundColor: getColorPrioridad(p) }]}>
            <Text style={prioridad === p ? {color: 'white'} : {}}>{p}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
        <Text>Entrega: {fecha.toLocaleDateString()}</Text>
      </TouchableOpacity>
      
      {showDatePicker && (
        <DateTimePicker value={fecha} mode="date" onChange={(e, d) => { setShowDatePicker(false); if (d) setFecha(d); }} />
      )}

      <TouchableOpacity style={styles.boton} onPress={agregarProyecto}>
        <Text style={{color: 'white', fontWeight: 'bold'}}>Guardar Proyecto</Text>
      </TouchableOpacity>

      <FlatList
        data={proyectos}
        renderItem={({ item }) => {
          const tiempo = calcularTiempoRestante(item.fecha);
          return (
            <View style={styles.proyectoItem}>
              <View style={{flexDirection: 'row', alignItems: 'center', flex: 1}}>
                <View style={[styles.dot, {backgroundColor: getColorPrioridad(item.prioridad)}]} />
                <View style={{flex: 1}}>
                  <Text style={styles.proyectoTexto}>{item.nombre}</Text>
                  <View style={styles.infoRow}>
                    <Text style={styles.fechaTexto}>Vence: {item.fecha}</Text>
                    <Text style={[styles.contador, { color: tiempo.color }]}> • {tiempo.texto}</Text>
                  </View>
                </View>
              </View>
              <TouchableOpacity onPress={() => eliminarProyecto(item.id)}>
                <Ionicons name="trash-outline" size={20} color="#ff4d4d" />
              </TouchableOpacity>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60, backgroundColor: '#f8f9fa' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#00828C', marginBottom: 20 },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, gap: 10 },
  labelRow: { fontSize: 14, color: '#555', fontWeight: '600' },
  chip: { padding: 8, borderRadius: 20, borderWidth: 1, borderColor: '#ddd' },
  dateButton: { padding: 12, backgroundColor: '#fff', borderRadius: 8, marginBottom: 15, borderWidth: 1, borderColor: '#ddd' },
  boton: { backgroundColor: '#00828C', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 20 },
  proyectoItem: { backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 10, borderWidth: 1, borderColor: '#eee', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  proyectoTexto: { fontSize: 16, fontWeight: 'bold' },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  fechaTexto: { fontSize: 12, color: '#666' },
  contador: { fontSize: 12, fontWeight: '600' },
  dot: { width: 12, height: 12, borderRadius: 6, marginRight: 10 }
});