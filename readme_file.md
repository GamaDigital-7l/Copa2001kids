# Sistema de Carteirinhas Esportivas

Sistema completo para inscrição de atletas e geração automática de carteirinhas esportivas em formato 85,6×54mm (300 DPI) com exportação em PDF e PNG.

## 🏆 Funcionalidades

- ✅ **Formulário Público**: Inscrição de atletas com validação completa
- ✅ **Captura de Foto**: Câmera ou upload com preview em tempo real
- ✅ **Pré-visualização**: Carteirinha renderizada antes do envio
- ✅ **Geração de Arte**: PDF + PNG em 300 DPI com bleed de 2mm
- ✅ **Painel Admin**: Login Google com controle de acesso por e-mail
- ✅ **Branding**: Upload de logos e configuração de cores
- ✅ **Lotes A4**: Geração automática de PDF com 8 carteirinhas por página
- ✅ **Storage Privado**: Armazenamento seguro no Firebase Storage
- ✅ **Deploy Flexível**: Vercel (padrão) ou Firebase Hosting

## 🚀 Início Rápido

### 1. Configuração do Ambiente

```bash
# Clonar projeto
git clone <seu-repositorio>
cd projeto-carteirinhas

# Instalar dependências
npm install

# Configurar shadcn/ui
npx shadcn-ui@latest init --defaults
npx shadcn-ui@latest add button form input label select separator table tabs toast card alert-dialog checkbox badge
```

### 2. Configuração do Firebase

