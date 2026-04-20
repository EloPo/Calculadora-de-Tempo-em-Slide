# ⏱️ Calculadora de Tempo de Apresentação
### Add-on para Google Slides

Analisa automaticamente o conteúdo de cada slide e estima o tempo total de apresentação com base em velocidade de fala, número de imagens, tabelas e vídeos.

---

## 📁 Estrutura do Projeto

```
calculadora-tempo-slides/
├── Code.gs          → Lógica principal (Apps Script)
├── Sidebar.html     → Interface lateral (HTML/CSS/JS)
├── appsscript.json  → Manifesto do projeto
└── README.md        → Este arquivo
```

---

## 🚀 Como Publicar no Google Cloud / Workspace

### Pré-requisitos
- Conta Google Workspace (ou conta pessoal para testes)
- Acesso ao [Google Apps Script](https://script.google.com)
- (Opcional) Projeto no [Google Cloud Console](https://console.cloud.google.com) para publicação oficial

---

### Passo 1 — Criar o projeto no Apps Script

1. Acesse [script.google.com](https://script.google.com)
2. Clique em **"Novo projeto"**
3. Renomeie o projeto para: `Calculadora de Tempo de Apresentação`

---

### Passo 2 — Adicionar os arquivos

#### `Code.gs`
- O arquivo `Code.gs` já é criado automaticamente
- **Substitua todo o conteúdo** pelo conteúdo do arquivo `Code.gs` deste projeto
- Clique em 💾 **Salvar**

#### `Sidebar.html`
1. Clique em **"+"** ao lado de "Arquivos" → **"HTML"**
2. Nomeie como `Sidebar` (sem extensão — o Apps Script adiciona `.html` automaticamente)
3. Cole todo o conteúdo do arquivo `Sidebar.html` deste projeto
4. Clique em 💾 **Salvar**

#### `appsscript.json` (Manifesto)
1. No menu superior: **"Projeto"** → **"Configurações do projeto"**
2. Marque **"Mostrar arquivo de manifesto 'appsscript.json' no editor"**
3. Abra o arquivo `appsscript.json` que aparecer no painel esquerdo
4. **Substitua todo o conteúdo** pelo conteúdo do arquivo `appsscript.json` deste projeto
5. Clique em 💾 **Salvar**

---

### Passo 3 — Testar localmente

1. Abra qualquer apresentação no **Google Slides**
2. No Apps Script, clique em **"Selecionar função"** → escolha `onOpen`
3. Clique em ▶️ **"Executar"**
4. Autorize as permissões quando solicitado
5. Volte para a apresentação → no menu **"Extensões"** aparecerá **"Calculadora de Tempo"**
6. Clique em **"⏱️ Calcular Tempo"** para abrir a sidebar

---

### Passo 4 — Publicar como Add-on (Workspace Marketplace)

#### 4.1 Configurar o Google Cloud Project

1. Acesse [console.cloud.google.com](https://console.cloud.google.com)
2. Crie um novo projeto ou selecione um existente
3. Vá em **"APIs e Serviços"** → **"Tela de consentimento OAuth"**
4. Configure:
   - Tipo: **Externo** (para usuários fora da organização) ou **Interno**
   - Nome do app: `Calculadora de Tempo de Apresentação`
   - Email de suporte: seu e-mail
   - Escopos: adicione `presentations.readonly` e `script.container.ui`
5. Salve

#### 4.2 Vincular o projeto Cloud ao Apps Script

1. No Apps Script → **"Configurações do projeto"** (ícone de engrenagem ⚙️)
2. Em **"Projeto do Google Cloud Platform"**, clique em **"Alterar projeto"**
3. Insira o **número do projeto** do Cloud Console
4. Clique em **"Definir projeto"**

#### 4.3 Criar o deployment

1. No Apps Script, clique em **"Implantar"** → **"Novo deployment"**
2. Tipo: **"Add-on"**
3. Preencha:
   - Descrição: `v1.0.0 — Lançamento inicial`
4. Clique em **"Implantar"**
5. Copie o **ID do deployment** gerado

#### 4.4 Publicar no Workspace Marketplace (opcional)

1. Acesse [workspace.google.com/marketplace/publish](https://workspace.google.com/marketplace/publish)
2. Clique em **"Criar novo app"**
3. Preencha os metadados:
   - Nome, descrição, capturas de tela, ícone
   - Categoria: **Productivity** ou **Education**
4. Em **"ID do deployment"**, cole o ID copiado no passo anterior
5. Submeta para revisão

> ⚠️ A revisão do Google pode levar de 3 a 10 dias úteis para add-ons públicos.

---

## ⚙️ Como Funciona

### Análise de Conteúdo
O add-on percorre cada slide e extrai:

| Elemento | Métrica |
|----------|---------|
| Caixas de texto | Contagem de palavras e caracteres |
| Títulos | Detectados via tipo de placeholder |
| Imagens | Quantidade por slide |
| Tabelas | Quantidade + palavras nas células |
| Vídeos | Quantidade por slide |

### Cálculo de Tempo
```
Tempo por slide = (palavras ÷ WPM × 60)
               + (imagens × seg_por_imagem)
               + (tabelas × seg_por_tabela)
               + (vídeos × seg_por_video)
               + pausa_entre_slides
               
Mínimo: 10 segundos por slide
```

### Perfis de Velocidade
| Perfil | Palavras/min | Indicado para |
|--------|-------------|---------------|
| 🐢 Pausado | 110 | Apresentações técnicas, didáticas |
| 🚶 Normal | 130 | Uso geral, conferências |
| 🏃 Ágil | 160 | Pitches, demos rápidas |
| ⚡ Rápido | 180 | Flash talks, lightning talks |

---

## 📊 Parâmetros Configuráveis

| Parâmetro | Padrão | Mín | Máx |
|-----------|--------|-----|-----|
| Palavras por minuto | 130 | 60 | 250 |
| Pausa entre slides | 5s | 0s | 30s |
| Tempo por imagem | 15s | 5s | 60s |
| Tempo por tabela | 30s | 10s | 120s |
| Tempo por vídeo | 60s | 10s | 300s |

---

## 🔒 Permissões Necessárias

| Escopo | Motivo |
|--------|--------|
| `presentations.readonly` | Ler slides e conteúdo da apresentação |
| `script.container.ui` | Exibir a sidebar na interface do Slides |

O add-on **não modifica** a apresentação — acesso somente leitura.

---

## 🐛 Solução de Problemas

**"Menu não aparece no Slides"**
→ Execute `onOpen` manualmente no Apps Script e recarregue a apresentação.

**"Erro de autorização"**
→ Revogue as permissões em [myaccount.google.com/permissions](https://myaccount.google.com/permissions) e tente novamente.

**"Análise retorna 0 palavras"**
→ O slide pode ter apenas imagens. O tempo mínimo de 10s por slide ainda é aplicado.

**Tempo parece muito alto/baixo**
→ Ajuste o WPM no slider ou selecione outro perfil de velocidade.

---

## 📄 Licença

MIT License — use e modifique livremente.
