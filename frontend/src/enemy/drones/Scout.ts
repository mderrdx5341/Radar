/**
 * БПЛА-разведчик Swarm.
 * Патрулирует по своему коридору, сканирует окрестность и копит
 * найденные здания на борту. Пакет передаётся рою только при
 * завершении маршрута — управляющий слой выгружает его в разведсеть.
 * При уничтожении пакет гибнет вместе с ним; рой получает лишь
 * пятно опасности в точке гибели (координаты ПВО разведчик не знает).
 * @module Scout
 */
import { Waypoint } from '../routes/Waypoint';
import { DiscoveredBuilding } from '../intelligence/DiscoveredBuilding';
import { ITargetable, IAttacker, TargetType } from '../../combat';

/**
 * Разведчик — глаз роя.
 */
export class Scout implements ITargetable {
/** Координата X. */
    public x: number;
/** Координата Y. */
    public y: number;
/** Радиус корпуса (6px). */
    public radius: number = 6;
/** Здоровье (60 — на треть камикадзе: сбивается легко). */
    public hp: number = 60;
/** Таймер видимости. */
    public visibilityTimer: number = 0;

/** Родной тактический коридор (X точки взлёта). */
    public spawnPointX: number = 0;

/** Радиус обзора разведчика */
    public readonly detectionRadius: number = 100;

/** ПВО, которые стреляли по разведчику (только для визуализации трассеров). */
    public attackers: Array<IAttacker> = new Array<IAttacker>();

/** Индивидуальный путевой лист (маршрут от родной точки взлёта). */
    public waypoints: Waypoint[] = [];

/** Накопленный на борту пакет разведданных. */
    private collected: Array<DiscoveredBuilding> = new Array<DiscoveredBuilding>();

/** Маршрут завершён: сбор зданий прекращён, пакет готов к выгрузке. */
    private routeComplete: boolean = false;

    public readonly targetType: TargetType = 'SCOUT';
    public get isDestroyed(): boolean { return this.hp <= 0; }
    public get isVisible(): boolean { return this.visibilityTimer > 0; }
    public get isRouteComplete(): boolean { return this.routeComplete; }

/**
 * Создаёт разведчика.
 * @param x - начальная X.
 * @param y - начальная Y.
 */
    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
        this.spawnPointX = x;
    }

/**
 * Запись снимка на борт. Вызывается управляющим слоем на этапе
 * сканирования; сам разведчик здания не анализирует.
 * @param sighting - снимок засечённого здания.
 */
    public collectSighting(sighting: DiscoveredBuilding): void {
        if (this.routeComplete) return; // Один sortie — один пакет
        // Дедупликация по округлённым координатам — как в разведсети
        const snapX = Math.round(sighting.x);
        const snapY = Math.round(sighting.y);
        const alreadyCollected = this.collected.some(s => Math.round(s.x) === snapX && Math.round(s.y) === snapY);
        if (!alreadyCollected) {
            this.collected.push(sighting);
        }
    }

/**
 * Пометить маршрут завершённым. Для маршрута по waypoints вызывается
 * автоматически при исчерпании путевых точек; для резервного спуска —
 * управляющим слоем при уходе за нижнюю кромку карты.
 */
    public markRouteComplete(): void {
        this.routeComplete = true;
    }

/**
 * Есть ли невыгруженный пакет на борту.
 */
    public hasCollected(): boolean {
        return this.collected.length > 0;
    }

/**
 * Забрать накопленный пакет. Управляющий слой вызывает только при
 * isRouteComplete && !isDestroyed — иначе знаний из ниоткуда не бывает.
 */
    public takeCollected(): Array<DiscoveredBuilding> {
        const batch = this.collected;
        this.collected = new Array<DiscoveredBuilding>();
        return batch;
    }

/**
 * Подготовка к новому sortie: борт и флаг маршрута очищаются.
 */
    public resetSortie(): void {
        this.collected = new Array<DiscoveredBuilding>();
        this.routeComplete = false;
    }

/**
 * Обновление таймера видимости.
 * @param deltaTime - время с последнего кадра.
 */
    public updateVisibility(deltaTime: number): void {
        if (deltaTime <= 0) return;
        this.visibilityTimer = Math.max(0, this.visibilityTimer - deltaTime);
    }

/**
 * Движение по путевым точкам маршрута. Если маршрута нет —
 * патрульный спуск строго вниз по своему коридору.
 */
    public moveDown(): void {
        const baseSpeed = 1.2; // Медленнее камикадзе — дольше висит над базой

        if (this.waypoints && this.waypoints.length > 0) {
            const target = this.waypoints.at(0);

            if (target) {
                const dx = target.x - this.x;
                const dy = target.y - this.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance <= 6) {
                    this.waypoints.shift();

                    // Последняя путевая точка достигнута — маршрут окончен
                    if (this.waypoints.length === 0) {
                        this.markRouteComplete();
                    }
                    return;
                }

                this.x += (dx / distance) * baseSpeed;
                this.y += (dy / distance) * baseSpeed;
            }
        } else {
            this.y += baseSpeed;
        }
    }
}
