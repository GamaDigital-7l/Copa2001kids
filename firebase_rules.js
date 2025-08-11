rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Função para verificar se é admin
    function isAdmin() {
      return request.auth != null && 
             request.auth.token.email in [
               'admin@dominio.com', // Substituir pelos e-mails reais
               'outro@dominio.com'  // Adicionar mais conforme necessário
             ];
    }
    
    // Função para verificar se é o próprio usuário (para futuras funcionalidades)
    function isOwner(userId) {
      return request.auth != null && request.auth.uid == userId;
    }
    
    // Athletes collection
    match /athletes/{athleteId} {
      // Permite criação pública (formulário de inscrição)
      allow create: if true;
      
      // Apenas admins podem ler, atualizar ou deletar
      allow read, update, delete: if isAdmin();
      
      // Validações para criação
      allow create: if validateAthleteCreation();
    }
    
    // Função de validação para criação de atleta
    function validateAthleteCreation() {
      let data = request.resource.data;
      return data.keys().hasAll([
        'nomeAtleta', 'dataNascimento', 'categoria', 
        'responsavelNome', 'responsavelTelefone', 'escolinha',
        'fotoHash', 'status', 'createdAt', 'updatedAt', 'ano'
      ]) &&
      data.nomeAtleta is string &&
      data.nomeAtleta.size() >= 2 &&
      data.nomeAtleta.size() <= 100 &&
      data.dataNascimento is string &&
      data.dataNascimento.matches('\\d{2}/\\d{2}/\\d{4}') &&
      data.categoria in ['Sub-8', 'Sub-9', 'Sub-10'] &&
      data.responsavelNome is string &&
      data.responsavelNome.size() >= 2 &&
      data.responsavelNome.size() <= 100 &&
      data.responsavelTelefone is string &&
      data.responsavelTelefone.matches('\\+55 \\(\\d{2}\\) \\d{5}-\\d{4}') &&
      data.escolinha is string &&
      data.escolinha.size() >= 2 &&
      data.escolinha.size() <= 100 &&
      data.fotoHash is string &&
      data.status == 'recebido' &&
      data.createdAt == request.time &&
      data.updatedAt == request.time &&
      data.ano == request.time.toDate().getFullYear();
    }
    
    // Batches collection - apenas admins
    match /batches/{batchId} {
      allow read, write: if isAdmin();
    }
    
    // Branding collection - apenas admins
    match /branding/{document} {
      allow read, write: if isAdmin();
    }
    
    // Configurações gerais - apenas admins
    match /config/{document} {
      allow read, write: if isAdmin();
    }
    
    // Stats collection - apenas leitura para admins
    match /stats/{document} {
      allow read: if isAdmin();
      allow write: if false; // Apenas via Cloud Functions
    }
  }
}