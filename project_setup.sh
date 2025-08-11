#!/bin/bash

# Criar projeto Next.js com TypeScript
npx create-next-app@latest projeto-carteirinhas --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

cd projeto-carteirinhas

# Instalar dependências principais
npm install firebase react-hook-form @hookform/resolvers zod html-to-image html2canvas jspdf
npm install @radix-ui/react-accordion @radix-ui/react-alert-dialog @radix-ui/react-button @radix-ui/react-checkbox @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-form @radix-ui/react-input @radix-ui/react-label @radix-ui/react-select @radix-ui/react-separator @radix-ui/react-table @radix-ui/react-tabs @radix-ui/react-toast
npm install class-variance-authority clsx tailwind-merge lucide-react
npm install react-input-mask date-fns

# Dependências de desenvolvimento
npm install -D @types/html2canvas @types/jspdf

# Configurar shadcn/ui
npx shadcn-ui@latest init --defaults
npx shadcn-ui@latest add button form input label select separator table tabs toast card alert-dialog checkbox

# Criar estrutura de pastas
mkdir -p src/components/{ui,forms,admin,branding}
mkdir -p src/lib/{firebase,utils,validation}
mkdir -p src/app/{admin,api}
mkdir -p public/{placeholders,icons}
mkdir -p exports/{individual,batches}
mkdir -p samples

echo "✅ Projeto inicializado com sucesso!"
echo "📁 Estrutura de pastas criada"
echo "📦 Dependências instaladas"
echo "🎨 shadcn/ui configurado"