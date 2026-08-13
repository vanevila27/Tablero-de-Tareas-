import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

const CATEGORIAS = ['Ideas', 'Estudios', 'Personal', 'Trabajo'];

export default function NotasScreen() {
  const [texto, setTexto] = useState('');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('Ideas');
  const [notas, setNotas] = useState<any[]>([]);
  const [filtroCategoria, setFiltroCategoria] = useState('Todas');

  useEffect(() => { cargarNotas(); }, []);

  const cargarNotas = async () => {
    const data = await AsyncStorage.getItem('@mis_notas');
    if (data) setNotas(JSON.parse(data));
  };

  const guardarEnStorage = async (nuevasNotas: any[]) => {
    setNotas(nuevasNotas);
    await AsyncStorage.setItem('@mis_notas', JSON.stringify(nuevasNotas));
  };

  const agregarNota = async () => {
    if (!texto.trim()) return Alert.alert("Error", "Escribe el contenido de la nota");

    const nuevaNota = {
      id: Date.now().toString(),
      texto,
      categoria: categoriaSeleccionada,
      fecha: new Date().toLocaleDateString(),
    };

    const nuevas = [nuevaNota, ...notas];
    await guardarEnStorage(nuevas);
    setTexto('');
  };

  const eliminarNota = async (id: string) => {
    const nuevas = notas.filter(n => n.id !== id);
    await guardarEnStorage(nuevas);
  };

  const notasFiltradas = filtroCategoria === 'Todas'
    ? notas
    : notas.filter(n => n.categoria === filtroCategoria);

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Notas Rápidas</Text>

      {/* Input de texto */}
      <TextInput 
        style={styles.input} 
        placeholder="Escribe una idea, recordatorio o enlace..." 
        value={texto} 
        onChangeText={setTexto}
        multiline
      />

      {/* Selector de categoría al crear la nota */}
      <Text style={styles.labelSub}>Categoría:</Text>
      <View style={styles.rowCategorias}>
        {CATEGORIAS.map(cat => (
          <TouchableOpacity 
            key={cat} 
            onPress={() => setCategoriaSeleccionada(cat)} 
            style={[styles.chipCat, categoriaSeleccionada === cat && styles.chipCatActivo]}
          >
            <Text style={[styles.chipTexto, categoriaSeleccionada === cat && styles.chipTextoActivo]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.boton} onPress={agregarNota}>
        <Ionicons name="save-outline" size={18} color="#white" style={{marginRight: 6}} />
        <Text style={{color: 'white', fontWeight: 'bold'}}>Guardar Nota</Text>
      </TouchableOpacity>

      {/* Filtros superiores de notas */}
      <View style={styles.filtroContainer}>
        {['Todas', ...CATEGORIAS].map(cat => (
          <TouchableOpacity 
            key={cat} 
            onPress={() => setFiltroCategoria(cat)} 
            style={[styles.filtroTab, filtroCategoria === cat && styles.filtroActivo]}
          >
            <Text style={[styles.filtroTexto, filtroCategoria === cat && styles.filtroTextoActivo]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Lista de notas */}
      <FlatList
        data={notasFiltradas}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <View style={{flex: 1}}>
              <View style={styles.itemHeader}>
                <Text style={styles.badgeCat}>{item.categoria}</Text>
                <Text style={styles.fecha}>{item.fecha}</Text>
              </View>
              <Text style={styles.textoNota}>{item.texto}</Text>
            </View>
            <TouchableOpacity onPress={() => eliminarNota(item.id)} style={styles.deleteButton}>
              <Ionicons name="trash-outline" size={20} color="#ff4d4d" />
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.vacio}>No hay notas en esta categoría.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60, backgroundColor: '#f8f9fa' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#00828C', marginBottom: 15 },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', height: 80, textAlignVertical: 'top', marginBottom: 10 },
  labelSub: { fontSize: 13, color: '#666', marginBottom: 5, fontWeight: '600' },
  
  rowCategorias: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  chipCat: { paddingVertical: 5, paddingHorizontal: 10, borderRadius: 15, borderWidth: 1, borderColor: '#ccc', backgroundColor: '#fff' },
  chipCatActivo: { backgroundColor: '#00828C', borderColor: '#00828C' },
  chipTexto: { fontSize: 12, color: '#444' },
  chipTextoActivo: { color: '#fff', fontWeight: 'bold' },

  boton: { backgroundColor: '#00828C', padding: 14, borderRadius: 8, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },

  filtroContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15, backgroundColor: '#eee', padding: 3, borderRadius: 8 },
  filtroTab: { paddingVertical: 6, paddingHorizontal: 8, alignItems: 'center', borderRadius: 6 },
  filtroActivo: { backgroundColor: '#00828C' },
  filtroTexto: { fontSize: 11, color: '#555', fontWeight: '600' },
  filtroTextoActivo: { color: '#fff' },

  item: { backgroundColor: '#fff', padding: 15, borderRadius: 8, flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, borderWidth: 1, borderColor: '#eee' },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  badgeCat: { fontSize: 10, backgroundColor: '#e0f2f1', color: '#00828C', fontWeight: 'bold', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, overflow: 'hidden' },
  textoNota: { fontSize: 15, color: '#333' },
  fecha: { fontSize: 11, color: '#888' },
  deleteButton: { justifyContent: 'center', paddingLeft: 10 },
  vacio: { textAlign: 'center', color: '#888', marginTop: 20 }
});