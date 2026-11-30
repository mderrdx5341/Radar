import { CanvasRenderer } from '@/render/CanvasRenderer';
import { InputManager, CameraSystem, CollisionManager, GameState } from '@/services';
import { PowerNode, RepairBay, AmmoDepot } from '@/buildings';
import { Radar, Turret } from '@/units';
import type { RenderView, SelectedEntity } from '@/render/RenderView';

function buildRenderView(): RenderView {
    // Сужаем any из getEntity() до конкретных сущностей — единственное место с cast во всей цепочке
    const raw: any = state.interfaceService.activeController?.getEntity() ?? null;
    const selected: SelectedEntity | null =
    raw instanceof PowerNode || raw instanceof RepairBay || raw instanceof AmmoDepot ||
    raw instanceof Radar || raw instanceof Turret ? raw : null;

    return {
        cameraX: camera.x,
        cameraY: camera.y,
        buildings: state.player.buildings,
        radars: state.player.radars,
        turrets: state.player.turrets,
        drones: state.swarm.invaders,
        selected,
        ghostType: state.player.placement.currentBuildType ?? null,
        ghostX: state.interfaceService.worldMouse.x,
        ghostY: state.interfaceService.worldMouse.y,
        explosions: state.collisionManager?.activeExplosions ?? [],
        debug: {
            hazards: state.swarm.routeManager.getDiscoveredHazards(),
            spawnNodes: state.swarm.spawnNodes,
            showPaths: state.isDebugMode,
            showAStar: state.isWaveDebugMode
        },
        hud: {
            score: state.score,
            isPaused: state.isPaused,
            isGameOver: state.isGameOver,
            isWaveDebug: state.isWaveDebugMode
        }
    };
}

const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
const renderer = new CanvasRenderer('gameCanvas');

const input = new InputManager(canvas);
const collisionManager = new CollisionManager();

const WORLD_WIDTH = 1600;
const WORLD_HEIGHT = 1200;

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const camera = new CameraSystem(WORLD_WIDTH, WORLD_HEIGHT, canvas.width, canvas.height);

// Создаём GameState (RouteManager больше не передаём, он внутри Swarm!)
const state = new GameState();

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    camera.clamp(canvas.width, canvas.height);
});

// --- ПОДПИСКИ НА СОБЫТИЯ ВВОДА ---

input.onKeyPress('Space', () => {
    if (!state.isGameOver) state.isPaused = !state.isPaused;
});

input.onKeyPress('KeyK', () => {
    state.toggleDebugMode();
});

input.onKeyPress('KeyL', () => {
    state.toggleWaveDebugMode();
});

input.onMouseClick(0, (screenX, screenY) => {
    state.interfaceService.handleLeftClick(screenX, screenY, canvas.height, camera, state.player, state);
});

input.onMouseClick(2, (screenX, screenY) => {
    state.interfaceService.handleRightClick(screenX, screenY, camera, state.player);
});

input.onMouseUp(2, () => {
    state.interfaceService.handleRightMouseUp();
});

let lastTime = performance.now();

function gameTick(timestamp: number) {
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;

    const mousePos = input.getMousePosition();
    camera.update(canvas.width, canvas.height, input, state.isGameOver);

    const worldMouse = camera.screenToWorld(mousePos.x, mousePos.y);

    state.interfaceService.update(input, worldMouse);
    state.update(deltaTime, input, collisionManager, worldMouse);

    renderer.render(buildRenderView());

    requestAnimationFrame(gameTick);
}

requestAnimationFrame((timestamp) => {
    lastTime = timestamp;
    gameTick(timestamp);
});
