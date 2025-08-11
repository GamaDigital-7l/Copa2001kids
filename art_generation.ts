import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { DPI_CONSTANTS, CARD_DIMENSIONS } from '@/lib/utils';

export interface ArtGenerationOptions {
  element: HTMLElement;
  filename?: string;
  withBleed?: boolean;
  quality?: number;
}

// Configurações para alta qualidade
const HIGH_QUALITY_OPTIONS = {
  scale: 4, // 4x scale para garantir 300 DPI
  useCORS: true,
  allowTaint: true,
  backgroundColor: '#ffffff',
  logging: false,
  width: CARD_DIMENSIONS.widthWithBleed,
  height: CARD_DIMENSIONS.heightWithBleed,
};

/**
 * Gera PNG da carteirinha em alta resolução (300 DPI)
 */
export async function generateCardPNG(
  options: ArtGenerationOptions
): Promise<Blob> {
  const { element, withBleed = true } = options;
  
  try {
    // Garantir que o elemento está visível
    const originalDisplay = element.style.display;
    element.style.display = 'block';
    
    // Aguardar renderização
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const canvas = await html2canvas(element, {
      ...HIGH_QUALITY_OPTIONS,
      width: withBleed ? CARD_DIMENSIONS.widthWithBleed : CARD_DIMENSIONS.width,
      height: withBleed ? CARD_DIMENSIONS.heightWithBleed : CARD_DIMENSIONS.height,
    });
    
    // Restaurar display original
    element.style.display = originalDisplay;
    
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob!);
      }, 'image/png', 1.0); // Qualidade máxima
    });
  } catch (error) {
    console.error('Erro ao gerar PNG:', error);
    throw new Error('Falha na geração do PNG da carteirinha');
  }
}

/**
 * Gera PDF da carteirinha em alta resolução (300 DPI)
 */
export async function generateCardPDF(
  options: ArtGenerationOptions
): Promise<Blob> {
  const { element, withBleed = true } = options;
  
  try {
    // Primeiro gerar o PNG em alta resolução
    const pngBlob = await generateCardPNG(options);
    
    // Converter para base64
    const pngDataUrl = await blobToDataURL(pngBlob);
    
    // Dimensões em mm para o PDF
    const widthMM = withBleed 
      ? DPI_CONSTANTS.CARD_WIDTH_MM + (DPI_CONSTANTS.BLEED_MM * 2)
      : DPI_CONSTANTS.CARD_WIDTH_MM;
    const heightMM = withBleed 
      ? DPI_CONSTANTS.CARD_HEIGHT_MM + (DPI_CONSTANTS.BLEED_MM * 2)
      : DPI_CONSTANTS.CARD_HEIGHT_MM;
    
    // Criar PDF
    const pdf = new jsPDF({
      orientation: widthMM > heightMM ? 'landscape' : 'portrait',
      unit: 'mm',
      format: [widthMM, heightMM],
      compress: false // Manter qualidade máxima
    });
    
    // Adicionar imagem ao PDF
    pdf.addImage(pngDataUrl, 'PNG', 0, 0, widthMM, heightMM, '', 'FAST');
    
    // Retornar como blob
    const pdfBlob = pdf.output('blob');
    return pdfBlob;
  } catch (error) {
    console.error('Erro ao gerar PDF:', error);
    throw new Error('Falha na geração do PDF da carteirinha');
  }
}

/**
 * Gera ambos os formatos (PNG e PDF)
 */
export async function generateCardArt(
  options: ArtGenerationOptions
): Promise<{ png: Blob; pdf: Blob }> {
  const [png, pdf] = await Promise.all([
    generateCardPNG(options),
    generateCardPDF(options)
  ]);
  
  return { png, pdf };
}

/**
 * Gera PDF de lote A4 com múltiplas carteirinhas
 */
export async function generateBatchPDF(
  cardElements: HTMLElement[],
  options?: {
    cardsPerPage?: number;
    withBleed?: boolean;
    margin?: number;
  }
): Promise<Blob> {
  const {
    cardsPerPage = 8, // 4x2 em A4
    withBleed = true,
    margin = 10
  } = options || {};
  
  try {
    // Dimensões A4 em mm
    const A4_WIDTH = 210;
    const A4_HEIGHT = 297;
    
    // Dimensões da carteirinha
    const cardWidth = withBleed 
      ? DPI_CONSTANTS.CARD_WIDTH_MM + (DPI_CONSTANTS.BLEED_MM * 2)
      : DPI_CONSTANTS.CARD_WIDTH_MM;
    const cardHeight = withBleed 
      ? DPI_CONSTANTS.CARD_HEIGHT_MM + (DPI_CONSTANTS.BLEED_MM * 2)
      : DPI_CONSTANTS.CARD_HEIGHT_MM;
    
    // Layout: 4 colunas x 2 linhas
    const cols = 4;
    const rows = 2;
    
    const availableWidth = A4_WIDTH - (margin * 2);
    const availableHeight = A4_HEIGHT - (margin * 2);
    
    const cardSpacingX = availableWidth / cols;
    const cardSpacingY = availableHeight / rows;
    
    // Criar PDF A4
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });
    
    let currentPage = 0;
    let cardCount = 0;
    
    for (let i = 0; i < cardElements.length; i++) {
      const element = cardElements[i];
      
      // Nova página se necessário
      if (cardCount % cardsPerPage === 0 && cardCount > 0) {
        pdf.addPage();
        currentPage++;
      }
      
      const positionInPage = cardCount % cardsPerPage;
      const col = positionInPage % cols;
      const row = Math.floor(positionInPage / cols);
      
      // Calcular posição
      const x = margin + (col * cardSpacingX) + (cardSpacingX - cardWidth) / 2;
      const y = margin + (row * cardSpacingY) + (cardSpacingY - cardHeight) / 2;
      
      // Gerar PNG da carteirinha
      const pngBlob = await generateCardPNG({ element, withBleed });
      const pngDataUrl = await blobToDataURL(pngBlob);
      
      // Adicionar ao PDF
      pdf.addImage(pngDataUrl, 'PNG', x, y, cardWidth, cardHeight, '', 'FAST');
      
      // Adicionar marcas de corte se com bleed
      if (withBleed) {
        addCutMarks(pdf, x, y, cardWidth, cardHeight);
      }
      
      cardCount++;
    }
    
    // Adicionar informações no rodapé
    pdf.setFontSize(8);
    pdf.setTextColor(128);
    const pageCount = pdf.getNumberOfPages();
    
    for (let p = 1; p <= pageCount; p++) {
      pdf.setPage(p);
      const date = new Date().toLocaleDateString('pt-BR');
      pdf.text(`Lote gerado em ${date} - Página ${p}/${pageCount}`, margin, A4_HEIGHT - 5);
    }
    
    return pdf.output('blob');
  } catch (error) {
    console.error('Erro ao gerar lote PDF:', error);
    throw new Error('Falha na geração do lote PDF');
  }
}

