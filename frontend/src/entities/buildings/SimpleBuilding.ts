/**
 * Базовый класс здания инфраструктуры Player.
 * @module SimpleBuilding
 */

/** Тип здания инфраструктуры. */
export type InfrastructureType = 'POWER' | 'REPAIR' | 'HARVESTER' | 'AMMO_DEPOT';

/**
 * Абстрактное базовое здание инфраструктуры.
 * Наследуются: PowerNode, RepairBay, AmmoDepot, ResourceHarvester.
 */
export abstract class SimpleBuilding {
    /** Координата X. */
    public x: number;
    /** Координата Y. */
    public y: number;
    /** Физический радиус корпуса (~48px в диаметре). */
    public radius: number = 24;
    /** Текущее здоровье. */
    public hp: number;
    /** Максимальное здоровье. */
    public maxHp: number;
    /** Тип здания. */
    public type: InfrastructureType;
    /** Имя здания. */
    public name: string;

    /**
     * Создаёт здание.
     * @param x - координата X.
     * @param y - координата Y.
     * @param type - тип здания.
     * @param name - имя.
     * @param maxHp - максимальное здоровье.
     */
    constructor(x: number, y: number, type: InfrastructureType, name: string, maxHp: number) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.name = name;
        this.maxHp = maxHp;
        this.hp = maxHp;
    }

    /** Разрушено ли здание (hp <= 0). */
    public get isDestroyed(): boolean {
        return this.hp <= 0;
    }

    /**
     * Пассивный тик здания для его механик во времени.
     * @param deltaTime - время с последнего кадра.
     * @param gameContext - контекст игры.
     */
    public abstract update(deltaTime: number, gameContext: any): void;
}