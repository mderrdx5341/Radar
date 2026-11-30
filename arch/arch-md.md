# Radar — Архитектура проекта

## Class Diagram (Mermaid)

```mermaid
classDiagram
    class Point {
        +number x
        +number y
    }
    namespace Controllers {
        class EntityController {
            +any entity
            +getEntity() Entity
            +handleLeftClick(worldX, worldY) void
            +handleRightClick(worldX, worldY) void
            +handleMouseMove(worldX, worldY, isMouseDown) void
            +onDeselect() void
        }
        class RadarController {
            +SimpleRadar entity
            +handleRightClick(worldX, worldY) void
            +handleMouseMove(worldX, worldY, isMouseDown) void
            +onDeselect() void
        }
        class TurretController {
            +SimpleTurret entity
            +handleRightClick(worldX, worldY) void
        }
        class BuildingController {
            +SimpleBuilding entity
        }
    }

    namespace Entities {
        class SimpleInvader {
            +number x, y
            +number radius = 6
            +number hp = 100
            +number visibilityTimer
            +number spawnPointX
            +number moveAngle
            +Waypoint[] waypoints
            +SimpleTurret[] attackers
            +boolean isVisible
            +updateVisibility(deltaTime) void
            +moveDown() void
        }
        class SimpleRadar {
            +number x, y
            +string name
            +number visionRadius = 180
            +number detectionRadius = 180
            +number currentAngle
            +boolean isTrackingMouse
            +boolean isPowered
            +startTracking() void
            +stopTracking() void
            +setTargetDirection(targetX, targetY) void
            +rotate(deltaTime) void
            +scan(allInvaders, player) void
        }
        class SimpleTurret {
            +number x, y
            +string name
            +number attackRange = 70
            +number visionRadius = 45
            +SimpleInvader currentTarget
            +number currentAngle
            +number targetMoveX, targetMoveY
            +number magazineSize, currentAmmo
            +number attackInterval, attackTimer
            +boolean isReloading, isSupplied, hasPenalty
            +number reloadDuration, reloadTimer, reloadProgress
            +number idleReloadTimer, idleReloadDelay
            +moveTo(targetX, targetY) void
            +updateMovement(deltaTime) void
            +attack(allInvaders, deltaTime, hasGlobalRadar) void
        }
        class SimpleBuilding {
            <<abstract>>
            +number x, y
            +number radius = 24
            +number hp, maxHp
            +InfrastructureType type
            +string name
            +boolean isDestroyed
            +abstract update(deltaTime, gameContext) void
        }
        class PowerNode {
            +number powerRadius = 300
            +number connectedRadarsCount
            +number maxSafeLoad = 3
            +update(deltaTime) void
        }
        class RepairBay {
            +number repairRadius = 200
            +number connectedBuildingsCount
            +number maxSafeLoad = 3
            +update(deltaTime) void
        }
        class AmmoDepot {
            +number supplyRadius = 350
            +number connectedTurretsCount
            +number maxSafeLoad = 3
            +number maxHp = 120
            +update(deltaTime) void
        }
        class ResourceHarvester {
            +number incomeTimer
            +number incomeInterval = 4000
            +update(deltaTime, gameContext) void
        }
        class PlacementManager {
            +BuildType currentBuildType
            +selectBuilding(type) void
            +cancelBuilding() void
        }
        class RouteManager {
            +number[] spawnPoints
            +DiscoveredHazard[] discoveredHazards
            +getDiscoveredHazards() DiscoveredHazard[]
            +reportHazard(turret) void
            +reportSuccess(spawnX) void
        }
        class SpawnNode {
            +number x, y, index
            +TangentPathfinder pathfinder
            +boolean isSearching
            +SimpleBuilding currentTargetBuilding
            +getPathCopy() Waypoint[]
            +triggerRecalculate(hazards, buildings) void
            +instantRecalculate(hazards, buildings) void
            +processSearchTick(hazards) void
        }
    }

    namespace Render {
        class CanvasRenderer {
            -EnvironmentRenderer environmentRenderer
            -UIRenderer uiRenderer
            -RadarRenderer radarRenderer
            -TurretRenderer turretRenderer
            -InvaderRenderer invaderRenderer
            -PowerNodeRenderer powerNodeRenderer
            -RepairBayRenderer repairBayRenderer
            -ResourceHarvesterRenderer resourceHarvesterRenderer
            -AmmoDepotRenderer ammoDepotRenderer
            -DebugRenderer debugRenderer
            +render(state, camera, interfaceService) void
        }
        class EnvironmentRenderer {
            +clearScreen(width, height) void
            +drawGrid(mapWidth, mapHeight, gridSize) void
            +drawBasePerimeter(mapWidth) void
        }
        class DebugRenderer {
            +draw(invaders, hazards, spawnNodes, isDebugMode, isWaveDebug) void
        }
        class UIRenderer {
            +drawRightTelemetrySidebar(w, h, state) void
            +drawShopUI(w, h, isPaused) void
            +drawPauseOverlay(w, h) void
            +drawGhostBuilding(type, x, y) void
            +drawScoreUI(score) void
            +drawSelectedNameUI(w, name) void
            +drawGameOverOverlay(w, h, message) void
        }
        class DrawingUtils {
            <<static>>
            +drawCone(...) void
            +drawCircleArea(...) void
            +drawHealthBar(...) void
            +drawSelectionFrame(...) void
            +drawBar(...) void
            +drawLaserBeam(...) boolean
            +drawDestroyedBuilding(...) void
            +drawOctagonBuilding(...) void
            +drawLabel(...) void
            +drawHudText(...) void
            +drawReloadBar(...) void
            +drawInvaderBody(...) void
            +drawCaptureFrame(...) void
            +drawSquareBody(...) void
            +drawRoundBase(...) void
            +drawBuildingCore(...) void
        }
        class RadarRenderer {
            +draw(radar, selectedEntity) void
        }
        class TurretRenderer {
            +draw(turret, selectedEntity) void
        }
        class InvaderRenderer {
            +drawAll(invaders) void
        }
        class BuildingRenderer {
            +drawAll(buildings) void
        }
        class PowerNodeRenderer {
            +draw(building) void
        }
        class RepairBayRenderer {
            +draw(building) void
        }
        class AmmoDepotRenderer {
            +draw(building) void
        }
        class ResourceHarvesterRenderer {
            +draw(building) void
        }
        namespace UI {
            class GhostRenderer {
                +draw(type, x, y) void
            }
            class PauseRenderer {
                +draw(width) void
            }
            class ShopRenderer {
                +draw(scrWidth, scrHeight) void
            }
            class SidebarRenderer {
                +draw(scrWidth, scrHeight, state) void
            }
        }
    }

    namespace Services {
        class GameState {
            +Player player
            +EnemySwarm enemySwarm
            +InterfaceService interfaceService
            +number score
            +boolean isPaused, isGameOver
            +boolean isDebugMode, isWaveDebugMode
            +initSession() void
            +toggleDebugMode() void
            +toggleWaveDebugMode() void
            +update(deltaTime, input, collisionManager, worldMouse) void
        }
        class Player {
            +number gold
            +SimpleRadar[] radars
            +SimpleTurret[] turrets
            +SimpleBuilding[] buildings
            +PlacementManager placement
            +SimpleInvader[] activeTargets
            +initStartingUnits() void
            +clearActiveTargets() void
            +registerDetectedTarget(invader) void
            +tryPlaceBuilding(worldX, worldY) void
            +update(deltaTime, allInvaders) void
        }
        class EnemySwarm {
            +SimpleInvader[] invaders
            +RouteManager routeManager
            +SpawnNode[] spawnNodes
            +initSwarm() void
            +buildInitialFlightPlans(playerBuildings) void
            +update(deltaTime, collisionManager, playerBuildings) number
        }
        class CollisionManager {
            +checkSuicideStrikes(invader, buildings) boolean
        }
        class CameraSystem {
            +number x, y
            +clamp(canvasWidth, canvasHeight) void
            +screenToWorld(screenX, screenY) Point
            +update(canvasWidth, canvasHeight, input, isGameOver) void
        }
        class InputManager {
            +isKeyDown(code) boolean
            +isMouseButtonDown(button) boolean
            +getMousePosition() Point
            +onKeyPress(code, callback) void
            +onMouseClick(button, callback) void
            +onMouseUp(button, callback) void
        }
        class InterfaceService {
            +EntityController activeController
            +boolean isRightMouseDown
            +Point worldMouse
            +handleLeftClick(screenX, screenY, canvasHeight, camera, player, state) void
            +handleRightClick(screenX, screenY, camera, player) void
            +handleRightMouseUp() void
            +update(input, worldMouse) void
            +deselectCurrentEntity() void
        }
        class TangentPathfinder {
            +PathfinderNode[] openList
            +Set~string~ closedSet
            +PathfinderNode endNode
            +startNewSearch(startX, startY, targetX, targetY) void
            +searchStep(maxSteps, hazards) boolean
            +compileFinalPath(hazards) Waypoint[]
        }
    }

    %% CONTROLLER DEPENDENCIES
    RadarController ..|> EntityController : extends
    TurretController ..|> EntityController : extends
    BuildingController ..|> EntityController : extends

    %% ENTITY INHERITANCE
    PowerNode ..|> SimpleBuilding : extends
    RepairBay ..|> SimpleBuilding : extends
    AmmoDepot ..|> SimpleBuilding : extends
    ResourceHarvester ..|> SimpleBuilding : extends

    %% SERVICE DEPENDENCIES
    GameState --> Player : creates + updates
    GameState --> EnemySwarm : creates + updates
    GameState --> InterfaceService : creates + delegates
    GameState --> CollisionManager : passes to update()
    Player --> SimpleRadar : manages array + scans
    Player --> SimpleTurret : manages array + supplies
    Player --> SimpleBuilding : manages array + powers
    Player --> PlacementManager : delegates tryPlaceBuilding()
    EnemySwarm --> SimpleInvader : manages array
    EnemySwarm --> RouteManager : delegates pathfinding
    EnemySwarm --> SpawnNode : manages array
    EnemySwarm --> CollisionManager : passes to update()
    InterfaceService --> EntityController : holds activeController
    InterfaceService --> RadarController : creates on click
    InterfaceService --> TurretController : creates on click
    InterfaceService --> BuildingController : creates on click
    InputManager --> GameState : passes events to
    CameraSystem --> InputManager : reads mouse position

    %% RENDER DEPENDENCIES
    CanvasRenderer --> EnvironmentRenderer : delegates drawGrid
    CanvasRenderer --> UIRenderer : delegates HUD
    CanvasRenderer --> RadarRenderer : delegates draw
    CanvasRenderer --> TurretRenderer : delegates draw
    CanvasRenderer --> InvaderRenderer : delegates drawAll
    CanvasRenderer --> PowerNodeRenderer : delegates draw
    CanvasRenderer --> RepairBayRenderer : delegates draw
    CanvasRenderer --> AmmoDepotRenderer : delegates draw
    CanvasRenderer --> ResourceHarvesterRenderer : delegates draw
    CanvasRenderer --> DebugRenderer : delegates draw
    UIRenderer --> GhostRenderer : creates + delegates
    UIRenderer --> ShopRenderer : creates + delegates
    UIRenderer --> PauseRenderer : creates + delegates
    UIRenderer --> SidebarRenderer : creates + delegates
    CanvasRenderer --> GameState : reads state for render
    CanvasRenderer --> CameraSystem : passes to render
    CanvasRenderer --> InterfaceService : reads selectedEntity
    RadarRenderer --> DrawingUtils : uses drawSelectionFrame
    TurretRenderer --> DrawingUtils : uses drawCone, drawCircleArea, drawBar, drawLaserBeam
    InvaderRenderer --> DrawingUtils : uses drawInvaderBody, drawCaptureFrame
    BuildingRenderer --> DrawingUtils : uses drawHealthBar, drawDestroyedBuilding, drawOctagonBuilding

    %% ENTITY DEPENDENCIES
    SimpleRadar --> SimpleInvader : scans for visibility
    SimpleTurret --> SimpleInvader : attacks + tracks
    SimpleInvader --> SimpleTurret : stores in attackers[]
    SpawnNode --> TangentPathfinder : uses for pathfinding
    SpawnNode --> SimpleBuilding : sets currentTargetBuilding
    RouteManager --> DiscoveredHazard : stores hazards
    RouteManager --> SimpleTurret : reportHazard receives
    CollisionManager --> SimpleInvader : checks collision
    CollisionManager --> SimpleBuilding : checks collision + damages

    %% MAIN ENTRY
    GameState --> InputManager : receives from main.ts
    GameState --> CameraSystem : receives from main.ts
```

