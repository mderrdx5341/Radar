/**
 * Рендерер турели ПВО (зенитной установки).
 * Отрисовывает сектор обстрела, внутренний круг обнаружения, ствол, лазерный луч,
 * HUD боекомплекта (НЕТ БК / остаток патронов / RELOAD / текущий боезапас).
 *
 * @module TurretRenderer
 */
import { Turret } from '../units/Turret';
import { DrawingUtils } from './DrawingUtils';

/**
 * Отвечает за визуализацию турели ПВО на Canvas.
 * Турель — здание Player, которое стреляет по обнаруженным БПЛА.
 */
export class TurretRenderer {
    private ctx: CanvasRenderingContext2D;

    constructor(ctx: CanvasRenderingContext2D) {
        this.ctx = ctx;
    }

    /**
     * Отрисовка батареи ПВО с её радиусами, конусом, лазером и HUD боекомплекта.
     *
     * Четыре режима HUD боекомплекта:
     * - НЕТ БК — турель вне радиуса AmmoDepot и патроны закончились
     * - ⚠️ N — турель вне радиуса, но патроны ещё есть
     * - RELOAD — дозарядка магазина со склада
     * - N/M — штатный режим (текущий/максимальный боезапас)
     *
     * @param turret - объект турели (Turret)
     * @param selectedEntity - текущая выбранная сущность (для подсветки рамки)
     */
    public draw(turret: Turret, selectedEntity: any): void {
        this.ctx.save();

        // Честный физический угол приводов ствола из памяти турели
        const activeAngle = turret.currentAngle;

        // 1. БОЛЬШОЙ ДАЛЬНОБОЙНЫЙ СЕКТОР (КОНУС) ОБСТРЕЛА (Дальность 70px)
        DrawingUtils.drawCone(
            this.ctx,
            turret.x, turret.y,
            turret.attackRange,
            activeAngle,
            Math.PI / 4,
            'rgba(57, 211, 83, 0.02)',
            'rgba(57, 211, 83, 0.18)',
            1
        );

        // 2. ПОСТОЯННЫЙ ПОДСВЕЧЕННЫЙ ВНУТРЕННИЙ КРУГ ОБНАРУЖЕНИЯ (Радиус 45px)
        DrawingUtils.drawCircleArea(
            this.ctx,
            turret.x, turret.y,
            turret.visionRadius,
            'rgba(57, 211, 83, 0.03)',
            'rgba(57, 211, 83, 0.25)',
            1
        );

        // 3. Квадратный корпус турели
        const bodyColor = selectedEntity === turret ? '#58a6ff' : '#39d353';
        DrawingUtils.drawSquareBody(
            this.ctx,
            turret.x, turret.y,
            16,
            '#238636',
            bodyColor,
            1.5
        );

        // 4. Отрисовка постоянного физического ствола пушки ПВО (Длина 12px)
        const barrelLength = 12;
        DrawingUtils.drawBar(
            this.ctx,
            turret.x, turret.y,
            activeAngle,
            barrelLength,
            '#ffffff',
            2.5
        );

        // 5. Отрисовка боевого лазерного луча (только в момент выстрела)
        if (turret.currentTarget && turret.firingTimer > 0) {
            const dx = turret.currentTarget.x - turret.x;
            const dy = turret.currentTarget.y - turret.y;
            const targetAngle = Math.atan2(dy, dx);

            const barrelEndX = turret.x + Math.cos(activeAngle) * barrelLength;
            const barrelEndY = turret.y + Math.sin(activeAngle) * barrelLength;

            DrawingUtils.drawLaserBeam(
                this.ctx,
                barrelEndX, barrelEndY,
                turret.currentTarget.x, turret.currentTarget.y,
                activeAngle,
                targetAngle,
                0.15
            );
        }

        // =============================================================
        // 6. ИНТЕГРАЦИЯ ТАКТИЧЕСКОГО HUD БОЕКОМПЛЕКТА И ПЕРЕЗАРЯДКИ
        // =============================================================
        const hudY = turret.y - 20;

        if (!turret.isSupplied) {
            // Пушка находится ВНЕ радиуса действия Склада БК (Автономный марш-бросок)
            if (turret.currentAmmo <= 0) {
                // Сценарий А1: Патроны кончились полностью
                DrawingUtils.drawHudText(this.ctx, '⚠️ НЕТ БК', turret.x, hudY, '#ff4444', 'bold 10px monospace');
            } else {
                // Сценарий А2: Патроны ещё есть, пушка стреляет,
                // но горит предупреждающий оранжево-жёлтый маркер автономности и остаток снарядов!
                DrawingUtils.drawHudText(this.ctx, `⚠️ ${turret.currentAmmo}`, turret.x, hudY, '#f59e0b', 'bold 10px monospace');
            }

        } else if (turret.isReloading) {
            // Сценарий Б: Дозарядка магазина со склада
            DrawingUtils.drawReloadBar(this.ctx, turret.x, hudY - 2, 28, 4, turret.reloadProgress);

            DrawingUtils.drawHudText(this.ctx, 'RELOAD', turret.x, hudY - 6, '#fbbf24', 'bold 7px sans-serif');

        } else {
            // Сценарий В: Обычная штатная стрельба в зоне склада
            DrawingUtils.drawHudText(
                this.ctx,
                `${turret.currentAmmo}/${turret.hasPenalty ? 5 : turret.magazineSize}`,
                turret.x,
                hudY,
                '#ffffff',
                'bold 9px monospace'
            );
        }

        // 7. Отрисовка рамки тактического выбора интерфейса
        if (selectedEntity === turret) {
            DrawingUtils.drawSelectionFrame(this.ctx, turret.x, turret.y, '#39d353', 14);
        }

        this.ctx.restore();
    }
}
