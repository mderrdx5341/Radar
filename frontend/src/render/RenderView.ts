/**
 * Модель вида для рендера — снимок состояния, достаточный для отрисовки кадра.
 * Собирается в main.ts из сервисов; сам рендер сервисов не знает.
 * @module RenderView
 */
import { Building, PowerNode, RepairBay, AmmoDepot } from '../buildings';
import { Radar, Turret } from '../units';
import { KamikazeDrone } from '../enemy/drones/KamikazeDrone';
import type { Scout } from '../enemy/drones/Scout';
import { SpawnNode } from '../enemy/routes/SpawnNode';
import { DiscoveredHazard } from '../enemy/routes/DiscoveredHazard';

/** Кольцо взрыва, подготовленное к отрисовке. */
export interface ExplosionView {
    x: number;
    y: number;
    currentRadius: number;
    maxLife: number;
    lifeTimer: number;
}

/** Сущность, которую игрок выделил кликом (для рамок и кабелей). */
export type SelectedEntity = PowerNode | RepairBay | AmmoDepot | Radar | Turret;

/** Данные отладочной визуализации (K и L). */
export interface DebugView {
    hazards: DiscoveredHazard[];
    spawnNodes: SpawnNode[];
    showPaths: boolean;
    showAStar: boolean;
}

/** Данные HUD. */
export interface HudView {
    score: number;
    isPaused: boolean;
    isGameOver: boolean;
    isWaveDebug: boolean;
}

/** Модель вида. */
export interface RenderView {
    cameraX: number;
    cameraY: number;
    buildings: Building[];
    radars: Radar[];
    turrets: Turret[];
    drones: KamikazeDrone[];
    scouts: Array<Scout>;
    selected: SelectedEntity | null;
    ghostType: string | null;
    ghostX: number;
    ghostY: number;
    explosions: ExplosionView[];
    debug: DebugView;
    hud: HudView;
}
