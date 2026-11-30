/**
 * Склад боекомплекта Player.
 * Снабжает турели ПВО в радиусе 350px.
 * @module AmmoDepot
 */
import { SimpleBuilding } from './SimpleBuilding';

/**
 * Склад БК — обеспечивает турели боезапасом.
 */
export class AmmoDepot extends SimpleBuilding {
    /** Радиус снабжения (350px). */
    public supplyRadius: number = 350;
    /** Количество подключённых турелей. */
    public connectedTurretsCount: number = 0;
    /** Максимум безопасных подключений (3). */
    public maxSafeLoad: number = 3;
    /** Максимальное здоровье (120). */
    public maxHp: number = 120;

    /**
     * Создаёт склад БК.
     * @param x - координата X.
     * @param y - координата Y.
     * @param name - имя.
     */
    constructor(x: number, y: number, name: string) {
        // Передаем x, y, name, тип, и размеры сетки (5, 5) для конструктора SimpleBuilding
        super(x, y, 'AMMO_DEPOT', name, 5);
        this.hp = 120;
    }

    /** Склад БК не имеет собственной логики обновления. */
    public update(deltaTime: number): void {}
}
