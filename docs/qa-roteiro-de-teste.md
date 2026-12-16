# Roteiro de QA: Necromancer (Valda's) v1.1.0

Roteiro para testar a classe no Foundry VTT v13 com dnd5e 5.x. Cada teste tem um ID, os passos e o resultado esperado. Marque `[x]` no que passar e anote o ID do que falhar.

Os nomes de botões e campos estão em inglês, como aparecem no Foundry em inglês.

---

## 0. Preparação

### 0.1 Mundo de teste
- [ ] Crie (ou use) um mundo **dnd5e** só para teste.
- [ ] Em **Manage Modules**, ative *Necromancer (Valda's Spires of Secrets)*. Para a seção 9, ative também **DAE** e **Times-Up** (opcionais).
- [ ] Crie uma **cena** com grade e ative-a. As invocações só funcionam com uma cena ativa.
- [ ] Crie um **usuário jogador** de teste (seções 10 e 11).

### 0.2 Atores de apoio
- [ ] **Alvo**: um NPC qualquer do compêndio de monstros (ex.: *Bandit*), como token na cena. Ele faz os testes de resistência.
- [ ] **Necromante**: um personagem (Character) novo, com **INT 16** (+3) e o resto como quiser.

### 0.3 Truque para forçar resultados de dado (importante)
Vários testes precisam de um 1, 19 ou 20 natural. Abra o console (F12 → Console) **no cliente que vai rolar** e use:

```js
// guardar o gerador original (rode uma vez)
window._rngOriginal ??= CONFIG.Dice.randomUniform;

// forçar todos os dados para um valor:
CONFIG.Dice.randomUniform = () => 0.01;   // d20 = 1
CONFIG.Dice.randomUniform = () => 0.06;   // d20 = 2
CONFIG.Dice.randomUniform = () => 0.86;   // d20 = 18
CONFIG.Dice.randomUniform = () => 0.91;   // d20 = 19
CONFIG.Dice.randomUniform = () => 0.99;   // d20 = 20

// voltar ao normal (SEMPRE faça isso depois)
CONFIG.Dice.randomUniform = window._rngOriginal;
```

**Alternativa sem console (melhor para quem testa pelo navegador com um agente):** crie macros do tipo **Script** na barra de atalhos, uma para cada valor, e clique nelas em vez de digitar no console:

| Macro | Código |
|---|---|
| `QA d20=1` | `window._rngOriginal ??= CONFIG.Dice.randomUniform; CONFIG.Dice.randomUniform = () => 0.01; ui.notifications.info("QA: d20 = 1");` |
| `QA d20=2` | igual, com `0.06` |
| `QA d20=18` | igual, com `0.86` |
| `QA d20=19` | igual, com `0.91` |
| `QA d20=20` | igual, com `0.99` |
| `QA dados normais` | `if (window._rngOriginal) CONFIG.Dice.randomUniform = window._rngOriginal; ui.notifications.info("QA: dados normais");` |

> Isso afeta **todos** os dados daquele cliente: os dados de dano também vão sair mínimos ou máximos. Restaure assim que terminar o teste.

### 0.4 Subir de nível
Para pular níveis, edite o nível da classe na ficha (aba **Features**, item *Necromancer* → nível) e confirme a janela de **Advancement**. Em cada nível, confira o que a janela concede.

---

## 1. Instalação e carregamento

| ID | Passos | Resultado esperado |
|---|---|---|
| [ ] 1.1 | Abrir o mundo com o módulo ativo e ver o console (F12). | Aparecem `necromancer-class-valdas \| initializing` e os `registering ...` de cada feature, **sem erros vermelhos** do módulo. |
| [ ] 1.2 | Abrir a aba **Compendium Packs**. | Pasta **Necromancer (Valda's)** com dois packs: *Necromancer Class & Features* e *Necromancer Thralls*. |
| [ ] 1.3 | Abrir *Necromancer Class & Features*. | Pastas *Necromancer → Class Features* e *Subclass Features → Overlord*. Itens: classe Necromancer, subclasse Overlord, features e a magia Animate Dead. |
| [ ] 1.4 | Abrir *Necromancer Thralls*. | 7 atores: Bloodlurk, Bone Beast, Deadnaught, Gorger, Skeleton, Spirit, Zombie. **Todos com imagem** (nenhum ícone quebrado). |
| [ ] 1.5 | Em **Manage Modules**, conferir a versão. | **1.1.0**. |

## 2. Os thralls no compêndio

Para cada um dos 7 thralls, abra a ficha direto do compêndio.

| ID | Verificação | Resultado esperado |
|---|---|---|
| [ ] 2.1 | Retrato e token (aba de token / Prototype Token). | Imagem de morto-vivo do dnd5e: Skeleton, Zombie, Spirit→Ghost, Gorger→Ghoul, Bone Beast→cavalo esqueleto, Deadnaught→Wight, Bloodlurk→múmia ensanguentada. |
| [ ] 2.2 | Tipo de criatura no cabeçalho. | **Undead (Thrall)**, como tipo Undead de verdade, não como texto personalizado. |
| [ ] 2.3 | Textos das habilidades. | Nenhum `@variantrule[...]`, `@item[...]` ou `@srd5e...` aparecendo cru. |
| [ ] 2.4 | Deadnaught → rolar o ataque do **Warhammer** pela ficha do compêndio (ou de uma cópia importada). | A rolagem **funciona** (sem erro). Bônus = FOR + proficiência; dano 1d10+4. |
| [ ] 2.5 | Bloodlurk → **Blood Splash**. | Mostra CD 13 no compêndio. É esperado: ao ser invocado, a CD passa a ser a do necromante (teste 4.6). |

## 3. Nível 1: criação do personagem

| ID | Passos | Resultado esperado |
|---|---|---|
| [ ] 3.1 | Arrastar a classe **Necromancer** para o personagem. | Abre o Advancement do nível 1. |
| [ ] 3.2 | Conferir as escolhas do Advancement. | PV com **d6**; proficiência em testes de **CON e INT**; armas **simples**; escolher **2 perícias** entre Arcana, Deception, History, Intimidation, Investigation, Medicine, Persuasion e Religion. |
| [ ] 3.3 | Features concedidas. | **Spellcasting** e **Charnel Touch**. |
| [ ] 3.4 | Aba Spells. | Conjurador completo por INT; espaços de 1º nível = 2; **3 truques** e **4 magias preparadas** (contadores da classe). |
| [ ] 3.5 | Charnel Touch → usos. | Pool **5/5** (5 × nível). |

### Charnel Touch
| ID | Passos | Resultado esperado |
|---|---|---|
| [ ] 3.6 | Mirar no Alvo e usar **Charnel Touch → Strike**. | O diálogo mostra o slider **"Points to Spend"** (não "Scaling Value"), de 1 a 5. |
| [ ] 3.7 | Escolher 3 pontos e confirmar. | Pool cai para **2/5**. O card tem ataque corpo a corpo mágico com INT + proficiência. |
| [ ] 3.8 | Rolar o dano no card. | Dano necrótico = **3** (exatamente os pontos gastos). |
| [ ] 3.9 | Forçar o d20 em **20** (ver 0.3), repetir com 2 pontos e rolar o dano como crítico. | Dano crítico = **4** (dobra sem gastar mais pontos). |
| [ ] 3.10 | Fingir que errou: clicar em **Refund Resource** no card do uso. | Os pontos voltam ao pool. |
| [ ] 3.11 | Pool zerado → tentar usar Strike. | Aviso de usos insuficientes; nada é gasto. |
| [ ] 3.12 | **Long Rest**. | Pool volta para **5/5**. |

## 4. Nível 2: Thralls

| ID | Passos | Resultado esperado |
|---|---|---|
| [ ] 4.1 | Subir para o nível 2. | Ganha **Thralls** e **Dead Space**. Charnel Touch = 10/10. |
| [ ] 4.2 | Thralls → **Animate Thralls**. | O diálogo oferece **apenas Skeleton, Spirit e Zombie** (Bone Beast, Gorger, Deadnaught e Bloodlurk ficam escondidos). |
| [ ] 4.3 | Invocar um **Skeleton** com o token do necromante na cena. | Aparece a colocação do token; o Skeleton surge com a mesma disposição (aliado) do necromante. |
| [ ] 4.4 | Abrir a ficha do Skeleton invocado e rolar o **Shortsword**. | Bônus de ataque = **ataque mágico do necromante** (INT + prof.), não o DES do Skeleton. |
| [ ] 4.5 | Conferir o tipo do Skeleton invocado. | **Undead**. |
| [ ] 4.6 | Usar **Heal Undead** (Charnel Touch) no Skeleton machucado, com 4 pontos. | Pool −4; cura de **4** PV. O slider também diz "Points to Spend". |
| [ ] 4.7 | Fórmulas `@scale.necromancer.thralls-max` e `@scale.necromancer.thrall-cr` (ex.: num chat `/r @scale.necromancer.thralls-max` com o ator selecionado). | 1 e 0.25. |

## 5. Nível 3: Dark Arcana e Overlord

| ID | Passos | Resultado esperado |
|---|---|---|
| [ ] 5.1 | Subir para o 3 e escolher a subclasse **Overlord**. | Ganha **Dark Arcana**, **Charnel Aura** e as magias sempre preparadas **Bane, Command, Detect Thoughts e Hold Person**. |
| [ ] 5.2 | Conferir as magias do Overlord na aba Spells. | Marcadas como **sempre preparadas**, conjuradas com INT. |

### Dark Arcana
| ID | Passos | Resultado esperado |
|---|---|---|
| [ ] 5.3 | Gastar uns 12 pontos do Charnel Touch (pool 3/15). Usar **Dark Arcana → Replenish Pool**. | Slider **"Spell Slot Level"** de 1 a 2. |
| [ ] 5.4 | Escolher 2 e confirmar. | Gasta **um espaço de 2º nível**. O card tem o botão de rolar "Recovered Points". |
| [ ] 5.5 | Rolar o "Recovered Points". | Rola **2d8 + 3**. Em seguida aparece a mensagem "Dark Arcana: Charnel Touch pool regains **N** points" e o pool sobe N (sem passar do máximo). |
| [ ] 5.6 | Com o pool cheio, usar Dark Arcana de novo e rolar. | Mensagem de pool já no máximo ("potential points wasted"); o pool não muda. |
| [ ] 5.7 | (Com o jogador e o GM online) o jogador usa Dark Arcana. | O pool é recarregado **uma vez só** (sem mensagem duplicada). |

### Charnel Aura (sem DAE; com DAE fica na seção 9)
| ID | Passos | Resultado esperado |
|---|---|---|
| [ ] 5.8 | Invocar 2 thralls (o limite no nível 3 é 2). Mirar nos dois e usar **Aura Pulse (+1)**. | Gasta **5** pontos do Charnel Touch. O card tem o efeito *Charnel Aura (+1)* para aplicar. |
| [ ] 5.9 | Aplicar o efeito nos alvos pelo card. | Cada thrall recebe o efeito: CA +1; +1 em ataques e dano (corpo a corpo, à distância, mágicos); +1 em testes de habilidade, perícias e resistência. |
| [ ] 5.10 | Repetir com **(+2)** e **(+3)**. | Gastam **10** e **15** pontos. Bônus +2 e +3. |
| [ ] 5.11 | Pool menor que o custo. | Aviso; nada é gasto. |

## 6. Nível 5: Animate Dead e Critical Spellcasting

| ID | Passos | Resultado esperado |
|---|---|---|
| [ ] 6.1 | Subir para o 5. | Ganha **Critical Spellcasting**, **Animate Dead (Necromancer)** e a magia **Animate Dead** sempre preparada. Magias do Overlord: **Haste** e **Slow**. |
| [ ] 6.2 | Abrir a magia Animate Dead. | Tempo de conjuração **1 ação**; 3 perfis: Skeleton, Spirit, Zombie. |
| [ ] 6.3 | Conjurar com espaço de **3º nível**. | Gasta o espaço, invoca **1** criatura do perfil escolhido, colocada já na conjuração. |
| [ ] 6.4 | Usar a feature **Animate Dead (Necromancer) → Cast Animate Dead**. | Abre o mesmo fluxo da magia (escolha de espaço e de perfil). **Não** posta um card separado da feature. |
| [ ] 6.5 | Arrastar também o Animate Dead do SRD (compêndio de magias do dnd5e) e repetir o 6.4. | Continua conjurando a **versão do módulo** (1 ação, perfis de thrall). |
| [ ] 6.6 | Deletar a magia do módulo do personagem e usar o atalho. | Aviso "Animate Dead spell not found…". Depois disso, restaure a magia (refaça o advancement ou arraste do compêndio do módulo). |
| [ ] 6.7 | Escalas no nível 5. | Thralls-max **2**, CR total **1**. Animate Thralls agora oferece **Bone Beast** e **Gorger**. |

### Improved Critical (crítico em 19+)
| ID | Passos | Resultado esperado |
|---|---|---|
| [ ] 6.8 | Ficha → Special Traits / flags. | **Spell Critical Threshold = 19** (vem do efeito do Critical Spellcasting). |
| [ ] 6.9 | Forçar **19** (0.91) e fazer um ataque de magia (ex.: arraste *Fire Bolt* do SRD). | O ataque é **crítico**. |
| [ ] 6.10 | Forçar **19** e usar **Charnel Touch → Strike**. | O ataque é **crítico** (antes da v1.1.0 só critava no 20). |
| [ ] 6.11 | Forçar **18**. | Ataque **normal** (ainda não é o nível 14). |
| [ ] 6.12 | Ataque com arma comum (ex.: Dagger) com **19**. | **Não** é crítico (a regra é só para ataques mágicos). |

### Critical Failure (1 natural na resistência)
| ID | Passos | Resultado esperado |
|---|---|---|
| [ ] 6.13 | Mirar no Alvo e conjurar uma magia de **resistência com dano** (ex.: *Thunderwave* ou o truque *Sacred Flame* do SRD). No card da magia, clicar no botão de **teste de resistência** do Alvo com o d20 forçado em **1** (0.01). | Aparece o card **Critical Spellcasting**, sussurrado para os donos do necromante: "rolled a 1 … Critical Failure", com o botão **Roll Critical Damage**. |
| [ ] 6.14 | Restaurar o dado e clicar em **Roll Critical Damage**. | Sai uma rolagem de dano com **todos os dados dobrados**. O botão vira **Rolled** e fica desativado (também depois de recarregar a página). |
| [ ] 6.15 | Repetir com a magia **em nível maior** (ex.: Thunderwave com espaço de 2º). | O dano crítico inclui os dados extras do nível maior (ex.: Thunderwave nível 2 = 3d8 → crítico **6d8**). |
| [ ] 6.16 | Magia de resistência **sem dano** (*Hold Person*) com 1 natural. | O card diz "This spell has no damage component", **sem botão**. |
| [ ] 6.17 | Resistência com d20 = **2**. | **Nenhum** card (só no nível 14). |
| [ ] 6.18 | Resistência com 1 natural rolada pela **ficha** do Alvo (fora do card da magia). | **Nenhum** card. É esperado: a detecção depende do botão do card. |
| [ ] 6.19 | Resistência com 1 natural contra magia de **outro** personagem sem a feature. | **Nenhum** card. |

## 7. Níveis 6 a 9

| ID | Passos | Resultado esperado |
|---|---|---|
| [ ] 7.1 | Nível 6 (Overlord): **Despotic Discourse**. | Deception, Intimidation e Persuasion ganham **+3** (INT). Com INT 10 o bônus vira **+1** (mínimo). |
| [ ] 7.2 | Nível 7: **Improved Thralls** e magias **Compulsion** e **Confusion**. | Feature presente (descritiva). Thralls-max **3**. Animate Thralls oferece **Deadnaught**. |
| [ ] 7.3 | Invocar o **Deadnaught** e rolar o Warhammer. | Bônus = **ataque mágico do necromante**. |
| [ ] 7.4 | Nível 7: conjurar Animate Dead com espaço de **4º nível**. | Invoca **3** criaturas. |
| [ ] 7.5 | Nível 9: magias **Dominate Person** e **Geas**; Animate Thralls oferece **Bloodlurk**; CR total **2**. | Tudo presente. |
| [ ] 7.6 | Invocar o **Bloodlurk** e usar o **Blood Splash** num alvo. | A CD é a **CD de magia do necromante** (8 + prof. + INT), não 13. |
| [ ] 7.7 | Conjurar Animate Dead com espaço de **5º nível**. | Invoca **5** criaturas. |

## 8. Níveis 10 a 20

### Sacrificial Thralls (Overlord 10)
| ID | Passos | Resultado esperado |
|---|---|---|
| [ ] 8.1 | Subir para o 10. | Ganha **Sacrificial Thralls**, uso **1/1**. Atividades **Redirect Attack** e **Restore Use (Spell Slot)**. |
| [ ] 8.2 | Usar **Restore Use (Spell Slot)** com o uso disponível. | Aviso "already available"; **nenhum espaço gasto**. |
| [ ] 8.3 | Usar **Redirect Attack**. | Reação; uso **0/1**. |
| [ ] 8.4 | Usar Redirect Attack de novo. | Bloqueado por falta de uso. |
| [ ] 8.5 | Usar **Restore Use (Spell Slot)**. | O slider diz **"Spell slot (1 = level 2, 2 = level 3, …)"**. Ao escolher 1, gasta um espaço de **2º nível** e o uso volta a **1/1**. |
| [ ] 8.6 | Gastar o uso, repetir o 8.5 e **desmarcar** o consumo do espaço no diálogo. | O uso **não** volta (sem espaço gasto, sem restauração). |
| [ ] 8.7 | Gastar o uso e fazer **Short Rest**. | O uso volta. |

### Improved Critical Spellcasting (14)
| ID | Passos | Resultado esperado |
|---|---|---|
| [ ] 8.8 | Subir para o 14. | **Spell Critical Threshold = 18**. |
| [ ] 8.9 | Ataques de magia e Charnel Touch com d20 = **18**. | **Críticos**. |
| [ ] 8.10 | Resistência contra magia com d20 = **2** (0.06). | Card de Critical Failure com o subtítulo "1 or 2 on the save". |

### Undying Servitude (18)
| ID | Passos | Resultado esperado |
|---|---|---|
| [ ] 8.11 | Subir para o 18. | **Undying Servitude**, uso **1/1**. Atividades **Save Thrall** e **Restore Use (Spell Slot)**. |
| [ ] 8.12 | Pôr um thrall com **0 PV**, mirar nele e usar **Save Thrall**. | Reação; uso 0/1; cura de **37** (1 + 2 × 18). Aplicada pelo card, o thrall fica com 37 PV. |
| [ ] 8.13 | **Restore Use (Spell Slot)**. | Slider "1 = level 3"; gasta um espaço de **3º+**; uso volta. |
| [ ] 8.14 | Short Rest com o uso gasto. | **Não** volta. **Long Rest** → volta. |

### Lichdom (20)
| ID | Passos | Resultado esperado |
|---|---|---|
| [ ] 8.15 | Subir para o 20. | Ganha **Lichdom** e, no Overlord, **Lichdom: Tyrant**. O advancement concede as imunidades. |
| [ ] 8.16 | Cabeçalho e traços da ficha. | Tipo **Undead**; **Truesight 120 ft**; imunidade a dano **Necrotic** e **Poison**; imunidade às condições **Exhaustion** e **Poisoned**. |
| [ ] 8.17 | Console. | Nenhum aviso de compatibilidade sobre `senses.truesight`. |

### Tabela de progressão (conferir nos níveis indicados)
| Nível | Truques | Preparadas | Thralls | CR total |
|---|---|---|---|---|
| [ ] 1 | 3 | 4 | — | — |
| [ ] 2 | 3 | 5 | 1 | 1/4 |
| [ ] 3 | 3 | 6 | 2 | 1/2 |
| [ ] 4 | 4 | 7 | 2 | 1/2 |
| [ ] 5 | 4 | 9 | 2 | 1 |
| [ ] 9 | 4 | 14 | 3 | 2 |
| [ ] 10 | 5 | 15 | 3 | 2 |
| [ ] 11 | 5 | 16 | 4 | 2 |
| [ ] 13 | 5 | 17 | 4 | 3 |
| [ ] 15 | 5 | 18 | 5 | 3 |
| [ ] 17 | 5 | 19 | 5 | 4 |
| [ ] 19 | 5 | 21 | 6 | 4 |
| [ ] 20 | 5 | 22 | 6 | 4 |

ASIs nos níveis **4, 8, 12 e 16**; Epic Boon no **19**.

## 9. Charnel Aura com DAE + Times-Up

| ID | Passos | Resultado esperado |
|---|---|---|
| [ ] 9.1 | Ativar DAE e Times-Up. Montar um combate com o necromante, 2 thralls e o Alvo. | — |
| [ ] 9.2 | No turno do necromante, aplicar Aura Pulse (+2) nos thralls. | Efeito ativo nos dois. |
| [ ] 9.3 | Avançar os turnos até **começar o próximo turno do necromante**. | O efeito é **removido sozinho** dos thralls. |
| [ ] 9.4 | Sem DAE: repetir. | O efeito aparece como expirado, mas **continua** na ficha (remover à mão). É o comportamento documentado. |

## 10. Jogador (permissões e vários clientes)

| ID | Passos | Resultado esperado |
|---|---|---|
| [ ] 10.1 | Dar o necromante ao usuário jogador (Owner). Nas configurações do dnd5e, ativar **Allow Summoning**; nas permissões do Foundry, dar ao jogador **Create New Actors** e **Create New Tokens**. | — |
| [ ] 10.2 | Logado como jogador, invocar um thrall pelo Animate Thralls. | Funciona sem ajuda do GM. |
| [ ] 10.3 | Sem essas permissões, repetir. | O dnd5e bloqueia com um aviso (comportamento do sistema, não do módulo). |
| [ ] 10.4 | Com GM e jogador online, provocar uma Critical Failure. | **Um** card só, sussurrado para os donos. |
| [ ] 10.5 | O jogador clica em Roll Critical Damage. | Funciona; o botão vira "Rolled". |

## 11. Idioma

| ID | Passos | Resultado esperado |
|---|---|---|
| [ ] 11.1 | Trocar o idioma do Foundry para **Português (Brasil)** e recarregar. | — |
| [ ] 11.2 | Repetir os testes 3.6, 5.3 e 8.5. | Os rótulos aparecem como **"Pontos a Gastar"**, **"Nível do Espaço de Magia"** e **"Espaço de magia (1 = nível 2, …)"**. |
| [ ] 11.3 | Repetir 5.5, 5.6, 6.13 e 8.2. | As mensagens do módulo saem em português. |
| [ ] 11.4 | Voltar para inglês. | Tudo volta ao inglês. |

> Os textos das features e dos thralls (descrições) continuam em inglês: é conteúdo do livro, não mensagem do módulo.

## 12. Atualização

| ID | Passos | Resultado esperado |
|---|---|---|
| [ ] 12.1 | Em **Add-on Modules**, clicar em **Check for Updates**. | Nenhuma atualização (já está na última). Quando sair uma versão nova, ela deve aparecer aqui. |

---

## Como reportar uma falha
Para cada falha, anote:
- o **ID** do teste;
- o que aconteceu × o que era esperado;
- erros do console (F12), copiados em texto;
- as versões do Foundry, do dnd5e e do módulo.
