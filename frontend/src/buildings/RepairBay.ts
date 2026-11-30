/**
 * Ремонтное депо Player.
 * Восстанавливает HP зданий в радиусе 200px.
 * @module RepairBay
 */
import { SimpleBuilding } from './SimpleBuilding';

/**
 * Ремонтное депо — восстанавливает HP зданий.
 */
export class RepairBay extends SimpleBuilding {
    /** Радиус ремонта (200px). */
    public repairRadius: number = 200;
    /** Количество ремонтируемых зданий. */
    public connectedBuildingsCount: number = 0;
    /** Максимум безопасных подключений (3). */
    public maxSafeLoad: number = 3;
    /** Максимальное здоровье (100). */
    public maxHp: number = 100;

    /**
     * Создаёт ремонтное депо.
     * @param x - координата X.
     * @param y - координата Y.
     * @param name - имя.
     */
    constructor(x: number, y: number, name: string) {
        super(x, y, 'REPAIR', name, 5);
        this.hp = 100;
    }

    /** Ремонтное депо не имеет собственной логики обновления. */
    public update(deltaTime: number): void {}
}
