/**
 * Обнаружение столкновений и детонации БПЛА с зданиями Player.
 * @module CollisionManager
 */

import { IAttackable, IExplosionSite } from '../combat';
import { KamikazeDrone } from '../enemy/drones/KamikazeDrone';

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
export class ExplosionManager {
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
    public checkSuicideStrikes(invader: KamikazeDrone, buildings: IAttackable[]): boolean {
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

/**
 * Обрабатывает прибывших камикадзе: AoE-урон по зданиям и ударные волны.
 * @param sites - точки подлёта дронов за текущий кадр.
 * @param buildings - здания игрока.
 * @returns список зданий, чьё HP упало до нуля в этом кадре (для удаления оркестратором).
 */
    public processExplosions<T extends IAttackable>(sites: Array<IExplosionSite>, buildings: Array<T>): Array<T> {
        const destroyed: Array<T> = [];
        const explosionRadius = 40;

        for (const site of sites) {
            // Наносим AoE-урон 30 HP всем живым зданиям инфраструктуры в радиусе 40px
            for (const building of buildings) {
                if (building.isDestroyed) continue;

                const dx = building.x - site.x;
                const dy = building.y - site.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist <= explosionRadius) {
                    building.hp = Math.max(0, building.hp - 30);
                    console.log(`[ExplosionManager]: ВЗРЫВ КАМИКАДЗЕ (AoE 40px)! Объект ${building.name} атакован. Осталось HP: ${building.hp}`);
                }
            }

            // Регистрируем визуальную ударную волну
            this.activeExplosions.push({
                x: site.x,
                y: site.y,
                currentRadius: 0,
                maxRadius: explosionRadius,
                lifeTimer: 350,
                maxLife: 350
            });
        }

        for (const building of buildings) {
            if (building.hp <= 0) destroyed.push(building);
        }

        return destroyed;
    }
}
