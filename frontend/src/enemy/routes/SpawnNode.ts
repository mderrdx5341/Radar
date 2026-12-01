/**
 * Точка спавна БПЛА Swarm.
 * Содержит личный A* pathfinder для построения маршрутов.
 * @module SpawnNode
 */
import { Waypoint } from './Waypoint';
import { DiscoveredHazard } from './DiscoveredHazard';
import { DiscoveredBuilding } from '../intelligence';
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
/** Кэш патрульного маршрута разведчика (спуск по коридору до y=1200). */
    private cachedPatrolPath: Array<Waypoint> = new Array<Waypoint>();
/** Личный A* для патрульных маршрутов разведчиков. */
    private patrolPathfinder: TangentPathfinder = new TangentPathfinder();

/** Идёт ли поиск пути. */
    public isSearching: boolean = false;
    /** Текущая цель точки взлёта — снимок из разведсети. */
    public currentTarget: DiscoveredBuilding | null = null;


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
    public triggerRecalculate(hazards: Array<DiscoveredHazard>, targets: Array<DiscoveredBuilding>): void {
        if (targets.length === 0) {
            this.cachedPath = new Array<Waypoint>();
            this.isSearching = false;
            this.currentTarget = null;
            return;
        }

        const target = targets[this.index % targets.length];
        this.currentTarget = target;
        this.pathfinder.startNewSearch(this.x, this.y, target.x, target.y);
        this.isSearching = true;
    }

    /**
     * Мгновенный просчёт маршрута (для инициализации buildInitialFlightPlans).
     * @param hazards - обнаруженные опасности.
     * @param buildings - здания Player.
     */
    public instantRecalculate(hazards: Array<DiscoveredHazard>, targets: Array<DiscoveredBuilding>): void {
        if (targets.length === 0) {
            this.cachedPath = new Array<Waypoint>();
            this.currentTarget = null;
            return;
        }

        const target = targets[this.index % targets.length];
        this.currentTarget = target;
        this.pathfinder.startNewSearch(this.x, this.y, target.x, target.y);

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

    /**
    * Мгновенный пересчёт патрульного маршрута разведчика:
    * спуск по коридору до нижней границы карты с обходом известных опасностей.
    * Вызывается при инициализации и при каждом новом докладе об опасности.
    * @param hazards - обнаруженные опасности.
    */
    public instantPatrolRecalculate(hazards: Array<DiscoveredHazard>): void {
        this.patrolPathfinder.startNewSearch(this.x, this.y, this.x, 1200);

        let finished = false;
        let safetyCounter = 0;
        while (!finished && safetyCounter < 10) {
            safetyCounter++;
            finished = this.patrolPathfinder.searchStep(1000, hazards);
        }

        this.cachedPatrolPath = this.patrolPathfinder.compileFinalPath(hazards);
    }

    /**
     * Возвращает копию патрульного маршрута.
     * @returns массив Waypoint.
     */
    public getPatrolPathCopy(): Array<Waypoint> {
        return this.cachedPatrolPath.map(wp => ({ x: wp.x, y: wp.y }));
    }
}
