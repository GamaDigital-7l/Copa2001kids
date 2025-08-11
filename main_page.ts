'use client';

import React, { useState, useEffect, useRef } from 'react';
import { AthleteForm } from '@/components/forms/AthleteForm';
import { CardPreview } from '@/components/forms/CardPreview';
import { AthleteFormData, BrandingDocument } from '@/lib/validation/schemas';
import { getBrandingConfig, saveAthleteData, uploadAthleteCard } from '@/lib/firebase/storage';
import { generateCardArt, prepareElementForExport, validateArtQuality } from '@/lib/utils/artGeneration';
import { generateFileHash, CARD_DIMENSIONS } from '@/lib/utils';

export default function HomePage() {
  const [branding, setBranding] = useState<BrandingDocument | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const hiddenCardRef = useRef<HTMLDivElement>(null);

  // Carregar configuração de branding
  useEffect(() => {
    async function loadBranding() {
      try {
        const brandingConfig = await getBrandingConfig();
        setBranding(brandingConfig);
      } catch (error) {
        console.error('Erro ao carregar branding:', error);
      }
    }
    
    loadBranding();
  }, []);

  const handleSubmit = async (data: AthleteFormData): Promise<{ success: boolean; message: string; athleteId?: string }> => {
    setIsSubmitting(true);
    
    try {
      // 1. Gerar hash da foto
      const fotoHash = await generateFileHash(data.foto);
      
      // 2. Salvar dados iniciais no Firestore
      const athleteId = await saveAthleteData({
        nomeAtleta: data.nomeAtleta,
        dataNascimento: data.dataNascimento,
        categoria: data.categoria,
        responsavelNome: data.responsavelNome,
        responsavelTelefone: data.responsavelTelefone,
        escolinha: data.escolinha,
        fotoHash,
      });

      // 3. Preparar elemento para export
      if (!hiddenCardRef.current) {
        throw new Error('Elemento de carteirinha não encontrado');
      }

      // Criar URL da foto para renderização
      const photoUrl = URL.createObjectURL(data.foto);
      
      // 4. Renderizar carteirinha final (com dados completos)
      const cardElement = hiddenCardRef.current;
      const cleanup = prepareElementForExport(
        cardElement, 
        CARD_DIMENSIONS.widthWithBleed,
        CARD_DIMENSIONS.heightWithBleed
      );

      // 5. Gerar arte em ambos os formatos
      const { png, pdf } = await generateCardArt({
        element: cardElement,
        withBleed: true,
        filename: `carteirinha_${athleteId}`
      });

      // Limpar preparação
      cleanup();
      URL.revokeObjectURL(photoUrl);

      // 6. Validar qualidade
      const validation = await validateArtQuality(
        png, 
        CARD_DIMENSIONS.widthWithBleed,
        CARD_DIMENSIONS.heightWithBleed
      );

      if (!validation.valid) {
        console.warn('Aviso de qualidade:', validation.message);
      }

      // 7. Fazer upload da arte
      const athleteDoc = {
        nomeAtleta: data.nomeAtleta,
        dataNascimento: data.dataNascimento,
        categoria: data.categoria,
        responsavelNome: data.responsavelNome,
        responsavelTelefone: data.responsavelTelefone,
        escolinha: data.escolinha,
        fotoHash,
        artePath: {},
        status: 'recebido' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
        ano: new Date().getFullYear()
      };

      await uploadAthleteCard(athleteId, pdf, png, athleteDoc);

      return {
        success: true,
        message: 'Inscrição realizada com sucesso! Sua carteirinha foi gerada e salva.',
        athleteId
      };

    } catch (error) {
      console.error('Erro ao processar inscrição:', error);
      
      let errorMessage = 'Erro interno do servidor. Tente novamente.';
      
      if (error instanceof Error) {
        if (error.message.includes('Firebase')) {
          errorMessage = 'Erro de conexão. Verifique sua internet e tente novamente.';
        } else if (error.message.includes('geração')) {
          errorMessage = 'Erro na geração da carteirinha. Tente novamente.';
        }
      }
      
      return {
        success: false,
        message: errorMessage
      };
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Formulário principal */}
      <AthleteForm
        onSubmit={handleSubmit}
        branding={branding}
        isSubmitting={isSubmitting}
      />
      
      {/* Carteirinha oculta para geração de arte */}
      <div className="fixed -top-full -left-full opacity-0 pointer-events-none">
        <CardPreview
          ref={hiddenCardRef}
          data={{}} // Será preenchido dinamicamente durante o export
          branding={branding}
          scale={1}
          withBleed={true}
        />
      </div>
    </div>
  );
}