/*
Динамічне отримання та відображення списку завдань:
Напишіть код прямо у Expo Snack (https://snack.expo.dev/) 
та після перевірки вставте результат у ваш поточний файл.

Вимоги:
- Використати React Native компоненти:
    - TextInput для введення числа — кількості завдань для запиту;
    - Button для виконання запиту;
    - FlatList для відображення списку завдань.
- Керувати станом за допомогою useState та useEffect:
    - tasks — масив отриманих завдань;
    - error — для обробки помилок.
    - loading — для індикації завантаження;
- При натисканні кнопки робити запит на API https://jsonplaceholder.typicode.com/todos?_limit=<число з TextInput> та оновлювати список tasks.
  Приклад запиту: якщо у TextInput введено 5, URL буде https://jsonplaceholder.typicode.com/todos?_limit=5
- Відобразити:
    - повідомлення про завантаження, коли loading === true;
    - повідомлення про помилку, якщо error не порожній;
    - список завдань через FlatList, показуючи title кожного елемента.
*/

import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

export default function App() {
  const [limit, setLimit] = useState('');
  const [request, setRequest] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!request) return;

    const controller = new AbortController();

    const fetchTasks = async () => {
      setLoading(true);
      setError('');
      setTasks([]);

      try {
        const response = await fetch(
          `https://jsonplaceholder.typicode.com/todos?_limit=${request.limit}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`HTTP помилка: ${response.status}`);
        }

        setTasks(await response.json());
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Невідома помилка');
      }

      if (!controller.signal.aborted) {
        setLoading(false);
      }
    };

    fetchTasks();

    return () => controller.abort();
  }, [request]);

  const handlePress = () => {
    const value = limit.trim();

    if (!/^\d+$/.test(value) || Number(value) < 1) {
      setRequest(null);
      setLoading(false);
      setTasks([]);
      setError('Введіть ціле число, більше за 0');
      return;
    }

    // новий об'єкт щоразу, щоб повторне натискання з тим самим числом теж робило запит
    setRequest({ limit: Number(value) });
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Список завдань</Text>

      <TextInput
        style={styles.input}
        value={limit}
        onChangeText={setLimit}
        placeholder="Кількість завдань"
        keyboardType="numeric"
      />

      <Button title="Отримати завдання" onPress={handlePress} disabled={loading} />

      {loading && (
        <View style={styles.status}>
          <ActivityIndicator />
          <Text>Завантаження...</Text>
        </View>
      )}

      {error !== '' && <Text style={[styles.status, styles.error]}>Помилка: {error}</Text>}

      <FlatList
        style={styles.list}
        data={tasks}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text>{item.title}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 50,
    backgroundColor: '#fff',
  },
  header: {
    fontSize: 22,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  status: {
    marginTop: 16,
    alignItems: 'center',
    textAlign: 'center',
  },
  error: {
    color: '#d32f2f',
  },
  list: {
    marginTop: 16,
  },
  item: {
    padding: 12,
    marginBottom: 8,
    borderRadius: 8,
    backgroundColor: '#f1f1f1',
  },
});
