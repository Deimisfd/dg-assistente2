# Criação de jogos e aplicativos com DG IA

A DG IA pode ajudar a planejar projetos, escrever código, explicar erros e criar arquivos iniciais. O código gerado precisa ser revisado, testado no ambiente original e adaptado ao projeto real.

## Roblox Studio

- Linguagem: Luau (dialeto de Lua usado pelo Roblox).
- Ambiente: Roblox Studio.
- Tipos de projeto: obby, simuladores, experiências de exploração, minijogos, interfaces e sistemas de pontuação.
- O DG IA pode gerar scripts `.lua` / `.luau`, explicar onde inserir cada script e sugerir testes.
- Publicação exige conta Roblox e ação do criador no Roblox Studio; o DG IA não deve publicar sem autorização explícita.

### Exemplo de script: checkpoints simples

Arquivo de exemplo: `examples/roblox/Checkpoint.server.lua`.

Coloque Parts de checkpoint dentro de uma pasta chamada `Checkpoints` no Workspace. Este script registra o último checkpoint tocado e reposiciona o personagem quando ele reaparece. Teste em uma experiência de desenvolvimento antes de publicar.

```lua
local Players = game:GetService("Players")
local checkpointsFolder = workspace:WaitForChild("Checkpoints")
local savedCheckpoint = {}

local function connectCheckpoint(part)
    if not part:IsA("BasePart") then
        return
    end

    part.Touched:Connect(function(hit)
        local character = hit:FindFirstAncestorOfClass("Model")
        local player = character and Players:GetPlayerFromCharacter(character)
        if player then
            savedCheckpoint[player.UserId] = part
        end
    end)
end

for _, item in ipairs(checkpointsFolder:GetChildren()) do
    connectCheckpoint(item)
end

checkpointsFolder.ChildAdded:Connect(connectCheckpoint)

Players.PlayerAdded:Connect(function(player)
    player.CharacterAdded:Connect(function(character)
        local checkpoint = savedCheckpoint[player.UserId]
        if not checkpoint or not checkpoint.Parent then
            return
        end

        local root = character:WaitForChild("HumanoidRootPart", 10)
        if root then
            character:PivotTo(checkpoint.CFrame + Vector3.new(0, 4, 0))
        end
    end)
end)

Players.PlayerRemoving:Connect(function(player)
    savedCheckpoint[player.UserId] = nil
end)
```

Este exemplo mantém o checkpoint apenas durante a sessão do servidor; não grava progresso permanente entre sessões.

## Outros jogos

A geração de código pode ser orientada ao motor escolhido, por exemplo:

- Godot: GDScript e cenas.
- Unity: C# e componentes.
- Unreal Engine: C++ e Blueprints (documentação e lógica).
- Jogos web: JavaScript/TypeScript, Canvas e WebGL.
- Jogos Python: Pygame e bibliotecas relacionadas.

A disponibilidade de SDKs, versões e dependências deve ser verificada antes de afirmar que um projeto compila.

## Aplicativos

A DG IA pode auxiliar com protótipos e scripts para aplicações web, Android, Windows, macOS e Linux. Cada destino precisa de seu próprio processo de build, assinatura, permissões e testes.

## Fluxo recomendado

1. Descrever o jogo ou aplicativo e o público.
2. Escolher a plataforma e a tecnologia.
3. Criar a estrutura e os arquivos.
4. Gerar os scripts com comentários.
5. Testar no editor/SDK oficial.
6. Corrigir os erros a partir dos logs reais.
7. Fazer build e validar o pacote antes de distribuir.


## Planejamento avançado com o MCP Roblox

O servidor em `integrations/roblox-mpc/server.mjs` também oferece a ferramenta `roblox_generate_game_plan`. Ela organiza o início de um projeto por gênero e plataforma-alvo e descreve:
- estrutura sugerida de pastas e módulos no Roblox Studio;
- separação entre interface/efeitos do cliente e regras autoritativas no servidor;
- validação de RemoteEvents e prevenção de recompensas controladas pelo cliente;
- persistência opcional com DataStoreService, tratamento de falhas e limites;
- desempenho, testes com múltiplos clientes e critérios de aceite.

O plano é uma especificação inicial, não cria nem publica automaticamente uma experiência. Os scripts gerados devem ser revisados e testados no Roblox Studio.
