'use client';

import React, { forwardRef } from 'react';
import { CARD_DIMENSIONS, cn } from '@/lib/utils';
import { AthleteFormData, BrandingDocument } from '@/lib/validation/schemas';

interface CardPreviewProps {
  data: Partial<AthleteFormData>;
  branding?: BrandingDocument | null;
  className?: string;
  scale?: number;
  withBleed?: boolean;
  photoUrl?: string;
}

export const CardPreview = forwardRef<HTMLDivElement, CardPreviewProps>(
  ({ data, branding, className, scale = 0.3, withBleed = true, photoUrl }, ref) => {
    const cardWidth = withBleed ? CARD_DIMENSIONS.widthWithBleed : CARD_DIMENSIONS.width;
    const cardHeight = withBleed ? CARD_DIMENSIONS.heightWithBleed : CARD_DIMENSIONS.height;
    const bleed = CARD_DIMENSIONS.bleed;
    
    const primaryColor = branding?.primaryColor || '#1e40af';
    const secondaryColor = branding?.secondaryColor || '#3b82f6';
    
    return (
      <div 
        className={cn("relative mx-auto", className)}
        style={{
          width: cardWidth * scale,
          height: cardHeight * scale,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        <div
          ref={ref}
          className="relative bg-white shadow-lg overflow-hidden"
          style={{
            width: cardWidth,
            height: cardHeight,
            fontSize: '14px', // Base font size for 300 DPI
            transform: `scale(${1 / scale})`,
            transformOrigin: 'top left',
          }}
        >
          {/* Bleed area */}
          {withBleed && (
            <div
              className="absolute inset-0 border border-red-300 border-dashed pointer-events-none opacity-30"
              style={{
                margin: `${bleed}px`,
              }}
            />
          )}
          
          {/* Main card content */}
          <div
            className="relative h-full flex flex-col"
            style={{
              margin: withBleed ? `${bleed}px` : '0',
              width: withBleed ? CARD_DIMENSIONS.width : '100%',
              height: withBleed ? CARD_DIMENSIONS.height : '100%',
              background: `linear-gradient(135deg, ${primaryColor}20 0%, ${secondaryColor}10 100%)`,
            }}
          >
            {/* Header com logo */}
            <div className="flex justify-center py-3 px-4" style={{ minHeight: '60px' }}>
              {branding?.headerLogoPath ? (
                <img
                  src={branding.headerLogoPath}
                  alt="Logo Header"
                  className="max-h-12 max-w-full object-contain"
                  style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.1))' }}
                />
              ) : (
                <div 
                  className="h-12 w-32 rounded flex items-center justify-center text-white font-bold text-xs"
                  style={{ backgroundColor: primaryColor }}
                >
                  LOGO HEADER
                </div>
              )}
            </div>

            {/* Main content area */}
            <div className="flex-1 flex px-4 pb-4">
              {/* Foto do atleta */}
              <div className="w-24 h-28 mr-4 flex-shrink-0">
                {(data.foto || photoUrl) ? (
                  <img
                    src={photoUrl || (data.foto ? URL.createObjectURL(data.foto) : '')}
                    alt="Foto do atleta"
                    className="w-full h-full object-cover rounded border-2"
                    style={{ borderColor: primaryColor }}
                  />
                ) : (
                  <div 
                    className="w-full h-full rounded border-2 border-dashed flex items-center justify-center text-xs text-gray-400"
                    style={{ borderColor: primaryColor + '40' }}
                  >
                    FOTO
                  </div>
                )}
              </div>

              {/* Dados do atleta */}
              <div className="flex-1 space-y-1.5 text-xs">
                <div>
                  <span className="font-semibold" style={{ color: primaryColor }}>
                    Nome:
                  </span>
                  <div className="font-medium text-gray-900 leading-tight">
                    {data.nomeAtleta || 'Nome do Atleta'}
                  </div>
                </div>

                <div>
                  <span className="font-semibold" style={{ color: primaryColor }}>
                    Nascimento:
                  </span>
                  <div className="text-gray-700">
                    {data.dataNascimento || 'DD/MM/AAAA'}
                  </div>
                </div>

                <div>
                  <span className="font-semibold" style={{ color: primaryColor }}>
                    Categoria:
                  </span>
                  <div 
                    className="inline-block px-2 py-0.5 rounded text-white text-xs font-medium"
                    style={{ backgroundColor: secondaryColor }}
                  >
                    {data.categoria || 'Sub-X'}
                  </div>
                </div>

                <div>
                  <span className="font-semibold" style={{ color: primaryColor }}>
                    Responsável:
                  </span>
                  <div className="text-gray-700 leading-tight">
                    {data.responsavelNome || 'Nome do Responsável'}
                  </div>
                </div>

                <div>
                  <span className="font-semibold" style={{ color: primaryColor }}>
                    Telefone:
                  </span>
                  <div className="text-gray-700">
                    {data.responsavelTelefone || '+55 (XX) XXXXX-XXXX'}
                  </div>
                </div>

                <div>
                  <span className="font-semibold" style={{ color: primaryColor }}>
                    Escolinha:
                  </span>
                  <div className="text-gray-700 leading-tight">
                    {data.escolinha || 'Nome da Escolinha'}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer com logos */}
            <div className="relative px-4 pb-2">
              {/* Patrocinadores */}
              {branding?.sponsors && branding.sponsors.length > 0 && (
                <div className="flex justify-center gap-2 mb-2">
                  {branding.sponsors.slice(0, 4).map((sponsor, index) => (
                    <img
                      key={index}
                      src={sponsor.path}
                      alt={sponsor.name}
                      className="h-4 max-w-12 object-contain opacity-80"
                    />
                  ))}
                </div>
              )}

              {/* Logo do canto inferior direito */}
              <div className="absolute bottom-2 right-4">
                {branding?.cardLogoPath ? (
                  <img
                    src={branding.cardLogoPath}
                    alt="Logo Card"
                    className="h-6 max-w-16 object-contain opacity-90"
                  />
                ) : (
                  <div 
                    className="h-6 w-12 rounded text-white text-xs flex items-center justify-center font-bold"
                    style={{ backgroundColor: secondaryColor }}
                  >
                    LOGO
                  </div>
                )}
              </div>

              {/* Borda decorativa inferior */}
              <div 
                className="absolute bottom-0 left-0 right-0 h-1"
                style={{ 
                  background: `linear-gradient(90deg, ${primaryColor} 0%, ${secondaryColor} 100%)`
                }}
              />
            </div>
          </div>

          {/* Marcas de corte (apenas para visualização com bleed) */}
          {withBleed && (
            <>
              {/* Cantos */}
              <div className="absolute top-0 left-0 w-2 h-2 border-l-2 border-t-2 border-black" />
              <div className="absolute top-0 right-0 w-2 h-2 border-r-2 border-t-2 border-black" />
              <div className="absolute bottom-0 left-0 w-2 h-2 border-l-2 border-b-2 border-black" />
              <div className="absolute bottom-0 right-0 w-2 h-2 border-r-2 border-b-2 border-black" />
              
              {/* Meio das bordas */}
              <div className="absolute top-0 left-1/2 w-0 h-2 border-l-2 border-black transform -translate-x-1/2" />
              <div className="absolute bottom-0 left-1/2 w-0 h-2 border-l-2 border-black transform -translate-x-1/2" />
              <div className="absolute left-0 top-1/2 w-2 h-0 border-t-2 border-black transform -translate-y-1/2" />
              <div className="absolute right-0 top-1/2 w-2 h-0 border-t-2 border-black transform -translate-y-1/2" />
            </>
          )}
        </div>
      </div>
    );
  }
);

CardPreview.displayName = 'CardPreview';