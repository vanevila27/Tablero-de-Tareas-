import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert, Switch } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function TareasScreen() {
  const [texto, setTexto] = useState('');
  const [prioridad, setPrioridad] = useState<'Alta' | 'Media' | 'Baja'>('Media');
  
  // Fechas y Horas
  const [fecha, setFecha] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  const [tieneHora, setTieneHora] = useState(false);
  const [hora, setHora] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);

  const [tareas, setTareas] = useState<any[]>([]);
  const [filtro, setFiltro] = useState<'Todas' | 'Alta' | 'Media' | 'Baja'>('Todas');
  const [editandoId, setEditandoId] = useState<string | null>(null);

  useEffect(() => { cargarTareas(); }, []);

  const cargarTareas = async () => {
    const data = await AsyncStorage.getItem('@mis_tareas');
    if (data) setTareas(JSON.parse(data));
  };

  const guardarEnStorage = async (nuevasTareas: any[]) => {
    setTareas(nuevasTareas);
    await AsyncStorage.setItem('@mis_tareas', JSON.stringify(nuevasTareas));
  };

  const agregarOActualizarTarea = async () => {
    if (!texto) return Alert.alert("Error", "Escribe el nombre de la tarea");

    const horaFormateada = tieneHora 
      ? `${hora.getHours().toString().padStart(2, '0')}:${hora.getMinutes().toString().padStart(2, '0')}` 
      : null;

    if (editandoId) {
      const nuevas = tareas.map(t => t.id === editandoId ? {
        ...t,
        texto,
        prioridad,
        fecha: fecha.toISOString().split('T')[0],
        hora: horaFormateada,
      } : t);

      await guardarEnStorage(nuevas);
      setEditandoId(null);
      Alert.alert("¡Listo!", "Tarea actualizada correctamente");
    } else {
      const nueva = {
        id: Date.now().toString(),
        texto,
        prioridad,
        fecha: fecha.toISOString().split('T')[0],
        hora: horaFormateada,
        completada: false,
      };

      const nuevas = [...tareas, nueva];
      await guardarEnStorage(nuevas);
    }

    limpiarFormulario();
  };

  const limpiarFormulario = () => {
    setTexto('');
    setPrioridad('Media');
    setFecha(new Date());
    setTieneHora(false);
    setHora(new Date());
    setEditandoId(null);
  };

  const iniciarEdicion = (item: any) => {
    setEditandoId(item.id);
    setTexto(item.texto);
    setPrioridad(item.prioridad);
    
    const [año, mes, dia] = item.fecha.split('-').map(Number);
    setFecha(new Date(año, mes - 1, dia));

    if (item.hora) {
      setTieneHora(true);
      const [h, m] = item.hora.split(':').map(Number);
      const dHora = new Date();
      dHora.setHours(h, m);
      setHora(dHora);
    } else {
      setTieneHora(false);
      setHora(new Date());
    }
  };

  const toggleCompletada = async (id: string) => {
    const nuevas = tareas.map(t => t.id === id ? { ...t, completada: !t.completada } : t);
    await guardarEnStorage(nuevas);
  };

  const eliminarTarea = async (id: string) => {
    const nuevas = tareas.filter(t => t.id !== id);
    await guardarEnStorage(nuevas);
    if (editandoId === id) limpiarFormulario();
  };

  const getColorPrioridad = (p: string) => {
    if (p === 'Alta') return '#ff4d4d';
    if (p === 'Media') return '#ffa500';
    return '#2ecc71';
  };

  const calcularTiempoRestante = (fechaStr: string) => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    const [año, mes, dia] = fechaStr.split('-').map(Number);
    const fechaVencimiento = new Date(año, mes - 1, dia);
    fechaVencimiento.setHours(0, 0, 0, 0);

    const diferenciaTiempo = fechaVencimiento.getTime() - hoy.getTime();
    const diasRestantes = Math.round(diferenciaTiempo / (1000 * 3600 * 24));

    if (diasRestantes < 0) return { texto: 'Vencido', color: '#ff4d4d' };
    if (diasRestantes === 0) return { texto: '¡Es hoy!', color: '#ff4d4d' };
    if (diasRestantes === 1) return { texto: 'Falta 1 día', color: '#ffa500' };
    return { texto: `Faltan ${diasRestantes} días`, color: '#666' };
  };

  const tareasFiltradas = filtro === 'Todas' 
    ? tareas 
    : tareas.filter(t => t.prioridad === filtro);

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>
        {editandoId ? 'Editando Tarea ✏️' : 'Mis Tareas'}
      </Text>

      <TextInput 
        style={styles.input} 
        placeholder="Nombre de la tarea..." 
        value={texto} 
        onChangeText={setTexto} 
      />

      <View style={styles.row}>
        <Text style={styles.labelRow}>Prioridad:</Text>
        {(['Alta', 'Media', 'Baja'] as const).map(p => (
          <TouchableOpacity key={p} onPress={() => setPrioridad(p)} style={[styles.chip, prioridad === p && { backgroundColor: getColorPrioridad(p) }]}>
            <Text style={prioridad === p ? {color: 'white'} : {}}>{p}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
        <Text style={{color: '#333'}}>Fecha: {fecha.toLocaleDateString()}</Text>
      </TouchableOpacity>

      {showDatePicker && (
        <DateTimePicker value={fecha} mode="date" onChange={(e, d) => { setShowDatePicker(false); if (d) setFecha(d); }} />
      )}

      {/* Switch para activar hora opcional */}
      <View style={styles.switchRow}>
        <Text style={styles.labelRow}>¿Agregar hora límite?</Text>
        <Switch 
          value={tieneHora} 
          onValueChange={setTieneHora}
          trackColor={{ false: '#ddd', true: '#00828C' }}
        />
      </View>

      {tieneHora && (
        <TouchableOpacity style={styles.dateButton} onPress={() => setShowTimePicker(true)}>
          <Text style={{color: '#333'}}>
            Hora: {hora.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </TouchableOpacity>
      )}

      {showTimePicker && (
        <DateTimePicker 
          value={hora} 
          mode="time" 
          is24Hour={true}
          onChange={(e, d) => { setShowTimePicker(false); if (d) setHora(d); }} 
        />
      )}

      <View style={{flexDirection: 'row', gap: 10, marginBottom: 15, marginTop: 5}}>
        <TouchableOpacity style={[styles.boton, {flex: 1, marginBottom: 0, backgroundColor: editandoId ? '#e67e22' : '#00828C'}]} onPress={agregarOActualizarTarea}>
          <Text style={{color: 'white', fontWeight: 'bold'}}>
            {editandoId ? 'Actualizar Tarea' : 'Agregar Tarea'}
          </Text>
        </TouchableOpacity>

        {editandoId && (
          <TouchableOpacity style={styles.botonCancelar} onPress={limpiarFormulario}>
            <Text style={{color: '#555', fontWeight: 'bold'}}>Cancelar</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.filtroContainer}>
        {(['Todas', 'Alta', 'Media', 'Baja'] as const).map(f => (
          <TouchableOpacity key={f} onPress={() => setFiltro(f)} style={[styles.filtroTab, filtro === f && styles.filtroActivo]}>
            <Text style={[styles.filtroTexto, filtro === f && styles.filtroTextoActivo]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={tareasFiltradas}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const tiempo = calcularTiempoRestante(item.fecha);
          return (
            <View style={[styles.item, item.completada && styles.itemCompletado]}>
              <TouchableOpacity onPress={() => toggleCompletada(item.id)} style={styles.checkContainer}>
                <Ionicons 
                  name={item.completada ? "checkbox" : "square-outline"} 
                  size={22} 
                  color={item.completada ? "#00828C" : "#888"} 
                />
              </TouchableOpacity>

              <View style={[styles.dot, {backgroundColor: getColorPrioridad(item.prioridad)}]} />

              <View style={{flex: 1, marginLeft: 8}}>
                <Text style={[styles.texto, item.completada && styles.textoCompletado]}>
                  {item.texto}
                </Text>
                <View style={styles.infoRow}>
                  <Text style={styles.fecha}>
                    {item.fecha} {item.hora ? `• ${item.hora}` : ''}
                  </Text>
                  {!item.completada && (
                    <Text style={[styles.contador, { color: tiempo.color }]}> ({tiempo.texto})</Text>
                  )}
                </View>
              </View>

              <TouchableOpacity onPress={() => iniciarEdicion(item)} style={{marginRight: 10}}>
                <Ionicons name="pencil-outline" size={20} color="#00828C" />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => eliminarTarea(item.id)}>
                <Ionicons name="trash-outline" size={20} color="#ff4d4d" />
              </TouchableOpacity>
            </View>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.vacio}>No hay tareas en esta categoría.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60, backgroundColor: '#f8f9fa' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#00828C', marginBottom: 15 },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, backgroundColor: '#fff', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#ddd' },
  labelRow: { fontSize: 14, color: '#555', fontWeight: '600' },
  chip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1, borderColor: '#ddd' },
  dateButton: { padding: 12, backgroundColor: '#fff', borderRadius: 8, marginBottom: 10, borderWidth: 1, borderColor: '#ddd' },
  boton: { backgroundColor: '#00828C', padding: 14, borderRadius: 8, alignItems: 'center' },
  botonCancelar: { backgroundColor: '#e0e0e0', padding: 14, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  
  filtroContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15, backgroundColor: '#eee', padding: 4, borderRadius: 8, marginTop: 5 },
  filtroTab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 6 },
  filtroActivo: { backgroundColor: '#00828C' },
  filtroTexto: { fontSize: 13, color: '#555', fontWeight: '600' },
  filtroTextoActivo: { color: '#fff' },

  item: { backgroundColor: '#fff', padding: 15, borderRadius: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, borderWidth: 1, borderColor: '#eee' },
  itemCompletado: { backgroundColor: '#f1f1f1', borderColor: '#e0e0e0' },
  checkContainer: { marginRight: 8 },
  texto: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  textoCompletado: { textDecorationLine: 'line-through', color: '#888', fontWeight: 'normal' },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2, flexWrap: 'wrap' },
  fecha: { fontSize: 12, color: '#666' },
  contador: { fontSize: 12, fontWeight: '600' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  vacio: { textAlign: 'center', color: '#888', marginTop: 20 }
});