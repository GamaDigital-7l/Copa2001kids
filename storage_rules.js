rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    
    // Função para verificar se é admin
    function isAdmin() {
      return request.auth != null && 
             request.auth.token.email in [
               'admin@dominio.com', // Substituir pelos e-mails reais
               'outro@dominio.com'  // Adicionar mais conforme necessário
             ];
    }
    
    // Função para validar tipo de arquivo de imagem
    function isValidImage() {
      return resource.contentType != null &&
             resource.contentType.matches('image/(jpeg|jpg|png)') &&
             resource.size <= 5 * 1024 * 1024; // 5MB máximo
    }
    
    // Função para validar PDF
    function isValidPDF() {
      return resource.contentType == 'application/pdf' &&
             resource.size <= 50 * 1024 * 1024; // 50MB máximo
    }
    
    // Carteirinhas individuais - apenas admins podem acessar
    match /cards/{year}/{category}/{cardFile} {
      allow read, write: if isAdmin();
      allow write: if isAdmin() && (isValidImage() || isValidPDF());
    }
    
    // Lotes de carteirinhas - apenas admins podem acessar
    match /batches/{batchFile} {
      allow read, write: if isAdmin();
      allow write: if isAdmin() && isValidPDF();
    }
    
    // Arquivos de branding - apenas admins podem acessar
    match /branding/{brandingFile} {
      allow read, write: if isAdmin();
      allow write: if isAdmin() && isValidImage();
    }
    
    // Subpasta de patrocinadores
    match /branding/patrocinadores/{sponsorFile} {
      allow read, write: if isAdmin();
      allow write: if isAdmin() && isValidImage();
    }
    
    // Uploads temporários (se necessário) - apenas admins
    match /temp/{tempFile} {
      allow read, write: if isAdmin();
      allow delete: if isAdmin();
    }
    
    // Bloquear acesso a qualquer outro caminho
    match /{allPaths=**} {
      allow read, write: if false;
    }
  }
}