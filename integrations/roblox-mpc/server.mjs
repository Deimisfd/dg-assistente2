import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { generateRobloxProject, validateRobloxProject } from "./game-generator.mjs";

const server = new McpServer({
  name: "dg-ia-roblox-mpc",
  version: "1.0.0"
});

const safeName = (value) => value.replace(/[^\w -]/g, "").trim().slice(0, 40) || "DG_Mapa";
const themes = ["cidade", "floresta", "deserto", "neve", "ilhas", "obby"];
const styles = ["plataforma", "aventura", "coletar-moedas", "obby"];

server.tool(
  "roblox_generate_map_script",
  "Gera um script Luau limitado para criar um mapa-base no Roblox Studio. Retorna código para revisão e execução manual no Studio.",
  {
    mapName: z.string().min(1).max(40).default("DG_Mapa"),
    theme: z.enum(themes).default("cidade"),
    size: z.enum(["pequeno", "medio", "grande"]).default("medio"),
    addSpawn: z.boolean().default(true)
  },
  async ({ mapName, theme, size, addSpawn }) => {
    const name = safeName(mapName);
    const dimensions = { pequeno: 180, medio: 320, grande: 500 }[size];
    const ground = {
      cidade: "Medium stone grey",
      floresta: "Earth green",
      deserto: "Brick yellow",
      neve: "Institutional white",
      ilhas: "Bright blue",
      obby: "Dark stone grey"
    }[theme];
    const code = `-- DG IA • MPC Roblox: mapa-base Roblox Studio
-- Revise este script antes de executar no Command Bar do Studio.
local Workspace = game:GetService("Workspace")
local old = Workspace:FindFirstChild(${JSON.stringify(name)})
if old then old:Destroy() end
local map = Instance.new("Folder")
map.Name = ${JSON.stringify(name)}
map.Parent = Workspace

local function part(name, size, position, color, material)
  local p = Instance.new("Part")
  p.Name = name
  p.Size = size
  p.Position = position
  p.Anchored = true
  p.Color = BrickColor.new(color).Color
  p.Material = material or Enum.Material.SmoothPlastic
  p.TopSurface = Enum.SurfaceType.Smooth
  p.BottomSurface = Enum.SurfaceType.Smooth
  p.Parent = map
  return p
end

part("Ground", Vector3.new(${dimensions}, 8, ${dimensions}), Vector3.new(0, -4, 0), ${JSON.stringify(ground)}, Enum.Material.Grass)
local edge = ${dimensions / 2}
for i = -1, 1 do
  for j = -1, 1 do
    if not (i == 0 and j == 0) then
      part("Landmark_" .. (i + 2) .. "_" .. (j + 2), Vector3.new(24, 18, 24), Vector3.new(i * edge * 0.55, 9, j * edge * 0.55), "Medium stone grey")
    end
  end
end
${addSpawn ? 'local spawn = Instance.new("SpawnLocation")\nspawn.Name = "PlayerSpawn"\nspawn.Size = Vector3.new(12, 1, 12)\nspawn.Position = Vector3.new(0, 1, 0)\nspawn.Anchored = true\nspawn.Neutral = true\nspawn.Parent = map' : '-- SpawnLocation não solicitado.'}
print("Mapa-base criado: " .. map.Name)
`;
    return { content: [{ type: "text", text: code }] };
  }
);

server.tool(
  "roblox_generate_game_script",
  "Gera um sistema inicial Luau para um jogo Roblox simples. Retorna código para revisão e instalação manual no Roblox Studio.",
  {
    gameName: z.string().min(1).max(40).default("DG_Game"),
    style: z.enum(styles).default("obby"),
    difficulty: z.enum(["facil", "medio", "dificil"]).default("medio")
  },
  async ({ gameName, style, difficulty }) => {
    const name = safeName(gameName);
    const count = { facil: 6, medio: 10, dificil: 14 }[difficulty];
    const code = `-- DG IA • MPC Roblox: sistema inicial de jogo
-- Tipo: ${style} | Dificuldade: ${difficulty}
-- Coloque este Script em ServerScriptService e teste em uma cópia do projeto.
local Players = game:GetService("Players")
local Workspace = game:GetService("Workspace")
local folder = Workspace:FindFirstChild("DG_Gameplay") or Instance.new("Folder")
folder.Name = "DG_Gameplay"
folder.Parent = Workspace

local function makePart(name, size, position, color)
  local p = Instance.new("Part")
  p.Name = name
  p.Size = size
  p.Position = position
  p.Anchored = true
  p.BrickColor = BrickColor.new(color)
  p.Parent = folder
  return p
end

local scoreName = "DG_Pontos"
Players.PlayerAdded:Connect(function(player)
  local stats = Instance.new("Folder")
  stats.Name = "leaderstats"
  stats.Parent = player
  local score = Instance.new("IntValue")
  score.Name = scoreName
  score.Value = 0
  score.Parent = stats
end)

${style === "coletar-moedas" ? `for i = 1, ${count * 3} do
  local coin = makePart("Moeda_" .. i, Vector3.new(2, 2, 2), Vector3.new((i % 8) * 12 - 42, 4, math.floor(i / 8) * 12), "New Yeller")
  coin.Shape = Enum.PartType.Ball
  coin.Touched:Connect(function(hit)
    local player = Players:GetPlayerFromCharacter(hit.Parent)
    if player and coin.Parent then
      local stats = player:FindFirstChild("leaderstats")
      local score = stats and stats:FindFirstChild(scoreName)
      if score then score.Value += 1 end
      coin:Destroy()
    end
  end)
end` : style === "obby" ? `for i = 1, ${count} do
  makePart("Plataforma_" .. i, Vector3.new(14, 2, 14), Vector3.new((i - 1) * 18, 5 + (i % 3) * 3, 0), i % 2 == 0 and "Bright blue" or "Bright green")
end
local finish = makePart("Chegada", Vector3.new(18, 2, 18), Vector3.new(${count * 18}, 8, 0), "New Yeller")
finish.Touched:Connect(function(hit)
  local player = Players:GetPlayerFromCharacter(hit.Parent)
  if player then
    local stats = player:FindFirstChild("leaderstats")
    local score = stats and stats:FindFirstChild(scoreName)
    if score then score.Value += 10 end
  end
end)` : `for i = 1, ${count} do
  makePart("Area_" .. i, Vector3.new(24, 2, 24), Vector3.new((i - 1) * 28, 0, 0), i % 2 == 0 and "Bright blue" or "Earth green")
end`}
print(${JSON.stringify(name)} .. " — estrutura inicial criada. Personalize e teste no Studio.")
`;
    return { content: [{ type: "text", text: code }] };
  }
);

