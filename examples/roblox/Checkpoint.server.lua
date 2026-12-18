-- DG IA | Exemplo Roblox Studio (Luau)
-- Requer uma pasta Workspace.Checkpoints com Parts de checkpoint.
-- O progresso deste exemplo dura somente durante a sessão do servidor.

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
