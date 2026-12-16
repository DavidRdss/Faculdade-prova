import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Location from 'expo-location';

import { localizarMunicipio, pesquisarMunicipios } from '../services/ibge';
import { salvarLocal } from '../services/backend';

// Evita que uma chamada de GPS ou serviço externo deixe a tela carregando para sempre.
function comTempoLimite(promessa, milissegundos, mensagemErro) {
  let temporizador;
  return Promise.race([
    promessa,
    new Promise((_, rejeitar) => {
      temporizador = setTimeout(() => rejeitar(new Error(mensagemErro)), milissegundos);
    }),
  ]).finally(() => clearTimeout(temporizador));
}

export default function HomeScreen({ navigation }) {
  const [coordenadas, setCoordenadas] = useState(null);
  const [endereco, setEndereco] = useState(null);
  const [busca, setBusca] = useState('');
  const [uf, setUf] = useState('');
  const [resultados, setResultados] = useState([]);
  const [municipioSelecionado, setMunicipioSelecionado] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState(
    'Capture sua localização para começar.'
  );

  async function capturarLocalizacao() {
    Keyboard.dismiss();
    setCarregando(true);
    setMensagem('Verificando permissão e sinal de GPS...');
    setMunicipioSelecionado(null);

    try {
      const permissao = await comTempoLimite(
        Location.requestForegroundPermissionsAsync(),
        10000,
        'A solicitação de permissão demorou demais. Feche e abra o aplicativo e tente novamente.'
      );

      if (permissao.status !== 'granted') {
        setMensagem('Permissão negada. Tu ainda podes pesquisar o município manualmente.');
        Alert.alert(
          'Permissão necessária',
          'Autorize o acesso à localização para registrar as coordenadas do aparelho.'
        );
        return;
      }

      const servicosAtivos = await comTempoLimite(
        Location.hasServicesEnabledAsync(),
        5000,
        'Não foi possível verificar o serviço de localização do aparelho.'
      );

      if (!servicosAtivos) {
        throw new Error('A localização do celular está desligada. Ative o GPS/localização nas configurações rápidas do Android e tente novamente.');
      }

      // Uma posição recente em cache evita esperar por uma nova leitura do GPS.
      const ultimaPosicao = await comTempoLimite(
        Location.getLastKnownPositionAsync({
          maxAge: 120000,
          requiredAccuracy: 1000,
        }),
        5000,
        'Não foi possível consultar a última localização conhecida.'
      ).catch(() => null);

      const local = ultimaPosicao || await comTempoLimite(
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        }),
        20000,
        'O GPS demorou mais de 20 segundos para responder. Ative a localização precisa, vá para perto de uma janela ou área aberta e tente novamente.'
      );

      const novasCoordenadas = {
        latitude: local.coords.latitude,
        longitude: local.coords.longitude,
      };
      setCoordenadas(novasCoordenadas);
      setMensagem('Coordenadas obtidas! Tentando identificar o município...');

      // A identificação do endereço é complementar. Se falhar, as coordenadas continuam disponíveis.
      try {
        const enderecos = await comTempoLimite(
          Location.reverseGeocodeAsync(novasCoordenadas),
          10000,
          'A identificação automática do endereço demorou demais.'
        );
        const primeiroEndereco = enderecos[0] || {};
        const cidade =
          primeiroEndereco.city ||
          primeiroEndereco.subregion ||
          primeiroEndereco.district ||
          '';
        const estado = primeiroEndereco.region || '';

        setEndereco(primeiroEndereco);
        setBusca(cidade);
        setUf(estado);

        if (cidade) {
          const municipio = await comTempoLimite(
            localizarMunicipio(cidade, estado),
            25000,
            'A consulta ao IBGE demorou mais de 25 segundos. As coordenadas foram obtidas; tente pesquisar o município manualmente.'
          );

          if (municipio) {
            setResultados([municipio]);
            setMensagem('GPS obtido! Encontramos uma correspondência no IBGE. Confira e selecione o município.');
          } else {
            const alternativas = await comTempoLimite(
              pesquisarMunicipios(cidade, estado),
              25000,
              'A consulta ao IBGE demorou mais de 25 segundos. As coordenadas foram obtidas; tente pesquisar o município manualmente.'
            );
            setResultados(alternativas);
            setMensagem('GPS obtido! Não houve correspondência exata. Escolha um resultado ou pesquise manualmente.');
          }
        } else {
          setResultados([]);
          setMensagem('GPS obtido! Não conseguimos identificar a cidade automaticamente. Digite o município para pesquisar no IBGE.');
        }
      } catch (consultaError) {
        setResultados([]);
        setMensagem(
          'Coordenadas obtidas! A identificação automática do município não respondeu. Digite o nome do município e pesquise no IBGE.'
        );
      }
    } catch (error) {
      setMensagem(error.message || 'Não foi possível obter a localização.');
      Alert.alert('Erro de localização', error.message || 'Verifique o GPS e tente novamente.');
    } finally {
      setCarregando(false);
    }
  }

  async function pesquisar() {
    Keyboard.dismiss();
    if (!busca.trim()) {
      Alert.alert('Campo vazio', 'Digite o nome de um município.');
      return;
    }

    setCarregando(true);
    setMunicipioSelecionado(null);

    try {
      const encontrados = await comTempoLimite(
        pesquisarMunicipios(busca, uf),
        25000,
        'A consulta ao IBGE demorou demais. Verifique a internet e tente novamente.'
      );
      setResultados(encontrados);
      setMensagem(
        encontrados.length
          ? 'Selecione o município correto na lista.'
          : 'Nenhum município encontrado. Tente outro nome ou remova a UF.'
      );
    } catch (error) {
      setMensagem(error.message || 'Não foi possível consultar o IBGE.');
    } finally {
      setCarregando(false);
    }
  }

  function selecionarMunicipio(municipio) {
    setMunicipioSelecionado(municipio);
    setMensagem(municipio.nome + ' - ' + municipio.uf + ' selecionado.');
  }

  async function registrarLocal() {
    if (!coordenadas) {
      Alert.alert(
        'Localização ausente',
        'Capture a localização do aparelho antes de salvar o registro.'
      );
      return;
    }

    if (!municipioSelecionado) {
      Alert.alert('Município não selecionado', 'Escolha um município da lista do IBGE.');
      return;
    }

    setSalvando(true);
    try {
      await salvarLocal({
        latitude: coordenadas.latitude,
        longitude: coordenadas.longitude,
        municipio_id: municipioSelecionado.id,
        municipio_nome: municipioSelecionado.nome,
        uf: municipioSelecionado.uf,
        endereco: [endereco?.street, endereco?.district].filter(Boolean).join(', '),
      });

      Alert.alert('Registro salvo', 'A localização e o município foram enviados ao backend.');
      setMensagem('Registro salvo com sucesso. O histórico já pode ser consultado.');
    } catch (error) {
      Alert.alert(
        'Não foi possível salvar',
        error.message + '\n\nConfere se o backend está ligado e se o endereço da API está correto.'
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.intro}>
        <Text style={styles.eyebrow}>DADOS PÚBLICOS • IBGE</Text>
        <Text style={styles.title}>Conheça o lugar onde tu estás.</Text>
        <Text style={styles.subtitle}>
          O app usa o GPS para obter coordenadas e consulta a lista oficial de municípios do IBGE.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>1. Localização do aparelho</Text>
        <Text style={styles.body}>
          A localização é solicitada somente durante o uso do aplicativo.
        </Text>
        <Pressable
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
          onPress={capturarLocalizacao}
          disabled={carregando}
        >
          <Text style={styles.primaryButtonText}>
            {carregando ? 'Consultando...' : 'Usar minha localização'}
          </Text>
        </Pressable>

        {coordenadas && (
          <View style={styles.coordinateBox}>
            <Text style={styles.coordinateLabel}>Latitude</Text>
            <Text style={styles.coordinateValue}>{coordenadas.latitude.toFixed(6)}</Text>
            <Text style={styles.coordinateLabel}>Longitude</Text>
            <Text style={styles.coordinateValue}>{coordenadas.longitude.toFixed(6)}</Text>
          </View>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>2. Consultar municípios do IBGE</Text>
        <Text style={styles.body}>
          A cidade identificada pelo GPS aparece como sugestão. Também podes fazer uma busca manual.
        </Text>
        <TextInput
          style={styles.input}
          value={busca}
          onChangeText={setBusca}
          placeholder="Ex.: Recife"
          placeholderTextColor="#8794A3"
          autoCapitalize="words"
        />
        <TextInput
          style={styles.input}
          value={uf}
          onChangeText={setUf}
          placeholder="UF (opcional), ex.: PE"
          placeholderTextColor="#8794A3"
          autoCapitalize="characters"
          maxLength={2}
        />
        <Pressable
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
          onPress={pesquisar}
          disabled={carregando}
        >
          <Text style={styles.secondaryButtonText}>Pesquisar no IBGE</Text>
        </Pressable>

        {!!mensagem && <Text style={styles.message}>{mensagem}</Text>}

        {carregando && <ActivityIndicator color="#16834A" style={styles.loader} />}

        {resultados.map((municipio) => {
          const selecionado = municipioSelecionado?.id === municipio.id;
          return (
            <Pressable
              key={municipio.id}
              onPress={() => selecionarMunicipio(municipio)}
              style={[styles.result, selecionado && styles.resultSelected]}
            >
              <View style={styles.resultText}>
                <Text style={styles.resultName}>{municipio.nome}</Text>
                <Text style={styles.resultUf}>{municipio.uf || 'UF indisponível'}</Text>
              </View>
              <Text style={styles.resultCode}>IBGE {municipio.id}</Text>
              <Text style={styles.check}>{selecionado ? '✓' : '›'}</Text>
            </Pressable>
          );
        })}

        {municipioSelecionado && (
          <View style={styles.selectedBox}>
            <Text style={styles.selectedLabel}>Município escolhido</Text>
            <Text style={styles.selectedName}>
              {municipioSelecionado.nome} - {municipioSelecionado.uf}
            </Text>
            <Text style={styles.selectedCode}>Código IBGE: {municipioSelecionado.id}</Text>
          </View>
        )}

        <Pressable
          style={({ pressed }) => [
            styles.saveButton,
            (!coordenadas || !municipioSelecionado || salvando) && styles.disabled,
            pressed && styles.pressed,
          ]}
          onPress={registrarLocal}
          disabled={!coordenadas || !municipioSelecionado || salvando}
        >
          <Text style={styles.primaryButtonText}>
            {salvando ? 'Salvando...' : 'Salvar localização no backend'}
          </Text>
        </Pressable>
      </View>

      <Pressable style={styles.historyButton} onPress={() => navigation.navigate('Historico')}>
        <Text style={styles.historyText}>Ver locais salvos →</Text>
      </Pressable>

      <Text style={styles.footer}>
        Fonte dos dados de localidades: Instituto Brasileiro de Geografia e Estatística (IBGE).
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 18, paddingBottom: 40 },
  intro: { marginTop: 12, marginBottom: 18 },
  eyebrow: { color: '#16834A', fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: '#14263D', fontSize: 28, lineHeight: 34, fontWeight: '800', marginTop: 7 },
  subtitle: { color: '#68788A', fontSize: 14, lineHeight: 21, marginTop: 9 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 17, marginBottom: 15, borderWidth: 1, borderColor: '#E4EAE6' },
  sectionTitle: { color: '#14263D', fontWeight: '800', fontSize: 17 },
  body: { color: '#68788A', fontSize: 13, lineHeight: 19, marginTop: 7, marginBottom: 13 },
  primaryButton: { backgroundColor: '#16834A', borderRadius: 12, padding: 14, alignItems: 'center' },
  primaryButtonText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  secondaryButton: { backgroundColor: '#E9F4ED', borderRadius: 12, padding: 13, alignItems: 'center', marginTop: 3 },
  secondaryButtonText: { color: '#116B3C', fontWeight: '800', fontSize: 13 },
  pressed: { opacity: 0.78 },
  coordinateBox: { marginTop: 14, padding: 12, backgroundColor: '#F3F6F4', borderRadius: 12 },
  coordinateLabel: { color: '#718093', fontSize: 11, marginTop: 3 },
  coordinateValue: { color: '#14263D', fontWeight: '700', fontSize: 14, marginTop: 2 },
  input: { borderWidth: 1, borderColor: '#DCE4DE', borderRadius: 11, paddingHorizontal: 13, paddingVertical: 12, color: '#14263D', marginBottom: 9, backgroundColor: '#FFFFFF' },
  message: { color: '#657589', fontSize: 12, lineHeight: 18, marginTop: 11 },
  loader: { marginVertical: 12 },
  result: { flexDirection: 'row', alignItems: 'center', padding: 12, borderWidth: 1, borderColor: '#E3EAE5', borderRadius: 12, marginTop: 9, backgroundColor: '#FFFFFF' },
  resultSelected: { borderColor: '#16834A', backgroundColor: '#F0F8F2' },
  resultText: { flex: 1 },
  resultName: { color: '#14263D', fontSize: 14, fontWeight: '800' },
  resultUf: { color: '#16834A', fontSize: 11, fontWeight: '700', marginTop: 3 },
  resultCode: { color: '#7D8997', fontSize: 10, marginRight: 8 },
  check: { color: '#16834A', fontSize: 19, fontWeight: '800' },
  selectedBox: { backgroundColor: '#F0F8F2', borderRadius: 12, padding: 13, marginTop: 13, borderWidth: 1, borderColor: '#D2E8D8' },
  selectedLabel: { color: '#52715C', fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  selectedName: { color: '#14263D', fontSize: 16, fontWeight: '800', marginTop: 5 },
  selectedCode: { color: '#52715C', fontSize: 11, marginTop: 4 },
  saveButton: { backgroundColor: '#14263D', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 14 },
  disabled: { opacity: 0.4 },
  historyButton: { alignItems: 'center', padding: 13 },
  historyText: { color: '#16834A', fontWeight: '800', fontSize: 13 },
  footer: { color: '#8995A2', fontSize: 10, lineHeight: 15, textAlign: 'center', marginTop: 8 },
});
