import { initializeApp, getApp, getApps } from "firebase/app";
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  getDocs, 
  setDoc, 
  doc, 
  deleteDoc, 
  addDoc,
  getDoc,
  query,
  orderBy,
  writeBatch,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager
} from "firebase/firestore";
import firebaseConfig from "../firebase-applet-config.json";

// Initialize Firebase App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);

// Initialize Firestore with robust persistent offline cache
let firestoreDb;
try {
  firestoreDb = initializeFirestore(app, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager()
    })
  });
} catch (e) {
  console.warn("Could not initialize firestore with persistent cache, falling back to default:", e);
  firestoreDb = getFirestore(app);
}
export const db = firestoreDb;

// Google Auth Provider
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

/**
 * Perform sign-in with Google Authentication (Gmail)
 */
export async function loginWithGoogle(): Promise<FirebaseUser> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error: any) {
    console.error("Firebase Sign-in with Google failed:", error);
    throw error;
  }
}

/**
 * Log out from Firebase Authentication
 */
export async function logoutFirebase(): Promise<void> {
  await signOut(auth);
}

/**
 * Fetch all video/webinar documents from Firestore
 */
export async function fetchVideosFromFirestore(): Promise<any[] | null> {
  try {
    const querySnapshot = await getDocs(collection(db, "videos"));
    const list: any[] = [];
    querySnapshot.forEach((docSnap) => {
      list.push({ ...docSnap.data(), dbId: docSnap.id });
    });
    return list;
  } catch (error) {
    console.warn("Gracefully handled Firestore offline fetch for videos, resorting to client cache:", error);
    return null;
  }
}

/**
 * Fetch all categories from Firestore
 */
export async function fetchCategoriesFromFirestore(): Promise<string[] | null> {
  try {
    const querySnapshot = await getDocs(collection(db, "categories"));
    const list: string[] = [];
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (data && data.name) {
        list.push(data.name);
      }
    });
    return list;
  } catch (error) {
    console.warn("Gracefully handled Firestore offline fetch for categories, resorting to client cache:", error);
    return null;
  }
}

/**
 * Save/update a single video document to Firestore.
 * We can use the 'id' (number) of the video as the document key.
 */
export async function saveVideoToFirestore(video: any): Promise<void> {
  try {
    // Clean document data to prevent undefines and support both layout models
    const docData = {
      id: Number(video.id) || Date.now(),
      title: video.title || "",
      category: video.category || "",
      ytid: video.ytid || video.youtubeUrl || "",
      youtubeUrl: video.ytid || video.youtubeUrl || "",
      documentUrl: video.documentUrl || "",
      imageUrl: video.imageUrl || video.thumbnailUrl || "",
      thumbnailUrl: video.imageUrl || video.thumbnailUrl || "",
      notes: video.notes || "",
      duration: video.duration || "",
      views: video.views || 0,
      likes: video.likes || 0,
      uploadedAt: video.uploadedAt || new Date().toISOString(),
      author: video.author || "Admin"
    };
    await setDoc(doc(db, "videos", String(video.id)), docData);
  } catch (error) {
    console.error("Error saving video to Firestore:", error);
    throw error;
  }
}

/**
 * Delete a video from Firestore by its string/number ID.
 */
export async function deleteVideoFromFirestore(videoId: string | number): Promise<void> {
  try {
    await deleteDoc(doc(db, "videos", String(videoId)));
  } catch (error) {
    console.error("Error deleting video from Firestore:", error);
    throw error;
  }
}

/**
 * Bulk seed initial dataset to Firestore
 */
export async function seedInitialFirestoreData(videos: any[], categories: string[]): Promise<void> {
  try {
    const batch = writeBatch(db);
    
    // Seed videos
    for (const v of videos) {
      const vRef = doc(db, "videos", String(v.id));
      batch.set(vRef, {
        id: v.id,
        title: v.title || "",
        category: v.category || "",
        ytid: v.ytid || v.youtubeUrl || "",
        youtubeUrl: v.ytid || v.youtubeUrl || "",
        documentUrl: v.documentUrl || "",
        imageUrl: v.imageUrl || v.thumbnailUrl || "",
        thumbnailUrl: v.imageUrl || v.thumbnailUrl || "",
        notes: v.notes || "",
        duration: v.duration || "",
        views: v.views || 0,
        likes: v.likes || 0,
        uploadedAt: v.uploadedAt || new Date().toISOString(),
        author: v.author || "Admin"
      });
    }

    // Seed categories using normalized doc IDs
    for (const cat of categories) {
      const safeId = cat.toLowerCase().replace(/[^a-z0-9]/g, "_");
      const catRef = doc(db, "categories", safeId);
      batch.set(catRef, { name: cat });
    }

    await batch.commit();
  } catch (error) {
    console.error("Error seeding initial Firestore data:", error);
    throw error;
  }
}

/**
 * Save/Add a category to Firestore
 */
export async function saveCategoryToFirestore(categoryName: string): Promise<void> {
  try {
    const safeId = categoryName.toLowerCase().replace(/[^a-z0-9]/g, "_");
    await setDoc(doc(db, "categories", safeId), { name: categoryName });
  } catch (error) {
    console.error("Error saving category to Firestore:", error);
    throw error;
  }
}

/**
 * Delete a category from Firestore
 */
export async function deleteCategoryFromFirestore(categoryName: string): Promise<void> {
  try {
    const safeId = categoryName.toLowerCase().replace(/[^a-z0-9]/g, "_");
    await deleteDoc(doc(db, "categories", safeId));
  } catch (error) {
    console.error("Error deleting category from Firestore:", error);
    throw error;
  }
}

/**
 * Save/update settings to Firestore (e.g., anthem audio URL)
 */
export async function saveAnthemUrlToFirestore(url: string): Promise<void> {
  try {
    await setDoc(doc(db, "settings", "anthem"), { url });
  } catch (error) {
    console.error("Error saving anthem URL to Firestore:", error);
    throw error;
  }
}

/**
 * Fetch settings from Firestore (e.g., anthem audio URL)
 */
export async function fetchAnthemUrlFromFirestore(): Promise<string | null> {
  try {
    const docSnap = await getDoc(doc(db, "settings", "anthem"));
    if (docSnap.exists()) {
      return docSnap.data().url || null;
    }
    return localStorage.getItem("finora_anthem_audio_url") || null;
  } catch (error) {
    console.warn("Gracefully handled Firestore offline fetch for anthem, resorting to client cache:", error);
    return localStorage.getItem("finora_anthem_audio_url") || null;
  }
}
