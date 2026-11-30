/**
 * Боковая панель телеметрии — левая панель с информацией о состоянии игры.
 * Работает только с моделью вида (RenderView) — о сервисах не знает.
 * @module SidebarRenderer
 */
import type { RenderView } from '../RenderView';
import { PowerNode, RepairBay, AmmoDepot } from '../../buildings';


/**
 * Боковая панель — левая панель телеметрии.
 */
export class SidebarRenderer {
/** Контекст Canvas 2D. */
    private ctx: CanvasRenderingContext2D;

/**
 * Создаёт SidebarRenderer.
 * @param ctx - контекст Canvas 2D.
 */
    constructor(ctx: CanvasRenderingContext2D) {
        this.ctx = ctx;
    }

/**
 * Отрисовка боковой панели телеметрии.
 * @param scrWidth - ширина экрана.
 * @param scrHeight - высота экрана.
 * @param view - модель вида (RenderView), собранная в main.ts.
 */
    public draw(scrWidth: number, scrHeight: number, view: RenderView): void {
        this.ctx.save();

        const sidebarWidth = 200;
        const sidebarX = 0; // Сайдбар намертво прижат к ЛЕВОМУ краю
        const sidebarHeight = scrHeight - 60;

        // 1. Отрисовка подложки сайдбара
        this.ctx.fillStyle = 'rgba(22, 27, 34, 0.88)';
        this.ctx.fillRect(sidebarX, 0, sidebarWidth, sidebarHeight);

        // Правая разграничительная неоновая рамка сайдбара
        this.ctx.strokeStyle = '#30363d';
        this.ctx.lineWidth = 1.5;
        this.ctx.beginPath();
        this.ctx.moveTo(sidebarWidth, 0);
        this.ctx.lineTo(sidebarWidth, sidebarHeight);
        this.ctx.stroke();

        // Заголовок панели
        this.ctx.fillStyle = '#8b949e';
        this.ctx.font = 'bold 10px monospace';
        this.ctx.textAlign = 'left';
        this.ctx.textBaseline = 'top';
        this.ctx.fillText(' СТАТИСТИКА И ТЕЛЕМЕТРИЯ БАЗЫ', sidebarX + 5, 15);

        this.ctx.strokeStyle = '#21262d';
        this.ctx.beginPath();
        this.ctx.moveTo(sidebarX + 5, 30);
        this.ctx.lineTo(sidebarWidth - 5, 30);
        this.ctx.stroke();

        // 2. Сбор данных из модели вида
        const radars = view.radars;
        const turrets = view.turrets;
        const playerBuildings = view.buildings;

        const powerNodes = playerBuildings.filter((b): b is PowerNode => b instanceof PowerNode);
        const repairBays = playerBuildings.filter((b): b is RepairBay => b instanceof RepairBay);
        const ammoDepots = playerBuildings.filter((b): b is AmmoDepot => b instanceof AmmoDepot);

        const totalRadars = radars.length;
        const totalTurrets = turrets.length;

        const unpoweredRadars = radars.filter((r) => !r.isPowered).length;
        const networkPenalty = radars.some((r) => r.isPowered && (r.detectionRadius || 0) < 180);
        const starvedTurrets = turrets.filter((t) => !t.isSupplied && (t.currentAmmo || 0) <= 0).length;
        const ammoPenalty = turrets.some((t) => t.hasPenalty);

        let sRadars = 0; let mRadars = 0;
        powerNodes.forEach((p) => {
            sRadars += p.connectedRadarsCount;
            mRadars += p.maxSafeLoad || 3;
        });

        let sTurrets = 0; let mTurrets = 0;
        ammoDepots.forEach((a) => {
            sTurrets += a.connectedTurretsCount;
            mTurrets += a.maxSafeLoad || 3;
        });

        let sRepair = 0; let mRepair = 0;
        repairBays.forEach((r) => {
            sRepair += r.connectedBuildingsCount;
            mRepair += r.maxSafeLoad || 3;
        });

        let startY = 45;
        const textX = sidebarX + 10;

        // Вывод РЛС
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '11px monospace';
        this.ctx.fillText(`📡 РЛС: ${totalRadars} шт.`, textX, startY);
        if (unpoweredRadars > 0) {
            this.ctx.fillStyle = '#ff4444';
            this.ctx.font = 'bold 9px monospace';
            this.ctx.fillText(` [🚨 ${unpoweredRadars} ОБЕСТОЧЕН]`, textX + 95, startY + 1);
        } else if (networkPenalty) {
            this.ctx.fillStyle = '#f59e0b';
            this.ctx.font = 'bold 9px monospace';
            this.ctx.fillText(' [⚠️ СЛАБЫЙ ТОК]', textX + 95, startY + 1);
        }
        startY += 32;

        // Вывод ПВО
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '11px monospace';
        this.ctx.fillText(`🎯 ПВО: ${totalTurrets} шт.`, textX, startY);
        if (starvedTurrets > 0) {
            this.ctx.fillStyle = '#ff4444';
            this.ctx.font = 'bold 9px monospace';
            this.ctx.fillText(` [🚨 ${starvedTurrets} БЕЗ БК]`, textX + 95, startY + 1);
        } else if (ammoPenalty) {
            this.ctx.fillStyle = '#fbbf24';
            this.ctx.font = 'bold 9px monospace';
            this.ctx.fillText(' [⚠️ ДЕФИЦИТ БК]', textX + 95, startY + 1);
        }
        startY += 32;

        // Вывод Энергии
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '11px monospace';
        this.ctx.fillText(`⚡ Энергия: ${powerNodes.length} шт.`, textX, startY);
        if (powerNodes.length > 0) {
            this.ctx.fillStyle = sRadars > mRadars ? '#ff4444' : '#38bdf8';
            this.ctx.font = 'bold 9px monospace';
            this.ctx.fillText(` [СЕТЬ: ${sRadars}/${mRadars}]`, textX + 110, startY + 1);
        }
        startY += 32;

        // Вывод Логистики
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '11px monospace';
        this.ctx.fillText(`📦 Логистика: ${ammoDepots.length} шт.`, textX, startY);
        if (ammoDepots.length > 0) {
            this.ctx.fillStyle = sTurrets > mTurrets ? '#f59e0b' : '#fbbf24';
            this.ctx.font = 'bold 9px monospace';
            this.ctx.fillText(` [ПОДВОЗ: ${sTurrets}/${mTurrets}]`, textX + 110, startY + 1);
        }
        startY += 32;

        // Вывод Ремонта
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '11px monospace';
        this.ctx.fillText(`🛠️ Рем-Доки: ${repairBays.length} шт.`, textX, startY);
        if (repairBays.length > 0) {
            this.ctx.fillStyle = sRepair > mRepair ? '#ffaa00' : '#34d399';
            this.ctx.font = 'bold 9px monospace';
            this.ctx.fillText(` [РЕМОНТ: ${sRepair}/${mRepair}]`, textX + 110, startY + 1);
        }

        this.ctx.restore();
    }
}
