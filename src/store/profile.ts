import { updateProfile } from "@/store/storage";
import { File, Paths } from "expo-file-system";
import { Platform } from "react-native";

export async function setAvatarUri(uri: string | null): Promise<void> {
  const { previous } = await updateProfile({ avatarUri: uri });
  if (Platform.OS !== "web" && previous.avatarUri && previous.avatarUri !== uri) {
    const prefix = new File(Paths.document, "profile-avatar-").uri;
    if (previous.avatarUri.startsWith(prefix)) {
      try {
        const file = new File(previous.avatarUri);
        if (file.exists) file.delete();
      } catch (error) {
        console.warn("Unable to remove the previous profile photo.", error);
      }
    }
  }
}

export async function saveGalleryAvatar(uri: string): Promise<string> {
  if (Platform.OS === "web") {
    await setAvatarUri(uri);
    return uri;
  }

  const source = new File(uri);
  const extension = source.extension.match(/^\.[a-zA-Z0-9]{1,8}$/)?.[0] ?? ".jpg";
  const destination = new File(
    Paths.document,
    `profile-avatar-${Date.now()}-${Math.random().toString(36).slice(2)}${extension}`,
  );
  try {
    await source.copy(destination);
    await setAvatarUri(destination.uri);
    return destination.uri;
  } catch (error) {
    try {
      if (destination.exists) destination.delete();
    } catch (cleanupError) {
      console.warn("Unable to remove the unsaved profile photo.", cleanupError);
    }
    throw error;
  }
}
