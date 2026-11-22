/**
 * Энергоблок Player.
 * Питает РЛС в радиусе 300px, макс 3 подключённых радара.
 * @module PowerNode
 */
import { SimpleBuilding } from './SimpleBuilding';

/**
 * Энергоблок — обеспечивает питанием РЛС.
 */
export class PowerNode extends SimpleBuilding {
    /** Радиус покрытия (300px). */
    public powerRadius: number = 300;
    /** Количество подключённых РЛС. */
    public connectedRadarsCount: number = 0;
    /** Максимум безопасных подключений (3). */
    public maxSafeLoad: number = 3;
    /** Максимальное здоровье (100). */
    public maxHp: number = 100;

    /**
     * Создаёт энергоблок.
     * @param x - координата X.
     * @param y - координата Y.
     * @param name - имя.
     */
    constructor(x: number, y: number, name: string) {
        // Передаем ровно 5 аргументов: x, y, name, тип, размер сетки (например, 5)
        super(x, y, 'POWER', name, 5);
        this.hp = 100;
    }

    /** Энергоблок не имеет собственной логики обновления. */
    public update(deltaTime: number): void {}
}
