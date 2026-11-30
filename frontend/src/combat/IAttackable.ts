/**
 * Цель атаки БПЛА-камикадзе — объект инфраструктуры.
 * Реализуется Building и наследниками.
 * @module IAttackable
 */

/** Атакуемый объект инфраструктуры. */
export interface IAttackable {
    /** Координата X. */
    readonly x: number;
    /** Координата Y. */
    readonly y: number;
    /** Текущее здоровье. */
    hp: number;
    /** Разрушен ли объект (hp <= 0). */
    readonly isDestroyed: boolean;
    /** Имя (для логов и отрисовки). */
    readonly name: string;
}