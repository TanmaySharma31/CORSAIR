import { doc, updateDoc, getDoc, DocumentReference, addDoc, collection } from 'firebase/firestore';
import { db } from './firebase';

/**
 * Safely updates a Firestore document, checking if it exists first
 * @param docRef - Document reference to update
 * @param updates - Updates to apply to the document
 * @returns Promise<boolean> - Returns true if update was successful, false otherwise
 */
export async function safeUpdateDoc(docRef: DocumentReference, updates: any): Promise<boolean> {
  try {
    // Check if document exists first
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      console.warn(`Document ${docRef.path} does not exist, cannot update`);
      return false;
    }
    
    // Document exists, safe to update
    await updateDoc(docRef, updates);
    return true;
  } catch (error) {
    console.error(`Error updating document ${docRef.path}:`, error);
    return false;
  }
}

/**
 * Safely updates an emergency alert document
 * @param alertId - ID of the alert to update
 * @param updates - Updates to apply
 * @returns Promise<boolean> - Returns true if update was successful
 */
export async function safeUpdateAlert(alertId: string, updates: any): Promise<boolean> {
  const alertRef = doc(db, 'emergencyAlerts', alertId);
  return await safeUpdateDoc(alertRef, updates);
}

/**
 * Creates an emergency alert with a properly formatted ID
 * @param alertData - Alert data to save
 * @returns Promise<string> - Returns the created document ID
 */
export async function createEmergencyAlert(alertData: any): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'emergencyAlerts'), alertData);
    console.log('Emergency alert created with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating emergency alert:', error);
    throw error;
  }
}

/**
 * Checks if an emergency alert document exists
 * @param alertId - ID of the alert to check
 * @returns Promise<boolean> - Returns true if document exists
 */
export async function alertExists(alertId: string): Promise<boolean> {
  try {
    const alertRef = doc(db, 'emergencyAlerts', alertId);
    const docSnap = await getDoc(alertRef);
    return docSnap.exists();
  } catch (error) {
    console.error(`Error checking if alert ${alertId} exists:`, error);
    return false;
  }
}
