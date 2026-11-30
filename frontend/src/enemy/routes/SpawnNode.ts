/**
 * Точка спавна БПЛА EnemySwarm.
 * Содержит личный A* pathfinder для построения маршрутов.
 * @module SpawnNode
 */
import { Waypoint} from './Waypoint';
import { DiscoveredHazard } from './DiscoveredHazard';
import { SimpleBuilding } from '../../buildings/SimpleBuilding';
import { TangentPathfinder } from './TangentPathfinder';

/**
 * Точка спавна — бункер, из которого появляются БПЛА.
 * Содержит личный A* pathfinder для построения маршрутов.
 */
export class SpawnNode {
    /** Координата X. */
    public x: number;
    /** Координата Y. */
    public y: number;
    /** Индекс точки спавна. */
    public index: number;
    /** Кэшированный путь (waypoints). */
    private cachedPath: Array<Waypoint> = new Array<Waypoint>();
    /** Личный A* pathfinder. */
    public pathfinder: TangentPathfinder;
    /** Идёт ли поиск пути. */
    public isSearching: boolean = false;
    /** Текущая целевая цель. */
    public currentTargetBuilding: SimpleBuilding | null = null;

    /**
     * Создаёт точку спавна.
     * @param x - координата X.
     * @param y - координата Y.
     * @param index - индекс.
     */
    constructor(x: number, y: number, index: number) {
        this.x = x;
        this.y = y;
        this.index = index;
        this.pathfinder = new TangentPathfinder();
    }

    /**
     * Возвращает копию кэшированного пути.
     * @returns массив Waypoint.
     */
    public getPathCopy(): Array<Waypoint> {
        return this.cachedPath.map(wp => ({ x: wp.x, y: wp.y }));
    }

    /**
     * Запуск A* pathfinding для перестройки маршрута.
     * @param hazards - обнаруженные опасности.
     * @param buildings - здания Player.
     */
    public triggerRecalculate(hazards: Array<DiscoveredHazard>, buildings: Array<SimpleBuilding>): void {
        const activeBuildings = buildings.filter(b => !b.isDestroyed);
        if (activeBuildings.length === 0) {
            this.cachedPath = [{ x: this.x, y: this.y }, { x: this.x, y: 1200 }];
            this.isSearching = false;
            this.currentTargetBuilding = null;
            return;
        }

        this.currentTargetBuilding = activeBuildings[this.index % activeBuildings.length];
        this.pathfinder.startNewSearch(this.x, this.y, this.currentTargetBuilding.x, this.currentTargetBuilding.y);
        this.isSearching = true; 
    }

    /**
     * Мгновенный просчёт маршрута (для инициализации buildInitialFlightPlans).
     * @param hazards - обнаруженные опасности.
     * @param buildings - здания Player.
     */
    public instantRecalculate(hazards: Array<DiscoveredHazard>, buildings: Array<SimpleBuilding>): void {
        const activeBuildings = buildings.filter(b => !b.isDestroyed);
        if (activeBuildings.length === 0) {
            this.cachedPath = [{ x: this.x, y: this.y }, { x: this.x, y: 1200 }];
            return;
        }

        this.currentTargetBuilding = activeBuildings[this.index % activeBuildings.length];
        this.pathfinder.startNewSearch(this.x, this.y, this.currentTargetBuilding.x, this.currentTargetBuilding.y);
        
        // Форсируем цикл: крутим по 1000 шагов, пока А* не скажет true (на пустой карте это займет 1 итерацию)
        let finished = false;
        let safetyCounter = 0;
        while (!finished && safetyCounter < 10) {
            safetyCounter++;
            finished = this.pathfinder.searchStep(1000, hazards);
        }

        this.cachedPath = this.pathfinder.compileFinalPath(hazards);
        this.isSearching = false;
    }

    /**
     * Покадровый шаг A* (150 шагов за кадр).
     * @param hazards - обнаруженные опасности.
     */
    public processSearchTick(hazards: Array<DiscoveredHazard>): void {
        if (!this.isSearching) return;

        const isFinished = this.pathfinder.searchStep(150, hazards);

        if (isFinished) {
            this.cachedPath = this.pathfinder.compileFinalPath(hazards);
            this.isSearching = false; 
        }
    }
}