/**
 * Adiciona marcas de corte ao redor da carteirinha
 */
function addCutMarks(
  pdf: jsPDF,
  x: number,
  y: number,
  width: number,
  height: number
): void {
  const markLength = 3;
  const bleedOffset = DPI_CONSTANTS.BLEED_MM;
  
  pdf.setDrawColor(0);
  pdf.setLineWidth(0.1);
  
  // Marcas nos cantos (ajustadas para o bleed)
  const innerX = x + bleedOffset;
  const innerY = y + bleedOffset;
  const innerWidth = width - (bleedOffset * 2);
  const innerHeight = height - (bleedOffset * 2);
  
  // Canto superior esquerdo
  pdf.line(innerX - markLength, innerY, innerX, innerY);
  pdf.line(innerX, innerY - markLength, innerX, innerY);
  
  // Canto superior direito
  pdf.line(innerX + innerWidth, innerY - markLength, innerX + innerWidth, innerY);
  pdf.line(innerX + innerWidth, innerY, innerX + innerWidth + markLength, innerY);
  
  // Canto inferior esquerdo
  pdf.line(innerX - markLength, innerY + innerHeight, innerX, innerY + innerHeight);
  pdf.line(innerX, innerY + innerHeight, innerX, innerY + innerHeight + markLength);
  
  // Canto inferior direito
  pdf.line(innerX + innerWidth, innerY + innerHeight, innerX + innerWidth + markLength, innerY + innerHeight);
  pdf.line(innerX + innerWidth, innerY + innerHeight, innerX + innerWidth, innerY + innerHeight + markLength);
  
  // Marcas no meio das bordas
  const midX = innerX + innerWidth / 2;
  const midY = innerY + innerHeight / 2;
  
  // Topo
  pdf.line(midX, innerY - markLength, midX, innerY);
  // Baixo
  pdf.line(midX, innerY + innerHeight, midX, innerY + innerHeight + markLength);
  // Esquerda
  pdf.line(innerX - markLength, midY, innerX, midY);
  // Direita
  pdf.line(innerX + innerWidth, midY, innerX + innerWidth + markLength, midY);
}

/**
 * Converte Blob para Data URL
 */
function blobToDataURL(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Redimensiona elemento para renderização em alta qualidade
 */
export function prepareElementForExport(
  element: HTMLElement,
  targetWidth: number,
  targetHeight: number
): () => void {
  const originalStyle = {
    width: element.style.width,
    height: element.style.height,
    transform: element.style.transform,
    transformOrigin: element.style.transformOrigin,
  };
  
  // Aplicar dimensões exatas para export
  element.style.width = `${targetWidth}px`;
  element.style.height = `${targetHeight}px`;
  element.style.transform = 'none';
  element.style.transformOrigin = 'top left';
  
  // Retornar função de cleanup
  return () => {
    element.style.width = originalStyle.width;
    element.style.height = originalStyle.height;
    element.style.transform = originalStyle.transform;
    element.style.transformOrigin = originalStyle.transformOrigin;
  };
}

/**
 * Valida se a arte gerada está dentro das especificações
 */
export async function validateArtQuality(
  blob: Blob,
  expectedWidth: number,
  expectedHeight: number
): Promise<{ valid: boolean; message: string }> {
  try {
    const img = new Image();
    const url = URL.createObjectURL(blob);
    
    return new Promise((resolve) => {
      img.onload = () => {
        URL.revokeObjectURL(url);
        
        const tolerancePercent = 0.05; // 5% de tolerância
        const widthDiff = Math.abs(img.width - expectedWidth) / expectedWidth;
        const heightDiff = Math.abs(img.height - expectedHeight) / expectedHeight;
        
        if (widthDiff <= tolerancePercent && heightDiff <= tolerancePercent) {
          resolve({ valid: true, message: 'Arte dentro das especificações' });
        } else {
          resolve({
            valid: false,
            message: `Dimensões incorretas: ${img.width}x${img.height}px (esperado: ${expectedWidth}x${expectedHeight}px)`
          });
        }
      };
      
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve({ valid: false, message: 'Erro ao carregar imagem gerada' });
      };
      
      img.src = url;
    });
  } catch (error) {
    return { valid: false, message: 'Erro na validação da arte' };
  }
}