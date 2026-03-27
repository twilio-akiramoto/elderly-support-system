import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView
} from 'react-native';
import { format } from 'date-fns';
import { getDailyContent } from '../services/api';

// Intent: Main screen for elderly - displays daily motivational quote and funny picture
// Designed for easy reading with large fonts and simple navigation
function HomeScreen({ navigation }) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favorite, setFavorite] = useState(false);

  useEffect(() => {
    loadTodaysContent();
  }, []);

  const loadTodaysContent = async () => {
    try {
      const response = await getDailyContent();
      setContent(response.data);
      setFavorite(response.data.favorite);
    } catch (error) {
      console.error('Failed to load content:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = () => {
    setFavorite(!favorite);
    // TODO: Save favorite status to backend
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4A90E2" />
      </View>
    );
  }

  if (!content) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>No content available today</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.date}>{format(new Date(), 'EEEE, MMMM d')}</Text>
          <TouchableOpacity onPress={toggleFavorite}>
            <Text style={styles.favoriteIcon}>
              {favorite ? '❤️' : '🤍'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Funny Picture */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: content.imageUrl }}
            style={styles.image}
            resizeMode="cover"
          />
        </View>

        {/* Motivational Quote */}
        <View style={styles.quoteContainer}>
          <Text style={styles.quoteText}>
            "{content.quoteText}"
          </Text>
          {content.quoteAuthor && (
            <Text style={styles.authorText}>
              - {content.quoteAuthor}
            </Text>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('History')}
          >
            <Text style={styles.buttonText}>View Previous Days</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={() => {
              // TODO: Share with family
            }}
          >
            <Text style={styles.buttonText}>Share with Family</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA'
  },
  scrollContent: {
    padding: 20
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },
  date: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333'
  },
  favoriteIcon: {
    fontSize: 32
  },
  imageContainer: {
    borderRadius: 15,
    overflow: 'hidden',
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5
  },
  image: {
    width: '100%',
    height: 300
  },
  quoteContainer: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 15,
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2
  },
  quoteText: {
    fontSize: 22,
    fontStyle: 'italic',
    color: '#333',
    lineHeight: 32,
    textAlign: 'center',
    marginBottom: 10
  },
  authorText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'right',
    fontWeight: '500'
  },
  buttonContainer: {
    gap: 15
  },
  button: {
    backgroundColor: '#4A90E2',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center'
  },
  secondaryButton: {
    backgroundColor: '#7CB342'
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600'
  },
  errorText: {
    fontSize: 18,
    color: '#999'
  }
});

export default HomeScreen;
