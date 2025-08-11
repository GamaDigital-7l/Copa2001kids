'use client';

import React, { useState, useEffect } from 'react';
import { useRequireAdmin, signOut, signInWithGoogle } from '@/lib/firebase/auth';
import { 
  getAthletes, 
  getBatches, 
  getAthletesCount,
  saveBatchData,
  getBrandingConfig,
  getSignedURL 
} from '@/lib/firebase/storage';
import { AthleteDocument, BatchDocument, BrandingDocument } from '@/lib/validation/schemas';
import { generateBatchPDF } from '@/lib/utils/artGeneration';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';

import { 
  LogOut, 
  Search, 
  Download, 
  FileText, 
  Users, 
  Filter,
  Loader2,
  CheckCircle,
  AlertCircle,
  Clock,
  Palette
} from 'lucide-react';

export default function AdminPage() {
  const { user, isAdmin, loading, canAccess } = useRequireAdmin();
  const [athletes, setAthletes] = useState<Array<AthleteDocument & { id: string }>>([]);
  const [batches, setBatches] = useState<Array<BatchDocument & { id: string }>>([]);
  const [branding, setBranding] = useState<BrandingDocument | null>(null);
  
  const [selectedAthletes, setSelectedAthletes] = useState<string[]>([]);
  const [filters, setFilters] = useState({
    search: '',
    categoria: 'all',
    status: 'all',
    ano: new Date().getFullYear()
  });
  
  const [counts, setCounts] = useState({
    total: 0,
    recebido: 0,
    gerado: 0,
    em_lote: 0
  });
  
  const [loadingData, setLoadingData] = useState(true);
  const [generatingBatch, setGeneratingBatch] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Carregar dados iniciais
  useEffect(() => {
    if (canAccess) {
      loadData();
    }
  }, [canAccess, filters]);

  const loadData = async () => {
    try {
      setLoadingData(true);
      
      const [athletesData, batchesData, brandingData] = await Promise.all([
        getAthletes(filters),
        getBatches(),
        getBrandingConfig()
      ]);
      
      setAthletes(athletesData);
      setBatches(batchesData);
      setBranding(brandingData);
      
      // Carregar contadores
      const [total, recebido, gerado, em_lote] = await Promise.all([
        getAthletesCount({ ano: filters.ano }),
        getAthletesCount({ ano: filters.ano, status: 'recebido' }),
        getAthletesCount({ ano: filters.ano, status: 'gerado' }),
        getAthletesCount({ ano: filters.ano, status: 'em_lote' })
      ]);
      
      setCounts({ total, recebido, gerado, em_lote });
      
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      setMessage({ type: 'error', text: 'Erro ao carregar dados do painel' });
    } finally {
      setLoadingData(false);
    }
  };

  const handleGenerateBatch = async () => {
    if (selectedAthletes.length === 0) {
      setMessage({ type: 'error', text: 'Selecione ao menos um atleta para gerar o lote' });
      return;
    }

    setGeneratingBatch(true);
    setMessage(null);

    try {
      // Buscar dados dos atletas selecionados
      const selectedData = athletes.filter(athlete => 
        selectedAthletes.includes(athlete.id)
      );

      // Gerar elementos de carteirinha (simulado - na implementação real seria renderizado)
      const cardElements: HTMLElement[] = []; // Implementar renderização das carteirinhas
      
      // Para demo, vamos criar elementos fictícios
      // Na implementação real, seria necessário renderizar cada carteirinha
      
      const batchPdf = await generateBatchPDF(cardElements, {
        cardsPerPage: 8,
        withBleed: true,
        margin: 10
      });

      // Salvar lote no Firebase
      await saveBatchData(
        selectedAthletes,
        batchPdf,
        user!.email!
      );

      setMessage({ 
        type: 'success', 
        text: `Lote gerado com sucesso! ${selectedAthletes.length} carteirinhas processadas.` 
      });
      
      setSelectedAthletes([]);
      await loadData(); // Recarregar dados
      
    } catch (error) {
      console.error('Erro ao gerar lote:', error);
      setMessage({ type: 'error', text: 'Erro ao gerar lote. Tente novamente.' });
    } finally {
      setGeneratingBatch(false);
    }
  };

  const handleDownloadBatch = async (batch: BatchDocument & { id: string }) => {
    try {
      const url = await getSignedURL(batch.pdfPath, 60);
      const link = document.createElement('a');
      link.href = url;
      link.download = `lote_${batch.data.toLocaleDateString('pt-BR').replace(/\//g, '-')}.pdf`;
      link.click();
    } catch (error) {
      setMessage({ type: 'error', text: 'Erro ao baixar lote' });
    }
  };

  const handleSelectAthlete = (athleteId: string, checked: boolean) => {
    if (checked) {
      setSelectedAthletes(prev => [...prev, athleteId]);
    } else {
      setSelectedAthletes(prev => prev.filter(id => id !== athleteId));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedAthletes(athletes.map(athlete => athlete.id));
    } else {
      setSelectedAthletes([]);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      'recebido': { variant: 'secondary' as const, icon: Clock, label: 'Recebido' },
      'gerado': { variant: 'default' as const, icon: CheckCircle, label: 'Gerado' },
      'em_lote': { variant: 'outline' as const, icon: FileText, label: 'Em Lote' }
    };
    
    const config = variants[status as keyof typeof variants] || variants.recebido;
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="w-3 h-3" />
        {config.label}
      </Badge>
    );
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p>Verificando permissões...</p>
        </div>
      </div>
    );
  }

  // Login required
  if (!canAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Acesso Administrativo</CardTitle>
            <CardDescription>
              Faça login com sua conta Google autorizada para acessar o painel
            </CardDescription>
          </CardHeader>
          <CardContent>
            {user && !isAdmin && (
              <Alert className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Sua conta não tem permissão de administrador. Entre em contato com o suporte.
                </AlertDescription>
              </Alert>
            )}
            
            <Button 
              onClick={signInWithGoogle} 
              className="w-full"
              variant={user && !isAdmin ? "outline" : "default"}
            >
              Entrar com Google
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Painel Administrativo</h1>
            <p className="text-gray-600">Gerencie inscrições e gere lotes de carteirinhas</p>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              {user?.displayName || user?.email}
            </span>
            <Button variant="outline" onClick={signOut}>
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>

        {/* Message */}
        {message && (
          <Alert className={`mb-6 ${message.type === 'success' ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'}`}>
            <AlertDescription className={message.type === 'success' ? 'text-green-700' : 'text-red-700'}>
              {message.text}
            </AlertDescription>
          </Alert>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total</p>
                  <p className="text-2xl font-bold">{counts.total}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <Clock className="h-8 w-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Recebidos</p>
                  <p className="text-2xl font-bold">{counts.recebido}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Gerados</p>
                  <p className="text-2xl font-bold">{counts.gerado}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <FileText className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Em Lote</p>
                  <p className="text-2xl font-bold">{counts.em_lote}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="athletes" className="space-y-6">
          <TabsList>
            <TabsTrigger value="athletes">Atletas</TabsTrigger>
            <TabsTrigger value="batches">Lotes</TabsTrigger>
            <TabsTrigger value="branding">Personalização</TabsTrigger>
          </TabsList>

          {/* Athletes Tab */}
          <TabsContent value="athletes" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Lista de Atletas</CardTitle>
                    <CardDescription>
                      {selectedAthletes.length > 0 && (
                        <span>{selectedAthletes.length} atleta(s) selecionado(s)</span>
                      )}
                    </CardDescription>
                  </div>
                  
                  {selectedAthletes.length > 0 && (
                    <Button
                      onClick={handleGenerateBatch}
                      disabled={generatingBatch}
                    >
                      {generatingBatch ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <FileText className="w-4 h-4 mr-2" />
                      )}
                      Gerar Lote A4
                    </Button>
                  )}
                </div>
                
                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        placeholder="Buscar por nome, responsável ou escolinha..."
                        value={filters.search}
                        onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  
                  <Select
                    value={filters.categoria}
                    onValueChange={(value) => setFilters(prev => ({ ...prev, categoria: value }))}
                  >
                    <SelectTrigger className="w-[140px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas</SelectItem>
                      <SelectItem value="Sub-8">Sub-8</SelectItem>
                      <SelectItem value="Sub-9">Sub-9</SelectItem>
                      <SelectItem value="Sub-10">Sub-10</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select
                    value={filters.status}
                    onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
                  >
                    <SelectTrigger className="w-[140px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      <SelectItem value="recebido">Recebido</SelectItem>
                      <SelectItem value="gerado">Gerado</SelectItem>
                      <SelectItem value="em_lote">Em Lote</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select
                    value={filters.ano.toString()}
                    onValueChange={(value) => setFilters(prev => ({ ...prev, ano: parseInt(value) }))}
                  >
                    <SelectTrigger className="w-[100px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(year => (
                        <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              
              <CardContent>
                {loadingData ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12">
                          <Checkbox
                            checked={selectedAthletes.length === athletes.length && athletes.length > 0}
                            onCheckedChange={handleSelectAll}
                          />
                        </TableHead>
                        <TableHead>Atleta</TableHead>
                        <TableHead>Categoria</TableHead>
                        <TableHead>Responsável</TableHead>
                        <TableHead>Escolinha</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Data</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {athletes.map((athlete) => (
                        <TableRow key={athlete.id}>
                          <TableCell>
                            <Checkbox
                              checked={selectedAthletes.includes(athlete.id)}
                              onCheckedChange={(checked) => 
                                handleSelectAthlete(athlete.id, checked as boolean)
                              }
                            />
                          </TableCell>
                          <TableCell className="font-medium">
                            <div>
                              <p>{athlete.nomeAtleta}</p>
                              <p className="text-sm text-gray-500">{athlete.dataNascimento}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{athlete.categoria}</Badge>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p>{athlete.responsavelNome}</p>
                              <p className="text-sm text-gray-500">{athlete.responsavelTelefone}</p>
                            </div>
                          </TableCell>
                          <TableCell>{athlete.escolinha}</TableCell>
                          <TableCell>{getStatusBadge(athlete.status)}</TableCell>
                          <TableCell>
                            {athlete.createdAt.toLocaleDateString('pt-BR')}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
                
                {!loadingData && athletes.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    Nenhum atleta encontrado com os filtros selecionados
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Batches Tab */}
          <TabsContent value="batches">
            <Card>
              <CardHeader>
                <CardTitle>Histórico de Lotes</CardTitle>
                <CardDescription>
                  Lotes de carteirinhas gerados anteriormente
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                {batches.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    Nenhum lote gerado ainda
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Data</TableHead>
                        <TableHead>Quantidade</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Criado por</TableHead>
                        <TableHead>Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {batches.map((batch) => (
                        <TableRow key={batch.id}>
                          <TableCell>
                            {batch.data.toLocaleDateString('pt-BR')}
                          </TableCell>
                          <TableCell>{batch.quantidade} carteirinhas</TableCell>
                          <TableCell>{getStatusBadge(batch.status)}</TableCell>
                          <TableCell>{batch.createdBy}</TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDownloadBatch(batch)}
                            >
                              <Download className="w-4 h-4 mr-2" />
                              Baixar PDF
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Branding Tab */}
          <TabsContent value="branding">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-5 h-5" />
                  Personalização Visual
                </CardTitle>
                <CardDescription>
                  Configure logos, cores e patrocinadores das carteirinhas
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  Funcionalidade de branding em desenvolvimento...
                  <br />
                  Em breve você poderá personalizar logos e cores.
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}