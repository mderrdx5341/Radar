/**
 * Точка подлёта камикадзе — место взрыва.
 * @module IExplosionSite
 */

/** Место подлёта БПЛА-камикадзе к конечной точке маршрута. */
export interface IExplosionSite {
    /** Координата X взрыва. */
    readonly x: number;
    /** Координата Y взрыва. */
    readonly y: number;
}
