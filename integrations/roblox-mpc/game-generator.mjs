/**
 * DG IA — Roblox project generator (MCP)
 *
 * Produces reviewable Luau source files for Roblox Studio.
 * It does not publish, execute, or upload a Roblox experience.
 * Generated code is a starter scaffold and must be tested in Studio.
 */

const cleanName = (value) =>
  String(value || "DG_Game")
    .replace(/[^a-zA-Z0-9 _-]/g, "")
    .trim()
    .slice(0, 40) || "DG_Game";

const allowedGenres = new Set(["obby", "coleta", "aventura", "simulador"]);
const allowedDifficulties = new Set(["facil", "medio", "dificil"]);

function quoteLuau(value) {
  return JSON.stringify(String(value));
}

function buildConfig({ gameName, genre, difficulty, targetCoins }) {
  return `-- ReplicatedStorage/DGConfig.lua
-- Configuração compartilhada. Não coloque segredos neste módulo.
local Config = {}

Config.GameName = ${quoteLuau(gameName)}
Config.Genre = ${quoteLuau(genre)}
Config.Difficulty = ${quoteLuau(difficulty)}
Config.TargetCoins = ${targetCoins}
Config.CoinReward = 1
Config.FinishReward = 10

return Config
`;
}

function buildServer({ gameName, genre, targetCoins }) {
  return `-- ServerScriptService/DGGame.server.lua
-- Servidor autoritativo: pontuação e recompensas são calculadas aqui.
-- Instale DGConfig.lua em ReplicatedStorage antes de executar.
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Workspace = game:GetService("Workspace")

local Config = require(ReplicatedStorage:WaitForChild("DGConfig"))
local root = Workspace:FindFirstChild("DGGenerated")
if root then root:Destroy() end
root = Instance.new("Folder")
root.Name = "DGGenerated"
root.Parent = Workspace

local function makePart(name, size, position, color, material)
    local part = Instance.new("Part")
    part.Name = name
    part.Size = size
    part.Position = position
    part.Anchored = true
    part.Color = color
    part.Material = material or Enum.Material.SmoothPlastic
    part.TopSurface = Enum.SurfaceType.Smooth
    part.BottomSurface = Enum.SurfaceType.Smooth
    part.Parent = root
    return part
end

local function getScore(player)
    local stats = player:FindFirstChild("leaderstats")
    return stats and stats:FindFirstChild("DG_Pontos")
end

Players.PlayerAdded:Connect(function(player)
    local stats = Instance.new("Folder")
    stats.Name = "leaderstats"
    stats.Parent = player

    local score = Instance.new("IntValue")
    score.Name = "DG_Pontos"
    score.Value = 0
    score.Parent = stats
end)

-- Mapa inicial simples; personalize modelos e decoração no Studio.
makePart("Base", Vector3.new(220, 4, 160), Vector3.new(0, -2, 0),
    Color3.fromRGB(72, 145, 88), Enum.Material.Grass)

local spawn = Instance.new("SpawnLocation")
spawn.Name = "DG_Spawn"
spawn.Size = Vector3.new(12, 1, 12)
spawn.Position = Vector3.new(-90, 1, 0)
spawn.Anchored = true
spawn.Neutral = true
spawn.Parent = root

local collected = {}
local coinCount = math.clamp(Config.TargetCoins, 5, 40)

for index = 1, coinCount do
    local x = -65 + ((index - 1) % 8) * 18
    local z = -45 + math.floor((index - 1) / 8) * 24
    local coin = makePart("DG_Coin_" .. index, Vector3.new(3, 3, 3),
        Vector3.new(x, 4, z), Color3.fromRGB(255, 210, 40), Enum.Material.Neon)
    coin.Shape = Enum.PartType.Ball
    coin.CanCollide = false

    coin.Touched:Connect(function(hit)
        local character = hit:FindFirstAncestorOfClass("Model")
        local player = character and Players:GetPlayerFromCharacter(character)
        if not player or collected[coin] then return end
        local score = getScore(player)
        if not score then return end

        -- Debounce no servidor impede múltiplas recompensas pela mesma moeda.
        collected[coin] = true
        score.Value += Config.CoinReward
        coin:Destroy()
    end)
end

local finish = makePart("DG_Finish", Vector3.new(16, 2, 16),
    Vector3.new(92, 2, 0), Color3.fromRGB(60, 220, 120), Enum.Material.Neon)
local finished = {}

finish.Touched:Connect(function(hit)
    local character = hit:FindFirstAncestorOfClass("Model")
    local player = character and Players:GetPlayerFromCharacter(character)
    if not player or finished[player] then return end
    local score = getScore(player)
    if not score then return end

    finished[player] = true
    score.Value += Config.FinishReward
end)

Players.PlayerRemoving:Connect(function(player)
    finished[player] = nil
end)

print("[DG IA] ${gameName} iniciado | gênero: ${genre}")
`;
}

