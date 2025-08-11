import { 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject,
  uploadBytesResumable,
  getBlob 
} from 'firebase/storage';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  getDoc, 
  getDocs,
  query,
  where,
  orderBy,
  limit,
  setDoc
} from 'firebase/firestore';

import { storage, db } from './config';
import { AthleteDocument, BatchDocument, BrandingDocument } from '@/lib/validation/schemas';
import { generateFileHash, slugify, formatDateForFile } from '@/lib/utils';

// ===== ATHLETES =====

export async function saveAthleteData(
  data: Omit<AthleteDocument, 'artePath' | 'status' | 'createdAt' | 'updatedAt' | 'ano'>
): Promise<string> {
  const now = new Date();
  const athleteData: AthleteDocument = {
    ...data,
    artePath: {},
    status: 'recebido',
    createdAt: now,
    updatedAt: now,
    ano: now.getFullYear(),
  };

  const docRef = await addDoc(collection(db, 'athletes'), athleteData);
  return docRef.id;
}

export async function uploadAthleteCard(
  athleteId: string,
  pdfBlob: Blob,
  pngBlob: Blob,
  athleteData: AthleteDocument
): Promise<{ pdfPath: string; pngPath: string }> {
  const year = new Date().getFullYear();
  const categoria = athleteData.categoria;
  const nomeSlug = slugify(athleteData.nomeAtleta);
  
  // Caminhos dos arquivos
  const pdfPath = `cards/${year}/${categoria}/${athleteId}_${nomeSlug}.pdf`;
  const pngPath = `cards/${year}/${categoria}/${athleteId}_${nomeSlug}.png`;
  
  // Upload PDF
  const pdfRef = ref(storage, pdfPath);
  await uploadBytes(pdfRef, pdfBlob);
  
  // Upload PNG
  const pngRef = ref(storage, pngPath);
  await uploadBytes(pngRef, pngBlob);
  
  // Atualizar documento do atleta
  await updateDoc(doc(db, 'athletes', athleteId), {
    artePath: {
      pdf: pdfPath,
      png: pngPath
    },
    status: 'gerado',
    updatedAt: new Date()
  });
  
  return { pdfPath, pngPath };
}

export async function getSignedURL(path: string, expirationMinutes: number = 60): Promise<string> {
  const storageRef = ref(storage, path);
  return await getDownloadURL(storageRef);
}

// ===== BRANDING =====

export async function saveBrandingConfig(branding: BrandingDocument): Promise<void> {
  await setDoc(doc(db, 'branding', 'config'), branding);
}

export async function getBrandingConfig(): Promise<BrandingDocument | null> {
  try {
    const docSnap = await getDoc(doc(db, 'branding', 'config'));
    return docSnap.exists() ? docSnap.data() as BrandingDocument : null;
  } catch (error) {
    console.error('Erro ao buscar configuração de branding:', error);
    return null;
  }
}

export async function uploadBrandingFile(
  file: File,
  type: 'header_logo' | 'card_logo' | 'sponsor',
  name?: string
): Promise<string> {
  const extension = file.name.split('.').pop();
  
  let path: string;
  if (type === 'sponsor' && name) {
    path = `branding/patrocinadores/${slugify(name)}.${extension}`;
  } else {
    path = `branding/${type}.${extension}`;
  }
  
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  
  return await getDownloadURL(storageRef);
}

// ===== BATCHES =====

export async function saveBatchData(
  athleteIds: string[],
  pdfBlob: Blob,
  createdBy: string
): Promise<string> {
  const now = new Date();
  const dateStr = formatDateForFile(now);
  
  // Verificar se já existe lote hoje
  const existingBatches = await getDocs(
    query(
      collection(db, 'batches'),
      where('data', '>=', new Date(now.getFullYear(), now.getMonth(), now.getDate())),
      where('data', '<', new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)),
      orderBy('data', 'desc'),
      limit(1)
    )
  );
  
  const sequence = existingBatches.size + 1;
  const filename = `lote_${dateStr}_${sequence.toString().padStart(3, '0')}.pdf`;
  const pdfPath = `batches/${filename}`;
  
  // Upload PDF
  const pdfRef = ref(storage, pdfPath);
  await uploadBytes(pdfRef, pdfBlob);
  
  // Salvar dados do lote
  const batchData: BatchDocument = {
    data: now,
    quantidade: athleteIds.length,
    pdfPath,
    status: 'gerado',
    createdBy,
    athleteIds
  };
  
  const docRef = await addDoc(collection(db, 'batches'), batchData);
  const batchId = docRef.id;
  
  // Atualizar status dos atletas
  const updatePromises = athleteIds.map(athleteId =>
    updateDoc(doc(db, 'athletes', athleteId), {
      status: 'em_lote',
      loteId: batchId,
      updatedAt: now
    })
  );
  
  await Promise.all(updatePromises);
  
  return batchId;
}

// ===== QUERIES ADMIN =====

export async function getAthletes(
  filters?: {
    categoria?: string;
    status?: string;
    search?: string;
    ano?: number;
    limit?: number;
  }
): Promise<Array<AthleteDocument & { id: string }>> {
  let q = collection(db, 'athletes');
  const constraints: any[] = [];
  
  if (filters?.ano) {
    constraints.push(where('ano', '==', filters.ano));
  }
  
  if (filters?.categoria && filters.categoria !== 'all') {
    constraints.push(where('categoria', '==', filters.categoria));
  }
  
  if (filters?.status && filters.status !== 'all') {
    constraints.push(where('status', '==', filters.status));
  }
  
  constraints.push(orderBy('createdAt', 'desc'));
  
  if (filters?.limit) {
    constraints.push(limit(filters.limit));
  }
  
  const queryWithConstraints = query(q, ...constraints);
  const snapshot = await getDocs(queryWithConstraints);
  
  let results = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as Array<AthleteDocument & { id: string }>;
  
  // Filtro por busca (client-side para simplicidade)
  if (filters?.search) {
    const searchTerm = filters.search.toLowerCase();
    results = results.filter(athlete =>
      athlete.nomeAtleta.toLowerCase().includes(searchTerm) ||
      athlete.responsavelNome.toLowerCase().includes(searchTerm) ||
      athlete.escolinha.toLowerCase().includes(searchTerm)
    );
  }
  
  return results;
}

export async function getBatches(): Promise<Array<BatchDocument & { id: string }>> {
  const q = query(
    collection(db, 'batches'),
    orderBy('data', 'desc')
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as Array<BatchDocument & { id: string }>;
}

export async function getAthletesCount(filters?: {
  categoria?: string;
  status?: string;
  ano?: number;
}): Promise<number> {
  let q = collection(db, 'athletes');
  const constraints: any[] = [];
  
  if (filters?.ano) {
    constraints.push(where('ano', '==', filters.ano));
  }
  
  if (filters?.categoria && filters.categoria !== 'all') {
    constraints.push(where('categoria', '==', filters.categoria));
  }
  
  if (filters?.status && filters.status !== 'all') {
    constraints.push(where('status', '==', filters.status));
  }
  
  const queryWithConstraints = query(q, ...constraints);
  const snapshot = await getDocs(queryWithConstraints);
  
  return snapshot.size;
}

// ===== UTILITÁRIOS =====

export async function downloadFile(path: string): Promise<Blob> {
  const storageRef = ref(storage, path);
  return await getBlob(storageRef);
}

export async function deleteFile(path: string): Promise<void> {
  const storageRef = ref(storage, path);
  await deleteObject(storageRef);
}