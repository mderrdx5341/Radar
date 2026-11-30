/**
 * Рендерер вражеских БПЛА.
 * Отрисовывает тела дронов (красные круги), рамки захвата и HP-бары.
 * Использует pixel snapping для устранения мерцаний при рендеринге.
 *
 * @module KamikazeDroneRenderer
 */
import { KamikazeDrone } from '../enemy/drones/KamikazeDrone';
import { DrawingUtils } from './DrawingUtils';

/**
 * Отвечает за визуализацию БПЛА EnemySwarm на Canvas.
 * БПЛА — вражеские юниты, которые летят к зданиям Player.
 */
export class KamikazeDroneRenderer {
    private ctx: CanvasRenderingContext2D;

    constructor(ctx: CanvasRenderingContext2D) {
        this.ctx = ctx;
    }

    /**
     * Отрисовка всех активных БПЛА на карте с pixel snapping.
     * Pixel snapping (округление координат до целых пикселей) устраняет мерцания
     * при рендеринге дробных координат.
     *
     * Не рендерит:
     * - Уничтоженных БПЛА (hp <= 0)
     * - Скрытых в тумане войны (!isVisible)
     *
     * @param invaders - массив БПЛА EnemySwarm
     */
    public drawAll(invaders: Array<KamikazeDrone>): void {
        invaders.forEach(invader => {
            if (invader.hp <= 0 || !invader.isVisible) return;

            this.ctx.save();

            // ЖЁСТКАЯ ФИКСАЦИЯ РАЗМЕРОВ ЭКРАНА ДЛЯ ИСКЛЮЧЕНИЯ ВЫЛЕТА КООРДИНАТ UI В NaN
            const ix = Math.round(invader.x);
            const iy = Math.round(invader.y);
            const r = Math.round(invader.radius);

            // 1. Отрисовка физического тела дрона (Красная точка)
            DrawingUtils.drawInvaderBody(this.ctx, ix, iy, r, true);

            // 2. Отрисовка тактической рамки захвата цели (Квадрат вокруг БПЛА)
            DrawingUtils.drawCaptureFrame(this.ctx, ix, iy, 12, true);

            // 3. Отрисовка линии жизни (HP-бар) над дроном
            const barWidth = 18;
            const barHeight = 2;
            const barY = Math.round(iy - r - 6);

            // Подложка потерянной прочности
            this.ctx.fillStyle = 'rgba(255, 0, 0, 0.4)';
            this.ctx.fillRect(Math.round(ix - barWidth / 2), barY, barWidth, barHeight);

            // Полоса текущего здоровья БПЛА (Округляем итоговую ширину полоски!)
            const hpPercentage = invader.hp / 100;
            const currentBarWidth = Math.round(barWidth * hpPercentage);

            this.ctx.fillStyle = '#39d353';
            this.ctx.fillRect(Math.round(ix - barWidth / 2), barY, currentBarWidth, barHeight);

            this.ctx.restore();
        });
    }
}
