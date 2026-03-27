import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  SafeAreaView
} from 'react-native';
import { format } from 'date-fns';
import { getContentHistory } from '../services/api';

// Intent: Show history of previous daily content
// Allows elderly to revisit favorite quotes and pictures
function HistoryScreen({ navigation }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const response = await getContentHistory(30); // Last 30 days
      setHistory(response.data);
    } catch (error) {
      console.error('Failed to load history:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => {
        // Navigate to detail view
      }}
    >
      <Image
        source={{ uri: item.imageUrl }}
        style={styles.thumbnail}
        resizeMode="cover"
      />
      <View style={styles.cardContent}>
        <Text style={styles.dateText}>
          {format(new Date(item.contentDate), 'MMM d, yyyy')}
        </Text>
        <Text style={styles.quotePreview} numberOfLines={2}>
          "{item.quoteText}"
        </Text>
        {item.favorite && (
          <Text style={styles.favoriteIndicator}>❤️</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Previous Days</Text>
        <View style={{ width: 60 }} />
      </View>

      <FlatList
        data={history}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No history available yet</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0'
  },
  backButton: {
    fontSize: 18,
    color: '#4A90E2',
    fontWeight: '600'
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333'
  },
  list: {
    padding: 15
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2
  },
  thumbnail: {
    width: 100,
    height: 100
  },
  cardContent: {
    flex: 1,
    padding: 15,
    justifyContent: 'center'
  },
  dateText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    fontWeight: '500'
  },
  quotePreview: {
    fontSize: 16,
    color: '#333',
    fontStyle: 'italic'
  },
  favoriteIndicator: {
    position: 'absolute',
    top: 10,
    right: 10,
    fontSize: 20
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 18,
    color: '#999'
  }
});

export default HistoryScreen;
