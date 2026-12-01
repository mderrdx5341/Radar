/**
 * БПЛА-разведчик Swarm.
 * Патрулирует по своему коридору, сканирует окрестность и докладывает
 * найденные здания в разведсеть роя. Сам по зданиям ничего не знает.
 * При уничтожении передаёт координаты ПВО — зеркально камикадзе.
 * @module Scout
 */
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

/** Радиус обзора разведчика (150px). */
    public readonly detectionRadius: number = 150;

/** ПВО, которые стреляли по разведчику (сливаются при уничтожении). */
    public attackers: Array<IAttacker> = new Array<IAttacker>();

    public readonly targetType: TargetType = 'SCOUT';
    public get isDestroyed(): boolean { return this.hp <= 0; }
    public get isVisible(): boolean { return this.visibilityTimer > 0; }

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
 * Обновление таймера видимости.
 * @param deltaTime - время с последнего кадра.
 */
    public updateVisibility(deltaTime: number): void {
        if (deltaTime <= 0) return;
        this.visibilityTimer = Math.max(0, this.visibilityTimer - deltaTime);
    }

/**
 * Патрульный полёт: медленный спуск по своему коридору.
 */
    public moveDown(): void {
        this.y += 1.2; // Медленнее камикадзе — дольше висит над базой
    }
}
