/**
 * Рендерер зданий инфраструктуры Player.
 * Отрисовывает восьмиугольные корпуса, центральные ядра, HP-бары и названия.
 * Поддерживает два режима: функционирующее здание и разрушенное.
 *
 * @module BuildingRenderer
 */
import { SimpleBuilding } from '../entities/buildings/SimpleBuilding';
import { DrawingUtils } from './DrawingUtils';

/**
 * Отвечает за визуализацию зданий инфраструктуры Player на Canvas.
 * Здания: PowerNode (синий), RepairBay (зелёный), AmmoDepot (жёлтый), ResourceHarvester (золотой).
 */
export class BuildingRenderer {
    private ctx: CanvasRenderingContext2D;

    constructor(ctx: CanvasRenderingContext2D) {
        this.ctx = ctx;
    }

    /**
     * Отрисовка всех объектов инфраструктуры базы игрока.
     *
     * Два режима отрисовки:
     * 1. Разрушено — серый круг с красным крестом
     * 2. Функционирует — восьмиугольник с цветным ядром и HP-баром
     *
     * Цвета по типам зданий:
     * - POWER — синий (#58a6ff)
     * - REPAIR — зелёный (#39d353)
     * - HARVESTER — золотой (#f2c744)
     * - AMMO_DEPOT — жёлтый
     *
     * @param buildings - массив зданий Player
     */
    public drawAll(buildings: Array<SimpleBuilding>): void {
        buildings.forEach(building => {
            this.ctx.save();

            // Сценарий 1: Здание полностью разрушено камикадзе
            if (building.isDestroyed) {
                DrawingUtils.drawDestroyedBuilding(this.ctx, building.x, building.y, building.radius);
                this.ctx.restore();
                return;
            }

            // Сценарий 2: Здание функционирует. Определяем его неоновый цвет
            let buildingColor = '#58a6ff'; // Синий для Энергоблока
            if (building.type === 'REPAIR') buildingColor = '#39d353'; // Зелёный для Ремонтного депо
            if (building.type === 'HARVESTER') buildingColor = '#f2c744'; // Золотой для Шахты

            // Восьмиугольный купол бункера
            DrawingUtils.drawOctagonBuilding(
                this.ctx,
                building.x, building.y,
                building.radius,
                'rgba(22, 27, 34, 0.9)',
                buildingColor,
                3
            );

            // Центральное ядро строения
            DrawingUtils.drawBuildingCore(this.ctx, building.x, building.y, 8, buildingColor);

            // Отрисовка полосы прочности здания
            DrawingUtils.drawHealthBar(
                this.ctx,
                building.x,
                building.y - building.radius - 12,
                44,
                4,
                building.hp,
                building.maxHp
            );

            // Текстовая подпись названия объекта
            DrawingUtils.drawLabel(
                this.ctx,
                building.name,
                building.x,
                building.y + building.radius + 6
            );

            this.ctx.restore();
        });
    }
}
