import AsyncStorage from '@react-native-async-storage/async-storage';

class StorageService {
  static async saveUserId(userId: number): Promise<void> {
    try {
      await AsyncStorage.setItem('userId', userId.toString());
    } catch (error) {
      console.error('Error saving userId:', error);
    }
  }

  static async getUserId(): Promise<number | null> {
    try {
      const userId = await AsyncStorage.getItem('userId');
      return userId ? parseInt(userId, 10) : null;
    } catch (error) {
      console.error('Error retrieving userId:', error);
      return null;
    }
  }

  static async removeUserId(): Promise<void> {
    try {
      await AsyncStorage.removeItem('userId');
    } catch (error) {
      console.error('Error removing userId:', error);
    }
  }
}

export default StorageService;
