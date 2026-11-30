/**
 * Обнаружение столкновений и детонации БПЛА с зданиями Player.
 * @module CollisionManager
 */

import { SimpleBuilding } from '../buildings/SimpleBuilding';
import { SimpleInvader } from '../enemy/drones/SimpleInvader';

/**
 * Данные визуального эффекта ударной волны взрыва (AoE).
 */
export interface VisualExplosion {
    /** Координата X эпицентра взрыва. */
    x: number;
    /** Координата Y эпицентра взрыва. */
    y: number;
    /** Текущий радиус кольца в пикселях. */
    currentRadius: number;
    /** Максимальный радиус поражения (40px). */
    maxRadius: number;
    /** Оставшееся время жизни эффекта (мс). */
    lifeTimer: number;
    /** Начальная длительность эффекта (мс). */
    maxLife: number;
}

/**
 * Менеджер столкновений — проверяет достижение БПЛА-камикадзе конечной точки,
 * наносит AoE-урон зданиям в радиусе 40px и управляет визуальными кольцами взрыва.
 */
export class CollisionManager {
/** Активные визуальные эффекты ударных волн на карте. */
    public activeExplosions: Array<VisualExplosion> = [];

/**
 * Проверяет, достиг ли БПЛА конечной точки своего маршрута.
 * Промежуточные здания дрон пролетает насквозь, а в конечной точке взрывается
 * и наносит 30 урона всем зданиям в радиусе 40px (РЛС и ПВО не затрагиваются).
 * @param invader - БПЛА для проверки.
 * @param buildings - здания Player.
 * @returns true если дрон достиг цели и взорвался.
 */
    public checkSuicideStrikes(invader: SimpleInvader, buildings: SimpleBuilding[]): boolean {
        const reachedDestination = (invader.waypoints && invader.waypoints.length === 0) || invader.y >= 1200;

        if (!reachedDestination) {
            return false;
        }

        const explosionRadius = 40;

        // Наносим AoE-урон 30 HP всем живым зданиям инфраструктуры в радиусе 40px
        for (const building of buildings) {
            if (building.isDestroyed) continue;

            const dx = building.x - invader.x;
            const dy = building.y - invader.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist <= explosionRadius) {
                building.hp = Math.max(0, building.hp - 30);
                console.log(`[CollisionManager]: ВЗРЫВ КАМИКАДЗЕ (AoE 40px)! Объект ${building.name} атакован. Осталось HP: ${building.hp}`);
            }
        }

        // Регистрируем визуальную ударную волну
        this.activeExplosions.push({
            x: invader.x,
            y: invader.y,
            currentRadius: 0,
            maxRadius: explosionRadius,
            lifeTimer: 350,
            maxLife: 350
        });

        return true;
    }

/**
 * Покадровое расширение и затухание колец взрывной волны.
 * @param deltaTime - время с последнего кадра (мс).
 */
    public updateExplosions(deltaTime: number): void {
        if (deltaTime <= 0) return;

        for (let i = this.activeExplosions.length - 1; i >= 0; i--) {
            const exp = this.activeExplosions[i];
            exp.lifeTimer -= deltaTime;

            if (exp.lifeTimer <= 0) {
                this.activeExplosions.splice(i, 1);
            } else {
                const progress = 1 - (exp.lifeTimer / exp.maxLife);
                exp.currentRadius = exp.maxRadius * Math.max(0, Math.min(1, progress));
            }
        }
    }
}
