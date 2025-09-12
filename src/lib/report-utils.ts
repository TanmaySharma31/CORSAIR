import { db, storage } from './firebase';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { v4 as uuidv4 } from 'uuid';

interface CreateReportData {
  userId: string;
  eventType: string;
  description: string;
  location: { lat: number; lng: number };
  photo: File;
}

export async function createReportClientSide(data: CreateReportData) {
  try {
    const { userId, eventType, description, location, photo } = data;

    // 1. Upload photo to Firebase Storage
    const fileName = `reports/${uuidv4()}_${photo.name}`;
    const storageRef = ref(storage, fileName);
    
    console.log('Uploading photo...');
    const uploadResult = await uploadBytes(storageRef, photo);
    const photoUrl = await getDownloadURL(uploadResult.ref);
    console.log('Photo uploaded successfully:', photoUrl);

    // 2. Create report document in Firestore
    const reportData = {
      userId,
      eventType,
      description,
      location,
      photoUrl,
      fileName,
      createdAt: Timestamp.now(),
      status: 'new',
      severity: 'medium',
      updatedAt: Timestamp.now()
    };

    console.log('Creating report document...');
    const docRef = await addDoc(collection(db, 'reports'), reportData);
    console.log('Report created successfully with ID:', docRef.id);

    return {
      success: true,
      reportId: docRef.id,
      photoUrl
    };

  } catch (error) {
    console.error('Error creating report:', error);
    
    // Handle specific Firebase errors
    if (error instanceof Error) {
      if (error.message.includes('Permission denied')) {
        return {
          success: false,
          error: 'Permission denied. Please make sure you are logged in.'
        };
      }
      if (error.message.includes('network')) {
        return {
          success: false,
          error: 'Network error. Please check your internet connection.'
        };
      }
      return {
        success: false,
        error: error.message
      };
    }
    
    return {
      success: false,
      error: 'An unexpected error occurred while creating the report.'
    };
  }
}
