/**
 * Менеджер маршрутов Swarm.
 * Хранит точки спавна и обнаруженные опасности: точные ПВО (доклады
 * камикадзе) и приблизительные зоны потерь разведчиков.
 * @module RouteManager
 */
import { IAttacker } from '../../combat';
import { DiscoveredHazard } from './DiscoveredHazard';

/**
 * Менеджер маршрутов — хранит точки спавна и обнаруженные опасности.
 */
export class RouteManager {
/** Точки спавна БПЛА по оси X (10 точек). */
    public readonly spawnPoints: Array<number> = Array.of(100, 250, 400, 550, 700, 850, 1000, 1150, 1300, 1450);

/** Обнаруженные ПВО (координаты, переданные БПЛА при уничтожении). */
    private discoveredHazards: Array<DiscoveredHazard> = new Array<DiscoveredHazard>();

/** Радиус зоны потерь разведчика (грубая оценка опасности). */
    private static readonly LOSS_ZONE_RADIUS: number = 150;

/** Потолок радиуса зоны после слияний — чтобы пятна не разрастались бесконечно. */
    private static readonly MAX_LOSS_ZONE_RADIUS: number = 220;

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
    public reportHazard(attacker: IAttacker): void {
        const snapX = Math.round(attacker.x);
        const snapY = Math.round(attacker.y);

        // Проверяем, нет ли уже этой точки в нашей базе данных радиоразведки
        const alreadyExists = this.discoveredHazards.some(h => h.x === snapX && h.y === snapY);

        if (!alreadyExists) {
            this.discoveredHazards.push({
                x: snapX,
                y: snapY,
                radius: attacker.attackRange + 8, // 70px дальность + 8px запас корпуса БПЛА
                isApproximate: false,
            });
        }
    }

/**
 * Регистрация зоны потерь разведчика. Дрон погиб здесь — рой знает
 * только это: пятно приблизительно и не привязано к конкретной ПВО.
 * Пересекающиеся пятна сливаются (растут до потолка).
 * @param x - координата X гибели.
 * @param y - координата Y гибели.
 * @returns true, если карта опасностей изменилась (нужен пересчёт маршрутов).
 */
    public reportLossZone(x: number, y: number): boolean {
        const snapX = Math.round(x);
        const snapY = Math.round(y);

        // Слияние только с другими приблизительными зонами — точные ПВО не трогаем
        const nearLossIdx = this.discoveredHazards.findIndex(h => {
            if (!h.isApproximate) return false;
            return Math.hypot(h.x - snapX, h.y - snapY) < h.radius * 0.5;
        });

        if (nearLossIdx !== -1) {
            const zone = this.discoveredHazards[nearLossIdx];
            const grown = Math.max(
            zone.radius,
            Math.hypot(zone.x - snapX, zone.y - snapY) + RouteManager.LOSS_ZONE_RADIUS
            );
            const capped = Math.min(grown, RouteManager.MAX_LOSS_ZONE_RADIUS);

            if (capped !== zone.radius) {
                zone.radius = capped;
                return true;
            }
            return false; // Смерть внутри известной зоны без расширения — без шума
        }

        this.discoveredHazards.push({
            x: snapX,
            y: snapY,
            radius: RouteManager.LOSS_ZONE_RADIUS,
            isApproximate: true,
        });
        console.log(`[Радиоразведка]: Потеря разведчика — пятно опасности в (${snapX}, ${snapY})`);
        return true;
    }

/** Отчёт об успешном достижении цели (пока не реализован). */
    public reportSuccess(spawnX: number): void { }
}
