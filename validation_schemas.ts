import { z } from 'zod';

// Validação de telefone brasileiro
const phoneRegex = /^\+55 \(\d{2}\) \d{5}-\d{4}$/;

// Validação de data (DD/MM/AAAA)
const dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;

export const athleteSchema = z.object({
  nomeAtleta: z.string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(100, 'Nome deve ter no máximo 100 caracteres')
    .regex(/^[a-zA-ZÀ-ÿ\s]+$/, 'Nome deve conter apenas letras e espaços'),
  
  dataNascimento: z.string()
    .regex(dateRegex, 'Data deve estar no formato DD/MM/AAAA')
    .refine((date) => {
      const [day, month, year] = date.split('/').map(Number);
      const birthDate = new Date(year, month - 1, day);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      return age >= 5 && age <= 12;
    }, 'Atleta deve ter entre 5 e 12 anos'),
  
  categoria: z.enum(['Sub-8', 'Sub-9', 'Sub-10'], {
    errorMap: () => ({ message: 'Selecione uma categoria válida' })
  }),
  
  responsavelNome: z.string()
    .min(2, 'Nome do responsável deve ter pelo menos 2 caracteres')
    .max(100, 'Nome do responsável deve ter no máximo 100 caracteres')
    .regex(/^[a-zA-ZÀ-ÿ\s]+$/, 'Nome deve conter apenas letras e espaços'),
  
  responsavelTelefone: z.string()
    .regex(phoneRegex, 'Telefone deve estar no formato +55 (##) #####-####'),
  
  escolinha: z.string()
    .min(2, 'Nome da escolinha deve ter pelo menos 2 caracteres')
    .max(100, 'Nome da escolinha deve ter no máximo 100 caracteres'),
  
  foto: z.any()
    .refine((file) => file && file instanceof File, 'Foto é obrigatória')
    .refine((file) => file && file.size <= 5 * 1024 * 1024, 'Foto deve ter no máximo 5MB')
    .refine(
      (file) => file && ['image/jpeg', 'image/jpg', 'image/png'].includes(file.type),
      'Foto deve ser JPG ou PNG'
    )
});

export const brandingSchema = z.object({
  headerLogo: z.any().optional(),
  cardLogo: z.any().optional(),
  sponsors: z.array(z.object({
    name: z.string().min(1, 'Nome do patrocinador é obrigatório'),
    file: z.any().refine((file) => file instanceof File, 'Arquivo é obrigatório')
  })).optional(),
  primaryColor: z.string()
    .regex(/^#[0-9A-F]{6}$/i, 'Cor primária deve ser um hex válido'),
  secondaryColor: z.string()
    .regex(/^#[0-9A-F]{6}$/i, 'Cor secundária deve ser um hex válido')
});

export type AthleteFormData = z.infer<typeof athleteSchema>;
export type BrandingFormData = z.infer<typeof brandingSchema>;

// Tipos para Firestore
export interface AthleteDocument {
  nomeAtleta: string;
  dataNascimento: string;
  categoria: 'Sub-8' | 'Sub-9' | 'Sub-10';
  responsavelNome: string;
  responsavelTelefone: string;
  escolinha: string;
  fotoHash: string;
  artePath: {
    pdf?: string;
    png?: string;
  };
  status: 'recebido' | 'gerado' | 'em_lote';
  createdAt: Date;
  updatedAt: Date;
  loteId?: string;
  ano: number;
}

export interface BatchDocument {
  data: Date;
  quantidade: number;
  pdfPath: string;
  status: 'gerado' | 'processando';
  createdBy: string;
  athleteIds: string[];
}

export interface BrandingDocument {
  headerLogoPath?: string;
  cardLogoPath?: string;
  sponsors: Array<{
    name: string;
    path: string;
  }>;
  primaryColor: string;
  secondaryColor: string;
  updatedAt: Date;
  updatedBy: string;
}