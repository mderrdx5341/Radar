/**
 * Рендерер разведчика Swarm.
 * Отрисовывает корпус ромбом, радиус обзора, индикатор подсветки РЛС
 * и полосу текущего HP.
 *
 * @module ScoutsRenderer
 */
import { Scout } from '../../enemy/drones/Scout';
import { DrawingUtils } from '../DrawingUtils';

/**
 * Отвечает за визуализацию разведчика на Canvas.
 */
export class ScoutsRenderer {
    private ctx: CanvasRenderingContext2D;

    constructor(ctx: CanvasRenderingContext2D) {
        this.ctx = ctx;
    }

/**
 * Отрисовка разведчика: корпус, радиус обзора, статус видимости.
 *
 * @param scout - объект разведчика (Scout).
 * @param selectedEntity - текущая выбранная сущность (для подсветки рамки).
 */
    public draw(scout: Scout, selectedEntity: any): void {
        this.ctx.save();

        // 1. РАДИУС ОБЗОРА — бледный фиолетовый круг 150px (только у живых)
        if (scout.hp > 0) {
            DrawingUtils.drawCircleArea(
            this.ctx,
            scout.x, scout.y,
            scout.detectionRadius,
            'rgba(168, 85, 247, 0.02)',
            'rgba(168, 85, 247, 0.15)',
            1
            );
        }

        // 2. КОРПУС — ромб 12px, цвет зависит от состояния
        const bodyColor = scout.isVisible ? '#e9d5ff' : '#a855f7';
        this.ctx.fillStyle = '#581c87';
        this.ctx.strokeStyle = bodyColor;
        this.ctx.lineWidth = 1.5;
        this.ctx.beginPath();
        this.ctx.moveTo(scout.x, scout.y - 7);
        this.ctx.lineTo(scout.x + 7, scout.y);
        this.ctx.lineTo(scout.x, scout.y + 7);
        this.ctx.lineTo(scout.x - 7, scout.y);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.stroke();

        // 3. ПОДПОЧКА «ГЛАЗ» — маленькая точка в центре (сенсор)
        this.ctx.fillStyle = bodyColor;
        this.ctx.beginPath();
        this.ctx.arc(scout.x, scout.y, 2, 0, Math.PI * 2);
        this.ctx.fill();

        // 4. HUD: полоса HP — только если разведчик подбит, но ещё жив
        if (scout.hp > 0 && scout.hp < 60) {
            const barWidth = 16;
            const barX = scout.x - barWidth / 2;
            const barY = scout.y - 14;

            this.ctx.fillStyle = 'rgba(22, 27, 34, 0.8)';
            this.ctx.fillRect(barX, barY, barWidth, 3);
            this.ctx.fillStyle = scout.hp <= 30 ? '#ff4444' : '#a855f7';
            this.ctx.fillRect(barX, barY, barWidth * (scout.hp / 60), 3);
        }

        // 5. Индикатор подсветки РЛС — разведчик виден ПВО (белое кольцо)
        if (scout.isVisible) {
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.arc(scout.x, scout.y, 10, 0, Math.PI * 2);
            this.ctx.stroke();
        }

        // 6. Рамка тактического выбора (на случай будущих инструментов отладки)
        if (selectedEntity === scout) {
            DrawingUtils.drawSelectionFrame(this.ctx, scout.x, scout.y, '#a855f7', 12);
        }

        this.ctx.restore();
    }

    /**
    * Отрисовка всех разведчиков роя.
    * @param scouts - массив разведчиков.
    * @param selectedEntity - текущая выбранная сущность (для подсветки рамки).
    */
    public drawAll(scouts: Array<Scout>, selectedEntity: any): void {
        scouts.forEach((scout) => {
            if (scout.hp <= 0 || !scout.isVisible) return;

            this.draw(scout, selectedEntity);
        });
    }
}