1. Criar projeto no [Firebase Console](https://console.firebase.google.com/)
2. Ativar **Authentication** (Google Provider)
3. Ativar **Firestore Database**
4. Ativar **Storage**
5. Copiar configurações para `.env.local`:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=sua_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=seu-projeto.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=seu-projeto-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=seu-projeto.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef

# Admin Configuration (separar e-mails por vírgula)
ADMIN_ALLOWLIST_EMAILS=admin@dominio.com,outro@dominio.com
```

### 3. Aplicar Regras de Segurança

```bash
# Deploy das regras (Firebase CLI necessário)
firebase login
firebase use --add seu-projeto-id
firebase deploy --only firestore:rules,storage:rules,firestore:indexes
```

### 4. Executar Localmente

```bash
# Desenvolvimento
npm run dev

# Build de produção
npm run build
npm start
```

Acesse: `http://localhost:3000`

## 📦 Deploy

### Opção 1: Vercel (Padrão)

1. Conectar repositório no [Vercel](https://vercel.com)
2. Configurar variáveis de ambiente
3. Deploy automático via Git

```bash
# Build local para Vercel
npm run build:vercel
```

### Opção 2: Firebase Hosting

```bash
# Build e deploy para Firebase Hosting
npm run build:firebase
firebase deploy --only hosting
```

## 🎨 Configuração do Branding

### Através do Painel Admin

1. Fazer login no `/admin`
2. Aba "Personalização Visual"
3. Upload de logos:
   - **Header Logo**: Aparece no topo centralizado (recomendado: 200x60px)
   - **Card Logo**: Canto inferior direito (recomendado: 80x40px)
   - **Patrocinadores**: Grid no rodapé (recomendado: 60x30px cada)
4. Definir cores primária e secundária
5. Prévia instantânea das alterações

### Especificações Técnicas

- **Carteirinha**: 85,6×54mm @ 300 DPI (1011×638 px)
- **Com Bleed**: 89,6×58mm @ 300 DPI (1059×686 px)
- **Formatos**: PNG (sem compressão) + PDF vetorial
- **Lote A4**: 8 carteirinhas por página com marcas de corte

## 👥 Uso do Sistema

### Fluxo Público (Inscrição)

1. Atleta/responsável acessa a página inicial
2. Preenche formulário com dados obrigatórios:
   - Nome do atleta
   - Data de nascimento (validação de idade 5-12 anos)
   - Categoria (Sub-8, Sub-9, Sub-10)
   - Dados do responsável
   - Nome da escolinha (texto livre)
   - Foto (câmera ou upload)
3. Visualiza prévia da carteirinha
4. Submete inscrição
5. Recebe protocolo de confirmação

### Fluxo Admin

1. Login com Google (e-mail autorizado)
2. **Dashboard**: Estatísticas gerais
3. **Atletas**: 
   - Listagem com filtros (categoria, status, ano, busca)
   - Seleção múltipla para lotes
   - Status: Recebido → Gerado → Em Lote
4. **Lotes**: 
   - Geração automática de PDF A4
   - Histórico de lotes gerados
   - Download de arquivos
5. **Personalização**: 
   - Upload de branding
   - Configuração de cores

## 🔒 Segurança

### Regras Implementadas

- **Formulário público**: Apenas criação de atletas
- **Storage**: Arquivos privados, URLs assinadas temporárias
- **Admin**: Acesso restrito por allowlist de e-mails
- **Validação**: Client + server side com Zod schemas

### Dados Armazenados

```
Firestore:
├── athletes/{id}     # Metadados + status
├── batches/{id}      # Lotes gerados
└── branding/config   # Configuração visual

Storage:
├── /cards/{ano}/{categoria}/{id}.pdf|png
├── /batches/lote_{data}_{seq}.pdf
└── /branding/{logos}
```

## 🛠 Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev          # Next.js dev server
npm run lint         # ESLint + fix automático
npm run type-check   # Verificação TypeScript

# Build e Deploy
npm run build               # Build padrão (Vercel)
npm run build:firebase      # Build + export estático
npm run build:vercel        # Build standalone

# Firebase
npm run firebase:deploy     # Deploy completo Firebase
npm run firebase:serve      # Serve local com Firebase

# Manutenção
npm run clean        # Limpar caches
npm run analyze      # Análise de bundle
```

## 🎯 Fluxo de Impressão

### Geração de Lote

1. Admin seleciona atletas com status "Gerado"
2. Sistema renderiza cada carteirinha em alta resolução
3. Monta PDF A4 com 8 carteirinhas (4×2)
4. Adiciona marcas de corte e bleed
5. Salva no Storage e atualiza status para "Em Lote"

### Especificações de Impressão

- **Papel**: A4 (210×297mm)
- **Qualidade**: 300 DPI mínimo
- **Acabamento**: Corte nas marcas, laminação opcional
- **Layout**: 4 colunas × 2 linhas por página

## 🐛 Troubleshooting

### Problemas Comuns

**Erro na geração de arte:**
- Verificar se html2canvas carregou corretamente
- Aguardar renderização completa antes do export
- Verificar tamanho da imagem (max 5MB)

**Permissão negada no Firebase:**
- Verificar e-mail na allowlist (ADMIN_ALLOWLIST_EMAILS)
- Aplicar regras: `firebase deploy --only firestore:rules`
- Limpar cache do navegador

**Build falha:**
- `npm run clean` para limpar caches
- Verificar variáveis de ambiente
- Atualizar dependências: `npm update`

**Câmera não funciona:**
- Requer HTTPS em produção
- Verificar permissões do navegador
- Fallback para upload sempre disponível

### Logs e Monitoramento

```bash
# Logs do Firebase
firebase functions:log

# Monitorar build Vercel
vercel logs

# Debug local
npm run dev # Console do browser para erros client-side
```

## 📈 Otimizações Implementadas

- **Performance**: Lazy loading, code splitting automático
- **SEO**: Meta tags, structured data
- **Acessibilidade**: ARIA labels, contraste adequado
- **Mobile**: Responsive design, touch-friendly
- **Cache**: Estratégia agressiva para assets estáticos
- **Bundle**: Tree shaking, minificação, compressão gzip

## 🔄 Backup e Migração

### Export de Dados

```bash
# Backup Firestore (Firebase CLI)
firebase firestore:indexes > firestore.indexes.backup.json
firebase firestore:export gs://seu-bucket/backup-$(date +%Y%m%d)
```

### Migração Entre Ambientes

1. Export do projeto origem
2. Import no projeto destino  
3. Ajustar regras e índices
4. Testar funcionalidades críticas

## 🤝 Contribuição

1. Fork do repositório
2. Branch para feature: `git checkout -b feature/nova-funcionalidade`
3. Commit: `git commit -am 'Adiciona nova funcionalidade'`
4. Push: `git push origin feature/nova-funcionalidade`
5. Pull Request

## 📝 Licença

MIT License - veja [LICENSE.md](LICENSE.md) para detalhes.

## 📞 Suporte

- **Documentação**: Este README
- **Issues**: [GitHub Issues](https://github.com/seu-usuario/projeto-carteirinhas/issues)
- **E-mail**: suporte@dominio.com

---

**Versão**: 1.0.0  
**Última atualização**: Dezembro 2024  
**Compatibilidade**: Node.js ≥18.17.0, Next.js 14+, Firebase v10+