import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Conversões DPI para carteirinha 85.6x54mm @300DPI
export const DPI_CONSTANTS = {
  DPI: 300,
  MM_TO_INCH: 25.4,
  CARD_WIDTH_MM: 85.6,
  CARD_HEIGHT_MM: 54,
  BLEED_MM: 2,
};

export function mmToPx(mm: number, dpi: number = DPI_CONSTANTS.DPI): number {
  return Math.round((mm * dpi) / DPI_CONSTANTS.MM_TO_INCH);
}

export function pxToMm(px: number, dpi: number = DPI_CONSTANTS.DPI): number {
  return (px * DPI_CONSTANTS.MM_TO_INCH) / dpi;
}

// Dimensões da carteirinha em pixels
export const CARD_DIMENSIONS = {
  width: mmToPx(DPI_CONSTANTS.CARD_WIDTH_MM), // 1011px
  height: mmToPx(DPI_CONSTANTS.CARD_HEIGHT_MM), // 638px
  widthWithBleed: mmToPx(DPI_CONSTANTS.CARD_WIDTH_MM + DPI_CONSTANTS.BLEED_MM * 2), // 1035px
  heightWithBleed: mmToPx(DPI_CONSTANTS.CARD_HEIGHT_MM + DPI_CONSTANTS.BLEED_MM * 2), // 685px
  bleed: mmToPx(DPI_CONSTANTS.BLEED_MM), // 24px
};

// Máscaras de input
export const INPUT_MASKS = {
  phone: '+55 (99) 99999-9999',
  date: '99/99/9999',
};

// Funções de formatação
export function formatPhone(value: string): string {
  const numbers = value.replace(/\D/g, '');
  
  if (numbers.length <= 2) {
    return `+55 (${numbers}`;
  } else if (numbers.length <= 7) {
    return `+55 (${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
  } else {
    return `+55 (${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
  }
}

export function formatDate(value: string): string {
  const numbers = value.replace(/\D/g, '');
  
  if (numbers.length <= 2) {
    return numbers;
  } else if (numbers.length <= 4) {
    return `${numbers.slice(0, 2)}/${numbers.slice(2)}`;
  } else {
    return `${numbers.slice(0, 2)}/${numbers.slice(2, 4)}/${numbers.slice(4, 8)}`;
  }
}

// Validação de data
export function isValidDate(dateString: string): boolean {
  const [day, month, year] = dateString.split('/').map(Number);
  const date = new Date(year, month - 1, day);
  
  return date.getDate() === day && 
         date.getMonth() === month - 1 && 
         date.getFullYear() === year;
}

// Calcular idade
export function calculateAge(dateString: string): number {
  const [day, month, year] = dateString.split('/').map(Number);
  const birthDate = new Date(year, month - 1, day);
  const today = new Date();
  
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
}

// Gerar hash para arquivo
export function generateFileHash(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const hash = btoa(file.name + file.size + file.lastModified).slice(0, 16);
      resolve(hash);
    };
    reader.readAsArrayBuffer(file);
  });
}

// Slugify para nomes de arquivos
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove acentos
    .replace(/[^a-z0-9\s-]/g, '') // Remove caracteres especiais
    .trim()
    .replace(/\s+/g, '-') // Substitui espaços por hífens
    .replace(/-+/g, '-'); // Remove hífens duplicados
}

// Formatação de data para arquivos
export function formatDateForFile(date: Date = new Date()): string {
  return date.toISOString().split('T')[0]; // AAAA-MM-DD
}

// Compressão de imagem (opcional, mas implementada)
export function compressImage(file: File, quality: number = 0.8): Promise<Blob> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      
      canvas.toBlob((blob) => {
        resolve(blob || file);
      }, 'image/jpeg', quality);
    };
    
    img.src = URL.createObjectURL(file);
  });
}