server.tool(
  "roblox_generate_game_plan",
  "Cria um plano técnico de jogo Roblox com estrutura de pastas, sistemas, responsabilidades cliente/servidor, persistência, segurança e testes. Não publica nem executa o jogo.",
  {
    gameName: z.string().min(1).max(40).default("DG_Game"),
    genre: z.enum(["obby","aventura","simulador","rpg","sobrevivencia","corrida","coleta","terror_leve"]).default("aventura"),
    multiplayer: z.boolean().default(true),
    persistence: z.boolean().default(true),
    target: z.enum(["mobile","desktop","cross-platform"]).default("cross-platform")
  },
  async ({ gameName, genre, multiplayer, persistence, target }) => {
    const name = safeName(gameName);
    const plan = [
      "# Plano de desenvolvimento: " + name,
      "",
      "- Gênero: " + genre,
      "- Público/plataforma: " + target,
      "- Multijogador: " + (multiplayer ? "sim" : "não"),
      "- Persistência de progresso: " + (persistence ? "planejada" : "não solicitada"),
      "",
      "## Estrutura sugerida no Roblox Studio",
      "- ReplicatedStorage/Shared: configurações e módulos compartilhados sem segredos.",
      "- ReplicatedStorage/Remotes: RemoteEvents e RemoteFunctions com validação no servidor.",
      "- ServerScriptService/Services: regras de jogo, pontuação, inventário e validação.",
      "- ServerStorage/Assets: modelos e recursos que não devem ser replicados ao cliente.",
      "- StarterPlayer/StarterPlayerScripts: controles e interface local.",
      "- StarterGui: telas, menus, HUD e acessibilidade.",
      "",
      "## Sistemas e regras",
      "1. Defina o ciclo principal de jogo e a condição de vitória/objetivo.",
      "2. Separe interface e efeitos locais das regras autoritativas no servidor.",
      "3. Valide no servidor toda recompensa, moeda, dano, compra e teleporte.",
      "4. Limite frequência e tamanho dos pedidos enviados por RemoteEvents.",
      "5. Trate entrada e saída de jogadores, respawn, desconexão e falhas de rede.",
      persistence
        ? "6. Para progresso salvo, use DataStoreService somente no servidor, com pcall, tentativas limitadas, UpdateAsync e tratamento de limite de requisições."
        : "6. O progresso será temporário; não grave dados persistentes sem solicitar.",
      "",
      "## Desempenho e qualidade",
      "- Prefira streaming e carregamento por área em mapas grandes.",
      "- Evite loops por frame no servidor quando eventos forem suficientes.",
      "- Use CollectionService para agrupar objetos com o mesmo comportamento.",
      "- Teste em servidor local com múltiplos clientes e dispositivos móveis.",
      "",
      "## Critérios de aceite",
      "- Nenhum cliente consegue conceder a si próprio itens ou pontuação.",
      "- Respawn e reconexão não quebram o estado da partida.",
      "- Interface funciona em resoluções pequenas e grandes.",
      "- Erros e falhas de salvamento são registrados sem expor dados privados.",
      "- Faça cópia de segurança antes de executar scripts gerados."
    ].join("\n");
    return { content: [{ type: "text", text: plan }] };
  }
);


server.tool(
  "roblox_generate_complete_project",
  "Gera um projeto inicial Roblox Studio com arquivos Luau separados para configuração, lógica segura no servidor e HUD local. Retorna os conteúdos para revisão e instalação manual; não publica a experiência.",
  {
    gameName: z.string().min(1).max(40).default("DG_Game"),
    genre: z.enum(["obby", "coleta", "aventura", "simulador"]).default("obby"),
    difficulty: z.enum(["facil", "medio", "dificil"]).default("medio"),
    targetCoins: z.number().int().min(5).max(40).default(16)
  },
  async (options) => {
    const project = generateRobloxProject(options);
    const errors = validateRobloxProject(project);
    if (errors.length) {
      return { isError: true, content: [{ type: "text", text: "Falha na validação do scaffold: " + errors.join("; ") }] };
    }
    const output = [
      "# Projeto Roblox gerado: " + project.gameName,
      "",
      "Gênero: " + project.genre + " | Dificuldade: " + project.difficulty,
      "",
      project.readme,
      "",
      ...project.files.flatMap((file) => [
        "",
        "## Arquivo: " + file.path,
        "```lua",
        file.content,
        "```"
      ])
    ].join("\n");
    return { content: [{ type: "text", text: output }] };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
