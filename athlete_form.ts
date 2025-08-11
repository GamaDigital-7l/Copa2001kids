'use client';

import React, { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Send, Eye } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';

import { PhotoCapture } from './PhotoCapture';
import { CardPreview } from './CardPreview';
import { athleteSchema, AthleteFormData, BrandingDocument } from '@/lib/validation/schemas';
import { formatDate, formatPhone } from '@/lib/utils';

interface AthleteFormProps {
  onSubmit: (data: AthleteFormData) => Promise<{ success: boolean; message: string; athleteId?: string }>;
  branding?: BrandingDocument | null;
  isSubmitting?: boolean;
}

export function AthleteForm({ onSubmit, branding, isSubmitting = false }: AthleteFormProps) {
  const [showPreview, setShowPreview] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    success: boolean;
    message: string;
    athleteId?: string;
  } | null>(null);
  
  const previewRef = useRef<HTMLDivElement>(null);
  
  const form = useForm<AthleteFormData>({
    resolver: zodResolver(athleteSchema),
    defaultValues: {
      nomeAtleta: '',
      dataNascimento: '',
      categoria: undefined,
      responsavelNome: '',
      responsavelTelefone: '',
      escolinha: '',
      foto: undefined,
    },
  });

  const watchedData = form.watch();

  const handleSubmit = async (data: AthleteFormData) => {
    try {
      setSubmitResult(null);
      const result = await onSubmit(data);
      setSubmitResult(result);
      
      if (result.success) {
        form.reset();
        setShowPreview(false);
      }
    } catch (error) {
      setSubmitResult({
        success: false,
        message: 'Erro inesperado ao enviar inscrição. Tente novamente.'
      });
    }
  };

  const handlePhotoCapture = (file: File) => {
    form.setValue('foto', file, { shouldValidate: true });
  };

  // Formatação automática dos campos
  const handleDateChange = (value: string) => {
    const formatted = formatDate(value);
    form.setValue('dataNascimento', formatted, { shouldValidate: true });
  };

  const handlePhoneChange = (value: string) => {
    const formatted = formatPhone(value);
    form.setValue('responsavelTelefone', formatted, { shouldValidate: true });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Inscrição de Atleta
          </h1>
          <p className="text-gray-600">
            Preencha todos os dados para gerar sua carteirinha esportiva
          </p>
        </div>

        {/* Resultado da submissão */}
        {submitResult && (
          <Alert className={`mb-6 ${submitResult.success ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'}`}>
            <AlertDescription className={submitResult.success ? 'text-green-700' : 'text-red-700'}>
              {submitResult.message}
              {submitResult.success && submitResult.athleteId && (
                <div className="mt-2 font-mono text-sm">
                  Protocolo: {submitResult.athleteId}
                </div>
              )}
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Formulário */}
          <Card>
            <CardHeader>
              <CardTitle>Dados do Atleta</CardTitle>
              <CardDescription>
                Preencha todas as informações obrigatórias
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                  {/* Nome do Atleta */}
                  <FormField
                    control={form.control}
                    name="nomeAtleta"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome do Atleta *</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Nome completo do atleta"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Data de Nascimento */}
                  <FormField
                    control={form.control}
                    name="dataNascimento"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Data de Nascimento *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="DD/MM/AAAA"
                            {...field}
                            onChange={(e) => {
                              handleDateChange(e.target.value);
                            }}
                            maxLength={10}
                          />
                        </FormControl>
                        <FormDescription>
                          Atleta deve ter entre 5 e 12 anos
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Categoria */}
                  <FormField
                    control={form.control}
                    name="categoria"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Categoria *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione a categoria" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Sub-8">Sub-8 (até 8 anos)</SelectItem>
                            <SelectItem value="Sub-9">Sub-9 (até 9 anos)</SelectItem>
                            <SelectItem value="Sub-10">Sub-10 (até 10 anos)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Separator />

                  {/* Nome do Responsável */}
                  <FormField
                    control={form.control}
                    name="responsavelNome"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome do Responsável *</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Nome completo do responsável"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Telefone do Responsável */}
                  <FormField
                    control={form.control}
                    name="responsavelTelefone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Telefone do Responsável *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="+55 (XX) XXXXX-XXXX"
                            {...field}
                            onChange={(e) => {
                              handlePhoneChange(e.target.value);
                            }}
                            maxLength={19}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Escolinha */}
                  <FormField
                    control={form.control}
                    name="escolinha"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Escolinha *</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Nome da escolinha ou clube"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Separator />

                  {/* Foto */}
                  <FormField
                    control={form.control}
                    name="foto"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Foto do Atleta *</FormLabel>
                        <FormControl>
                          <PhotoCapture
                            onPhotoCapture={handlePhotoCapture}
                            currentPhoto={field.value}
                          />
                        </FormControl>
                        <FormDescription>
                          Utilize a câmera ou faça upload de uma foto (máx. 5MB)
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Botões de ação */}
                  <div className="flex flex-col sm:flex-row gap-3 pt-6">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowPreview(!showPreview)}
                      className="flex-1"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      {showPreview ? 'Ocultar' : 'Visualizar'} Carteirinha
                    </Button>
                    
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1"
                    >
                      {isSubmitting ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4 mr-2" />
                      )}
                      Enviar Inscrição
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Pré-visualização */}
          <div className="lg:sticky lg:top-8">
            <Card>
              <CardHeader>
                <CardTitle>Pré-visualização da Carteirinha</CardTitle>
                <CardDescription>
                  {showPreview 
                    ? 'Visualização em tempo real dos dados preenchidos'
                    : 'Complete o formulário para ver a pré-visualização'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                {showPreview || watchedData.foto ? (
                  <CardPreview
                    data={watchedData}
                    branding={branding}
                    scale={0.4}
                    withBleed={false}
                  />
                ) : (
                  <div className="aspect-[86/54] bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                    <p className="text-gray-500 text-sm text-center px-4">
                      Preencha o formulário para visualizar sua carteirinha
                    </p>
                  </div>
                )}
                
                {showPreview && (
                  <p className="text-xs text-gray-500 mt-3 text-center">
                    Esta é apenas uma prévia. A arte final será gerada após o envio.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}