---

## Главные архитектурные проблемы

### 1. **Сильная связность между слоями (Layer Violation)**
`CanvasRenderer` напрямую читает `state.player.buildings`, `state.player.radars`, `state.player.turrets` — нарушается принцип инкапсуляции. Рендерер должен получать только данные для отрисовки, а не ходить по структуре GameState.

### 2. **God-класс `Player` (250+ строк)**
Класс объединяет три независимые системы:
- **PowerGrid** — питание РЛС от PowerNode
- **AmmoLogistics** — снабжение турелей от AmmoDepot
- **RepairSystem** — ремонт зданий через RepairBay

Каждая из них — отдельный сервис, который должен жить в своём файле.

### 3. **Мутация массивов при итерации**
`EnemySwarm.update()` удаляет здания через `splice()` из массива `playerBuildings`, который одновременно используется `CanvasRenderer` и `Player`. Это вызывает пропущенные или дублированные объекты.

### 4. **Дублирование рендеринга (частично устранено)**
Раньше `EntityRenderer` полностью дублировал `RadarRenderer`, `TurretRenderer`, `InvaderRenderer`, `BuildingRenderer`. Теперь объединено через `DrawingUtils`, но проблема `CanvasRenderer` как god object осталась.

### 5. **Отсутствие интерфейсов (any everywhere)**
`EntityController.entity: any`, `CanvasRenderer` использует `as any` для доступа к полям сущностей. Нет `IRadar`, `ITurret`, `IBuilding` — TypeScript type safety полностью обходится.
