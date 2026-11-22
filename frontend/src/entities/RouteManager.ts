/**
 * Менеджер маршрутов EnemySwarm.
 * Хранит точки спавна и обнаруженные опасности (ПВО).
 * @module RouteManager
 */
import { SimpleTurret } from './SimpleTurret';

/** Точка маршрута (waypoint). */
export interface Waypoint {
    x: number;
    y: number;
}

/** Обнаруженная опасность (ПВО) — координаты и радиус. */
export interface DiscoveredHazard {
    x: number;
    y: number;
    radius: number;
}

/**
 * Менеджер маршрутов — хранит точки спавна и обнаруженные опасности.
 */
export class RouteManager {
    /** Точки спавна БПЛА по оси X (10 точек). */
    public readonly spawnPoints: Array<number> = Array.of(100, 250, 400, 550, 700, 850, 1000, 1150, 1300, 1450);
    
    /** Обнаруженные ПВО (координаты, переданные БПЛА при уничтожении). */
    private discoveredHazards: Array<DiscoveredHazard> = new Array<DiscoveredHazard>();

    constructor() {
        // Убрали создание pathfinder отсюда, он теперь личный у каждой SpawnNode
    }

    /**
     * Возвращает массив обнаруженных опасностей.
     * @returns массив DiscoveredHazard.
     */
    public getDiscoveredHazards(): Array<DiscoveredHazard> {
        return this.discoveredHazards;
    }

    /**
     * Регистрация обнаруженного ПВО.
     * Вызывается когда БПЛА уничтожен и передаёт координаты ПВО.
     * @param turret - уничтоженная турель ПВО.
     */
    public reportHazard(turret: SimpleTurret): void {
        const snapX = Math.round(turret.x);
        const snapY = Math.round(turret.y);
        
        // Проверяем, нет ли уже этой точки в нашей базе данных радиоразведки
        const alreadyExists = this.discoveredHazards.some(h => h.x === snapX && h.y === snapY);
        
        if (!alreadyExists) {
            this.discoveredHazards.push({
                x: snapX,
                y: snapY,
                radius: turret.attackRange + 8 // 70px дальность + 8px запас корпуса БПЛА
            });
        }
    }

    /** Отчёт об успешном достижении цели (пока не реализован). */
    public reportSuccess(spawnX: number): void { }
}
