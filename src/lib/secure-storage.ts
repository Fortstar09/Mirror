import * as SecureStore from "expo-secure-store";

// expo-secure-store has a ~2048 byte limit per key on iOS.
// Values that exceed this are split into numbered chunks stored under
// separate keys and reassembled on read.
const CHUNK_SIZE = 1800;
const CHUNK_COUNT_SUFFIX = "_numchunks";

export class ExpoSecureStorage {
  async getItem(key: string): Promise<string | null> {
    try {
      const chunkCountStr = await SecureStore.getItemAsync(key + CHUNK_COUNT_SUFFIX);

      if (chunkCountStr) {
        const chunkCount = parseInt(chunkCountStr, 10);
        const chunks: string[] = [];
        for (let i = 0; i < chunkCount; i++) {
          const chunk = await SecureStore.getItemAsync(`${key}_chunk_${i}`);
          if (chunk === null) return null;
          chunks.push(chunk);
        }
        return chunks.join("");
      }

      return await SecureStore.getItemAsync(key);
    } catch (error) {
      console.error("SecureStore getItem error:", error);
      return null;
    }
  }

  async setItem(key: string, value: string): Promise<void> {
    try {
      // Always clean up any previous chunks before writing
      await this._removeChunks(key);

      if (value.length <= CHUNK_SIZE) {
        await SecureStore.setItemAsync(key, value);
      } else {
        const chunkCount = Math.ceil(value.length / CHUNK_SIZE);
        for (let i = 0; i < chunkCount; i++) {
          const chunk = value.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
          await SecureStore.setItemAsync(`${key}_chunk_${i}`, chunk);
        }
        // Store chunk count; absence of the main key signals chunked storage
        await SecureStore.deleteItemAsync(key);
        await SecureStore.setItemAsync(key + CHUNK_COUNT_SUFFIX, String(chunkCount));
      }
    } catch (error) {
      console.error("SecureStore setItem error:", error);
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      await this._removeChunks(key);
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error("SecureStore removeItem error:", error);
    }
  }

  private async _removeChunks(key: string): Promise<void> {
    try {
      const chunkCountStr = await SecureStore.getItemAsync(key + CHUNK_COUNT_SUFFIX);
      if (chunkCountStr) {
        const chunkCount = parseInt(chunkCountStr, 10);
        await Promise.all(
          Array.from({ length: chunkCount }, (_, i) =>
            SecureStore.deleteItemAsync(`${key}_chunk_${i}`)
          )
        );
        await SecureStore.deleteItemAsync(key + CHUNK_COUNT_SUFFIX);
      }
    } catch {
      // Best-effort cleanup; do not throw
    }
  }
}
