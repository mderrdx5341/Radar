/**
 * Цель, которую обнаруживает РЛС и обстреливает ПВО.
 * Реализуется KamikazeDrone; в будущем — другими типами БПЛА.
 * @module ITargetable
 */
import { IAttacker } from './IAttacker';

/** Тип цели для логики выбора целей ПВО. */
export type TargetType = 'DRONE' | 'SCOUT';

export const VISIBILITY_TIME = 200; // ms, 10Timer

/** Обнаруживаемая и поражаемая цель. */
export interface ITargetable {
    /** Координата X. */
    readonly x: number;
    /** Координата Y. */
    readonly y: number;
    /** Текущее здоровье. */
    hp: number;
    /** Уничтожена ли цель (hp <= 0). */
    readonly isDestroyed: boolean;
    /** Подсвечена ли цель РЛС (видна ПВО). */
    readonly isVisible: boolean;
    /** Таймер видимости: РЛС и ПВО ставят 1000 при обнаружении. */
    visibilityTimer: number;
    /** Атакующие, которые уже навелись на эту цель. */
    readonly attackers: IAttacker[];
    /** Тип цели — для логики выбора целей ПВО. */
    readonly targetType: TargetType;
}