function buildClient({ gameName }) {
  return `-- StarterPlayer/StarterPlayerScripts/DGClient.client.lua
-- Interface local simples; não controla pontuação nem recompensas.
local Players = game:GetService("Players")
local player = Players.LocalPlayer

local gui = Instance.new("ScreenGui")
gui.Name = "DGGameHUD"
gui.ResetOnSpawn = false
gui.Parent = player:WaitForChild("PlayerGui")

local label = Instance.new("TextLabel")
label.Name = "Title"
label.Size = UDim2.fromOffset(320, 48)
label.Position = UDim2.fromOffset(16, 16)
label.BackgroundColor3 = Color3.fromRGB(18, 25, 38)
label.BackgroundTransparency = 0.12
label.TextColor3 = Color3.fromRGB(255, 255, 255)
label.TextScaled = true
label.Font = Enum.Font.GothamBold
label.Text = ${quoteLuau(gameName)}
label.Parent = gui

local scoreLabel = Instance.new("TextLabel")
scoreLabel.Name = "Score"
scoreLabel.Size = UDim2.fromOffset(220, 36)
scoreLabel.Position = UDim2.fromOffset(16, 70)
scoreLabel.BackgroundColor3 = Color3.fromRGB(18, 25, 38)
scoreLabel.TextColor3 = Color3.fromRGB(255, 225, 90)
scoreLabel.TextScaled = true
scoreLabel.Font = Enum.Font.Gotham
scoreLabel.Text = "Pontos: 0"
scoreLabel.Parent = gui

local function connectScore()
    local stats = player:WaitForChild("leaderstats", 20)
    local score = stats and stats:WaitForChild("DG_Pontos", 20)
    if not score then return end
    local function refresh()
        scoreLabel.Text = "Pontos: " .. tostring(score.Value)
    end
    refresh()
    score:GetPropertyChangedSignal("Value"):Connect(refresh)
end

task.spawn(connectScore)
`;
}

export function generateRobloxProject(options = {}) {
  const gameName = cleanName(options.gameName);
  const genre = allowedGenres.has(options.genre) ? options.genre : "obby";
  const difficulty = allowedDifficulties.has(options.difficulty) ? options.difficulty : "medio";
  const targetCoins = Math.max(5, Math.min(40, Number(options.targetCoins) || 16));

  const files = [
    {
      path: "ReplicatedStorage/DGConfig.lua",
      content: buildConfig({ gameName, genre, difficulty, targetCoins })
    },
    {
      path: "ServerScriptService/DGGame.server.lua",
      content: buildServer({ gameName, genre, targetCoins })
    },
    {
      path: "StarterPlayer/StarterPlayerScripts/DGClient.client.lua",
      content: buildClient({ gameName })
    }
  ];

  const readme = [
    "# " + gameName,
    "",
    "Projeto inicial gerado pelo DG IA para Roblox Studio.",
    "",
    "- Gênero: " + genre,
    "- Dificuldade declarada: " + difficulty,
    "- Moedas iniciais: " + targetCoins,
    "",
    "## Instalação",
    "1. Abra uma experiência vazia no Roblox Studio.",
    "2. Crie os diretórios indicados pelos caminhos dos arquivos.",
    "3. Coloque DGConfig.lua em ReplicatedStorage.",
    "4. Coloque DGGame.server.lua em ServerScriptService.",
    "5. Coloque DGClient.client.lua em StarterPlayer/StarterPlayerScripts.",
    "6. Execute Test > Start com mais de um cliente e confira o Output.",
    "",
    "## Limitações e validação",
    "- Este é um scaffold funcional inicial, não um jogo final completo.",
    "- O projeto não inclui salvamento persistente, compras, monetização ou publicação.",
    "- Revise e teste colisões, interface, desempenho e comportamento multiplayer.",
    "- Recompensas são concedidas pelo servidor; não confie em valores enviados pelo cliente.",
    "- Faça backup antes de substituir scripts de uma experiência existente."
  ].join("\n");

  return { gameName, genre, difficulty, targetCoins, files, readme };
}

export function validateRobloxProject(project) {
  const errors = [];
  if (!project || !Array.isArray(project.files)) return ["Projeto inválido."];
  const paths = new Set();
  for (const file of project.files) {
    if (!file || typeof file.path !== "string" || typeof file.content !== "string") {
      errors.push("Arquivo com estrutura inválida.");
      continue;
    }
    if (paths.has(file.path)) errors.push("Caminho duplicado: " + file.path);
    paths.add(file.path);
    if (!file.content.trim()) errors.push("Arquivo vazio: " + file.path);
  }
  for (const required of [
    "ReplicatedStorage/DGConfig.lua",
    "ServerScriptService/DGGame.server.lua",
    "StarterPlayer/StarterPlayerScripts/DGClient.client.lua"
  ]) {
    if (!paths.has(required)) errors.push("Arquivo obrigatório ausente: " + required);
  }
  return errors;
}
