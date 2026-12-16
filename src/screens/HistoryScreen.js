import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { buscarHistorico } from '../services/backend';

function formatarData(valor) {
  if (!valor) return 'Data não informada';
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return valor;
  return data.toLocaleString('pt-BR');
}

export default function HistoryScreen() {
  const [registros, setRegistros] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      const dados = await buscarHistorico();
      setRegistros(dados);
    } catch (error) {
      setErro(error.message || 'Não foi possível carregar o histórico.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.heading}>
        <Text style={styles.title}>Histórico de locais</Text>
        <Text style={styles.subtitle}>
          Estes registros foram enviados pelo aplicativo e recuperados do backend.
        </Text>
      </View>

      <Pressable
        style={({ pressed }) => [styles.refreshButton, pressed && styles.pressed]}
        onPress={carregar}
        disabled={carregando}
      >
        <Text style={styles.refreshText}>Atualizar histórico</Text>
      </Pressable>

      {carregando && <ActivityIndicator color="#16834A" size="large" style={styles.loader} />}

      {!!erro && <Text style={styles.error}>{erro}</Text>}

      {!carregando && !erro && registros.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Nenhum registro por aqui ainda.</Text>
          <Text style={styles.emptyText}>
            Volta à tela inicial, captura tua localização, escolhe o município e salva o registro.
          </Text>
        </View>
      )}

      {registros.map((item) => (
        <View style={styles.card} key={String(item.id)}>
          <View style={styles.cardTop}>
            <Text style={styles.municipio}>{item.municipio_nome}</Text>
            <Text style={styles.uf}>{item.uf}</Text>
          </View>
          <Text style={styles.code}>Código IBGE: {item.municipio_id}</Text>
          <View style={styles.divider} />
          <Text style={styles.detail}>Latitude: {Number(item.latitude).toFixed(6)}</Text>
          <Text style={styles.detail}>Longitude: {Number(item.longitude).toFixed(6)}</Text>
          {!!item.endereco && <Text style={styles.detail}>Referência: {item.endereco}</Text>}
          <Text style={styles.date}>Salvo em {formatarData(item.created_at)}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 36 },
  heading: { marginTop: 8, marginBottom: 18 },
  title: { color: '#14263D', fontWeight: '800', fontSize: 27 },
  subtitle: { color: '#718093', fontSize: 13, lineHeight: 19, marginTop: 7 },
  refreshButton: { backgroundColor: '#16834A', borderRadius: 11, padding: 13, alignItems: 'center', marginBottom: 16 },
  refreshText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  pressed: { opacity: 0.78 },
  loader: { marginTop: 24 },
  error: { color: '#B42318', backgroundColor: '#FFF1F0', padding: 13, borderRadius: 10, lineHeight: 19 },
  empty: { backgroundColor: '#FFFFFF', padding: 20, borderRadius: 15, borderWidth: 1, borderColor: '#E6ECE8' },
  emptyTitle: { color: '#172A40', fontSize: 16, fontWeight: '800' },
  emptyText: { color: '#718093', fontSize: 13, lineHeight: 19, marginTop: 7 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 15, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#E6ECE8' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  municipio: { color: '#172A40', fontWeight: '800', fontSize: 17, flex: 1 },
  uf: { color: '#16834A', fontWeight: '800', fontSize: 13, marginLeft: 10 },
  code: { color: '#7B8998', fontSize: 11, marginTop: 5 },
  divider: { height: 1, backgroundColor: '#E9EFEB', marginVertical: 11 },
  detail: { color: '#536477', fontSize: 12, marginTop: 3 },
  date: { color: '#8A96A5', fontSize: 10, marginTop: 12 },
});
