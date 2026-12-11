

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

type Exercicio = {
  id: string;
  nome: string;
  concluido: boolean;
};

type Treinos = {
  [dia: string]: Exercicio[];
};

const dias = [
  'Segunda',
  'Terça',
  'Quarta',
  'Quinta',
  'Sexta',
  'Sábado',
  'Domingo',
];

const CHAVE = 'gymplan_treinos';

export default function Index() {
  const [diaSelecionado, setDiaSelecionado] = useState('Segunda');
  const [nomeExercicio, setNomeExercicio] = useState('');
  const [treinos, setTreinos] = useState<Treinos>({});
  const [carregando, setCarregando] = useState(true);

  // Carrega os exercícios salvos no celular
  useEffect(() => {
    async function carregar() {
      try {
        const dados = await AsyncStorage.getItem(CHAVE);

        if (dados) {
          setTreinos(JSON.parse(dados));
        }
      } catch (erro) {
        Alert.alert('Erro', 'Não foi possível carregar os treinos.');
      } finally {
        setCarregando(false);
      }
    }

    carregar();
  }, []);

  // Salva as alterações automaticamente
  useEffect(() => {
    if (carregando) return;

    async function salvar() {
      try {
        await AsyncStorage.setItem(CHAVE, JSON.stringify(treinos));
      } catch (erro) {
        Alert.alert('Erro', 'Não foi possível salvar os treinos.');
      }
    }

    salvar();
  }, [treinos, carregando]);

  const exerciciosDoDia = treinos[diaSelecionado] || [];

  const concluidos = exerciciosDoDia.filter(
    (exercicio) => exercicio.concluido
  ).length;

  const total = exerciciosDoDia.length;

  function adicionarExercicio() {
    const nome = nomeExercicio.trim();

    if (!nome) {
      Alert.alert('Atenção', 'Digite o nome do exercício.');
      return;
    }

    const novoExercicio: Exercicio = {
      id: Date.now().toString() + Math.random().toString(),
      nome: nome,
      concluido: false,
    };

    setTreinos((anterior) => ({
      ...anterior,
      [diaSelecionado]: [
        ...(anterior[diaSelecionado] || []),
        novoExercicio,
      ],
    }));

    setNomeExercicio('');
  }

  function marcarExercicio(id: string) {
    setTreinos((anterior) => ({
      ...anterior,
      [diaSelecionado]: (anterior[diaSelecionado] || []).map(
        (exercicio) =>
          exercicio.id === id
            ? { ...exercicio, concluido: !exercicio.concluido }
            : exercicio
      ),
    }));
  }

  function excluirExercicio(id: string) {
    Alert.alert(
      'Excluir exercício',
      'Tem certeza que deseja excluir este exercício?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => {
            setTreinos((anterior) => ({
              ...anterior,
              [diaSelecionado]: (
                anterior[diaSelecionado] || []
              ).filter((exercicio) => exercicio.id !== id),
            }));
          },
        },
      ]
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo */}
        <View style={styles.cabecalho}>
          <Text style={styles.logo}>
            GYM<Text style={styles.azul}>PLAN</Text>
          </Text>

          <Text style={styles.subtitulo}>
            Seu treino, sua organização.
          </Text>
        </View>

        {/* Escolha do dia */}
        <Text style={styles.titulo}>Minha semana</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.listaDias}
        >
          {dias.map((dia) => (
            <TouchableOpacity
              key={dia}
              style={[
                styles.botaoDia,
                diaSelecionado === dia && styles.diaAtivo,
              ]}
              onPress={() => setDiaSelecionado(dia)}
            >
              <Text
                style={[
                  styles.textoDia,
                  diaSelecionado === dia && styles.textoDiaAtivo,
                ]}
              >
                {dia}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Resumo */}
        <View style={styles.resumo}>
          <Text style={styles.resumoTitulo}>
            Treino de {diaSelecionado}
          </Text>

          <Text style={styles.resumoNumero}>
            {concluidos} / {total}
          </Text>

          <Text style={styles.resumoTexto}>
            Exercícios concluídos
          </Text>

          <View style={styles.barraFundo}>
            <View
              style={[
                styles.barraProgresso,
                {
                  width:
                    total > 0
                      ? `${(concluidos / total) * 100}%`
                      : '0%',
                },
              ]}
            />
          </View>
        </View>

        {/* Adicionar exercício */}
        <Text style={styles.tituloSecao}>
          Adicionar exercício
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Ex: Supino reto"
          placeholderTextColor="#8B95A5"
          value={nomeExercicio}
          onChangeText={setNomeExercicio}
          maxLength={60}
        />

        <TouchableOpacity
          style={styles.botaoAdicionar}
          onPress={adicionarExercicio}
        >
          <Text style={styles.textoBotao}>
            + ADICIONAR EXERCÍCIO
          </Text>
        </TouchableOpacity>

        {/* Lista de exercícios */}
        <Text style={styles.tituloSecao}>
          Exercícios do dia
        </Text>

        {exerciciosDoDia.length === 0 ? (
          <View style={styles.listaVazia}>
            <Text style={styles.vazioTitulo}>
              Nenhum exercício cadastrado
            </Text>

            <Text style={styles.vazioTexto}>
              Adicione seus exercícios para organizar este dia.
            </Text>
          </View>
        ) : (
          exerciciosDoDia.map((exercicio) => (
            <View key={exercicio.id} style={styles.card}>
              <TouchableOpacity
                style={styles.areaExercicio}
                onPress={() => marcarExercicio(exercicio.id)}
              >
                <Text style={styles.check}>
                  {exercicio.concluido ? '☑' : '☐'}
                </Text>

                <Text
                  style={[
                    styles.nomeExercicio,
                    exercicio.concluido && styles.concluido,
                  ]}
                >
                  {exercicio.nome}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => excluirExercicio(exercicio.id)}
              >
                <Text style={styles.excluir}>Excluir</Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        <Text style={styles.rodape}>
          GYMPLAN © 2026
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#151A23',
  },

  conteudo: {
    padding: 20,
    paddingTop: 55,
    paddingBottom: 45,
  },

  cabecalho: {
    marginBottom: 35,
  },

  logo: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
  },

  azul: {
    color: '#38BDF8',
  },

  subtitulo: {
    color: '#9CA3AF',
    fontSize: 13,
    marginTop: 6,
  },

  titulo: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  listaDias: {
    marginBottom: 25,
  },

  botaoDia: {
    backgroundColor: '#242B38',
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 10,
    marginRight: 8,
  },

  diaAtivo: {
    backgroundColor: '#38BDF8',
  },

  textoDia: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },

  textoDiaAtivo: {
    color: '#151A23',
  },

  resumo: {
    backgroundColor: '#242B38',
    borderRadius: 14,
    padding: 20,
    marginBottom: 30,
  },

  resumoTitulo: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },

  resumoNumero: {
    color: '#38BDF8',
    fontSize: 34,
    fontWeight: 'bold',
    marginTop: 15,
  },

  resumoTexto: {
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 3,
  },

  barraFundo: {
    height: 9,
    backgroundColor: '#394150',
    borderRadius: 10,
    marginTop: 18,
    overflow: 'hidden',
  },

  barraProgresso: {
    height: 9,
    backgroundColor: '#38BDF8',
    borderRadius: 10,
  },

  tituloSecao: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  input: {
    backgroundColor: '#242B38',
    color: '#FFFFFF',
    padding: 16,
    borderRadius: 10,
    fontSize: 14,
    marginBottom: 12,
  },

  botaoAdicionar: {
    backgroundColor: '#38BDF8',
    padding: 17,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 30,
  },

  textoBotao: {
    color: '#151A23',
    fontWeight: 'bold',
    fontSize: 13,
  },

  card: {
    backgroundColor: '#242B38',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  areaExercicio: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },

  check: {
    color: '#38BDF8',
    fontSize: 25,
    marginRight: 12,
  },

  nomeExercicio: {
    color: '#FFFFFF',
    fontSize: 14,
    flexShrink: 1,
  },

  concluido: {
    color: '#9CA3AF',
    textDecorationLine: 'line-through',
  },

  excluir: {
    color: '#F87171',
    fontSize: 12,
    fontWeight: 'bold',
  },

  listaVazia: {
    backgroundColor: '#242B38',
    borderRadius: 12,
    padding: 25,
    alignItems: 'center',
  },

  vazioTitulo: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  vazioTexto: {
    color: '#9CA3AF',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
  },

  rodape: {
    color: '#64748B',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 40,
  },
});
